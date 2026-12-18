import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { user_id, title, message, action_url, notification_id } = await req.json();

    if (!user_id) {
      return new Response(JSON.stringify({ error: "user_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY")!;
    const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY")!;

    console.log("[PUSH] Setting up web-push with VAPID details");

    webpush.setVapidDetails(
      "mailto:coach@dailymoves.co",
      vapidPublicKey,
      vapidPrivateKey
    );

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Get all push subscriptions for this user
    const { data: subscriptions, error: subError } = await supabase
      .from("push_subscriptions")
      .select("*")
      .eq("user_id", user_id);

    if (subError) {
      console.error("[PUSH] Error fetching subscriptions:", subError);
      return new Response(JSON.stringify({ error: "Failed to fetch subscriptions" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!subscriptions || subscriptions.length === 0) {
      console.log("[PUSH] No subscriptions found for user:", user_id);
      return new Response(JSON.stringify({ message: "No subscriptions found" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[PUSH] Found ${subscriptions.length} subscription(s) for user ${user_id}`);

    const payload = JSON.stringify({
      title: title || "Daily Moves",
      body: message || "",
      message: message || "",
      action_url: action_url || "/portal/dashboard",
      notification_id,
    });

    const results = [];
    const expiredEndpoints: string[] = [];

    for (const sub of subscriptions) {
      try {
        console.log(`[PUSH] Sending to endpoint: ${sub.endpoint.substring(0, 80)}...`);

        const pushSubscription = {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        };

        const result = await webpush.sendNotification(pushSubscription, payload);
        console.log(`[PUSH] Success - status: ${result.statusCode}, body: ${result.body || "(empty)"}`);
        results.push({ endpoint: sub.endpoint, status: "sent" });
      } catch (err: any) {
        console.error(`[PUSH] Error for ${sub.endpoint.substring(0, 80)}:`, err.statusCode, err.body, err.message);

        if (err.statusCode === 404 || err.statusCode === 410) {
          // Subscription expired or invalid
          expiredEndpoints.push(sub.endpoint);
          results.push({ endpoint: sub.endpoint, status: "expired" });
        } else {
          results.push({ endpoint: sub.endpoint, status: "failed", code: err.statusCode, error: err.message });
        }
      }
    }

    // Clean up expired subscriptions
    if (expiredEndpoints.length > 0) {
      console.log(`[PUSH] Cleaning up ${expiredEndpoints.length} expired subscription(s)`);
      await supabase
        .from("push_subscriptions")
        .delete()
        .in("endpoint", expiredEndpoints);
    }

    console.log("[PUSH] Results:", JSON.stringify(results));

    return new Response(JSON.stringify({ results }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[PUSH] send-push-notification error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
