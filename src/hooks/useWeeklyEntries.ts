import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { startOfWeek, addDays, format } from 'date-fns';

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

export interface DayEntry {
  date: Date;
  dateString: string;
  entryId: string | null;
  tasks: DailyTask[];
  notes: DailyNote[];
  gratitude: DailyGratitude[];
  completedTasksCount: number;
  totalTasksCount: number;
  completionPercent: number;
}

export function useWeeklyEntries(weekStartDate: Date) {
  const { user } = useAuth();
  const [entries, setEntries] = useState<DayEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Get start of week (Sunday)
  const weekStart = startOfWeek(weekStartDate, { weekStartsOn: 0 });

  const fetchWeekEntries = useCallback(async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      // Generate all 7 days of the week
      const weekDays: DayEntry[] = [];
      for (let i = 0; i < 7; i++) {
        const day = addDays(weekStart, i);
        weekDays.push({
          date: day,
          dateString: format(day, 'yyyy-MM-dd'),
          entryId: null,
          tasks: [],
          notes: [],
          gratitude: [],
          completedTasksCount: 0,
          totalTasksCount: 0,
          completionPercent: 0,
        });
      }

      // Fetch all entries for the week
      const startDate = format(weekStart, 'yyyy-MM-dd');
      const endDate = format(addDays(weekStart, 6), 'yyyy-MM-dd');

      const { data: entriesData, error: entriesError } = await supabase
        .from('daily_entries')
        .select('id, entry_date')
        .eq('user_id', user.id)
        .gte('entry_date', startDate)
        .lte('entry_date', endDate);

      if (entriesError) throw entriesError;

      if (entriesData && entriesData.length > 0) {
        const entryIds = entriesData.map(e => e.id);

        // Fetch all tasks, notes, and gratitude for all entries in the week
        const [tasksRes, notesRes, gratitudeRes] = await Promise.all([
          supabase
            .from('daily_tasks')
            .select('id, content, is_completed, position, entry_id')
            .in('entry_id', entryIds)
            .order('position', { ascending: true }),
          supabase
            .from('daily_notes')
            .select('id, content, position, entry_id')
            .in('entry_id', entryIds)
            .order('position', { ascending: true }),
          supabase
            .from('daily_gratitude')
            .select('id, content, position, entry_id')
            .in('entry_id', entryIds)
            .order('position', { ascending: true }),
        ]);

        if (tasksRes.error) throw tasksRes.error;
        if (notesRes.error) throw notesRes.error;
        if (gratitudeRes.error) throw gratitudeRes.error;

        // Map data to each day
        for (const dayEntry of weekDays) {
          const matchingEntry = entriesData.find(e => e.entry_date === dayEntry.dateString);
          if (matchingEntry) {
            dayEntry.entryId = matchingEntry.id;
            dayEntry.tasks = (tasksRes.data || []).filter(t => t.entry_id === matchingEntry.id);
            dayEntry.notes = (notesRes.data || []).filter(n => n.entry_id === matchingEntry.id);
            dayEntry.gratitude = (gratitudeRes.data || []).filter(g => g.entry_id === matchingEntry.id);
            dayEntry.totalTasksCount = dayEntry.tasks.length;
            dayEntry.completedTasksCount = dayEntry.tasks.filter(t => t.is_completed).length;
            dayEntry.completionPercent = dayEntry.totalTasksCount > 0
              ? Math.round((dayEntry.completedTasksCount / dayEntry.totalTasksCount) * 100)
              : 0;
          }
        }
      }

      setEntries(weekDays);
    } catch (error) {
      console.error('Error fetching weekly entries:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, weekStart.toISOString()]);

  useEffect(() => {
    fetchWeekEntries();
  }, [fetchWeekEntries]);

  return {
    entries,
    isLoading,
    weekStart,
    refetch: fetchWeekEntries,
  };
}
