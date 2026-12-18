import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { Button } from "@/components/ui/button";
import { MoreVertical, Share2, Plus, Smartphone, ArrowDown } from "lucide-react";
import fullLogo from "@/assets/logos/full-logo-new.png";

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent);

const androidSteps = [
  {
    icon: MoreVertical,
    number: 1,
    title: "Tap the menu",
    description: "Tap the 3-dot menu icon (⋮) in your browser's top-right corner",
  },
  {
    icon: Share2,
    number: 2,
    title: "Tap Share",
    description: 'Find and tap the "Share" option in the menu',
  },
  {
    icon: Plus,
    number: 3,
    title: "Tap More",
    description: 'Scroll down and tap "More" to see additional options',
  },
  {
    icon: Smartphone,
    number: 4,
    title: "Add to Home Screen",
    description: 'Tap "Add to Home Screen" to install the app on your phone',
  },
];

const iosSteps = [
  {
    icon: Share2,
    number: 1,
    title: "Tap the Share button",
    description: "Tap the Share icon (□↑) at the bottom of Safari",
  },
  {
    icon: ArrowDown,
    number: 2,
    title: "Scroll down",
    description: "Scroll down in the share sheet to find more options",
  },
  {
    icon: Smartphone,
    number: 3,
    title: "Add to Home Screen",
    description: 'Tap "Add to Home Screen" to install the app on your phone',
  },
];

export default function InstallTutorialPage() {
  const navigate = useNavigate();
  const steps = useMemo(() => (isIOS() ? iosSteps : androidSteps), []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="p-4 flex justify-center">
        <img src={fullLogo} alt="Daily Moves" className="h-12" />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Headline as="h1" size="lg" className="mb-2">
              Save the App
            </Headline>
            <p className="text-muted-foreground">
              Add Daily Moves to your home screen for quick access
            </p>
          </div>

          <div className="space-y-4 mb-8">
            {steps.map((step) => (
              <GlassCard key={step.number} padding="md" className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <step.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">
                    Step {step.number}
                  </p>
                  <p className="font-semibold text-foreground">{step.title}</p>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </GlassCard>
            ))}
          </div>

          <Button
            size="lg"
            className="w-full"
            onClick={() => navigate("/portal", { replace: true })}
          >
            Continue to Dashboard
          </Button>
        </div>
      </main>
    </div>
  );
}
