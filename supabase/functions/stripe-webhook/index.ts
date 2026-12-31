import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

// Price ID to role mapping
const PRICE_TO_ROLE: Record<string, string> = {
  "price_1SwqUtQbEdwB8Oeh0xM03Y02": "user",      // $19.99/month (Athlete)
  "price_1SwqYxQbEdwB8OehMm3bwJlg": "member",    // $99.99/month (Trainer/Coach)
  "price_1StwNbQbEdwB8Oeh1T4o5TPe": "coach",     // Custom pricing (One-on-One Coaching)
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  try {
    logStep("Webhook received");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Verify webhook signature
    const signature = req.headers.get("stripe-signature");
    if (!signature) throw new Error("No Stripe signature found");

    const body = await req.text();
    let event: Stripe.Event;

    try {
      // Use async version for Deno compatibility
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      logStep("Webhook signature verification failed", { message });
      return new Response(JSON.stringify({ error: `Webhook signature verification failed: ${message}` }), { status: 400 });
    }

    logStep("Event verified", { type: event.type, id: event.id });

    // Initialize Supabase admin client
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Handle different event types
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        logStep("Checkout completed", { sessionId: session.id, customerId: session.customer });

        if (session.mode !== "subscription") {
          logStep("Not a subscription checkout, skipping");
          break;
        }

        const userId = session.client_reference_id || session.metadata?.user_id;
        if (!userId) {
          logStep("No user ID found in session");
          break;
        }

        // Get subscription details
        const subscriptionId = session.subscription as string;
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const priceId = subscription.items.data[0]?.price.id;
        const role = PRICE_TO_ROLE[priceId] || "user";

        logStep("Subscription details", { subscriptionId, priceId, role });

        // Upsert subscription record
        const { error: subError } = await supabaseAdmin
          .from("subscriptions")
          .upsert({
            user_id: userId,
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: subscriptionId,
            stripe_price_id: priceId,
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
          }, { onConflict: "user_id" });

        if (subError) {
          logStep("Error upserting subscription", { error: subError.message });
        } else {
          logStep("Subscription record created/updated");
        }

        // Update user role and clear admin override (user upgraded themselves)
        const { error: roleError } = await supabaseAdmin
          .from("user_roles")
          .update({ role, admin_override: false })
          .eq("user_id", userId);

        if (roleError) {
          logStep("Error updating role", { error: roleError.message });
        } else {
          logStep("User role updated", { userId, role });
        }

        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription updated", { subscriptionId: subscription.id, status: subscription.status });

        const priceId = subscription.items.data[0]?.price.id;
        const role = PRICE_TO_ROLE[priceId] || "user";

        // Find user by subscription ID
        const { data: subData } = await supabaseAdmin
          .from("subscriptions")
          .select("user_id")
          .eq("stripe_subscription_id", subscription.id)
          .single();

        if (!subData) {
          logStep("No subscription record found for this subscription ID");
          break;
        }

        // Update subscription record
        const { error: updateError } = await supabaseAdmin
          .from("subscriptions")
          .update({
            stripe_price_id: priceId,
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
          })
          .eq("stripe_subscription_id", subscription.id);

        if (updateError) {
          logStep("Error updating subscription", { error: updateError.message });
        }

        // Update role if subscription is active
        if (subscription.status === "active") {
          await supabaseAdmin
            .from("user_roles")
            .update({ role })
            .eq("user_id", subData.user_id);
          logStep("Role updated", { userId: subData.user_id, role });
        }

        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription canceled", { subscriptionId: subscription.id });

        // Find user by subscription ID
        const { data: subData } = await supabaseAdmin
          .from("subscriptions")
          .select("user_id")
          .eq("stripe_subscription_id", subscription.id)
          .single();

        if (!subData) {
          logStep("No subscription record found");
          break;
        }

        // Update subscription status
        await supabaseAdmin
          .from("subscriptions")
          .update({ status: "canceled" })
          .eq("stripe_subscription_id", subscription.id);

        // Downgrade to free
        await supabaseAdmin
          .from("user_roles")
          .update({ role: "free" })
          .eq("user_id", subData.user_id);

        logStep("User downgraded to free", { userId: subData.user_id });
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Payment failed", { invoiceId: invoice.id, subscriptionId: invoice.subscription });

        if (invoice.subscription) {
          await supabaseAdmin
            .from("subscriptions")
            .update({ status: "past_due" })
            .eq("stripe_subscription_id", invoice.subscription as string);
          logStep("Subscription marked as past_due");
        }
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Invoice paid", { invoiceId: invoice.id, subscriptionId: invoice.subscription });

        if (invoice.subscription) {
          await supabaseAdmin
            .from("subscriptions")
            .update({ status: "active" })
            .eq("stripe_subscription_id", invoice.subscription as string);
          logStep("Subscription status confirmed active");
        }
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), { status: 500 });
  }
});
