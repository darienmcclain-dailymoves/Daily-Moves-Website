import { useMemo, useState } from "react";
import { useGameScores, LEVEL_NAMES, LEVEL_ICONS, type GameScore } from "./useGameScores";

export type SortMetric = 1 | 2 | 3 | 4; // Level numbers

export interface LeaderboardMember {
  user_id: string;
  score_ms: number;
  level: number;
  profiles: {
    full_name: string;
    handle: string | null;
    avatar_url: string | null;
    sport: string | null;
  } | null;
}

export interface PersonalStats {
  levels: {
    level: number;
    levelName: string;
    icon: string;
    bestTime: number | null;
    rank: number | null;
    totalPlayers: number;
  }[];
}

export function useLeaderboard(initialSortBy: SortMetric = 1) {
  const [sortBy, setSortBy] = useState<SortMetric>(initialSortBy);
  const { allScores, isLoading, getScoresByLevel, getPersonalStats, currentUserId } = useGameScores();

  // Get sorted members for selected level
  const sortedMembers = useMemo((): LeaderboardMember[] => {
    const levelScores = getScoresByLevel(sortBy);
    return levelScores.map(score => ({
      user_id: score.user_id,
      score_ms: score.score_ms,
      level: score.level,
      profiles: score.profiles ?? null,
    }));
  }, [sortBy, getScoresByLevel]);

  // Get personal stats with all levels
  const personalStats = useMemo((): PersonalStats | null => {
    const stats = getPersonalStats();
    if (stats.every(s => s.bestTime === null)) return null;

    return {
      levels: stats.map(s => ({
        level: s.level,
        levelName: LEVEL_NAMES[s.level],
        icon: LEVEL_ICONS[s.level],
        bestTime: s.bestTime,
        rank: s.rank,
        totalPlayers: s.totalPlayers,
      })),
    };
  }, [getPersonalStats]);

  return {
    sortedMembers,
    personalStats,
    isLoading,
    sortBy,
    setSortBy,
    currentUserId,
  };
}

export { LEVEL_NAMES, LEVEL_ICONS };

export function getLevelTitle(level: number): string {
  const titles: Record<number, string> = {
    1: "Starter",
    2: "Mover",
    3: "Grinder",
    4: "Warrior",
    5: "Athlete",
    6: "Champion",
    7: "Elite",
    8: "Legend",
    9: "Master",
    10: "Icon",
  };
  return titles[level] || "Starter";
}
