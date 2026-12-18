import { useMemo } from 'react';
import { LucideIcon, Flame, Target, TrendingUp, Zap, Star, Flag, CheckCircle } from 'lucide-react';

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
  link: string;
  icon: LucideIcon;
  color: string;
}

interface UpNextData {
  // Member streak data
  streak: {
    current_streak: number;
    last_activity_date: string | null;
  } | null;
  
  // Weekly goals data
  weeklyGoals: {
    total: number;
    completed: number;
  };
  
  // Daily entry data
  dailyEntry: {
    totalTasks: number;
    completedTasks: number;
  };
  
  // Initiatives data
  initiatives: {
    activeCount: number;
    overallProgress: number;
  };
  
  // Vision goals data
  visionGoals: {
    total: number;
    completed: number;
  };
  
  // Game stats
  hasPlayedSpeedTest: boolean;
  
  // Starred videos
  starredVideosCount: number;
  
  // Flag indicating weekly goals deadline has passed (Sunday 5 PM)
  weeklyGoalsDeadlinePassed?: boolean;
}

export function useUpNextRecommendations(data: UpNextData): Recommendation[] {
  return useMemo(() => {
    const recommendations: Recommendation[] = [];
    const today = new Date().toISOString().split('T')[0];

    // 1. Check if weekly goals need updating (replaces daily goals prompt)
    if (data.weeklyGoals.total === 0) {
      recommendations.push({
        id: 'weekly_goals_empty',
        title: 'Needs Attention',
        description: 'Set your goals for this week to stay on track',
        priority: data.weeklyGoalsDeadlinePassed ? 'high' : 'medium',
        action: 'Set Weekly Goals',
        link: '/portal/targets/weekly',
        icon: Target,
        color: 'text-orange-500',
      });
    }

    // 2. Check daily tasks incomplete
    if (data.dailyEntry.totalTasks > 0 && data.dailyEntry.completedTasks < data.dailyEntry.totalTasks) {
      const remaining = data.dailyEntry.totalTasks - data.dailyEntry.completedTasks;
      recommendations.push({
        id: 'daily_incomplete',
        title: 'Daily Tasks Incomplete',
        description: `You have ${remaining} task${remaining > 1 ? 's' : ''} left to complete today`,
        priority: 'high',
        action: 'Complete Tasks',
        link: '/portal/targets/daily',
        icon: Target,
        color: 'text-blue-500',
      });
    }

    // 3. Check weekly goals behind (< 50%)
    if (data.weeklyGoals.total > 0) {
      const completionRate = data.weeklyGoals.completed / data.weeklyGoals.total;
      if (completionRate < 0.5) {
        recommendations.push({
          id: 'weekly_behind',
          title: 'Update Weekly Goals',
          description: `Only ${data.weeklyGoals.completed}/${data.weeklyGoals.total} weekly goals completed`,
          priority: 'medium',
          action: 'Review Goals',
          link: '/portal/targets/weekly',
          icon: TrendingUp,
          color: 'text-yellow-500',
        });
      }
    }

    // 4. Check if game not played
    if (!data.hasPlayedSpeedTest) {
      recommendations.push({
        id: 'game_intro',
        title: 'Train Your Reflexes',
        description: 'Test your reaction speed with the Speed Test game',
        priority: 'low',
        action: 'Play Now',
        link: '#lab', // Special link handled by component
        icon: Zap,
        color: 'text-green-500',
      });
    }

    // 5. Check no starred videos
    if (data.starredVideosCount === 0) {
      recommendations.push({
        id: 'videos_empty',
        title: 'Star Your Favorites',
        description: 'Save up to 3 training videos for quick access',
        priority: 'low',
        action: 'Browse Videos',
        link: '/portal/videos',
        icon: Star,
        color: 'text-purple-500',
      });
    }

    // 6. Check initiatives stalled
    if (data.initiatives.activeCount > 0 && data.initiatives.overallProgress < 25) {
      recommendations.push({
        id: 'initiative_stalled',
        title: 'Initiative Needs Attention',
        description: 'Your active initiative has low progress',
        priority: 'medium',
        action: 'Continue Progress',
        link: '/portal/targets/initiatives',
        icon: Flag,
        color: 'text-red-500',
      });
    }

    // 7. All good message if no recommendations
    if (recommendations.length === 0) {
      recommendations.push({
        id: 'all_clear',
        title: "You're On Track!",
        description: 'Great work keeping up with your goals',
        priority: 'low',
        action: 'View Dashboard',
        link: '/portal',
        icon: CheckCircle,
        color: 'text-green-500',
      });
    }

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }, [data]);
}
