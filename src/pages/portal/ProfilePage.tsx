import { useState, useRef, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription, PLAN_DETAILS } from "@/hooks/useSubscription";
import { supabase } from "@/integrations/supabase/client";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useNotificationPreferences } from "@/hooks/useNotificationPreferences";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AvatarCropDialog } from "@/components/portal/AvatarCropDialog";
import { User, Camera, Loader2, Bell, ChevronDown, CreditCard, Crown, ExternalLink, BellRing, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useBrowserNotifications } from "@/hooks/useBrowserNotifications";
import { usePushSubscription } from "@/hooks/usePushSubscription";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const { user, role, updateProfile } = useAuth();
  const { 
    subscribed, 
    subscriptionRole, 
    subscriptionEnd, 
    cancelAtPeriodEnd, 
    openCustomerPortal, 
    isLoading: isSubscriptionLoading 
  } = useSubscription();
  const { toast } = useToast();
  const { preferences, updatePreferences, isUpdating } = useNotificationPreferences();
  const { permission: browserPermission, isSupported: browserNotifSupported, requestPermission } = useBrowserNotifications();
  const { subscribe: subscribePush } = usePushSubscription();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [lastSignIn, setLastSignIn] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [subscriptionOpen, setSubscriptionOpen] = useState(false);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [isPortalLoading, setIsPortalLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    full_name: user?.full_name || "",
    handle: user?.handle || "",
    sport: user?.sport || "",
    bio: user?.bio || "",
  });

  // Parse avatar crop settings from user data
  const avatarCrop = useMemo(() => {
    if (user?.avatar_crop) {
      try {
        return JSON.parse(user.avatar_crop) as { zoom: number; x: number; y: number };
      } catch {
        return { zoom: 1, x: 50, y: 50 };
      }
    }
    return { zoom: 1, x: 50, y: 50 };
  }, [user?.avatar_crop]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.last_sign_in_at) {
        setLastSignIn(session.user.last_sign_in_at);
      }
    });
    // Auto-register push if permission already granted
    if (browserNotifSupported && browserPermission === "granted") {
      subscribePush();
    }
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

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

    setIsUploading(true);

    try {
      // Upload to storage
      const fileExt = file.name.split(".").pop();
      const filePath = `${user.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      // Add cache buster to force refresh
      const urlWithCacheBuster = `${publicUrl}?t=${Date.now()}`;

      // Update profile with new avatar and reset crop settings
      const success = await updateProfile({ 
        avatar_url: urlWithCacheBuster,
        avatar_crop: JSON.stringify({ zoom: 1, x: 50, y: 50 })
      });

      if (success) {
        toast({
          title: "Profile photo updated!",
          description: "Your new photo has been saved. Click on it to adjust the crop.",
        });
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const success = await updateProfile(formData);
      if (success) {
        toast({
          title: "Profile updated",
          description: "Your profile has been saved successfully.",
        });
      }
    } catch {
      toast({
        title: "Update failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreferenceChange = (key: string, value: boolean) => {
    updatePreferences({ [key]: value });
  };

  const handleCropSave = async (crop: { zoom: number; x: number; y: number }) => {
    const success = await updateProfile({ avatar_crop: JSON.stringify(crop) });
    if (success) {
      toast({
        title: "Photo adjusted",
        description: "Your profile photo has been updated.",
      });
    }
  };

  const handleAvatarClick = () => {
    if (user?.avatar_url) {
      setCropDialogOpen(true);
    }
  };

  const handleManageSubscription = async () => {
    setIsPortalLoading(true);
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
      setIsPortalLoading(false);
    }
  };

  // Get current plan details - fall back to database role for manually assigned roles
  const currentPlan = (subscriptionRole 
    ? PLAN_DETAILS[subscriptionRole as keyof typeof PLAN_DETAILS] 
    : (role && role !== "free" ? PLAN_DETAILS[role as keyof typeof PLAN_DETAILS] : PLAN_DETAILS.free)) ?? PLAN_DETAILS.free;

  // Show meeting reminder toggle only for member/admin/coach
  const showMeetingReminder = role === "member" || role === "admin" || role === "coach";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Headline as="h1" size="xl">
        My Profile
      </Headline>

      {/* Avatar Section */}
      <GlassCard padding="lg">
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div 
                className={cn(
                  "w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden transition-all duration-200",
                  user?.avatar_url && "cursor-pointer hover:ring-2 hover:ring-primary/50"
                )}
                onClick={handleAvatarClick}
                title={user?.avatar_url ? "Click to adjust crop" : undefined}
              >
                {user?.avatar_url ? (
                  <div
                    className="w-full h-full"
                    style={{
                      backgroundImage: `url(${user.avatar_url})`,
                      backgroundSize: `${avatarCrop.zoom * 100}%`,
                      backgroundPosition: `${avatarCrop.x}% ${avatarCrop.y}%`,
                      backgroundRepeat: "no-repeat",
                    }}
                  />
                ) : (
                  <User className="w-12 h-12 text-primary" />
                )}
                {isUploading && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:scale-110 transition-transform disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {user?.avatar_url && (
              <p className="text-xs text-muted-foreground mt-2">Click photo to adjust</p>
            )}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user?.full_name}</h2>
            <p className="text-muted-foreground">{user?.email}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Member since {new Date(user?.created_at || "").toLocaleDateString()}
            </p>
            {lastSignIn && (
              <p className="text-sm text-muted-foreground">
                Last sign-in: {new Date(lastSignIn).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Subscription Section */}
      <GlassCard padding="lg">
        <Collapsible open={subscriptionOpen} onOpenChange={setSubscriptionOpen}>
          <CollapsibleTrigger asChild>
            <button className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-primary" />
                <Headline as="h2" size="md">
                  Subscription
                </Headline>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform duration-200",
                subscriptionOpen && "rotate-180"
              )} />
            </button>
          </CollapsibleTrigger>

          <CollapsibleContent className="mt-6">
            <div className="space-y-4">
              {/* Current Plan */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Crown className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold flex items-center gap-2">
                      {currentPlan.name} Plan
                      <Badge variant="outline" className="text-xs">
                        {subscribed || (role && role !== "free") ? "Active" : "Free"}
                      </Badge>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {subscribed 
                        ? `$${currentPlan.price}/month`
                        : "No active subscription"
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Subscription Details */}
              {subscribed && subscriptionEnd && (
                <div className="text-sm text-muted-foreground">
                  <p>
                    {cancelAtPeriodEnd 
                      ? `Cancels on ${new Date(subscriptionEnd).toLocaleDateString()}`
                      : `Renews on ${new Date(subscriptionEnd).toLocaleDateString()}`
                    }
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-2">
                {subscribed ? (
                  <AthleticButton
                    variant="outline"
                    onClick={handleManageSubscription}
                    disabled={isPortalLoading}
                  >
                    {isPortalLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <ExternalLink className="w-4 h-4 mr-2" />
                    )}
                    Manage Subscription
                  </AthleticButton>
                ) : (
                  <Link to="/portal/upgrade">
                    <AthleticButton>
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade Plan
                    </AthleticButton>
                  </Link>
                )}
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </GlassCard>

      {/* Avatar Crop Dialog */}
      {user?.avatar_url && (
        <AvatarCropDialog
          open={cropDialogOpen}
          onOpenChange={setCropDialogOpen}
          imageUrl={user.avatar_url}
          initialCrop={avatarCrop}
          onSave={handleCropSave}
        />
      )}

      {/* Notification Preferences */}
      <GlassCard padding="lg">
        <Collapsible open={notificationsOpen} onOpenChange={setNotificationsOpen}>
          <CollapsibleTrigger asChild>
            <button className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-primary" />
                <Headline as="h2" size="md">
                  Notification Preferences
                </Headline>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform duration-200",
                notificationsOpen && "rotate-180"
              )} />
            </button>
          </CollapsibleTrigger>

          <CollapsibleContent className="mt-6">
            <div className="space-y-4">
              {/* Browser Notification Permission Banner */}
              {browserNotifSupported && browserPermission === "default" && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <BellRing className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">Enable browser notifications</p>
                    <p className="text-xs text-muted-foreground">Get alerts even when you're not looking at the app.</p>
                  </div>
                   <Button size="sm" onClick={async () => {
                     const result = await requestPermission();
                     if (result === "granted") {
                       await subscribePush();
                     }
                   }}>
                     Enable
                   </Button>
                </div>
              )}
              {browserNotifSupported && browserPermission === "granted" && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                  <p className="text-sm text-green-600 dark:text-green-400">Browser notifications are enabled</p>
                </div>
              )}
              {browserNotifSupported && browserPermission === "denied" && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0" />
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">
                    Browser notifications are blocked. To re-enable, update your browser or device settings.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-sm">Daily Goals Reminder</p>
                  <p className="text-xs text-muted-foreground">Get reminded to complete daily tasks</p>
                </div>
                <Switch
                  checked={preferences?.daily_goals_reminder ?? true}
                  onCheckedChange={(checked) => handlePreferenceChange("daily_goals_reminder", checked)}
                  disabled={isUpdating}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-t border-border/50">
                <div>
                  <p className="font-medium text-sm">Weekly Goals Reminder</p>
                  <p className="text-xs text-muted-foreground">Weekly check-in on your goals</p>
                </div>
                <Switch
                  checked={preferences?.weekly_goals_reminder ?? true}
                  onCheckedChange={(checked) => handlePreferenceChange("weekly_goals_reminder", checked)}
                  disabled={isUpdating}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-t border-border/50">
                <div>
                  <p className="font-medium text-sm">Monthly Progress Reminder</p>
                  <p className="text-xs text-muted-foreground">Review your initiatives monthly</p>
                </div>
                <Switch
                  checked={preferences?.monthly_goals_reminder ?? true}
                  onCheckedChange={(checked) => handlePreferenceChange("monthly_goals_reminder", checked)}
                  disabled={isUpdating}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-t border-border/50">
                <div>
                  <p className="font-medium text-sm">Yearly Vision Reminder</p>
                  <p className="text-xs text-muted-foreground">Annual vision goals check-in</p>
                </div>
                <Switch
                  checked={preferences?.yearly_goals_reminder ?? true}
                  onCheckedChange={(checked) => handlePreferenceChange("yearly_goals_reminder", checked)}
                  disabled={isUpdating}
                />
              </div>

              {showMeetingReminder && (
                <div className="flex items-center justify-between py-2 border-t border-border/50">
                  <div>
                    <p className="font-medium text-sm">Meeting Reminder</p>
                    <p className="text-xs text-muted-foreground">Remind to schedule coach meetings</p>
                  </div>
                  <Switch
                    checked={preferences?.meeting_reminder ?? true}
                    onCheckedChange={(checked) => handlePreferenceChange("meeting_reminder", checked)}
                    disabled={isUpdating}
                  />
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </GlassCard>

      {/* Profile Form */}
      <GlassCard padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="handle">Handle</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
              <Input
                id="handle"
                className="pl-7"
                placeholder="username"
                value={formData.handle}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  handle: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
                })}
                disabled={isLoading}
                maxLength={20}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Your unique community identity (letters, numbers, underscores only)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sport">Sport / Activity</Label>
            <Input
              id="sport"
              placeholder="e.g., Track & Field, Soccer, Basketball"
              value={formData.sport}
              onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell us about yourself..."
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              disabled={isLoading}
              rows={4}
            />
          </div>

          <AthleticButton type="submit" disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </AthleticButton>
        </form>
      </GlassCard>
    </div>
  );
}
