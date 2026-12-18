import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const origin = url.searchParams.get("origin") || "";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: settings } = await supabase
      .from("app_settings")
      .select("key, value")
      .in("key", ["pwa_name", "pwa_short_name", "pwa_icon_url"]);

    const settingsMap: Record<string, string> = {};
    settings?.forEach((s: { key: string; value: string }) => {
      settingsMap[s.key] = s.value;
    });

    const name = settingsMap.pwa_name || "Daily Moves";
    const shortName = settingsMap.pwa_short_name || "Daily Moves";
    let iconUrl = settingsMap.pwa_icon_url || "/favicon.png";

    // Make relative URLs absolute using the provided origin
    if (iconUrl.startsWith("/") && origin) {
      iconUrl = origin + iconUrl;
    }

    const manifest = {
      name,
      short_name: shortName,
      description: "Performance gear and training content for athletes who move daily.",
      start_url: "/",
      display: "standalone",
      background_color: "#0f1117",
      theme_color: "#0f1117",
      icons: [
        { src: iconUrl, sizes: "192x192", type: "image/png" },
        { src: iconUrl, sizes: "512x512", type: "image/png" },
      ],
    };

    return new Response(JSON.stringify(manifest), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/manifest+json",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (error) {
    console.error("Error generating manifest:", error);
    return new Response(JSON.stringify({ error: "Failed to generate manifest" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
