import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CalendlyEventPayload {
  event: string;
  payload: {
    event_type: {
      uuid: string;
      name: string;
    };
    event: {
      uuid: string;
      uri: string;
      name: string;
      start_time: string;
      end_time: string;
    };
    invitee: {
      uri: string;
      email: string;
      name: string;
    };
    scheduled_event: {
      uri: string;
      name: string;
      start_time: string;
      end_time: string;
    };
  };
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const body: CalendlyEventPayload = await req.json()
    console.log('Received Calendly webhook:', JSON.stringify(body, null, 2))

    const eventType = body.event

    if (eventType === 'invitee.created') {
      // Extract event details
      const scheduledEvent = body.payload.scheduled_event || body.payload.event
      const invitee = body.payload.invitee
      const eventUri = scheduledEvent.uri

      // Parse date and time from the ISO string
      const startDate = new Date(scheduledEvent.start_time)
      const endDate = new Date(scheduledEvent.end_time)

      const appointmentDate = startDate.toISOString().split('T')[0]
      const startTime = startDate.toTimeString().slice(0, 8) // HH:MM:SS
      const endTime = endDate.toTimeString().slice(0, 8)

      // Look up user by email
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', invitee.email)
        .single()

      if (profileError || !profile) {
        console.log(`No profile found for email ${invitee.email}, skipping appointment creation`)
        return new Response(
          JSON.stringify({ 
            success: true, 
            message: 'Webhook received but no matching user found' 
          }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )
      }

      // Check if this event already exists (prevent duplicates)
      const { data: existingAppointment } = await supabase
        .from('appointments')
        .select('id')
        .eq('calendly_event_uri', eventUri)
        .single()

      if (existingAppointment) {
        console.log('Appointment already exists for this Calendly event')
        return new Response(
          JSON.stringify({ success: true, message: 'Appointment already exists' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )
      }

      // Create the appointment
      const { data: appointment, error: insertError } = await supabase
        .from('appointments')
        .insert({
          user_id: profile.id,
          title: scheduledEvent.name || 'Coaching Session',
          description: `Booked by ${invitee.name} via Calendly`,
          appointment_date: appointmentDate,
          start_time: startTime,
          end_time: endTime,
          appointment_type: 'meeting',
          calendly_event_uri: eventUri,
          calendly_invitee_uri: invitee.uri,
          invitee_email: invitee.email,
          source: 'calendly',
        })
        .select()
        .single()

      if (insertError) {
        console.error('Error creating appointment:', insertError)
        throw insertError
      }

      console.log('Created appointment:', appointment)

      return new Response(
        JSON.stringify({ success: true, appointment }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )
    } 
    
    if (eventType === 'invitee.canceled') {
      const scheduledEvent = body.payload.scheduled_event || body.payload.event
      const eventUri = scheduledEvent.uri

      // Delete the appointment
      const { error: deleteError } = await supabase
        .from('appointments')
        .delete()
        .eq('calendly_event_uri', eventUri)

      if (deleteError) {
        console.error('Error deleting appointment:', deleteError)
        throw deleteError
      }

      console.log('Deleted appointment for cancelled Calendly event')

      return new Response(
        JSON.stringify({ success: true, message: 'Appointment cancelled' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Event type not handled' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (err) {
    const error = err as Error
    console.error('Webhook error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})
