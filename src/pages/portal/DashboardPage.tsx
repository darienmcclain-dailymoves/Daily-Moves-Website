import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { Progress } from "@/components/ui/progress";
import { 
  ChevronRight,
  ChevronLeft,
  Target,
  X,
  Star,
  Play,
  User,
  FlaskConical,
  Zap,
  Wind,
  Dumbbell,
  Clock,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Circle,
  Loader2,
  Check,
  TrendingUp,
  Trophy,
   ClipboardList,
   Lock,
   Brain,
   Crosshair,
   Heart,
   Crown
} from "lucide-react";
import { useSkillScores, LEVEL_THRESHOLDS } from "@/hooks/useSkillScores";
import { LevelBadge } from "@/components/community/LevelBadge";
import { useHabits } from "@/hooks/useHabits";
import { mockAthletePrograms, mockProgressLogs } from "@/data/mockPortalData";
import { useWeeklyGoals } from "@/hooks/useWeeklyGoals";
import { useDailyEntry } from "@/hooks/useDailyEntry";
import { useMemberStreak } from "@/hooks/useMemberStreak";
import { useInitiatives } from "@/hooks/useInitiatives";
import { useVisionGoals } from "@/hooks/useVisionGoals";
import { useTargetsSummary } from "@/hooks/useTargetsSummary";
import { startOfWeek, format } from "date-fns";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SpeedTestGame } from "@/components/portal/SpeedTestGame";
import { BreathingGame } from "@/components/portal/BreathingGame";
import { PhysicalExerciseGame } from "@/components/portal/PhysicalExerciseGame";
import { LeaderboardView } from "@/components/portal/LeaderboardView";
import { UserAvatar } from "@/components/portal/UserAvatar";
import { useBreathingExercises } from "@/hooks/useBreathingExercises";
import { usePhysicalExercises } from "@/hooks/usePhysicalExercises";
import { cn } from "@/lib/utils";
 import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  yearly: Calendar,
  monthly: CalendarDays,
  weekly: Target,
  daily: Clock,
};

// Goal Display Components for Dashboard
function FocusProjectsDisplay({ 
  tasks, 
  onToggle 
}: { 
  tasks: Array<{ id: string; content: string; is_completed: boolean }>; 
  onToggle?: (taskId: string) => void;
}) {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No daily projects set for today</p>
        <Link to="/portal/targets/daily" className="text-primary text-sm hover:underline mt-2 inline-block">
          Add projects →
        </Link>
      </div>
    );
  }

  const displayTasks = tasks.slice(0, 5);
  const remaining = tasks.length - 5;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-primary" />
        <span className="font-medium">Today's Daily Projects</span>
      </div>
      {displayTasks.map((task) => (
        <button 
          key={task.id} 
          className="flex items-start gap-3 w-full text-left hover:bg-muted/50 rounded-lg p-1 -ml-1 transition-colors"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggle?.(task.id);
          }}
        >
          {task.is_completed ? (
            <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
          ) : (
            <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          )}
          <span className={cn(
            "text-sm",
            task.is_completed && "line-through text-muted-foreground"
          )}>
            {task.content}
          </span>
        </button>
      ))}
      {remaining > 0 && (
        <p className="text-sm text-muted-foreground pl-8">and {remaining} more...</p>
      )}
    </div>
  );
}

function SprintProjectsDisplay({ goals }: { goals: Array<{ id: string; content: string; is_completed: boolean }> }) {
  if (goals.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No weekly projects set</p>
        <Link to="/portal/targets/weekly" className="text-orange-500 text-sm hover:underline mt-2 inline-block">
          Add projects →
        </Link>
      </div>
    );
  }

  const displayGoals = goals.slice(0, 5);
  const remaining = goals.length - 5;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-5 h-5 text-orange-500" />
        <span className="font-medium">Current Weekly Projects</span>
      </div>
      {displayGoals.map((goal) => (
        <div key={goal.id} className="flex items-start gap-3">
          {goal.is_completed ? (
            <CheckCircle2 className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          ) : (
            <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          )}
          <span className={cn(
            "text-sm",
            goal.is_completed && "line-through text-muted-foreground"
          )}>
            {goal.content}
          </span>
        </div>
      ))}
      {remaining > 0 && (
        <p className="text-sm text-muted-foreground pl-8">and {remaining} more...</p>
      )}
    </div>
  );
}

