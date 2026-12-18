import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface MemberStreak {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  total_wins: number;
  level: number;
  updated_at: string;
}

export function useMemberStreak(userId?: string) {
  const [streak, setStreak] = useState<MemberStreak | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const targetUserId = userId || user?.id;

  const fetchStreak = async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('member_streaks')
        .select('*')
        .eq('user_id', targetUserId)
        .maybeSingle();

      if (error) throw error;

      setStreak(data as MemberStreak | null);
    } catch (error) {
      console.error('Error fetching streak:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStreak = async (isWin: boolean = false) => {
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];

    try {
      if (!streak) {
        // Create new streak record
        const { data, error } = await supabase
          .from('member_streaks')
          .insert({
            user_id: user.id,
            current_streak: 1,
            longest_streak: 1,
            last_activity_date: today,
            total_wins: isWin ? 1 : 0,
            level: 1,
          })
          .select()
          .single();

        if (error) throw error;
        setStreak(data as MemberStreak);
      } else {
        const lastDate = streak.last_activity_date;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        let newStreak = streak.current_streak;
        
        if (lastDate === today) {
          // Already logged today, just update wins if needed
        } else if (lastDate === yesterdayStr) {
          // Consecutive day
          newStreak = streak.current_streak + 1;
        } else {
          // Streak broken
          newStreak = 1;
        }

        const newTotalWins = isWin ? streak.total_wins + 1 : streak.total_wins;
        const newLevel = calculateLevel(newTotalWins, newStreak);

        const { data, error } = await supabase
          .from('member_streaks')
          .update({
            current_streak: newStreak,
            longest_streak: Math.max(newStreak, streak.longest_streak),
            last_activity_date: today,
            total_wins: newTotalWins,
            level: newLevel,
          })
          .eq('id', streak.id)
          .select()
          .single();

        if (error) throw error;
        setStreak(data as MemberStreak);
      }
    } catch (error) {
      console.error('Error updating streak:', error);
    }
  };

  useEffect(() => {
    fetchStreak();
  }, [targetUserId]);

  return {
    streak,
    loading,
    updateStreak,
    refetch: fetchStreak,
  };
}

function calculateLevel(totalWins: number, currentStreak: number): number {
  // Level based on total wins + streak bonus
  const score = totalWins + Math.floor(currentStreak / 7) * 5;
  
  if (score >= 100) return 10;
  if (score >= 75) return 9;
  if (score >= 55) return 8;
  if (score >= 40) return 7;
  if (score >= 28) return 6;
  if (score >= 18) return 5;
  if (score >= 10) return 4;
  if (score >= 5) return 3;
  if (score >= 2) return 2;
  return 1;
}

export function getLevelTitle(level: number): string {
  const titles: Record<number, string> = {
    1: 'Rookie',
    2: 'Grinder',
    3: 'Play Maker',
    4: 'Starter',
    5: 'Captain',
    6: 'All-Star',
    7: 'MVP',
    8: 'Champion',
    9: 'Legend',
  };
  return titles[level] || 'Rookie';
}
