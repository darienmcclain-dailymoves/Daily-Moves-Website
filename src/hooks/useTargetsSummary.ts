import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { startOfWeek, format } from 'date-fns';

export interface CategorySummary {
  id: string;
  name: string;
  total: number;
  completed: number;
  completionRate: number;
  color: string;
  bgColor: string;
}

interface TargetsSummaryResult {
  categories: CategorySummary[];
  isLoading: boolean;
}

export function useTargetsSummary(): TargetsSummaryResult {
  const { user } = useAuth();
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    const fetchSummary = async () => {
      try {
        const today = new Date();
        const currentYear = today.getFullYear();
        const weekStart = startOfWeek(today, { weekStartsOn: 6 }); // Saturday
        const weekStartString = format(weekStart, 'yyyy-MM-dd');
        const todayString = format(today, 'yyyy-MM-dd');

        // Fetch all data in parallel
        const [yearlyRes, weeklyRes, dailyEntryRes, initiativesRes] = await Promise.all([
          // Yearly vision goals
          supabase
            .from('vision_goals')
            .select('id, is_completed')
            .eq('user_id', user.id)
            .eq('year', currentYear),
          
          // Weekly goals for current week
          supabase
            .from('weekly_goals')
            .select('id, is_completed')
            .eq('user_id', user.id)
            .eq('week_start', weekStartString),
          
          // Today's daily entry
          supabase
            .from('daily_entries')
            .select('id')
            .eq('user_id', user.id)
            .eq('entry_date', todayString)
            .maybeSingle(),
          
          // Active initiatives with milestones
          supabase
            .from('initiatives')
            .select('id, status')
            .eq('user_id', user.id)
            .in('status', ['active', 'paused']),
        ]);

        // Get daily tasks if entry exists
        let dailyTasks: { id: string; is_completed: boolean }[] = [];
        if (dailyEntryRes.data?.id) {
          const { data: tasksData } = await supabase
            .from('daily_tasks')
            .select('id, is_completed')
            .eq('entry_id', dailyEntryRes.data.id);
          dailyTasks = tasksData || [];
        }

        // Get initiative milestones for active initiatives
        const activeInitiativeIds = (initiativesRes.data || []).map(i => i.id);
        let initiativeMilestones: { id: string; is_completed: boolean }[] = [];
        if (activeInitiativeIds.length > 0) {
          const { data: milestonesData } = await supabase
            .from('initiative_milestones')
            .select('id, is_completed')
            .in('initiative_id', activeInitiativeIds);
          initiativeMilestones = milestonesData || [];
        }

        const yearlyData = yearlyRes.data || [];
        const weeklyData = weeklyRes.data || [];

        const calcRate = (completed: number, total: number) =>
          total > 0 ? Math.round((completed / total) * 100) : 0;

        const categorySummaries: CategorySummary[] = [
          {
            id: 'daily',
            name: 'Daily',
            total: dailyTasks.length,
            completed: dailyTasks.filter(t => t.is_completed).length,
            completionRate: calcRate(
              dailyTasks.filter(t => t.is_completed).length, 
              dailyTasks.length
            ),
            color: 'text-primary',
            bgColor: 'bg-primary',
          },
          {
            id: 'weekly',
            name: 'Weekly',
            total: weeklyData.length,
            completed: weeklyData.filter(g => g.is_completed).length,
            completionRate: calcRate(
              weeklyData.filter(g => g.is_completed).length, 
              weeklyData.length
            ),
            color: 'text-orange-500',
            bgColor: 'bg-orange-500',
          },
          {
            id: 'monthly',
            name: 'Monthly',
            total: initiativeMilestones.length,
            completed: initiativeMilestones.filter(m => m.is_completed).length,
            completionRate: calcRate(
              initiativeMilestones.filter(m => m.is_completed).length,
              initiativeMilestones.length
            ),
            color: 'text-green-500',
            bgColor: 'bg-green-500',
          },
          {
            id: 'yearly',
            name: 'Yearly',
            total: yearlyData.length,
            completed: yearlyData.filter(g => g.is_completed).length,
            completionRate: calcRate(
              yearlyData.filter(g => g.is_completed).length, 
              yearlyData.length
            ),
            color: 'text-purple-500',
            bgColor: 'bg-purple-500',
          },
        ];

        setCategories(categorySummaries);
      } catch (error) {
        console.error('Error fetching targets summary:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSummary();
  }, [user?.id]);

  return {
    categories,
    isLoading,
  };
}
