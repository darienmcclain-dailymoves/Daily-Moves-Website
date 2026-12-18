import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useCallback } from "react";
import { useTrustPointAwarder } from "./useTrustPointAwarder";

interface Habit {
  id: string;
  name: string;
  goal: number;
  completedDays: boolean[];
}

export function useHabits(year: number, month: number) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { checkAndAwardTrustPoint } = useTrustPointAwarder();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const userId = user?.id;

  // Fetch habits with React Query
  const { data: habits = [], isLoading } = useQuery({
    queryKey: ["habits", userId, year, month],
    queryFn: async (): Promise<Habit[]> => {
      if (!userId) return [];

      // Fetch habits
      const { data: habitsData, error: habitsError } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

      if (habitsError) throw habitsError;

      if (!habitsData || habitsData.length === 0) {
        return [];
      }

      // Fetch completions for this month
      const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
      const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${daysInMonth}`;

      const { data: completionsData, error: completionsError } = await supabase
        .from("habit_completions")
        .select("*")
        .eq("user_id", userId)
        .gte("completed_date", startDate)
        .lte("completed_date", endDate);

      if (completionsError) throw completionsError;

      // Map completions to habits
      const habitsWithCompletions: Habit[] = habitsData.map((habit) => {
        const completedDays = Array(31).fill(false);

        completionsData
          ?.filter((c) => c.habit_id === habit.id)
          .forEach((completion) => {
            // Parse date string directly to avoid timezone conversion issues
            // completed_date format is "YYYY-MM-DD"
            const dateParts = completion.completed_date.split('-');
            const day = parseInt(dateParts[2], 10);
            completedDays[day - 1] = true;
          });

        return {
          id: habit.id,
          name: habit.name,
          goal: daysInMonth,
          completedDays,
        };
      });

      return habitsWithCompletions;
    },
    enabled: !!userId,
  });

  // Real-time subscription to invalidate cache
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`habits-realtime-${userId}-${year}-${month}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "habits",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["habits", userId, year, month] });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "habit_completions",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["habits", userId, year, month] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, year, month, queryClient]);

  // Add habit mutation
  const addHabitMutation = useMutation({
    mutationFn: async (name: string) => {
      if (!userId) throw new Error("No user");

      const { data, error } = await supabase
        .from("habits")
        .insert({
          user_id: userId,
          name: name.trim(),
          goal: 30,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits", userId, year, month] });
    },
    onError: (error) => {
      console.error("Error adding habit:", error);
      toast({
        title: "Error",
        description: "Failed to add habit",
        variant: "destructive",
      });
    },
  });

  // Remove habit mutation
  const removeHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      if (!userId) throw new Error("No user");

      const { error } = await supabase
        .from("habits")
        .delete()
        .eq("id", habitId)
        .eq("user_id", userId);

      if (error) throw error;
      return habitId;
    },
    onMutate: async (habitId) => {
      await queryClient.cancelQueries({ queryKey: ["habits", userId, year, month] });
      const previousHabits = queryClient.getQueryData<Habit[]>(["habits", userId, year, month]);
      queryClient.setQueryData<Habit[]>(["habits", userId, year, month], (old) =>
        old?.filter((h) => h.id !== habitId) || []
      );
      return { previousHabits };
    },
    onError: (error, _, context) => {
      console.error("Error removing habit:", error);
      if (context?.previousHabits) {
        queryClient.setQueryData(["habits", userId, year, month], context.previousHabits);
      }
      toast({
        title: "Error",
        description: "Failed to remove habit",
        variant: "destructive",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["habits", userId, year, month] });
    },
  });

  // Toggle day mutation with optimistic updates
  const toggleDayMutation = useMutation({
    mutationFn: async ({
      habitId,
      dayIndex,
      targetYear,
      targetMonth,
    }: {
      habitId: string;
      dayIndex: number;
      targetYear?: number;
      targetMonth?: number;
    }) => {
      if (!userId) throw new Error("No user");

      // Use target year/month if provided, otherwise default to current hook's year/month
      const effectiveYear = targetYear ?? year;
      const effectiveMonth = targetMonth ?? month;

      // Build the completed date from the effective year/month
      const completedDate = `${effectiveYear}-${String(effectiveMonth + 1).padStart(2, "0")}-${String(dayIndex + 1).padStart(2, "0")}`;

      // Validate it's today - users can only update habits for the current day
      // Use local timezone (not UTC) to match user's calendar view
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (completedDate !== todayStr) {
        throw new Error("Can only update habits for the current day");
      }

      // Check if this day is already completed by querying the database
      const { data: existingCompletion } = await supabase
        .from("habit_completions")
        .select("id")
        .eq("habit_id", habitId)
        .eq("completed_date", completedDate)
        .eq("user_id", userId)
        .maybeSingle();

      const isCompleted = !!existingCompletion;

      if (isCompleted) {
        // Remove completion
        const { error } = await supabase
          .from("habit_completions")
          .delete()
          .eq("habit_id", habitId)
          .eq("completed_date", completedDate)
          .eq("user_id", userId);

        if (error) throw error;
      } else {
        // Add completion - use upsert to handle duplicates gracefully
        const { error } = await supabase.from("habit_completions").upsert(
          {
            habit_id: habitId,
            user_id: userId,
            completed_date: completedDate,
          },
          {
            onConflict: "habit_id,completed_date",
            ignoreDuplicates: true,
          }
        );

        if (error) throw error;
      }

      // Run trust point check in background (non-blocking)
      const userIdForTrust = userId;
      setTimeout(async () => {
        try {
          const { data: allHabitsData } = await supabase
            .from("habits")
            .select("id")
            .eq("user_id", userIdForTrust);
          
          if (allHabitsData && allHabitsData.length > 0) {
            const habitIds = allHabitsData.map(h => h.id);
            const { data: completionsForDate } = await supabase
              .from("habit_completions")
              .select("habit_id")
              .eq("user_id", userIdForTrust)
              .eq("completed_date", completedDate)
              .in("habit_id", habitIds);
            
            const completedCount = completionsForDate?.length ?? 0;
            const allComplete = completedCount >= allHabitsData.length;
            
            checkAndAwardTrustPoint(completedDate, allComplete);
          }
        } catch (e) {
          console.error("Background trust point check failed:", e);
        }
      }, 0);

      return { habitId, dayIndex, wasCompleted: isCompleted, effectiveYear, effectiveMonth };
    },
    onMutate: async ({ habitId, dayIndex, targetYear, targetMonth }) => {
      const effectiveYear = targetYear ?? year;
      const effectiveMonth = targetMonth ?? month;
      
      // Cancel queries for the target month
      await queryClient.cancelQueries({ queryKey: ["habits", userId, effectiveYear, effectiveMonth] });
      
      // Get previous data for the target month
      const previousHabits = queryClient.getQueryData<Habit[]>(["habits", userId, effectiveYear, effectiveMonth]);

      // Always do optimistic update for the target month (cross-month support)
      if (previousHabits) {
        queryClient.setQueryData<Habit[]>(["habits", userId, effectiveYear, effectiveMonth], (old) =>
          old?.map((h) =>
            h.id === habitId
              ? {
                  ...h,
                  completedDays: h.completedDays.map((c, i) =>
                    i === dayIndex ? !c : c
                  ),
                }
              : h
          ) || []
        );
      }

      return { previousHabits, effectiveYear, effectiveMonth };
    },
    onError: (error, _, context) => {
      console.error("Error toggling day:", error);
      // Rollback using the stored effectiveYear/effectiveMonth from context
      if (context?.previousHabits && context.effectiveYear !== undefined && context.effectiveMonth !== undefined) {
        queryClient.setQueryData(["habits", userId, context.effectiveYear, context.effectiveMonth], context.previousHabits);
      }
      toast({
        title: "Error",
        description: "Failed to update progress",
        variant: "destructive",
      });
    },
    onSettled: (data) => {
      // Invalidate both the hook's year/month and the target year/month if different
      queryClient.invalidateQueries({ queryKey: ["habits", userId, year, month] });
      if (data && (data.effectiveYear !== year || data.effectiveMonth !== month)) {
        queryClient.invalidateQueries({ queryKey: ["habits", userId, data.effectiveYear, data.effectiveMonth] });
      }
    },
  });

  // Wrapper functions to match existing API
  const addHabit = async (name: string): Promise<Habit | null> => {
    try {
      const data = await addHabitMutation.mutateAsync(name);
      return {
        id: data.id,
        name: data.name,
        goal: data.goal,
        completedDays: Array(31).fill(false),
      };
    } catch {
      return null;
    }
  };

  const removeHabit = async (habitId: string): Promise<boolean> => {
    try {
      await removeHabitMutation.mutateAsync(habitId);
      return true;
    } catch {
      return false;
    }
  };

  const toggleDay = (habitId: string, dayIndex: number, targetYear?: number, targetMonth?: number) => {
    toggleDayMutation.mutate({ habitId, dayIndex, targetYear, targetMonth });
  };

  return {
    habits,
    isLoading,
    addHabit,
    removeHabit,
    toggleDay,
    refetch: () => queryClient.invalidateQueries({ queryKey: ["habits", userId, year, month] }),
  };
}
