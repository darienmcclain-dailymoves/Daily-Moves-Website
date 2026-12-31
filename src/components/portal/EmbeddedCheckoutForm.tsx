import { useCallback, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import { supabase } from "@/integrations/supabase/client";
import { Lock, Shield, RotateCcw } from "lucide-react";
import { AthleticButton } from "@/components/ui/AthleticButton";

const stripePromise = loadStripe("pk_test_51RbuOoQbEdwB8OehFVmAAU7UVMrIiQ1PugcyjTbKpbiXOvJn06SHYOvWB1yGZOKrhJns8bijXnhuoMjQUrh1KaSl00OTw69WUI");

interface EmbeddedCheckoutFormProps {
  priceId: string;
  planName: string;
  planPrice: number;
  planIcon: React.ReactNode;
  onBack: () => void;
}

export function EmbeddedCheckoutForm({ 
  priceId, 
  planName,
  planPrice,
  planIcon,
  onBack 
}: EmbeddedCheckoutFormProps) {
  const [error, setError] = useState<string | null>(null);

  const fetchClientSecret = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke(
        "create-checkout-session",
        {
          body: {
            priceId,
            embedded: true,
          },
        }
      );

      if (error) throw error;
      if (!data?.clientSecret) throw new Error("No client secret returned");
      
      return data.clientSecret;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load checkout";
      setError(message);
      throw err;
    }
  }, [priceId]);

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-destructive" />
          </div>
          <p className="text-destructive font-medium">{error}</p>
          <AthleticButton variant="outline" onClick={onBack}>
            Try Again
          </AthleticButton>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Plan Info Header */}
      <div className="flex items-center gap-4 pb-6 border-b border-border">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          {planIcon}
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{planName}</h2>
          <p className="text-muted-foreground">
            <span className="text-xl font-semibold text-foreground">${planPrice}</span>
            <span>/month</span>
          </p>
        </div>
      </div>

      {/* Stripe Checkout Container */}
      <div className="relative">
        {/* Glow effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-accent/10 to-primary/20 rounded-xl blur-lg opacity-40" />
        
        <div className="relative bg-card/50 backdrop-blur rounded-xl border border-border overflow-hidden min-h-[400px]">
          <EmbeddedCheckoutProvider
            stripe={stripePromise}
            options={{ fetchClientSecret }}
          >
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      </div>

      {/* Trust Indicators */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Lock className="w-4 h-4" />
          <span>Secure checkout powered by Stripe</span>
        </div>
        
        <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>14-day money-back guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span>Cancel anytime</span>
          </div>
        </div>
      </div>
    </div>
  );
}
