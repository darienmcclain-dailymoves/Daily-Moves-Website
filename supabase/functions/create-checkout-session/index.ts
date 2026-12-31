import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Price ID to role mapping
const PRICE_IDS = {
  user: "price_1StwHbQbEdwB8OehVBpCFfI5",      // $9.99/month
  member: "price_1StwMnQbEdwB8OehJvSyA422",    // $49.99/month
  coach: "price_1StwNbQbEdwB8Oeh1T4o5TPe",     // $199/month
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    // Get authenticated user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      throw new Error("No authorization header provided");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      throw new Error(`Authentication error: ${claimsError?.message || "Invalid token"}`);
    }

    const userId = claimsData.claims.sub as string;
    const userEmail = claimsData.claims.email as string;
    if (!userEmail) throw new Error("User email not available");
    logStep("User authenticated", { userId, email: userEmail });

    // Parse request body - now includes embedded flag
    const { priceId, successUrl, cancelUrl, embedded } = await req.json();
    
    if (!priceId) throw new Error("Price ID is required");
    if (!Object.values(PRICE_IDS).includes(priceId)) {
      throw new Error("Invalid price ID");
    }
    logStep("Request parsed", { priceId, embedded });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Check if customer already exists
    const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
    let customerId: string | undefined;
    
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing customer", { customerId });
    } else {
      logStep("No existing customer, will create during checkout");
    }

    const origin = req.headers.get("origin") || "https://liquid-moves-shop.lovable.app";

    // Build session options conditionally based on embedded mode
    const sessionOptions: Stripe.Checkout.SessionCreateParams = {
      customer: customerId,
      customer_email: customerId ? undefined : userEmail,
      client_reference_id: userId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      subscription_data: {
        metadata: {
          user_id: userId,
        },
      },
      metadata: {
        user_id: userId,
      },
    };

    if (embedded) {
      // Embedded checkout mode - returns client secret
      sessionOptions.ui_mode = "embedded";
      sessionOptions.return_url = `${origin}/portal?success=true&session_id={CHECKOUT_SESSION_ID}`;
    } else {
      // Redirect checkout mode - returns URL
      sessionOptions.success_url = successUrl || `${origin}/portal?success=true`;
      sessionOptions.cancel_url = cancelUrl || `${origin}/portal/upgrade`;
    }

    const session = await stripe.checkout.sessions.create(sessionOptions);
    logStep("Checkout session created", { 
      sessionId: session.id, 
      embedded,
      url: embedded ? undefined : session.url 
    });

    // Return appropriate response based on mode
    if (embedded) {
      return new Response(JSON.stringify({ clientSecret: session.client_secret }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    } else {
      return new Response(JSON.stringify({ url: session.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
