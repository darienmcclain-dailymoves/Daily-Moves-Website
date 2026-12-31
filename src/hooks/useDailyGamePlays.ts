import { useCallback, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSkillPointAwarder } from "./useSkillPointAwarder";

export function useDailyGamePlays() {
  const { user } = useAuth();
  const { awardPoints } = useSkillPointAwarder();
  
  // Use ref to always access current user value (prevents stale closure)
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const recordGamePlay = useCallback(async (gameType: string = "speedtest"): Promise<{
    playCount: number;
    pointsAwarded: boolean;
  }> => {
    const currentUser = userRef.current; // Always get latest user
    console.log("recordGamePlay called:", { gameType, userId: currentUser?.id });
    
    if (!currentUser) {
      console.warn("recordGamePlay: No user found, skipping");
      return { playCount: 0, pointsAwarded: false };
    }

    // Use local timezone (not UTC) to match user's calendar
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    try {
      // First, try to get existing log for today
      const { data: existing, error: fetchError } = await supabase
        .from("game_play_logs")
        .select("*")
        .eq("user_id", currentUser.id)
        .eq("game_type", gameType)
        .eq("play_date", today)
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      let newPlayCount: number;
      let shouldAwardPoints = false;

      if (existing) {
        // Update existing log
        newPlayCount = existing.play_count + 1;

        // Check if we should award points (exactly 5 plays and not already awarded)
        if (newPlayCount === 5 && !existing.points_awarded_at) {
          shouldAwardPoints = true;
        }

        const { error: updateError } = await supabase
          .from("game_play_logs")
          .update({
            play_count: newPlayCount,
            points_awarded_at: shouldAwardPoints ? new Date().toISOString() : existing.points_awarded_at,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id);

        if (updateError) throw updateError;
      } else {
        // Insert new log
        newPlayCount = 1;

        const { error: insertError } = await supabase
          .from("game_play_logs")
          .insert({
            user_id: currentUser.id,
            game_type: gameType,
            play_date: today,
            play_count: 1,
          });

        if (insertError) throw insertError;
      }

      // Award 5 Reflex points if we hit exactly 5 plays
      if (shouldAwardPoints) {
        await awardPoints(
          "reflex",
          5,
          true,
          "⚡ +5 Reflex Points! 5 games played today!"
        );
      }

      console.log("recordGamePlay success:", { newPlayCount, shouldAwardPoints });
      return { playCount: newPlayCount, pointsAwarded: shouldAwardPoints };
    } catch (error) {
      console.error("Error recording game play:", error);
      return { playCount: 0, pointsAwarded: false };
    }
  }, [awardPoints]); // Remove 'user' from dependencies since we use ref

  const getTodayPlayCount = useCallback(async (gameType: string = "speedtest"): Promise<number> => {
    const currentUser = userRef.current;
    if (!currentUser) return 0;

    // Use local timezone (not UTC) to match user's calendar
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    try {
      const { data, error } = await supabase
        .from("game_play_logs")
        .select("play_count")
        .eq("user_id", currentUser.id)
        .eq("game_type", gameType)
        .eq("play_date", today)
        .maybeSingle();

      if (error) throw error;

      return data?.play_count || 0;
    } catch (error) {
      console.error("Error getting today's play count:", error);
      return 0;
    }
  }, []); // No dependencies - uses ref

  const getTodayPointsAwarded = useCallback(async (gameType: string = "speedtest"): Promise<boolean> => {
    const currentUser = userRef.current;
    if (!currentUser) return false;

    // Use local timezone (not UTC) to match user's calendar
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    try {
      const { data, error } = await supabase
        .from("game_play_logs")
        .select("points_awarded_at")
        .eq("user_id", currentUser.id)
        .eq("game_type", gameType)
        .eq("play_date", today)
        .maybeSingle();

      if (error) throw error;

      return !!data?.points_awarded_at;
    } catch (error) {
      console.error("Error checking today's points awarded:", error);
      return false;
    }
  }, []); // No dependencies - uses ref

  return { recordGamePlay, getTodayPlayCount, getTodayPointsAwarded };
}
