import { useAdminNotificationSettings, type NotificationType, type AppRole } from "@/hooks/useAdminNotificationSettings";
import { useAppSettings } from "@/hooks/useAppSettings";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Bell, Smartphone, Upload, Loader2, Send } from "lucide-react";
import WebhookConfigCard from "@/components/portal/WebhookConfigCard";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const ROLE_LABELS: Record<AppRole, string> = {
  free: "Free",
  user: "Athlete",
  coach: "Trainer / Coach",
  member: "1-on-1 Coaching",
  admin: "Admin",
};

const NOTIFICATION_LABELS: Record<NotificationType, string> = {
  daily_goals: "Daily Goals",
  weekly_goals: "Weekly Goals",
  monthly_goals: "Monthly Progress",
  yearly_goals: "Yearly Vision",
  meeting_reminder: "Meeting Reminder",
  new_message: "New Message",
};

const ROLES: AppRole[] = ["free", "user", "coach", "member", "admin"];
const NOTIFICATION_TYPES: NotificationType[] = ["daily_goals", "weekly_goals", "monthly_goals", "yearly_goals", "meeting_reminder", "new_message"];

export default function AdminSettingsPage() {
  const { settings, isLoading, toggleSetting } = useAdminNotificationSettings();
  const { user } = useAuth();
  const { settings: appSettings, isLoading: appSettingsLoading, updateSetting, uploadIcon } = useAppSettings();

  const [pwaName, setPwaName] = useState("");
  const [pwaShortName, setPwaShortName] = useState("");
  const [iconPreview, setIconPreview] = useState<string>("");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!appSettingsLoading && appSettings) {
      setPwaName(appSettings.pwa_name || "");
      setPwaShortName(appSettings.pwa_short_name || "");
      setIconPreview(appSettings.pwa_icon_url || "/favicon.png");
    }
  }, [appSettings, appSettingsLoading]);

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIconFile(file);
    setIconPreview(URL.createObjectURL(file));
  };

  const handleSavePwa = async () => {
    setSaving(true);
    try {
      let iconUrl = appSettings.pwa_icon_url || "/favicon.png";
      if (iconFile) {
        iconUrl = await uploadIcon(iconFile);
      }
      await Promise.all([
        updateSetting({ key: "pwa_name", value: pwaName }),
        updateSetting({ key: "pwa_short_name", value: pwaShortName }),
        updateSetting({ key: "pwa_icon_url", value: iconUrl }),
      ]);
      setIconFile(null);
      toast.success("PWA settings saved");
    } catch (err) {
      toast.error("Failed to save PWA settings");
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestPush = async () => {
    if (!user?.id) return;
    setSendingTest(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-push-notification", {
        body: {
          user_id: user.id,
          title: "🏀 Test Push",
          message: "If you see this, push notifications are working!",
          action_url: "/portal",
        },
      });
      if (error) throw error;
      const results = data?.results || [];
      const sent = results.filter((r: any) => r.status === "sent").length;
      if (sent > 0) {
        toast.success(`Push sent to ${sent} device(s)`);
      } else if (results.length === 0) {
        toast.warning("No push subscriptions found. Make sure you've enabled notifications on your device.");
      } else {
        toast.error("Push failed — check edge function logs");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to send test push");
    } finally {
      setSendingTest(false);
    }
  };

  const getEnabled = (role: AppRole, type: NotificationType): boolean => {
    const setting = settings.find((s) => s.role === role && s.notification_type === type);
    return setting?.enabled ?? true;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure app-wide settings</p>
      </div>

      {/* PWA Configuration */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-orange-500" />
            <CardTitle>App Configuration</CardTitle>
          </div>
          <CardDescription>
            Customize the app name and icon that appear when users install the PWA on their device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {appSettingsLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-20 w-20" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="pwa-name">App Name</Label>
                  <Input
                    id="pwa-name"
                    value={pwaName}
                    onChange={(e) => setPwaName(e.target.value)}
                    placeholder="Daily Moves"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pwa-short-name">Short Name</Label>
                  <Input
                    id="pwa-short-name"
                    value={pwaShortName}
                    onChange={(e) => setPwaShortName(e.target.value)}
                    placeholder="Daily Moves"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>App Icon</Label>
                <div className="flex items-center gap-4">
                  {iconPreview && (
                    <img
                      src={iconPreview}
                      alt="PWA Icon Preview"
                      className="w-16 h-16 rounded-lg border border-border object-cover"
                    />
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleIconChange}
                  />
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Icon
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Recommended: 512×512 PNG</p>
              </div>

              <Button onClick={handleSavePwa} disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save App Settings
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-orange-500" />
            <CardTitle>Notification Preferences by Role</CardTitle>
          </div>
          <CardDescription>
            Control which notification types are enabled for each role. Users can still disable notifications personally, but they won't receive types you disable here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[160px]">Role</TableHead>
                    {NOTIFICATION_TYPES.map((type) => (
                      <TableHead key={type} className="text-center min-w-[120px]">
                        {NOTIFICATION_LABELS[type]}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROLES.map((role) => (
                    <TableRow key={role}>
                      <TableCell className="font-medium">{ROLE_LABELS[role]}</TableCell>
                      {NOTIFICATION_TYPES.map((type) => (
                        <TableCell key={type} className="text-center">
                          <div className="flex justify-center">
                            <Switch
                              checked={getEnabled(role, type)}
                              onCheckedChange={(checked) =>
                                toggleSetting({ settingRole: role, notificationType: type, enabled: checked })
                              }
                            />
                          </div>
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      {/* Webhook Integration */}
      <WebhookConfigCard />

      {/* Send Test Push */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-primary" />
            <CardTitle>Send Test Push</CardTitle>
          </div>
          <CardDescription>
            Send a test push notification to your own devices to verify the full pipeline is working.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSendTestPush} disabled={sendingTest}>
            {sendingTest && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Send Test Notification
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
