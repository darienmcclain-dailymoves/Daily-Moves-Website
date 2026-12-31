import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type SkillCategory = 'mentality' | 'focus' | 'reflex' | 'strength' | 'control' | 'trust';

export interface SkillScore {
  id: string;
  user_id: string;
  category: SkillCategory;
  points: number;
  created_at: string;
  updated_at: string;
}

export interface SkillScoresData {
  mentality: number;
  focus: number;
  reflex: number;
  strength: number;
  control: number;
  trust: number;
}

export const SKILL_CATEGORIES: SkillCategory[] = ['mentality', 'focus', 'reflex', 'strength', 'control', 'trust'];

export const SKILL_LABELS: Record<SkillCategory, string> = {
  mentality: 'Mentality',
  focus: 'Focus',
  reflex: 'Reflex',
  strength: 'Strength',
  control: 'Control',
  trust: 'Trust',
};

export const SKILL_DESCRIPTIONS: Record<SkillCategory, string> = {
  mentality: 'Mental toughness and mindset',
  focus: 'Concentration and attention',
  reflex: 'Reaction time and speed',
  strength: 'Physical power metrics',
  control: 'Precision and coordination',
  trust: 'Self-belief and confidence',
};

// Rookie level requires 35 points in EACH category to level up
export const ROOKIE_CATEGORY_THRESHOLD = 35;

// Level thresholds based on total points - progressive difficulty curve
// Level 1→2: Requires 35 points in all 6 categories (210 total)
// Level 4: Free shirt reward milestone
// Levels 5-9: Progressively harder achievements
export const LEVEL_THRESHOLDS: { level: number; title: string; points: number; reward?: string }[] = [
  { level: 1, title: 'Rookie', points: 0 },
  { level: 2, title: 'Grinder', points: 210 },  // 6 categories × 35 points
  { level: 3, title: 'Play Maker', points: 280 },
  { level: 4, title: 'Starter', points: 350, reward: 'Free Shirt' },
  { level: 5, title: 'Captain', points: 450 },
  { level: 6, title: 'All-Star', points: 575 },
  { level: 7, title: 'MVP', points: 725 },
  { level: 8, title: 'Champion', points: 900 },
  { level: 9, title: 'Legend', points: 1100 },
];

export const MAX_LEVEL = 9;

// Helper to count categories that meet the Rookie threshold (35 points)
export function getCompletedCategoryCount(scores: SkillScoresData): number {
  return Object.values(scores).filter(points => points >= ROOKIE_CATEGORY_THRESHOLD).length;
}

// Get which categories are completed (have at least 35 points for Rookie level)
export function getCompletedCategories(scores: SkillScoresData): Record<SkillCategory, boolean> {
  return {
    mentality: scores.mentality >= ROOKIE_CATEGORY_THRESHOLD,
    focus: scores.focus >= ROOKIE_CATEGORY_THRESHOLD,
    reflex: scores.reflex >= ROOKIE_CATEGORY_THRESHOLD,
    strength: scores.strength >= ROOKIE_CATEGORY_THRESHOLD,
    control: scores.control >= ROOKIE_CATEGORY_THRESHOLD,
    trust: scores.trust >= ROOKIE_CATEGORY_THRESHOLD,
  };
}

export function calculateLevel(
  totalPoints: number,
  scores?: SkillScoresData
): { level: number; title: string } {
  // Special handling for Rookie → Grinder transition
  // Must have 35 points in ALL 6 categories to level up from Rookie
  if (scores) {
    const allCategoriesComplete = Object.values(scores)
      .every(points => points >= ROOKIE_CATEGORY_THRESHOLD);
    
    // If user has enough total points for Level 2+
    // but hasn't completed all categories, stay at Rookie
    if (totalPoints >= LEVEL_THRESHOLDS[1].points && !allCategoriesComplete) {
      return { level: 1, title: 'Rookie' };
    }
  }
  
  // Standard point-based level calculation
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    const threshold = LEVEL_THRESHOLDS[i];
    if (totalPoints >= threshold.points) {
      return { level: threshold.level, title: threshold.title };
    }
  }
  return { level: 1, title: 'Rookie' };
}

export function getLevelReward(level: number): string | undefined {
  const threshold = LEVEL_THRESHOLDS.find(t => t.level === level);
  return threshold?.reward;
}

export interface NextLevelInfo {
  nextLevel: number;
  title: string;
  pointsRequired: number;
}

export function getNextLevelInfo(
  totalPoints: number,
  scores?: SkillScoresData
): NextLevelInfo | null {
  const currentLevel = calculateLevel(totalPoints, scores);
  const nextThreshold = LEVEL_THRESHOLDS.find(t => t.level === currentLevel.level + 1);
  
  if (!nextThreshold) return null;
  
  return {
    nextLevel: nextThreshold.level,
    title: nextThreshold.title,
    pointsRequired: nextThreshold.points,
  };
}

export function useSkillScores(userId?: string) {
  const [scores, setScores] = useState<SkillScoresData>({
    mentality: 0,
    focus: 0,
    reflex: 0,
    strength: 0,
    control: 0,
    trust: 0,
  });
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const { user } = useAuth();

  const targetUserId = userId || user?.id;

  const fetchScores = useCallback(async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('skill_scores')
        .select('*')
        .eq('user_id', targetUserId);

      if (error) throw error;

      if (data && data.length > 0) {
        const scoresMap: SkillScoresData = {
          mentality: 0,
          focus: 0,
          reflex: 0,
          strength: 0,
          control: 0,
          trust: 0,
        };

        data.forEach((score: SkillScore) => {
          if (score.category in scoresMap) {
            scoresMap[score.category as SkillCategory] = score.points;
          }
        });

        setScores(scoresMap);
        setInitialized(true);
      } else {
        // No scores exist yet - initialize them
        await initializeScores();
      }
    } catch (error) {
      console.error('Error fetching skill scores:', error);
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  const initializeScores = async () => {
    if (!targetUserId || initialized) return;

    try {
      const inserts = SKILL_CATEGORIES.map(category => ({
        user_id: targetUserId,
        category,
        points: 0,
      }));

      const { error } = await supabase
        .from('skill_scores')
        .insert(inserts);

      if (error && !error.message.includes('duplicate')) {
        throw error;
      }

      setInitialized(true);
    } catch (error) {
      console.error('Error initializing skill scores:', error);
    }
  };

  useEffect(() => {
    fetchScores();
  }, [fetchScores]);

  // Set up realtime subscription
  useEffect(() => {
    if (!targetUserId) return;

    const channel = supabase
      .channel(`skill-scores-${targetUserId}`)
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'skill_scores', 
          filter: `user_id=eq.${targetUserId}` 
        },
        () => fetchScores()
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [targetUserId, fetchScores]);

  const totalPoints = Object.values(scores).reduce((sum, val) => sum + val, 0);
  const maxPoints = SKILL_CATEGORIES.length * 100; // 600
  const { level, title } = calculateLevel(totalPoints, scores);
  const nextLevelInfo = getNextLevelInfo(totalPoints, scores);
  const completedCategories = getCompletedCategoryCount(scores);
  const completedCategoriesMap = getCompletedCategories(scores);

  return {
    scores,
    loading,
    totalPoints,
    maxPoints,
    level,
    levelTitle: title,
    nextLevelInfo,
    completedCategories,
    completedCategoriesMap,
    refetch: fetchScores,
  };
}
