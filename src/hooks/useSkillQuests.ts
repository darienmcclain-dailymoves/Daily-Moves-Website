import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type QuestCategory = 'mentality' | 'focus' | 'reflex' | 'strength' | 'control';
export type QuestStatus = 'active' | 'completed' | 'expired';

export interface SkillQuest {
  id: string;
  user_id: string;
  category: QuestCategory;
  title: string;
  description: string | null;
  points_reward: number;
  expires_at: string;
  completed_at: string | null;
  status: QuestStatus;
  week_number: number;
  year: number;
  created_at: string;
}

export const QUEST_TEMPLATES: Record<QuestCategory, { title: string; description: string }> = {
  mentality: { title: 'Mind Over Matter', description: 'Center yourself with a breathing exercise' },
  focus: { title: 'Laser Focus', description: 'Stay sharp with a focus challenge' },
  reflex: { title: 'Lightning Reflexes', description: 'Test your reaction time' },
  strength: { title: 'Power Surge', description: 'Show your strength with speed chains' },
  control: { title: 'Steady Hands', description: 'Precision under pressure' },
};

export function useSkillQuests() {
  const [quests, setQuests] = useState<SkillQuest[]>([]);
  const [activeQuest, setActiveQuest] = useState<SkillQuest | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchQuests = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('skill_quests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const questsData = (data || []) as unknown as SkillQuest[];
      
      // Check for expired quests and update them
      const now = new Date();
      const updatedQuests = questsData.map(quest => {
        if (quest.status === 'active' && new Date(quest.expires_at) < now) {
          return { ...quest, status: 'expired' as QuestStatus };
        }
        return quest;
      });

      setQuests(updatedQuests);
      
      // Find active quest (not expired)
      const active = updatedQuests.find(
        q => q.status === 'active' && new Date(q.expires_at) > now
      );
      setActiveQuest(active || null);
    } catch (error) {
      console.error('Error fetching quests:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const completeQuest = async (questId: string) => {
    if (!user?.id) return false;

    try {
      const { error } = await supabase
        .from('skill_quests')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', questId)
        .eq('user_id', user.id);

      if (error) throw error;

      await fetchQuests();
      return true;
    } catch (error) {
      console.error('Error completing quest:', error);
      return false;
    }
  };

  const getTimeRemaining = (expiresAt: string): number => {
    const now = new Date().getTime();
    const expiry = new Date(expiresAt).getTime();
    return Math.max(0, Math.floor((expiry - now) / 1000));
  };

  const getWeeklyQuestCount = (): number => {
    const now = new Date();
    const weekNumber = getISOWeekNumber(now);
    const year = now.getFullYear();
    
    return quests.filter(q => q.week_number === weekNumber && q.year === year).length;
  };

  useEffect(() => {
    fetchQuests();
  }, [fetchQuests]);

  return {
    quests,
    activeQuest,
    loading,
    completeQuest,
    getTimeRemaining,
    getWeeklyQuestCount,
    refetch: fetchQuests,
  };
}

function getISOWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}
