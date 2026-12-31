import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface DailyTask {
  id: string;
  content: string;
  is_completed: boolean;
  position: number;
}

interface DailyNote {
  id: string;
  content: string;
  position: number;
}

interface DailyGratitude {
  id: string;
  content: string;
  position: number;
}

interface DailyEntry {
  id: string;
  entry_date: string;
  tasks: DailyTask[];
  notes: DailyNote[];
  gratitude: DailyGratitude[];
}

export function useDailyEntry(date: Date) {
  const { user } = useAuth();
  const [entry, setEntry] = useState<DailyEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const dateString = date.toISOString().split('T')[0];

  const fetchEntry = useCallback(async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    try {
      // First try to get existing entry
      const { data: existingEntry, error: entryError } = await supabase
        .from('daily_entries')
        .select('id, entry_date')
        .eq('user_id', user.id)
        .eq('entry_date', dateString)
        .maybeSingle();

      if (entryError) throw entryError;

      if (existingEntry) {
        // Fetch all related data
        const [tasksRes, notesRes, gratitudeRes] = await Promise.all([
          supabase
            .from('daily_tasks')
            .select('id, content, is_completed, position')
            .eq('entry_id', existingEntry.id)
            .order('position', { ascending: true }),
          supabase
            .from('daily_notes')
            .select('id, content, position')
            .eq('entry_id', existingEntry.id)
            .order('position', { ascending: true }),
          supabase
            .from('daily_gratitude')
            .select('id, content, position')
            .eq('entry_id', existingEntry.id)
            .order('position', { ascending: true }),
        ]);

        if (tasksRes.error) throw tasksRes.error;
        if (notesRes.error) throw notesRes.error;
        if (gratitudeRes.error) throw gratitudeRes.error;

        setEntry({
          id: existingEntry.id,
          entry_date: existingEntry.entry_date,
          tasks: tasksRes.data || [],
          notes: notesRes.data || [],
          gratitude: gratitudeRes.data || [],
        });
      } else {
        setEntry(null);
      }
    } catch (error) {
      console.error('Error fetching daily entry:', error);
      toast.error('Failed to load daily entry');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, dateString]);

  useEffect(() => {
    fetchEntry();
  }, [fetchEntry]);

  const getOrCreateEntry = async (): Promise<string | null> => {
    if (!user?.id) return null;

    if (entry?.id) return entry.id;

    try {
      const { data, error } = await supabase
        .from('daily_entries')
        .insert({ user_id: user.id, entry_date: dateString })
        .select('id')
        .single();

      if (error) {
        // If conflict (entry already exists), fetch it
        if (error.code === '23505') {
          const { data: existing } = await supabase
            .from('daily_entries')
            .select('id')
            .eq('user_id', user.id)
            .eq('entry_date', dateString)
            .single();
          return existing?.id || null;
        }
        throw error;
      }

      return data.id;
    } catch (error) {
      console.error('Error creating entry:', error);
      toast.error('Failed to create entry');
      return null;
    }
  };

  const addTask = async (content: string) => {
    if (!user?.id || !content.trim()) return;
    setIsSaving(true);

    try {
      const entryId = await getOrCreateEntry();
      if (!entryId) throw new Error('Failed to get entry');

      const position = entry?.tasks.length || 0;
      const { data, error } = await supabase
        .from('daily_tasks')
        .insert({
          entry_id: entryId,
          user_id: user.id,
          content: content.trim(),
          position,
        })
        .select('id, content, is_completed, position')
        .single();

      if (error) throw error;

      setEntry(prev => ({
        id: entryId,
        entry_date: dateString,
        tasks: [...(prev?.tasks || []), data],
        notes: prev?.notes || [],
        gratitude: prev?.gratitude || [],
      }));
    } catch (error) {
      console.error('Error adding task:', error);
      toast.error('Failed to add task');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleTask = async (taskId: string) => {
    if (!entry) return;

    const task = entry.tasks.find(t => t.id === taskId);
    if (!task) return;

    // Optimistic update
    setEntry(prev => prev ? {
      ...prev,
      tasks: prev.tasks.map(t => 
        t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
      ),
    } : null);

    try {
      const { error } = await supabase
        .from('daily_tasks')
        .update({ is_completed: !task.is_completed })
        .eq('id', taskId);

      if (error) throw error;
    } catch (error) {
      console.error('Error toggling task:', error);
      // Revert on error
      setEntry(prev => prev ? {
        ...prev,
        tasks: prev.tasks.map(t => 
          t.id === taskId ? { ...t, is_completed: task.is_completed } : t
        ),
      } : null);
      toast.error('Failed to update task');
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!entry) return;

    const originalTasks = entry.tasks;
    setEntry(prev => prev ? {
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== taskId),
    } : null);

    try {
      const { error } = await supabase
        .from('daily_tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting task:', error);
      setEntry(prev => prev ? { ...prev, tasks: originalTasks } : null);
      toast.error('Failed to delete task');
    }
  };

  const addNote = async (content: string) => {
    if (!user?.id || !content.trim()) return;
    setIsSaving(true);

    try {
      const entryId = await getOrCreateEntry();
      if (!entryId) throw new Error('Failed to get entry');

      const position = entry?.notes.length || 0;
      const { data, error } = await supabase
        .from('daily_notes')
        .insert({
          entry_id: entryId,
          user_id: user.id,
          content: content.trim(),
          position,
        })
        .select('id, content, position')
        .single();

      if (error) throw error;

      setEntry(prev => ({
        id: entryId,
        entry_date: dateString,
        tasks: prev?.tasks || [],
        notes: [...(prev?.notes || []), data],
        gratitude: prev?.gratitude || [],
      }));
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error('Failed to add note');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteNote = async (noteId: string) => {
    if (!entry) return;

    const originalNotes = entry.notes;
    setEntry(prev => prev ? {
      ...prev,
      notes: prev.notes.filter(n => n.id !== noteId),
    } : null);

    try {
      const { error } = await supabase
        .from('daily_notes')
        .delete()
        .eq('id', noteId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting note:', error);
      setEntry(prev => prev ? { ...prev, notes: originalNotes } : null);
      toast.error('Failed to delete note');
    }
  };

  const addGratitude = async (content: string) => {
    if (!user?.id || !content.trim()) return;
    setIsSaving(true);

    try {
      const entryId = await getOrCreateEntry();
      if (!entryId) throw new Error('Failed to get entry');

      const position = entry?.gratitude.length || 0;
      const { data, error } = await supabase
        .from('daily_gratitude')
        .insert({
          entry_id: entryId,
          user_id: user.id,
          content: content.trim(),
          position,
        })
        .select('id, content, position')
        .single();

      if (error) throw error;

      setEntry(prev => ({
        id: entryId,
        entry_date: dateString,
        tasks: prev?.tasks || [],
        notes: prev?.notes || [],
        gratitude: [...(prev?.gratitude || []), data],
      }));
    } catch (error) {
      console.error('Error adding gratitude:', error);
      toast.error('Failed to add gratitude');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteGratitude = async (gratitudeId: string) => {
    if (!entry) return;

    const originalGratitude = entry.gratitude;
    setEntry(prev => prev ? {
      ...prev,
      gratitude: prev.gratitude.filter(g => g.id !== gratitudeId),
    } : null);

    try {
      const { error } = await supabase
        .from('daily_gratitude')
        .delete()
        .eq('id', gratitudeId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting gratitude:', error);
      setEntry(prev => prev ? { ...prev, gratitude: originalGratitude } : null);
      toast.error('Failed to delete gratitude');
    }
  };

  const completedTasksCount = entry?.tasks.filter(t => t.is_completed).length || 0;
  const totalTasksCount = entry?.tasks.length || 0;
  const completionPercent = totalTasksCount > 0 
    ? Math.round((completedTasksCount / totalTasksCount) * 100) 
    : 0;

  return {
    entry,
    isLoading,
    isSaving,
    addTask,
    toggleTask,
    deleteTask,
    addNote,
    deleteNote,
    addGratitude,
    deleteGratitude,
    completedTasksCount,
    totalTasksCount,
    completionPercent,
    refetch: fetchEntry,
  };
}
