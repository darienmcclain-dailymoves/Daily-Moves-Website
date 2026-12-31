import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { User, Activity, AtSign, FileText, Loader2 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
 import fullLogo from "@/assets/logos/full-logo-new.png";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Auto-fill from existing user data
  const nameParts = user?.full_name?.split(' ') || [];
  const [firstName, setFirstName] = useState(nameParts[0] || "");
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' ') || "");
  const [sport, setSport] = useState(user?.sport || "");
  const [handle, setHandle] = useState(user?.handle || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [handleError, setHandleError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingHandle, setIsCheckingHandle] = useState(false);

  // Update state when user data loads
  useEffect(() => {
    if (user) {
      const parts = user.full_name?.split(' ') || [];
      if (parts[0] && !firstName) setFirstName(parts[0]);
      if (parts.slice(1).join(' ') && !lastName) setLastName(parts.slice(1).join(' '));
      if (user.sport && !sport) setSport(user.sport);
      if (user.bio && !bio) setBio(user.bio);
      if (user.handle && !handle) setHandle(user.handle);
    }
  }, [user]);

  // Handle validation - alphanumeric and underscores only
  const validateHandle = (value: string): string => {
    const cleaned = value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
    if (cleaned.length === 0) return "";
    if (cleaned.length < 3) return "Handle must be at least 3 characters";
    if (cleaned.length > 20) return "Handle must be 20 characters or less";
    return "";
  };

  // Clean handle input
  const handleHandleChange = (value: string) => {
    // Remove @ if user types it, and clean invalid characters
    const cleaned = value.replace(/^@/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
    setHandle(cleaned);
    setHandleError(validateHandle(cleaned));
  };

  // Check handle availability
  const checkHandleAvailable = async (handleValue: string): Promise<boolean> => {
    if (!handleValue || handleValue.length < 3) return false;
    
    setIsCheckingHandle(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('handle', handleValue)
        .neq('id', user?.id || '')
        .maybeSingle();
      
      if (error) {
        console.error("Error checking handle:", error);
        return false;
      }
      
      return !data; // Available if no data returned
    } finally {
      setIsCheckingHandle(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!firstName.trim() || !lastName.trim()) {
      toast({
        title: "Required fields",
        description: "Please enter your first and last name.",
        variant: "destructive",
      });
      return;
    }

    if (!sport.trim()) {
      toast({
        title: "Required field",
        description: "Please enter your sport or activity.",
        variant: "destructive",
      });
      return;
    }

    if (!handle.trim() || handle.length < 3) {
      toast({
        title: "Required field",
        description: "Please enter a handle with at least 3 characters.",
        variant: "destructive",
      });
      return;
    }

    const validation = validateHandle(handle);
    if (validation) {
      setHandleError(validation);
      return;
    }

    setIsLoading(true);
    
    try {
      // Check handle availability
      const isAvailable = await checkHandleAvailable(handle);
      if (!isAvailable) {
        setHandleError("This handle is already taken");
        setIsLoading(false);
        return;
      }

      const fullName = `${firstName.trim()} ${lastName.trim()}`;
      const success = await updateProfile({
        full_name: fullName,
        sport: sport.trim(),
        handle: handle.toLowerCase(),
        bio: bio.trim() || undefined,
      });

      if (success) {
        toast({
          title: "Profile complete!",
          description: "Welcome to Daily Moves.",
        });
        navigate(isMobile ? "/portal/install-tutorial" : "/portal", { replace: true });
      } else {
        throw new Error("Failed to update profile");
      }
    } catch (error) {
      console.error("Onboarding error:", error);
      toast({
        title: "Error",
        description: "Failed to save your profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="p-4 flex justify-center">
         <img src={fullLogo} alt="Daily Moves" className="h-12" />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Headline as="h1" size="lg" className="mb-2">
              Complete Your Profile
            </Headline>
            <p className="text-muted-foreground">
              Tell us a bit about yourself to get started
            </p>
          </div>

          <GlassCard padding="lg">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    First Name
                  </Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    maxLength={50}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    maxLength={50}
                    required
                  />
                </div>
              </div>

              {/* Sport Field */}
              <div className="space-y-2">
                <Label htmlFor="sport" className="flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Sport or Activity
                </Label>
                <Input
                  id="sport"
                  type="text"
                  placeholder="e.g. Basketball, Running, Soccer"
                  value={sport}
                  onChange={(e) => setSport(e.target.value)}
                  maxLength={100}
                  required
                />
              </div>

              {/* Handle Field */}
              <div className="space-y-2">
                <Label htmlFor="handle" className="flex items-center gap-2">
                  <AtSign className="w-4 h-4" />
                  Public Handle
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                  <Input
                    id="handle"
                    type="text"
                    placeholder="username"
                    value={handle}
                    onChange={(e) => handleHandleChange(e.target.value)}
                    className="pl-8"
                    maxLength={20}
                    required
                  />
                  {isCheckingHandle && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
                  )}
                </div>
                {handleError && (
                  <p className="text-sm text-destructive">{handleError}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  This will be your public identity in the community
                </p>
              </div>

              {/* Bio Field */}
              <div className="space-y-2">
                <Label htmlFor="bio" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Bio
                  <span className="text-muted-foreground text-xs">(optional)</span>
                </Label>
                <Textarea
                  id="bio"
                  placeholder="Tell us about yourself, your goals, or your journey..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={500}
                  rows={3}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isLoading || isCheckingHandle}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Get Started"
                )}
              </Button>
            </form>
          </GlassCard>
        </div>
      </main>
    </div>
  );
}
