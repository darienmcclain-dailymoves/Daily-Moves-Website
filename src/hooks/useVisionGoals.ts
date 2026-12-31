import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface VisionGoal {
  id: string;
  content: string;
  position: number;
  is_completed: boolean;
}

export function useVisionGoals(year: number) {
  const { user } = useAuth();
  const [goals, setGoals] = useState<VisionGoal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch goals for the year
  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const fetchGoals = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('vision_goals')
          .select('id, content, position, is_completed')
          .eq('user_id', user.id)
          .eq('year', year)
          .order('position', { ascending: true });

        if (error) throw error;
        setGoals(data || []);
      } catch (error) {
        console.error('Error fetching vision goals:', error);
        toast({
          title: 'Error',
          description: 'Failed to load vision goals',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchGoals();
  }, [user, year]);

  const addGoal = async (content: string) => {
    if (!user) return;
    
    setIsSaving(true);
    try {
      const newPosition = goals.length;
      const { data, error } = await supabase
        .from('vision_goals')
        .insert({
          user_id: user.id,
          year,
          content,
          position: newPosition,
        })
        .select('id, content, position, is_completed')
        .single();

      if (error) throw error;
      setGoals(prev => [...prev, data]);
    } catch (error) {
      console.error('Error adding goal:', error);
      toast({
        title: 'Error',
        description: 'Failed to add goal',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateGoal = async (id: string, content: string) => {
    if (!user) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('vision_goals')
        .update({ content })
        .eq('id', id);

      if (error) throw error;
      setGoals(prev => prev.map(g => g.id === id ? { ...g, content } : g));
    } catch (error) {
      console.error('Error updating goal:', error);
      toast({
        title: 'Error',
        description: 'Failed to update goal',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleGoal = async (id: string) => {
    if (!user) return;
    
    const goal = goals.find(g => g.id === id);
    if (!goal) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('vision_goals')
        .update({ is_completed: !goal.is_completed })
        .eq('id', id);

      if (error) throw error;
      setGoals(prev => prev.map(g => g.id === id ? { ...g, is_completed: !g.is_completed } : g));
    } catch (error) {
      console.error('Error toggling goal:', error);
      toast({
        title: 'Error',
        description: 'Failed to update goal',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const deleteGoal = async (id: string) => {
    if (!user) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('vision_goals')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setGoals(prev => prev.filter(g => g.id !== id));
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete goal',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const completedCount = goals.filter(g => g.is_completed).length;
  const completionPercent = goals.length > 0 ? Math.round((completedCount / goals.length) * 100) : 0;

  return {
    goals,
    isLoading,
    isSaving,
    addGoal,
    updateGoal,
    toggleGoal,
    deleteGoal,
    completedCount,
    totalCount: goals.length,
    completionPercent,
  };
}
