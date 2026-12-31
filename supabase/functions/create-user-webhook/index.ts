import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  try {
    const body = await req.json()
    const {
      first_name,
      last_name,
      full_name: providedFullName,
      email,
      phone,
      tags,
      address1,
      city,
      state,
      country,
      timezone,
      date_created,
      postal_code,
      company_name,
      website,
      date_of_birth,
      contact_source,
      full_address,
      contact_type,
      gclid,
    } = body

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'email is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Name logic: full_name > first+last > email prefix
    const resolvedFullName = providedFullName
      || [first_name, last_name].filter(Boolean).join(' ').trim()
      || email.split('@')[0]

    // Build user_metadata with all contact fields
    const userMetadata: Record<string, unknown> = { full_name: resolvedFullName }
    if (first_name) userMetadata.first_name = first_name
    if (last_name) userMetadata.last_name = last_name
    if (phone) userMetadata.phone = phone
    if (tags) userMetadata.tags = tags
    if (address1) userMetadata.address1 = address1
    if (city) userMetadata.city = city
    if (state) userMetadata.state = state
    if (country) userMetadata.country = country
    if (timezone) userMetadata.timezone = timezone
    if (date_created) userMetadata.date_created = date_created
    if (postal_code) userMetadata.postal_code = postal_code
    if (company_name) userMetadata.company_name = company_name
    if (website) userMetadata.website = website
    if (date_of_birth) userMetadata.date_of_birth = date_of_birth
    if (contact_source) userMetadata.contact_source = contact_source
    if (full_address) userMetadata.full_address = full_address
    if (contact_type) userMetadata.contact_type = contact_type
    if (gclid) userMetadata.gclid = gclid

    // Generate a random password (user can reset via magic link)
    const randomPassword = crypto.randomUUID() + '!A1'

    // Create the auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: randomPassword,
      email_confirm: true,
      user_metadata: userMetadata,
    })

    if (authError) {
      console.error('Error creating user:', authError)
      const status = authError.message?.includes('already') ? 409 : 500
      return new Response(
        JSON.stringify({ error: authError.message }),
        { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const userId = authData.user.id

    // Update profile with phone and corrected full_name
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ full_name: resolvedFullName, phone: phone || null })
      .eq('id', userId)

    if (profileError) {
      console.error('Error updating profile:', profileError)
    }

    console.log('Created user via webhook:', userId)

    // Send password recovery email so user can set their own password
    const siteUrl = Deno.env.get('SITE_URL') || 'https://liquid-moves-shop.lovable.app'
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/portal/set-password`,
    })

    if (resetError) {
      console.error('Error sending recovery email:', resetError)
    } else {
      console.log('Recovery email sent to:', email)
    }

    return new Response(
      JSON.stringify({ success: true, user_id: userId, recovery_email_sent: !resetError }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    const error = err as Error
    console.error('Webhook error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
