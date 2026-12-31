import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { AppRole } from "@/types/portal";

// Price IDs for each plan
export const PRICE_IDS = {
  user: "price_1SwqUtQbEdwB8Oeh0xM03Y02",      // $19.99/month (Athlete)
  member: "price_1SwqYxQbEdwB8OehMm3bwJlg",    // $99.99/month (Trainer/Coach - 20 seats)
  coach: "price_1StwNbQbEdwB8Oeh1T4o5TPe",     // $199/month
} as const;

export const PLAN_DETAILS = {
  free: {
    name: "Free",
    price: 0,
    priceId: null,
    features: [
      "Locker Room Access",
      "Team Huddle Community",
      "Season Goals Tracking",
      "Game Stats Overview",
      "Limited Playbook Resources",
      "Limited Film Study Resources"
    ],
  },
  user: {
    name: "Athlete",
    price: 19.99,
    priceId: PRICE_IDS.user,
    features: [
      "Locker Room Access",
      "Team Huddle Community",
      "Season Goals Tracking",
      "Game Stats Overview",
      "Full Playbook Resources",
      "Full Film Study Resources",
      "Weekly Group Calls",
      "Progress Tracker"
    ],
  },
  member: {
    name: "Trainer/Coach",
    price: 99.99,
    priceId: PRICE_IDS.member,
    features: [
      "Everything in Athlete",
      "Manage up to 20 athletes",
      "1-on-1 Coach Talk messaging",
      "Training Calendar",
      "Team management tools"
    ],
  },
  coach: {
    name: "One-on-One Coaching",
    price: null,
    priceId: null,
    features: [
      "Everything in Member",
      "Personalized 1-on-1 coaching sessions",
      "Custom training programs",
      "Direct access to your coach",
      "Priority scheduling"
    ],
    isContactSales: true,
  },
} as const;

interface SubscriptionState {
  isLoading: boolean;
  subscribed: boolean;
  subscriptionRole: AppRole | null;
  subscriptionEnd: string | null;
  cancelAtPeriodEnd: boolean;
  priceId: string | null;
}

export function useSubscription() {
  const { isAuthenticated } = useAuth();
  const [state, setState] = useState<SubscriptionState>({
    isLoading: false,
    subscribed: false,
    subscriptionRole: null,
    subscriptionEnd: null,
    cancelAtPeriodEnd: false,
    priceId: null,
  });

  const checkSubscription = useCallback(async () => {
    if (!isAuthenticated) return;

    setState(prev => ({ ...prev, isLoading: true }));

    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");

      if (error) {
        console.error("Error checking subscription:", error);
        return;
      }

      setState({
        isLoading: false,
        subscribed: data.subscribed || false,
        subscriptionRole: data.role && data.role !== "free" ? data.role : null,
        subscriptionEnd: data.subscription_end || null,
        cancelAtPeriodEnd: data.cancel_at_period_end || false,
        priceId: data.price_id || null,
      });
    } catch (error) {
      console.error("Error checking subscription:", error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [isAuthenticated]);

  const createCheckoutSession = useCallback(async (priceId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout-session", {
        body: {
          priceId,
          successUrl: `${window.location.origin}/portal?success=true`,
          cancelUrl: `${window.location.origin}/portal/upgrade`,
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (error) {
      console.error("Error creating checkout session:", error);
      throw error;
    }
  }, []);

  const openCustomerPortal = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke("create-portal-session");

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (error) {
      console.error("Error opening customer portal:", error);
      throw error;
    }
  }, []);

  // Check subscription on mount and after auth changes
  useEffect(() => {
    if (isAuthenticated) {
      checkSubscription();
    }
  }, [isAuthenticated, checkSubscription]);

  // Auto-refresh subscription status periodically
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(checkSubscription, 60000); // Every minute
    return () => clearInterval(interval);
  }, [isAuthenticated, checkSubscription]);

  return {
    ...state,
    checkSubscription,
    createCheckoutSession,
    openCustomerPortal,
    planDetails: PLAN_DETAILS,
  };
}
