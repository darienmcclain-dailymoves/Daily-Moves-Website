import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface GameScore {
  id: string;
  user_id: string;
  game_type: string;
  level: number;
  score_ms: number;
  created_at: string;
  profiles?: {
    full_name: string;
    handle: string | null;
    avatar_url: string | null;
    sport: string | null;
  } | null;
}

export interface PersonalGameStats {
  level: number;
  bestTime: number | null;
  rank: number | null;
  totalPlayers: number;
}

export function useGameScores() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all scores for leaderboard with profiles
  const { data: allScores, isLoading: isLoadingScores } = useQuery({
    queryKey: ["game-scores-all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("game_scores")
        .select(`
          *,
          profiles:user_id (
            full_name,
            handle,
            avatar_url,
            sport
          )
        `)
        .eq("game_type", "speedtest")
        .order("score_ms", { ascending: true });

      if (error) throw error;
      return data as GameScore[];
    },
  });

  // Get personal best times for all levels
  const { data: personalScores, isLoading: isLoadingPersonal } = useQuery({
    queryKey: ["game-scores-personal", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("game_scores")
        .select("*")
        .eq("user_id", user.id)
        .eq("game_type", "speedtest");

      if (error) throw error;
      return data as GameScore[];
    },
    enabled: !!user,
  });

  // Save a new score (only if better than existing)
  const saveScoreMutation = useMutation({
    mutationFn: async ({ level, score }: { level: number; score: number }) => {
      if (!user) throw new Error("User not authenticated");

      // First, check if there's an existing score
      const { data: existing } = await supabase
        .from("game_scores")
        .select("score_ms")
        .eq("user_id", user.id)
        .eq("game_type", "speedtest")
        .eq("level", level)
        .single();

      // Only save if it's a new best (lower is better)
      if (existing && existing.score_ms <= score) {
        return { saved: false, reason: "Not a new best" };
      }

      // Upsert the score
      const { error } = await supabase
        .from("game_scores")
        .upsert({
          user_id: user.id,
          game_type: "speedtest",
          level,
          score_ms: score,
        }, {
          onConflict: "user_id,game_type,level",
        });

      if (error) throw error;
      return { saved: true };
    },
    onSuccess: () => {
      // Invalidate queries to refresh leaderboard
      queryClient.invalidateQueries({ queryKey: ["game-scores-all"] });
      queryClient.invalidateQueries({ queryKey: ["game-scores-personal"] });
    },
  });

  // Get scores for a specific level, sorted by best time
  const getScoresByLevel = (level: number): GameScore[] => {
    if (!allScores) return [];
    return allScores
      .filter(s => s.level === level)
      .sort((a, b) => a.score_ms - b.score_ms);
  };

  // Get personal stats for all levels with ranks
  const getPersonalStats = (): PersonalGameStats[] => {
    const stats: PersonalGameStats[] = [];

    for (let level = 1; level <= 4; level++) {
      const levelScores = getScoresByLevel(level);
      const personalScore = personalScores?.find(s => s.level === level);
      
      let rank: number | null = null;
      if (personalScore && user) {
        const position = levelScores.findIndex(s => s.user_id === user.id);
        rank = position >= 0 ? position + 1 : null;
      }

      stats.push({
        level,
        bestTime: personalScore?.score_ms ?? null,
        rank,
        totalPlayers: levelScores.length,
      });
    }

    return stats;
  };

  return {
    allScores,
    personalScores,
    isLoading: isLoadingScores || isLoadingPersonal,
    saveScore: saveScoreMutation.mutate,
    isSaving: saveScoreMutation.isPending,
    getScoresByLevel,
    getPersonalStats,
    currentUserId: user?.id,
  };
}

export const LEVEL_NAMES: Record<number, string> = {
  1: "Basic Reaction",
  2: "Color Focus",
  3: "Speed Chain",
  4: "Reflex Catch",
};

export const LEVEL_ICONS: Record<number, string> = {
  1: "⚡",
  2: "🎯",
  3: "⛓️",
  4: "🔥",
};
