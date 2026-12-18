import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { arrayMove } from '@dnd-kit/sortable';

export interface WeeklyGoal {
  id: string;
  content: string;
  position: number;
  is_completed: boolean;
}

const MAX_WEEKLY_GOALS = 10;

export function useWeeklyGoals(weekStart: Date) {
  const { user } = useAuth();
  const [goals, setGoals] = useState<WeeklyGoal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const weekStartString = format(weekStart, 'yyyy-MM-dd');

  const fetchGoals = useCallback(async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('weekly_goals')
        .select('id, content, position, is_completed')
        .eq('user_id', user.id)
        .eq('week_start', weekStartString)
        .order('position', { ascending: true });

      if (error) throw error;
      setGoals(data || []);
    } catch (error) {
      console.error('Error fetching weekly goals:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, weekStartString]);

  useEffect(() => {
    fetchGoals();

    // Real-time subscription for live updates
    if (!user?.id) return;

    const channel = supabase
      .channel(`weekly_goals_${user.id}_${weekStartString}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'weekly_goals',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newGoal = payload.new as WeeklyGoal & { week_start: string };
            if (newGoal.week_start === weekStartString) {
              setGoals(prev => {
                if (prev.some(g => g.id === newGoal.id)) return prev;
                return [...prev, { id: newGoal.id, content: newGoal.content, position: newGoal.position, is_completed: newGoal.is_completed }].sort((a, b) => a.position - b.position);
              });
            }
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as WeeklyGoal;
            setGoals(prev => prev.map(g => g.id === updated.id ? { ...g, content: updated.content, is_completed: updated.is_completed, position: updated.position } : g));
          } else if (payload.eventType === 'DELETE') {
            const deleted = payload.old as { id: string };
            setGoals(prev => prev.filter(g => g.id !== deleted.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchGoals, user?.id, weekStartString]);

  const addGoal = async (content: string) => {
    if (!user?.id || goals.length >= MAX_WEEKLY_GOALS) return;

    setIsSaving(true);
    try {
      const newPosition = goals.length > 0
        ? Math.max(...goals.map(g => g.position)) + 1
        : 0;
      const { data, error } = await supabase
        .from('weekly_goals')
        .insert({
          user_id: user.id,
          week_start: weekStartString,
          content,
          position: newPosition,
        })
        .select('id, content, position, is_completed')
        .single();

      if (error) throw error;
      if (data) {
        setGoals(prev => [...prev, data]);
      }
    } catch (error) {
      console.error('Error adding weekly goal:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const updateGoal = async (id: string, content: string) => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('weekly_goals')
        .update({ content })
        .eq('id', id);

      if (error) throw error;
      setGoals(prev => prev.map(g => g.id === id ? { ...g, content } : g));
    } catch (error) {
      console.error('Error updating weekly goal:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleGoal = async (id: string) => {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;

    const newCompleted = !goal.is_completed;
    setGoals(prev => prev.map(g => g.id === id ? { ...g, is_completed: newCompleted } : g));

    try {
      const { error } = await supabase
        .from('weekly_goals')
        .update({ is_completed: newCompleted })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error toggling weekly goal:', error);
      setGoals(prev => prev.map(g => g.id === id ? { ...g, is_completed: !newCompleted } : g));
    }
  };

  const deleteGoal = async (id: string) => {
    const previousGoals = [...goals];
    setGoals(prev => prev.filter(g => g.id !== id));

    try {
      const { error } = await supabase
        .from('weekly_goals')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting weekly goal:', error);
      setGoals(previousGoals);
    }
  };

  const completedCount = goals.filter(g => g.is_completed).length;
  const completionPercent = goals.length > 0 
    ? Math.round((completedCount / goals.length) * 100) 
    : 0;

  const reorderGoals = async (activeId: string, overId: string) => {
    const oldIndex = goals.findIndex(g => g.id === activeId);
    const newIndex = goals.findIndex(g => g.id === overId);
    
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;
    
    const previousGoals = [...goals];
    const reorderedGoals = arrayMove(goals, oldIndex, newIndex);
    setGoals(reorderedGoals);
    
    try {
      // Batch update all positions
      const updates = reorderedGoals.map((goal, index) => ({
        id: goal.id,
        position: index
      }));
      
      for (const update of updates) {
        const { error } = await supabase
          .from('weekly_goals')
          .update({ position: update.position })
          .eq('id', update.id);
        
        if (error) throw error;
      }
    } catch (error) {
      console.error('Error reordering weekly goals:', error);
      setGoals(previousGoals);
    }
  };

  return {
    goals,
    isLoading,
    isSaving,
    addGoal,
    updateGoal,
    toggleGoal,
    deleteGoal,
    reorderGoals,
    completedCount,
    completionPercent,
    canAddMore: goals.length < MAX_WEEKLY_GOALS,
    maxGoals: MAX_WEEKLY_GOALS,
    refetch: fetchGoals,
  };
}
