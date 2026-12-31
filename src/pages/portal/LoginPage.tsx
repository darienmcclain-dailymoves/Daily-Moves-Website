import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { GlassCard } from "@/components/ui/GlassCard";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { Headline } from "@/components/ui/Headline";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Lock, ArrowLeft, Loader2, Mail } from "lucide-react";
 import fullLogo from "@/assets/logos/full-logo-new.png";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const [loginAttempted, setLoginAttempted] = useState(false);

  const { login, isAuthenticated, needsOnboarding } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const from = (location.state as { from?: Location })?.from?.pathname || "/portal";

  // Navigate when auth state confirms login
  useEffect(() => {
    if (isAuthenticated && loginAttempted) {
      toast({
        title: "Welcome back!",
        description: "You've successfully logged in.",
      });
      // Redirect to onboarding if profile is incomplete, otherwise to intended destination
      navigate(needsOnboarding ? "/portal/onboarding" : from, { replace: true });
    }
  }, [isAuthenticated, loginAttempted, needsOnboarding, navigate, from, toast]);

  // If already authenticated on page load, redirect
  useEffect(() => {
    if (isAuthenticated && !loginAttempted) {
      navigate(needsOnboarding ? "/portal/onboarding" : from, { replace: true });
    }
  }, [isAuthenticated, loginAttempted, needsOnboarding, navigate, from]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: "Missing fields",
        description: "Please enter both email and password.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      setLoginAttempted(true);
      // Don't navigate here - let useEffect handle it when auth state updates
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Please check your credentials and try again.";
      toast({
        title: "Login failed",
        description: message,
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-secondary flex flex-col">
      {/* Header */}
      <header className="p-4">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-secondary-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to site</span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <img 
              src={fullLogo} 
              alt="Daily Moves" 
              className="h-16 mx-auto mb-4"
            />
            <Headline as="h1" size="lg" className="text-secondary-foreground">
              Member Portal
            </Headline>
            <p className="text-muted-foreground mt-2">
              Sign in to access your training
            </p>
          </div>

          <GlassCard padding="lg" className="bg-card/95">
              <form onSubmit={handleEmailLogin} className="space-y-6">
                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Login Button */}
                <AthleticButton
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </AthleticButton>

                {/* Signup Link */}
                <p className="text-center text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <Link to="/portal/signup" className="text-primary hover:underline font-medium">
                    Sign up
                  </Link>
                </p>
              </form>
          </GlassCard>
        </div>
      </main>
    </div>
  );
}
