import { useCallback, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSkillPointAwarder } from "./useSkillPointAwarder";

export function usePhysicalExercises() {
  const { user } = useAuth();
  const { awardPoints } = useSkillPointAwarder();
  
  // Use ref to always access current user value (prevents stale closure)
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const recordPhysicalExercise = useCallback(async (
    routineType: string,
    routineName: string
  ): Promise<{ pointsAwarded: boolean }> => {
    const currentUser = userRef.current;
    console.log("recordPhysicalExercise called:", { routineType, routineName, userId: currentUser?.id });
    
    if (!currentUser) {
      console.warn("recordPhysicalExercise: No user found, skipping");
      return { pointsAwarded: false };
    }

    // Use local timezone (not UTC) to match user's calendar
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    try {
      // Check if we already have a log for today with points awarded
      const { data: existing, error: fetchError } = await supabase
        .from("physical_exercise_logs")
        .select("*")
        .eq("user_id", currentUser.id)
        .eq("exercise_date", today)
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      let shouldAwardPoints = false;

      if (existing) {
        // Update existing log with new routine info, but don't re-award points
        const { error: updateError } = await supabase
          .from("physical_exercise_logs")
          .update({
            routine_type: routineType,
            routine_name: routineName,
          })
          .eq("id", existing.id);

        if (updateError) throw updateError;
      } else {
        // Insert new log and award points (first completion of the day)
        shouldAwardPoints = true;

        const { error: insertError } = await supabase
          .from("physical_exercise_logs")
          .insert({
            user_id: currentUser.id,
            exercise_date: today,
            routine_type: routineType,
            routine_name: routineName,
            points_awarded_at: new Date().toISOString(),
          });

        if (insertError) throw insertError;
      }

      // Award 5 Strength points on first daily completion
      if (shouldAwardPoints) {
        await awardPoints(
          "strength",
          5,
          true,
          "💪 +5 Strength Points! Physical exercise completed!"
        );
      }

      console.log("recordPhysicalExercise success:", { shouldAwardPoints });
      return { pointsAwarded: shouldAwardPoints };
    } catch (error) {
      console.error("Error recording physical exercise:", error);
      return { pointsAwarded: false };
    }
  }, [awardPoints]);

  const getTodayPointsAwarded = useCallback(async (): Promise<boolean> => {
    const currentUser = userRef.current;
    if (!currentUser) return false;

    // Use local timezone (not UTC) to match user's calendar
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    try {
      const { data, error } = await supabase
        .from("physical_exercise_logs")
        .select("points_awarded_at")
        .eq("user_id", currentUser.id)
        .eq("exercise_date", today)
        .maybeSingle();

      if (error) throw error;

      return !!data?.points_awarded_at;
    } catch (error) {
      console.error("Error checking today's physical exercise points awarded:", error);
      return false;
    }
  }, []);

  return { recordPhysicalExercise, getTodayPointsAwarded };
}
