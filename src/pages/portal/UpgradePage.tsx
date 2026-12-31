import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription, PLAN_DETAILS } from "@/hooks/useSubscription";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Check, Loader2, Crown, Zap, Star, Sparkles, PhoneCall } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmbeddedCheckoutForm } from "@/components/portal/EmbeddedCheckoutForm";

const planIcons: Record<string, React.ReactNode> = {
  free: <Star className="w-6 h-6" />,
  user: <Zap className="w-6 h-6" />,
  member: <Crown className="w-6 h-6" />,
  coach: <Sparkles className="w-6 h-6" />,
};

const planOrder: ("free" | "user" | "member" | "coach")[] = ["free", "user", "member", "coach"];

export default function UpgradePage() {
  const { role } = useAuth();
  const { openCustomerPortal, subscribed, isLoading } = useSubscription();
  const { toast } = useToast();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  
  // State for embedded checkout
  const [selectedPlan, setSelectedPlan] = useState<{
    key: string;
    priceId: string;
    name: string;
    price: number;
    icon: React.ReactNode;
  } | null>(null);

  // Map admin to coach for plan display purposes (admins see coach as their level)
  const effectiveRole = role === "admin" ? "coach" : (role || "free");
  const currentPlanIndex = planOrder.indexOf(effectiveRole as typeof planOrder[number]);

  const handleSelectPlan = (planKey: string) => {
    const plan = PLAN_DETAILS[planKey as keyof typeof PLAN_DETAILS];
    
    if (!plan.priceId) {
      toast({
        title: "Free Plan",
        description: "You're already on the free plan. Select a paid plan to upgrade.",
      });
      return;
    }

    // Show embedded checkout instead of redirecting
    setSelectedPlan({
      key: planKey,
      priceId: plan.priceId,
      name: plan.name,
      price: plan.price,
      icon: planIcons[planKey],
    });
  };

  const handleManageSubscription = async () => {
    setLoadingPlan("manage");
    try {
      await openCustomerPortal();
      toast({
        title: "Redirecting to billing portal",
        description: "A new tab will open to manage your subscription.",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to open billing portal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <>
      {/* Checkout Modal */}
      <Dialog open={!!selectedPlan} onOpenChange={(open) => !open && setSelectedPlan(null)}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-0">
          {selectedPlan && (
            <EmbeddedCheckoutForm
              priceId={selectedPlan.priceId}
              planName={selectedPlan.name}
              planPrice={selectedPlan.price}
              planIcon={selectedPlan.icon}
              onBack={() => setSelectedPlan(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <Headline as="h1" size="2xl">
          Choose Your Plan
        </Headline>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Unlock your full potential with Daily Moves. Choose the plan that fits your goals.
        </p>
        {subscribed && (
          <AthleticButton
            variant="outline"
            onClick={handleManageSubscription}
            disabled={loadingPlan === "manage"}
          >
            {loadingPlan === "manage" ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            Manage Subscription
          </AthleticButton>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {(Object.entries(PLAN_DETAILS) as [string, typeof PLAN_DETAILS[keyof typeof PLAN_DETAILS]][]).map(([key, plan], index) => {
            const isCurrentPlan = role === key;
            const isUpgrade = index > currentPlanIndex;
            const isDowngrade = index < currentPlanIndex;
            const isPaidPlan = plan.priceId !== null;
            const hasBadge = isCurrentPlan || (key === "user" && !isCurrentPlan);

            return (
              <div key={key} className="relative pt-4">
                {/* Badges positioned outside GlassCard to prevent clipping */}
                {isCurrentPlan && (
                  <Badge className="absolute top-0 left-1/2 -translate-x-1/2 z-10 bg-primary">
                    Current Plan
                  </Badge>
                )}
                {key === "user" && !isCurrentPlan && (
                  <Badge className="absolute top-0 left-1/2 -translate-x-1/2 z-10 bg-green-500">
                    Most Popular
                  </Badge>
                )}

                <GlassCard
                  padding="lg"
                  className={cn(
                    "flex flex-col transition-all duration-300 h-full",
                    isCurrentPlan && "ring-2 ring-primary",
                    key === "user" && !isCurrentPlan && "ring-2 ring-green-500 lg:scale-105 lg:shadow-xl"
                  )}
                >

                <div className="text-center mb-6">
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4",
                    isCurrentPlan ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                  )}>
                    {planIcons[key]}
                  </div>
                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  <div className="mt-2">
                    {plan.price !== null ? (
                      <>
                        <span className="text-3xl font-bold">
                          ${plan.price}
                        </span>
                        {isPaidPlan && (
                          <span className="text-muted-foreground">/month</span>
                        )}
                      </>
                    ) : (
                      <span className="text-3xl font-bold">Custom</span>
                    )}
                  </div>
                </div>

                <ul className="space-y-3 mb-6 flex-1">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {key === "coach" ? (
                  <AthleticButton
                    variant="primary"
                    className="w-full"
                    onClick={() => window.open("https://calendly.com/daily-moves/locker-room", "_blank")}
                  >
                    <PhoneCall className="w-4 h-4 mr-2" />
                    Book a Call
                  </AthleticButton>
                ) : (
                  <AthleticButton
                    variant={isCurrentPlan ? "outline" : isUpgrade ? "primary" : "ghost"}
                    className="w-full"
                    disabled={isCurrentPlan || !isPaidPlan}
                    onClick={() => handleSelectPlan(key)}
                  >
                    {isCurrentPlan ? (
                      "Current Plan"
                    ) : isUpgrade ? (
                      "Upgrade"
                    ) : isDowngrade ? (
                      "Manage to Downgrade"
                    ) : (
                      "Select"
                    )}
                  </AthleticButton>
                )}
              </GlassCard>
              </div>
            );
          })}
        </div>
      )}

        <div className="text-center text-sm text-muted-foreground">
          <p>
            Questions? Contact us at{" "}
            <a href="mailto:support@dailymoves.co" className="text-primary hover:underline">
              support@dailymoves.co
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
