import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { GlassCard } from "@/components/ui/GlassCard";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { Headline } from "@/components/ui/Headline";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Mail, Lock, User, ArrowLeft, Loader2, Camera } from "lucide-react";
 import fullLogo from "@/assets/logos/full-logo-new.png";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [signupAttempted, setSignupAttempted] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { signup, isAuthenticated, needsOnboarding } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Navigate when auth state confirms signup
  useEffect(() => {
    const uploadAvatarAndRedirect = async () => {
      if (isAuthenticated && signupAttempted) {
        // Get the current session to access user ID
        const { data: { session } } = await supabase.auth.getSession();
        
        if (avatarFile && session?.user?.id) {
          try {
            const fileExt = avatarFile.name.split(".").pop();
            const filePath = `${session.user.id}/avatar.${fileExt}`;

            const { error: uploadError } = await supabase.storage
              .from("avatars")
              .upload(filePath, avatarFile, { upsert: true });

            if (!uploadError) {
              const { data: { publicUrl } } = supabase.storage
                .from("avatars")
                .getPublicUrl(filePath);

              const urlWithCacheBuster = `${publicUrl}?t=${Date.now()}`;

              await supabase
                .from("profiles")
                .update({
                  avatar_url: urlWithCacheBuster,
                  avatar_crop: JSON.stringify({ zoom: 1, x: 50, y: 50 })
                })
                .eq("id", session.user.id);
            }
          } catch (error) {
            console.error("Avatar upload error:", error);
            // Continue with redirect even if avatar fails
          }
        }

        toast({
          title: "Welcome to Daily Moves!",
          description: "Your account has been created successfully.",
        });
        navigate(needsOnboarding ? "/portal/onboarding" : "/portal", { replace: true });
      }
    };

    uploadAvatarAndRedirect();
  }, [isAuthenticated, signupAttempted, needsOnboarding, navigate, toast, avatarFile]);

  // If already authenticated on page load, redirect
  useEffect(() => {
    if (isAuthenticated && !signupAttempted) {
      navigate(needsOnboarding ? "/portal/onboarding" : "/portal", { replace: true });
    }
  }, [isAuthenticated, signupAttempted, needsOnboarding, navigate]);

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image under 5MB.",
        variant: "destructive",
      });
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !email || !password) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure your passwords match.",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Password too short",
        description: "Password must be at least 6 characters.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await signup(email, password, fullName);
      setSignupAttempted(true);
      // Don't navigate here - let useEffect handle it when auth state updates
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Please try again later.";
      toast({
        title: "Signup failed",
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
              Create Account
            </Headline>
            <p className="text-muted-foreground mt-2">
              Join the Daily Moves training community
            </p>
          </div>

          <GlassCard padding="lg" className="bg-card/95">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Profile Photo Upload */}
              <div className="flex flex-col items-center mb-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-border">
                    {avatarPreview ? (
                      <img 
                        src={avatarPreview} 
                        alt="Profile preview" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-10 h-10 text-muted-foreground" />
                    )}
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarSelect}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    className="absolute bottom-0 right-0 w-7 h-7 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:scale-110 transition-transform disabled:opacity-50"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Add a profile photo (optional)
                </p>
              </div>

              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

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

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Signup Button */}
              <AthleticButton
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create Account"
                )}
              </AthleticButton>

              {/* Login Link */}
              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/portal/login" className="text-primary hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </form>
          </GlassCard>
        </div>
      </main>
    </div>
  );
}