function InitiativeProjectsDisplay({ initiatives }: { initiatives: Array<{ id: string; title: string; status: string; current_phase: number; total_phases: number; milestones: Array<{ is_completed: boolean }> }> }) {
  const activeInitiatives = initiatives.filter(i => i.status === 'active' || i.status === 'paused');
  
  if (activeInitiatives.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <CalendarDays className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No monthly projects</p>
        <Link to="/portal/targets/monthly" className="text-green-500 text-sm hover:underline mt-2 inline-block">
          Start a project →
        </Link>
      </div>
    );
  }

  const displayInitiatives = activeInitiatives.slice(0, 3);
  const remaining = activeInitiatives.length - 3;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <CalendarDays className="w-5 h-5 text-green-500" />
        <span className="font-medium">Monthly Projects</span>
      </div>
      {displayInitiatives.map((initiative) => {
        const completedMilestones = initiative.milestones.filter(m => m.is_completed).length;
        const totalMilestones = initiative.milestones.length;
        const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
        
        return (
          <div key={initiative.id} className="flex items-start gap-3 p-3 bg-muted/20 rounded-lg">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{initiative.title}</p>
              <p className="text-xs text-muted-foreground">
                Phase {initiative.current_phase} of {initiative.total_phases} • {completedMilestones}/{totalMilestones} milestones
              </p>
            </div>
            <div className="text-xs font-medium text-green-500">
              {progress}%
            </div>
          </div>
        );
      })}
      {remaining > 0 && (
        <p className="text-sm text-muted-foreground">and {remaining} more...</p>
      )}
    </div>
  );
}

function VisionProjectsDisplay({ goals }: { goals: Array<{ id: string; content: string; is_completed: boolean }> }) {
  if (goals.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No yearly goals set</p>
        <Link to="/portal/targets/yearly" className="text-purple-500 text-sm hover:underline mt-2 inline-block">
          Add goals →
        </Link>
      </div>
    );
  }

  const displayGoals = goals.slice(0, 5);
  const remaining = goals.length - 5;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-purple-500" />
        <span className="font-medium">Yearly Goals</span>
      </div>
      {displayGoals.map((goal) => (
        <div key={goal.id} className="flex items-start gap-3">
          {goal.is_completed ? (
            <CheckCircle2 className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
          ) : (
            <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          )}
          <span className={cn(
            "text-sm",
            goal.is_completed && "line-through text-muted-foreground"
          )}>
            {goal.content}
          </span>
        </div>
      ))}
      {remaining > 0 && (
        <p className="text-sm text-muted-foreground pl-8">and {remaining} more...</p>
      )}
    </div>
  );
}


interface StarredVideoWithDetails {
  id: string;
  video_id: string;
  position: number;
  video: {
    id: string;
    title: string;
    thumbnail_url: string | null;
  } | null;
}

