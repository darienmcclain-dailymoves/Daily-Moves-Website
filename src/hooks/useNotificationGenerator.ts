import { useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "./useNotifications";
import { useNotificationPreferences } from "./useNotificationPreferences";
import { useAdminNotificationSettings } from "./useAdminNotificationSettings";
import { useAppointments } from "./useAppointments";
import { supabase } from "@/integrations/supabase/client";
import { startOfWeek, format, differenceInDays } from "date-fns";

export function useNotificationGenerator() {
  const { user, role } = useAuth();
  const { notifications, createNotification, isLoading: notificationsLoading } = useNotifications();
  const { preferences, isLoading: preferencesLoading } = useNotificationPreferences();
  const { appointments } = useAppointments();
  const { isNotificationEnabledForRole, isLoading: adminSettingsLoading } = useAdminNotificationSettings();
  const hasGenerated = useRef(false);

  useEffect(() => {
    // Wait for notifications and preferences to load before generating
    if (!user?.id || !preferences || notificationsLoading || preferencesLoading || adminSettingsLoading || hasGenerated.current) return;
    
    const generateNotifications = async () => {
      // Only generate once per session
      hasGenerated.current = true;

      const today = new Date();
      const todayStr = format(today, "yyyy-MM-dd");

      // Helper to check if notification already exists today
      const hasNotificationToday = (type: string) => {
        return notifications.some((n) => {
          const notifDate = format(new Date(n.created_at), "yyyy-MM-dd");
          return n.type === type && notifDate === todayStr;
        });
      };

      // 1. Daily Goals Reminder - fetch today's tasks
      if (preferences.daily_goals_reminder && isNotificationEnabledForRole(role || "free", "daily_goals") && !hasNotificationToday("daily_goals")) {
        try {
          const { data: entry } = await supabase
            .from("daily_entries")
            .select("id")
            .eq("user_id", user.id)
            .eq("entry_date", todayStr)
            .maybeSingle();

          if (entry) {
            const { data: tasks } = await supabase
              .from("daily_tasks")
              .select("id, is_completed")
              .eq("entry_id", entry.id);

            const incompleteTasks = tasks?.filter((t) => !t.is_completed) || [];
            if (incompleteTasks.length > 0) {
              createNotification({
                user_id: user.id,
                type: "daily_goals",
                title: "Complete Today's Goals",
                message: `You have ${incompleteTasks.length} incomplete task${incompleteTasks.length > 1 ? "s" : ""} for today.`,
                action_url: "/portal/targets/daily",
              });
            }
          }
        } catch (error) {
          console.error("Error checking daily tasks:", error);
        }
      }

      // 2. Weekly Goals Reminder (on Monday)
      const dayOfWeek = today.getDay();
      if (preferences.weekly_goals_reminder && isNotificationEnabledForRole(role || "free", "weekly_goals") && dayOfWeek === 1 && !hasNotificationToday("weekly_goals")) {
        try {
          const weekStart = startOfWeek(today, { weekStartsOn: 1 });
          const weekStartStr = format(weekStart, "yyyy-MM-dd");

          const { data: weeklyGoals } = await supabase
            .from("weekly_goals")
            .select("id, is_completed")
            .eq("user_id", user.id)
            .eq("week_start", weekStartStr);

          const incompleteWeekly = weeklyGoals?.filter((g) => !g.is_completed) || [];
          
          if (incompleteWeekly.length > 0 || !weeklyGoals?.length) {
            createNotification({
              user_id: user.id,
              type: "weekly_goals",
              title: "Weekly Check-in",
              message: !weeklyGoals?.length 
                ? "Set your weekly goals for this week!" 
                : `Review your ${incompleteWeekly.length} weekly goal${incompleteWeekly.length > 1 ? "s" : ""}.`,
              action_url: "/portal/targets/weekly",
            });
          }
        } catch (error) {
          console.error("Error checking weekly goals:", error);
        }
      }

      // 3. Monthly Goals Reminder (on the 1st)
      const dayOfMonth = today.getDate();
      if (preferences.monthly_goals_reminder && isNotificationEnabledForRole(role || "free", "monthly_goals") && dayOfMonth === 1 && !hasNotificationToday("monthly_goals")) {
        createNotification({
          user_id: user.id,
          type: "monthly_goals",
          title: "Monthly Progress Review",
          message: "Time to check in on your initiatives and monthly progress!",
          action_url: "/portal/targets/initiatives",
        });
      }

      // 4. Yearly Goals Reminder (January 1st)
      const month = today.getMonth();
      if (preferences.yearly_goals_reminder && isNotificationEnabledForRole(role || "free", "yearly_goals") && month === 0 && dayOfMonth === 1 && !hasNotificationToday("yearly_goals")) {
        try {
          const { data: yearlyGoals } = await supabase
            .from("vision_goals")
            .select("id, is_completed")
            .eq("user_id", user.id)
            .eq("year", today.getFullYear());

          const incompleteYearly = yearlyGoals?.filter((g) => !g.is_completed) || [];
          createNotification({
            user_id: user.id,
            type: "yearly_goals",
            title: "New Year Vision Check",
            message: incompleteYearly.length > 0 
              ? `Review your ${incompleteYearly.length} vision goal${incompleteYearly.length > 1 ? "s" : ""} for the year.`
              : "Set your vision goals for the new year!",
            action_url: "/portal/targets/yearly",
          });
        } catch (error) {
          console.error("Error checking yearly goals:", error);
        }
      }

      // 5. Meeting Reminder (only for member/admin)
      if (preferences.meeting_reminder && isNotificationEnabledForRole(role || "free", "meeting_reminder") && (role === "member" || role === "admin") && !hasNotificationToday("meeting_reminder")) {
        // Check if there's been a meeting-type appointment in the last 14 days
        const meetingTypes = ["meeting", "coaching", "session", "call"];
        const recentMeetings = appointments.filter((apt) => {
          const aptDate = new Date(apt.appointment_date);
          const daysDiff = differenceInDays(today, aptDate);
          const isMeetingType = meetingTypes.some((t) => 
            apt.appointment_type?.toLowerCase().includes(t) || 
            apt.title.toLowerCase().includes(t)
          );
          return isMeetingType && daysDiff >= 0 && daysDiff <= 14;
        });

        if (recentMeetings.length === 0) {
          createNotification({
            user_id: user.id,
            type: "meeting_reminder",
            title: "Schedule a Meeting",
            message: "It's been a while since your last coaching session. Book a meeting!",
            action_url: "/portal/calendar",
          });
        }
      }
    };

    generateNotifications();
  }, [user?.id, preferences, notifications, appointments, role, createNotification, notificationsLoading, preferencesLoading, adminSettingsLoading, isNotificationEnabledForRole]);
}
