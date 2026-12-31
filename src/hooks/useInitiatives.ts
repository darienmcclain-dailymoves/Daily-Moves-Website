import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface Milestone {
  id: string;
  initiative_id: string;
  user_id: string;
  title: string;
  phase: number;
  is_completed: boolean;
  completed_at: string | null;
  position: number;
  created_at: string;
}

export interface Initiative {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: 'active' | 'completed' | 'paused';
  target_end_date: string | null;
  current_phase: number;
  total_phases: number;
  position: number;
  created_at: string;
  updated_at: string;
  milestones: Milestone[];
}

interface UseInitiativesResult {
  initiatives: Initiative[];
  isLoading: boolean;
  activeCount: number;
  completedCount: number;
  overallProgress: number;
  addInitiative: (title: string, description?: string, totalPhases?: number) => Promise<void>;
  updateInitiative: (id: string, updates: Partial<Pick<Initiative, 'title' | 'description' | 'status' | 'target_end_date' | 'current_phase' | 'total_phases'>>) => Promise<void>;
  deleteInitiative: (id: string) => Promise<void>;
  addMilestone: (initiativeId: string, title: string, phase: number) => Promise<void>;
  toggleMilestone: (milestoneId: string, isCompleted: boolean) => Promise<void>;
  deleteMilestone: (milestoneId: string) => Promise<void>;
  refetch: () => Promise<void>;
}

export function useInitiatives(): UseInitiativesResult {
  const { user } = useAuth();
  const [initiatives, setInitiatives] = useState<Initiative[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchInitiatives = useCallback(async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    try {
      // Fetch initiatives
      const { data: initiativesData, error: initiativesError } = await supabase
        .from('initiatives')
        .select('*')
        .eq('user_id', user.id)
        .order('position', { ascending: true });

      if (initiativesError) throw initiativesError;

      // Fetch all milestones for user's initiatives
      const { data: milestonesData, error: milestonesError } = await supabase
        .from('initiative_milestones')
        .select('*')
        .eq('user_id', user.id)
        .order('phase', { ascending: true })
        .order('position', { ascending: true });

      if (milestonesError) throw milestonesError;

      // Combine initiatives with their milestones
      const initiativesWithMilestones: Initiative[] = (initiativesData || []).map(initiative => ({
        ...initiative,
        status: initiative.status as 'active' | 'completed' | 'paused',
        milestones: (milestonesData || []).filter(m => m.initiative_id === initiative.id)
      }));

      setInitiatives(initiativesWithMilestones);
    } catch (error) {
      console.error('Error fetching initiatives:', error);
      toast.error('Failed to load initiatives');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchInitiatives();
  }, [fetchInitiatives]);

  // Set up realtime subscription
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel('initiatives-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'initiatives', filter: `user_id=eq.${user.id}` },
        () => fetchInitiatives()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'initiative_milestones', filter: `user_id=eq.${user.id}` },
        () => fetchInitiatives()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, fetchInitiatives]);

  const addInitiative = async (title: string, description?: string, totalPhases: number = 1) => {
    if (!user?.id) return;

    try {
      const maxPosition = initiatives.length > 0 
        ? Math.max(...initiatives.map(i => i.position)) + 1 
        : 0;

      const { error } = await supabase.from('initiatives').insert({
        user_id: user.id,
        title,
        description: description || null,
        total_phases: totalPhases,
        position: maxPosition
      });

      if (error) throw error;
      toast.success('Initiative created');
      await fetchInitiatives();
    } catch (error) {
      console.error('Error adding initiative:', error);
      toast.error('Failed to create initiative');
    }
  };

  const updateInitiative = async (id: string, updates: Partial<Pick<Initiative, 'title' | 'description' | 'status' | 'target_end_date' | 'current_phase' | 'total_phases'>>) => {
    try {
      const { error } = await supabase
        .from('initiatives')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      await fetchInitiatives();
    } catch (error) {
      console.error('Error updating initiative:', error);
      toast.error('Failed to update initiative');
    }
  };

  const deleteInitiative = async (id: string) => {
    try {
      const { error } = await supabase
        .from('initiatives')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Initiative deleted');
      await fetchInitiatives();
    } catch (error) {
      console.error('Error deleting initiative:', error);
      toast.error('Failed to delete initiative');
    }
  };

  const addMilestone = async (initiativeId: string, title: string, phase: number) => {
    if (!user?.id) return;

    try {
      const initiative = initiatives.find(i => i.id === initiativeId);
      const phaseMilestones = initiative?.milestones.filter(m => m.phase === phase) || [];
      const maxPosition = phaseMilestones.length > 0 
        ? Math.max(...phaseMilestones.map(m => m.position)) + 1 
        : 0;

      const { error } = await supabase.from('initiative_milestones').insert({
        initiative_id: initiativeId,
        user_id: user.id,
        title,
        phase,
        position: maxPosition
      });

      if (error) throw error;
      await fetchInitiatives();
    } catch (error) {
      console.error('Error adding milestone:', error);
      toast.error('Failed to add milestone');
    }
  };

  const toggleMilestone = async (milestoneId: string, isCompleted: boolean) => {
    try {
      const { error } = await supabase
        .from('initiative_milestones')
        .update({
          is_completed: isCompleted,
          completed_at: isCompleted ? new Date().toISOString() : null
        })
        .eq('id', milestoneId);

      if (error) throw error;
      await fetchInitiatives();
    } catch (error) {
      console.error('Error toggling milestone:', error);
      toast.error('Failed to update milestone');
    }
  };

  const deleteMilestone = async (milestoneId: string) => {
    try {
      const { error } = await supabase
        .from('initiative_milestones')
        .delete()
        .eq('id', milestoneId);

      if (error) throw error;
      await fetchInitiatives();
    } catch (error) {
      console.error('Error deleting milestone:', error);
      toast.error('Failed to delete milestone');
    }
  };

  // Computed values
  const activeCount = initiatives.filter(i => i.status === 'active').length;
  const completedCount = initiatives.filter(i => i.status === 'completed').length;
  
  const totalMilestones = initiatives.flatMap(i => i.milestones);
  const completedMilestones = totalMilestones.filter(m => m.is_completed);
  const overallProgress = totalMilestones.length > 0 
    ? Math.round((completedMilestones.length / totalMilestones.length) * 100) 
    : 0;

  return {
    initiatives,
    isLoading,
    activeCount,
    completedCount,
    overallProgress,
    addInitiative,
    updateInitiative,
    deleteInitiative,
    addMilestone,
    toggleMilestone,
    deleteMilestone,
    refetch: fetchInitiatives
  };
}
