import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSkillPointAwarder } from "./useSkillPointAwarder";

export function useVideoCompletions() {
  const { user } = useAuth();
  const { awardPoints } = useSkillPointAwarder();

  const markVideoCompleted = async (videoId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      // Try to insert completion - unique constraint will prevent duplicates
      const { error } = await supabase
        .from("video_completions")
        .insert({
          user_id: user.id,
          video_id: videoId,
          points_awarded: true,
        });

      if (error) {
        // Check if it's a duplicate error (video already completed)
        if (error.code === "23505") {
          // Duplicate - already completed, don't award points again
          return false;
        }
        throw error;
      }

      // Award 5 Mentality points
      await awardPoints(
        "mentality",
        5,
        true,
        "🧠 +5 Mentality Points! Video completed!"
      );

      return true;
    } catch (error) {
      console.error("Error marking video as completed:", error);
      return false;
    }
  };

  const isVideoCompleted = async (videoId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase
        .from("video_completions")
        .select("id")
        .eq("user_id", user.id)
        .eq("video_id", videoId)
        .single();

      if (error && error.code !== "PGRST116") throw error;

      return !!data;
    } catch (error) {
      console.error("Error checking video completion:", error);
      return false;
    }
  };

  return { markVideoCompleted, isVideoCompleted };
}
