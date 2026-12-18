import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SkillCategory } from "./useSkillScores";

export function useSkillPointAwarder() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const awardPoints = useCallback(async (
    category: SkillCategory,
    points: number,
    showToast: boolean = true,
    toastMessage?: string
  ): Promise<boolean> => {
    console.log("awardPoints called:", { category, points, userId: user?.id });
    
    if (!user) return false;

    try {
      // First check if score exists
      const { data: existing, error: fetchError } = await supabase
        .from("skill_scores")
        .select("id, points")
        .eq("user_id", user.id)
        .eq("category", category)
        .single();

      if (fetchError && fetchError.code !== "PGRST116") {
        // PGRST116 is "not found" which is fine
        throw fetchError;
      }

      if (existing) {
        // Update existing score
        const { error: updateError } = await supabase
          .from("skill_scores")
          .update({ 
            points: (existing.points || 0) + points,
            updated_at: new Date().toISOString()
          })
          .eq("id", existing.id);

        if (updateError) throw updateError;
      } else {
        // Insert new score
        const { error: insertError } = await supabase
          .from("skill_scores")
          .insert({
            user_id: user.id,
            category,
            points,
          });

        if (insertError) throw insertError;
      }

      // Invalidate skill scores query to refresh UI
      queryClient.invalidateQueries({ queryKey: ["skill-scores"] });

      if (showToast && toastMessage) {
        toast.success(toastMessage);
      }

      return true;
    } catch (error) {
      console.error("Error awarding skill points:", error);
      return false;
    }
  }, [user, queryClient]);

  const removePoints = useCallback(async (
    category: SkillCategory,
    points: number
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data: existing, error: fetchError } = await supabase
        .from("skill_scores")
        .select("id, points")
        .eq("user_id", user.id)
        .eq("category", category)
        .single();

      if (fetchError) throw fetchError;

      if (existing) {
        const newPoints = Math.max(0, (existing.points || 0) - points);
        const { error: updateError } = await supabase
          .from("skill_scores")
          .update({ 
            points: newPoints,
            updated_at: new Date().toISOString()
          })
          .eq("id", existing.id);

        if (updateError) throw updateError;

        // Invalidate skill scores query to refresh UI
        queryClient.invalidateQueries({ queryKey: ["skill-scores"] });
      }

      return true;
    } catch (error) {
      console.error("Error removing skill points:", error);
      return false;
    }
  }, [user, queryClient]);

  return { awardPoints, removePoints };
}
