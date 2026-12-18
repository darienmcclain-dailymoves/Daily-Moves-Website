import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type NotificationType = "daily_goals" | "weekly_goals" | "monthly_goals" | "yearly_goals" | "meeting_reminder" | "new_message";
export type AppRole = "free" | "user" | "member" | "coach" | "admin";

interface AdminNotificationSetting {
  id: string;
  role: AppRole;
  notification_type: NotificationType;
  enabled: boolean;
}

export function useAdminNotificationSettings() {
  const queryClient = useQueryClient();
  const { role } = useAuth();

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ["admin-notification-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admin_notification_settings")
        .select("*");
      if (error) throw error;
      return data as AdminNotificationSetting[];
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ settingRole, notificationType, enabled }: { settingRole: AppRole; notificationType: NotificationType; enabled: boolean }) => {
      const { error } = await supabase
        .from("admin_notification_settings")
        .update({ enabled })
        .eq("role", settingRole)
        .eq("notification_type", notificationType);
      if (error) throw error;
    },
    onMutate: async ({ settingRole, notificationType, enabled }) => {
      await queryClient.cancelQueries({ queryKey: ["admin-notification-settings"] });
      const previous = queryClient.getQueryData<AdminNotificationSetting[]>(["admin-notification-settings"]);
      queryClient.setQueryData<AdminNotificationSetting[]>(["admin-notification-settings"], (old) =>
        old?.map((s) =>
          s.role === settingRole && s.notification_type === notificationType ? { ...s, enabled } : s
        )
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["admin-notification-settings"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-notification-settings"] });
    },
  });

  const isNotificationEnabledForRole = (checkRole: string, notificationType: string): boolean => {
    const setting = settings.find(
      (s) => s.role === checkRole && s.notification_type === notificationType
    );
    return setting?.enabled ?? true;
  };

  return {
    settings,
    isLoading,
    toggleSetting: toggleMutation.mutate,
    isNotificationEnabledForRole,
  };
}