export default function DashboardPage() {
  const { user, role, refreshRole } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [starredVideos, setStarredVideos] = useState<StarredVideoWithDetails[]>([]);
  const [showLabModal, setShowLabModal] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [selectedGame, setSelectedGame] = useState<'speedtest' | 'breathing' | 'physical' | null>(null);
  const [bestTime, setBestTime] = useState<number | null>(() => {
    const saved = localStorage.getItem('speedTestBest');
    return saved ? parseInt(saved, 10) : null;
  });
  const [loadingStarred, setLoadingStarred] = useState(true);
   const [showScoutingTeaser, setShowScoutingTeaser] = useState(false);
 
   // Check if user is free
   const isFreeUser = role === "free";

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 0 });
  const currentYear = today.getFullYear();
  
  const { goals: weeklyGoals, completedCount: weeklyCompleted } = useWeeklyGoals(weekStart);
  const { entry: dailyEntry, completedTasksCount, totalTasksCount } = useDailyEntry(today);
  const { streak } = useMemberStreak();
  const { totalPoints, level, levelTitle, nextLevelInfo, maxPoints } = useSkillScores();
  const { activeCount: initiativeActiveCount, overallProgress: initiativeProgress } = useInitiatives();
  const { goals: visionGoals, completedCount: visionCompleted } = useVisionGoals(currentYear);
  const { recordBreathingExercise } = useBreathingExercises();
  const { recordPhysicalExercise } = usePhysicalExercises();

  const handleNewBest = (time: number) => {
    setBestTime(time);
    localStorage.setItem('speedTestBest', time.toString());
  };

  const handleBreathingComplete = async (technique: string, rounds: number) => {
    await recordBreathingExercise(technique, rounds);
  };

  const handlePhysicalComplete = async (routineType: string, routineName: string) => {
    await recordPhysicalExercise(routineType, routineName);
  };

  // Detect checkout success and sync role from Stripe
  useEffect(() => {
    if (searchParams.get("success") === "true") {
      const syncRoleAfterPayment = async () => {
        try {
          // Call check-subscription which will sync Stripe role to database
          await supabase.functions.invoke("check-subscription");
          // Then refresh local state from database
          await refreshRole();
        } catch (error) {
          console.error("Error syncing role after payment:", error);
        } finally {
          // Clean up URL
          setSearchParams({}, { replace: true });
        }
      };
      
      // Give Stripe a moment to finalize payment
      const timer = setTimeout(syncRoleAfterPayment, 1500);
      return () => clearTimeout(timer);
    }
  }, [searchParams, refreshRole, setSearchParams]);

  // Detect openLab query param and auto-open The Lab modal
  useEffect(() => {
    if (searchParams.get('openLab') === 'true') {
      setShowLabModal(true);
      // Clear the param so refreshing doesn't re-open
      searchParams.delete('openLab');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const fetchStarredVideos = async () => {
      if (!user) return;
      
      setLoadingStarred(true);
      try {
        const { data: starred, error: starredError } = await supabase
          .from('starred_videos')
          .select('id, video_id, position')
          .eq('user_id', user.id)
          .order('position', { ascending: true });

        if (starredError) throw starredError;

        if (starred && starred.length > 0) {
          const videoIds = starred.map(s => s.video_id);
          const { data: videos, error: videosError } = await supabase
            .from('videos')
            .select('id, title, thumbnail_url')
            .in('id', videoIds);

          if (videosError) throw videosError;

          const videoMap = new Map(videos?.map(v => [v.id, v]) || []);
          
          const starredWithDetails = starred.map(s => ({
            ...s,
            video: videoMap.get(s.video_id) || null
          }));
          
          setStarredVideos(starredWithDetails);
        } else {
          setStarredVideos([]);
        }
      } catch (error) {
        console.error('Error fetching starred videos:', error);
      } finally {
        setLoadingStarred(false);
      }
    };

    fetchStarredVideos();
  }, [user]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Welcome Header - Desktop Only */}
      <div className="hidden md:flex flex-col items-center md:flex-row md:items-center md:justify-between gap-4">
        <div className="text-center md:text-left">
          <Headline as="h1" size="lg" className="text-2xl md:text-4xl">
            Welcome Back, {user?.full_name?.split(" ")[0]}!
          </Headline>
          <p className="text-muted-foreground mt-1">
            Locker's open. Stats are live. Let's work.
          </p>
        </div>
      </div>

      {/* Athlete Profile Hero */}
      <Link to="/portal/profile">
        <GlassCard padding="sm" className="md:p-6 hover:bg-muted/50 transition-colors cursor-pointer group border-primary/20">
          <div className="flex flex-col gap-3 md:gap-6">
            {/* Top Row: Photo + Name/Title */}
            <div className="flex flex-row items-center justify-center md:justify-start gap-3 md:gap-6">
              {/* Profile Photo */}
              <UserAvatar 
                avatarUrl={user?.avatar_url}
                avatarCrop={user?.avatar_crop}
                fullName={user?.full_name}
                size="lg"
                className="md:w-40 md:h-40 border-4 border-primary/20 shadow-xl"
              />
              
              {/* Name & Title */}
              <div className="text-left md:flex-1">
                <p className="text-lg md:text-3xl font-bold">{user?.full_name || "Athlete"}</p>
                {user?.handle && (
                  <p className="text-primary text-sm md:text-base font-medium">@{user.handle}</p>
                )}
                <p className="text-muted-foreground text-sm md:text-base mt-0.5 md:mt-1">Player Profile</p>
              </div>
              
              {/* View Profile Arrow - Desktop Only */}
              <ChevronRight className="w-6 h-6 text-muted-foreground hidden md:block group-hover:translate-x-1 transition-transform" />
            </div>
            
            {/* Level Progress Section */}
            {(() => {
              const currentThreshold = LEVEL_THRESHOLDS.find(t => t.level === level)?.points || 0;
              const nextThreshold = nextLevelInfo?.pointsRequired || maxPoints;
              const progressInLevel = totalPoints - currentThreshold;
              const pointsToNextLevel = nextThreshold - currentThreshold;
              const progressPercent = pointsToNextLevel > 0 ? (progressInLevel / pointsToNextLevel) * 100 : 100;
              const isMaxLevel = level >= 9;
              
              return (
                <div className="bg-muted/30 rounded-lg p-3 md:p-4">
                  <div className="flex items-center justify-between mb-2">
                    <LevelBadge level={level} size="sm" />
                    <span className="text-xs text-muted-foreground">
                      {isMaxLevel 
                        ? "Max Level Reached" 
                        : `${totalPoints}/${nextThreshold} to ${nextLevelInfo?.title}`}
                    </span>
                  </div>
                  <Progress value={progressPercent} className="h-2" />
                </div>
              );
            })()}
            
            {/* Stats Row */}
            <div className="flex items-center justify-center md:justify-start gap-4 md:gap-6">
              <div className="text-center">
                <p className="text-base md:text-xl font-bold text-primary">{streak?.current_streak || 0}</p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
              <div className="text-center">
                <p className="text-base md:text-xl font-bold text-green-500">{weeklyCompleted}/{weeklyGoals.length}</p>
                <p className="text-xs text-muted-foreground">Weekly Goals</p>
              </div>
            </div>
          </div>
        </GlassCard>
      </Link>


      {/* Stats Grid - 2 cards on mobile, 3 on desktop */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {/* Scouting Report Card */}
        <GlassCard 
          padding="sm" 
           className="text-center group cursor-pointer hover:bg-muted/50 transition-colors md:p-4 relative" 
           onClick={() => {
             if (isFreeUser) {
               setShowScoutingTeaser(true);
             } else {
               navigate('/portal/scouting-report');
             }
           }}
          title="View your skill ratings and progress"
        >
           {/* Lock overlay for free users */}
           {isFreeUser && (
             <div className="absolute top-2 right-2 z-10">
               <Lock className="w-4 h-4 text-amber-500" />
             </div>
           )}
          <div className="w-8 h-8 md:w-12 md:h-12 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-1 md:mb-3 group-hover:bg-purple-500/20 transition-colors">
            <ClipboardList className="w-4 h-4 md:w-6 md:h-6 text-purple-500" />
          </div>
          <p className="text-sm md:text-lg font-bold">Scouting Report</p>
           <p className="text-sm text-muted-foreground hidden md:block">
             {isFreeUser ? "Locked" : "Skills"}
           </p>
        </GlassCard>

        <GlassCard
          padding="sm" 
          className="text-center group cursor-pointer hover:bg-muted/50 transition-colors md:p-4" 
          onClick={() => setShowLabModal(true)}
          title="Training exercises and games"
        >
          <div className="w-8 h-8 md:w-12 md:h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-1 md:mb-3 group-hover:bg-green-500/20 transition-colors">
            <FlaskConical className="w-4 h-4 md:w-6 md:h-6 text-green-500" />
          </div>
          <p className="text-sm md:text-lg font-bold">Play Now</p>
          <p className="text-sm text-muted-foreground hidden md:block">Lab</p>
        </GlassCard>


      </div>

      {/* Season Goals Cards */}
      <SeasonGoalsCards />

      {/* Starred Videos */}
      <GlassCard padding="lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            <Headline as="h2" size="md">My Starred Videos</Headline>
          </div>
          <Link 
            to="/portal/videos" 
            className="text-primary text-sm font-medium flex items-center gap-1 hover:underline"
          >
            Browse Videos <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingStarred ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-video bg-muted/30 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : starredVideos.length === 0 ? (
          <p className="text-center text-muted-foreground py-6">
            Star up to 3 favorite videos from the Video Library to see them here.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {starredVideos.map((starred) => (
              <button
                key={starred.id}
                onClick={() => navigate(`/portal/videos?video=${starred.video_id}`)}
                className="group text-left rounded-lg overflow-hidden bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="relative aspect-video bg-muted">
                  {starred.video?.thumbnail_url ? (
                    <img
                      src={starred.video.thumbnail_url}
                      alt={starred.video.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="w-8 h-8 text-muted-foreground/50" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 bg-primary/90 rounded-full flex items-center justify-center">
                      <Play className="w-6 h-6 text-primary-foreground ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute top-2 right-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-sm line-clamp-1">
                    {starred.video?.title || 'Unknown Video'}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Lab Selection Modal */}
      {showLabModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-card border border-border rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-xl font-bold">The Lab</h2>
              <button 
                onClick={() => setShowLabModal(false)}
                className="p-2 rounded-full hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Lab Options */}
            <div className="p-4 space-y-3">
              {/* Leaderboards Option */}
              <button
                onClick={() => {
                  setShowLabModal(false);
                  setShowLeaderboard(true);
                }}
                className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-left"
              >
                <div className="w-14 h-14 bg-amber-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <Trophy className="w-7 h-7 text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg">Leaderboards</h3>
                  <p className="text-sm text-muted-foreground">See where you rank</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>

              {/* Speed Test Game Option */}
              <button
                onClick={() => {
                  setShowLabModal(false);
                  setSelectedGame('speedtest');
                }}
                className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-left"
              >
                <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <Zap className="w-7 h-7 text-green-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg">Speed Test</h3>
                  <p className="text-sm text-muted-foreground">Test your reaction time</p>
                  {bestTime && (
                    <p className="text-xs text-green-500 mt-1">Best: {bestTime}ms</p>
                  )}
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>

              {/* Breathing Exercises Option */}
              <button
                onClick={() => {
                  setShowLabModal(false);
                  setSelectedGame('breathing');
                }}
                className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-left"
              >
                <div className="w-14 h-14 bg-blue-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <Wind className="w-7 h-7 text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg">Breathing Exercises</h3>
                  <p className="text-sm text-muted-foreground">Calm your mind & focus</p>
                  <p className="text-xs text-blue-500 mt-1">3 techniques available</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>

              {/* Physical Training Option */}
              <button
                onClick={() => {
                  setShowLabModal(false);
                  setSelectedGame('physical');
                }}
                className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-left"
              >
                <div className="w-14 h-14 bg-red-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <Dumbbell className="w-7 h-7 text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg">Physical Training</h3>
                  <p className="text-sm text-muted-foreground">Build your strength</p>
                  <p className="text-xs text-red-500 mt-1">3 routines available</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Speed Test Game Modal */}
      {selectedGame === 'speedtest' && (
        <SpeedTestGame
          onClose={() => setSelectedGame(null)}
          onNewBest={handleNewBest}
          currentBest={bestTime}
        />
      )}

      {/* Breathing Game Modal */}
      {selectedGame === 'breathing' && (
        <BreathingGame
          onClose={() => setSelectedGame(null)}
          onComplete={handleBreathingComplete}
        />
      )}

      {/* Physical Exercise Modal */}
      {selectedGame === 'physical' && (
        <PhysicalExerciseGame
          onClose={() => setSelectedGame(null)}
          onComplete={handlePhysicalComplete}
        />
      )}

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <LeaderboardView
          onBack={() => setShowLeaderboard(false)}
        />
      )}
       
       {/* Scouting Report Teaser Dialog (Free Users) */}
       <Dialog open={showScoutingTeaser} onOpenChange={setShowScoutingTeaser}>
         <DialogContent className="max-w-md">
           <DialogTitle className="flex items-center gap-2">
             <ClipboardList className="w-5 h-5 text-purple-500" />
             Scouting Report
           </DialogTitle>
           <DialogDescription>
             Unlock your personalized skill assessment
           </DialogDescription>
           
           <div className="space-y-4 py-4">
             <p className="text-sm text-muted-foreground">
               The Scouting Report tracks your progress across <strong className="text-foreground">6 key skill categories</strong>:
             </p>
             
             <div className="grid grid-cols-2 gap-2">
               <div className="flex items-center gap-2 p-2 bg-purple-500/10 rounded-lg">
                 <Brain className="w-4 h-4 text-purple-500" />
                 <span className="text-sm">Mentality</span>
               </div>
               <div className="flex items-center gap-2 p-2 bg-blue-500/10 rounded-lg">
                 <Target className="w-4 h-4 text-blue-500" />
                 <span className="text-sm">Focus</span>
               </div>
               <div className="flex items-center gap-2 p-2 bg-yellow-500/10 rounded-lg">
                 <Zap className="w-4 h-4 text-yellow-500" />
                 <span className="text-sm">Reflex</span>
               </div>
               <div className="flex items-center gap-2 p-2 bg-red-500/10 rounded-lg">
                 <Dumbbell className="w-4 h-4 text-red-500" />
                 <span className="text-sm">Strength</span>
               </div>
               <div className="flex items-center gap-2 p-2 bg-green-500/10 rounded-lg">
                 <Crosshair className="w-4 h-4 text-green-500" />
                 <span className="text-sm">Control</span>
               </div>
               <div className="flex items-center gap-2 p-2 bg-pink-500/10 rounded-lg">
                 <Heart className="w-4 h-4 text-pink-500" />
                 <span className="text-sm">Trust</span>
               </div>
             </div>
             
             <div className="bg-muted/30 rounded-lg p-3 space-y-2">
               <p className="text-sm font-medium">Athlete Plan Benefits:</p>
               <ul className="text-sm text-muted-foreground space-y-1">
                 <li>• Track your skills across 6 categories</li>
                 <li>• Level up from Rookie to Legend</li>
                 <li>• Unlock rewards like a free shirt at Level 4</li>
                 <li>• Complete weekly quests for bonus points</li>
               </ul>
             </div>
           </div>
           
           <div className="flex flex-col gap-2">
             <AthleticButton 
               variant="primary" 
               className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 text-black"
               onClick={() => {
                 setShowScoutingTeaser(false);
                 navigate('/portal/upgrade');
               }}
             >
               <Crown className="w-4 h-4 mr-2" />
               Upgrade to Athlete Plan
             </AthleticButton>
             <button 
               className="text-sm text-muted-foreground hover:text-foreground transition-colors"
               onClick={() => setShowScoutingTeaser(false)}
             >
               Maybe later
             </button>
           </div>
         </DialogContent>
       </Dialog>
    </div>
  );
}

// Game Stats Display Component
function GameStatsDisplay({ 
  habits, 
  onToggle, 
  todayIndex 
}: { 
  habits: Array<{ id: string; name: string; completedDays: boolean[] }>; 
  onToggle: (habitId: string, dayIndex: number) => void;
  todayIndex: number;
}) {
  if (habits.length === 0) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No habits set up yet</p>
        <Link to="/portal/progress" className="text-primary text-sm hover:underline">
          Add habits →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {habits.map((habit) => {
        const isCompleted = habit.completedDays[todayIndex];
        return (
          <button
            key={habit.id}
            onClick={() => onToggle(habit.id, todayIndex)}
            className="flex items-center gap-3 w-full text-left hover:bg-muted/50 rounded-lg p-2 transition-colors"
          >
            <div className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center transition-all flex-shrink-0",
              isCompleted
                ? "bg-green-500 text-white"
                : "bg-muted border-2 border-primary/30"
            )}>
              {isCompleted && <Check className="w-4 h-4" />}
            </div>
            <span className={cn(
              "text-sm",
              isCompleted && "line-through text-muted-foreground"
            )}>
              {habit.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function SeasonGoalsCards() {
  const { categories, isLoading } = useTargetsSummary();
  const today = new Date();
  const { entry: dailyEntry, isLoading: dailyLoading, toggleTask } = useDailyEntry(today);
  
  // Add habits hook for Game Stats
  const { habits, isLoading: habitsLoading, toggleDay } = useHabits(
    today.getFullYear(), 
    today.getMonth()
  );
  const todayIndex = today.getDate() - 1; // 0-indexed day of month

  // Get only the daily category
  const dailyCategory = categories.find(cat => cat.id === 'daily');
  const isDailyEmpty = !dailyEntry?.tasks || dailyEntry.tasks.length === 0;
  const allDailyCompleted = dailyEntry?.tasks && dailyEntry.tasks.length > 0 && 
    dailyEntry.tasks.every(task => task.is_completed);
  const showDailyAlert = isDailyEmpty;
  const DailyIcon = categoryIcons['daily'] || Target;

  return (
    <div className="space-y-4">
      {/* Combined Daily Card on Mobile, Separate on Desktop */}
      <GlassCard padding="md" className={cn(
        "bg-gradient-to-br from-primary/5 to-primary/10 overflow-hidden relative",
        showDailyAlert && !isLoading && "animate-blink-yellow border-2"
      )}>
        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : dailyCategory ? (
          <div className="space-y-4">
            {/* Header with stats */}
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    dailyCategory.bgColor.replace('bg-', 'bg-') + '/20'
                  )}>
                    <DailyIcon className={cn("w-5 h-5", dailyCategory.color)} />
                  </div>
                  <div>
                    <Headline as="h2" size="md">{dailyCategory.name}</Headline>
                    <p className="text-muted-foreground text-sm">Current progress</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-2xl font-bold">{dailyCategory.total}</p>
                    <p className="text-sm text-muted-foreground">Total</p>
                  </div>
                  <div>
                    <p className={cn("text-2xl font-bold", dailyCategory.color)}>{dailyCategory.completed}</p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-muted-foreground">{dailyCategory.total - dailyCategory.completed}</p>
                    <p className="text-sm text-muted-foreground">Remaining</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Divider - Mobile only */}
            <div className="border-t border-border/50 md:hidden" />

            {/* Tasks List - Mobile: inline, Desktop: separate card */}
            <div className="md:hidden min-h-[120px] relative pb-8">
              {dailyLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
              <FocusProjectsDisplay tasks={dailyEntry?.tasks || []} onToggle={toggleTask} />
              )}
              <Link 
                to="/portal/targets/daily"
                className="absolute bottom-0 right-0 text-sm text-primary hover:underline"
              >
                View all →
              </Link>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-4">No targets data available</p>
        )}
      </GlassCard>

      {/* Daily Tasks List Card - Desktop only */}
      <GlassCard padding="lg" className={cn(
        "overflow-hidden relative min-h-[200px] hidden md:block",
        showDailyAlert && !dailyLoading && "animate-blink-yellow border-2"
      )}>
        {dailyLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <FocusProjectsDisplay tasks={dailyEntry?.tasks || []} onToggle={toggleTask} />
        )}

        {/* View All Link */}
        <Link 
          to="/portal/targets/daily"
          className="absolute bottom-4 right-4 text-sm text-primary hover:underline"
        >
          View all →
        </Link>
      </GlassCard>

      {/* Game Stats Card */}
      <GlassCard padding="md" className="overflow-hidden relative">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <Headline as="h2" size="md">Game Stats</Headline>
            <p className="text-muted-foreground text-sm">
              {today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>

        {habitsLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <GameStatsDisplay 
            habits={habits} 
            onToggle={toggleDay} 
            todayIndex={todayIndex} 
          />
        )}

        <Link 
          to="/portal/progress"
          className="block text-right text-sm text-primary hover:underline mt-4"
        >
          View all →
        </Link>
      </GlassCard>
    </div>
  );
}
