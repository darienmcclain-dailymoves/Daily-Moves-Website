import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSkillPointAwarder } from "./useSkillPointAwarder";

export function useTrustPointAwarder() {
  const { user } = useAuth();
  const { awardPoints, removePoints } = useSkillPointAwarder();

  const checkAndAwardTrustPoint = async (
    date: string, // YYYY-MM-DD format
    allHabitsComplete: boolean
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      // Check if already awarded for this date
      const { data: existing, error: fetchError } = await supabase
        .from("trust_point_awards")
        .select("id")
        .eq("user_id", user.id)
        .eq("award_date", date)
        .single();

      if (fetchError && fetchError.code !== "PGRST116") {
        throw fetchError;
      }

      const alreadyAwarded = !!existing;

      if (allHabitsComplete && !alreadyAwarded) {
        // Award trust point
        const { error: insertError } = await supabase
          .from("trust_point_awards")
          .insert({
            user_id: user.id,
            award_date: date,
            points_awarded: 5,
          });

        if (insertError) throw insertError;

        await awardPoints(
          "trust",
          5,
          true,
          "🎯 +5 Trust Points! All habits completed for today!"
        );

        return true;
      } else if (!allHabitsComplete && alreadyAwarded) {
        // Remove trust point (habit was unchecked)
        const { error: deleteError } = await supabase
          .from("trust_point_awards")
          .delete()
          .eq("user_id", user.id)
          .eq("award_date", date);

        if (deleteError) throw deleteError;

        await removePoints("trust", 5);

        return false;
      }

      return alreadyAwarded;
    } catch (error) {
      console.error("Error managing trust point:", error);
      return false;
    }
  };

  return { checkAndAwardTrustPoint };
}
