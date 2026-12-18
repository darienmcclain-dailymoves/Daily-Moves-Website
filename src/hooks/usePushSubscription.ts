import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

// VAPID public keys are designed to be public — they're sent to every browser.
// Hardcoded fallback ensures push registration works even if the env var isn't injected.
const VAPID_PUBLIC_KEY_FALLBACK = "BDjUc86Vn6EHsjXyN2tdklsP3UH6wyq8TbNc5UqKC6uHixd06mG3C6FFi7YQZBTUylaOwfZF0j0Dc98BcmF5D6I";
const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY_FALLBACK;

console.log("[Push] VAPID public key available:", !!VAPID_PUBLIC_KEY);

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushSubscription() {
  const { user } = useAuth();

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!user?.id || !VAPID_PUBLIC_KEY) {
      console.warn("Push subscription: missing user or VAPID key");
      return false;
    }

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      console.warn("Push notifications not supported");
      return false;
    }

    try {
      // Register the service worker
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });

      // Wait for it to be ready
      await navigator.serviceWorker.ready;

      // Check for existing subscription
      const pushManager = (registration as any).pushManager;
      let subscription = await pushManager.getSubscription();

      if (!subscription) {
        subscription = await pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY).buffer as ArrayBuffer,
        });
      }

      const subJson = subscription.toJSON();
      const endpoint = subJson.endpoint!;
      const p256dh = subJson.keys!.p256dh!;
      const auth = subJson.keys!.auth!;

      // Save to database (upsert by endpoint)
      const { error } = await supabase
        .from("push_subscriptions")
        .upsert(
          {
            user_id: user.id,
            endpoint,
            p256dh,
            auth,
          },
          { onConflict: "endpoint" }
        );

      if (error) {
        console.error("Failed to save push subscription:", error);
        return false;
      }

      console.log("Push subscription registered successfully");
      return true;
    } catch (err) {
      console.error("Push subscription error:", err);
      return false;
    }
  }, [user?.id]);

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!("serviceWorker" in navigator)) return false;

    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) return true;

      const sub = await (registration as any).pushManager.getSubscription();
      if (!sub) return true;

      // Remove from database
      await supabase
        .from("push_subscriptions")
        .delete()
        .eq("endpoint", sub.endpoint);

      // Unsubscribe from push
      await sub.unsubscribe();

      return true;
    } catch (err) {
      console.error("Push unsubscribe error:", err);
      return false;
    }
  }, []);

  return { subscribe, unsubscribe };
}
