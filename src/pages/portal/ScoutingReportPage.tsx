import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
 import { Navigate } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { Progress } from "@/components/ui/progress";
import { UserAvatar } from "@/components/portal/UserAvatar";
import { LevelBadge } from "@/components/community/LevelBadge";
import { ActiveQuestBanner } from "@/components/portal/ActiveQuestBanner";
import { SkillDetailDialog } from "@/components/portal/SkillDetailDialog";
import { 
  useSkillScores, 
  SKILL_CATEGORIES, 
  SKILL_LABELS, 
  SKILL_DESCRIPTIONS,
  LEVEL_THRESHOLDS,
  ROOKIE_CATEGORY_THRESHOLD,
  SkillCategory,
} from "@/hooks/useSkillScores";
import { useSkillQuests } from "@/hooks/useSkillQuests";
import { useDailyGamePlays } from "@/hooks/useDailyGamePlays";
import { useBreathingExercises } from "@/hooks/useBreathingExercises";
import { usePhysicalExercises } from "@/hooks/usePhysicalExercises";
import { useShirtReward } from "@/hooks/useShirtReward";
import { 
  Brain, 
  Target, 
  Zap, 
  Dumbbell, 
  Crosshair,
  Heart,
  TrendingUp,
  ChevronLeft,
  Gift,
  Trophy,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const SKILL_ICONS: Record<SkillCategory, React.ComponentType<{ className?: string }>> = {
  mentality: Brain,
  focus: Target,
  reflex: Zap,
  strength: Dumbbell,
  control: Crosshair,
  trust: Heart,
};

const SKILL_COLORS: Record<SkillCategory, string> = {
  mentality: 'text-purple-500',
  focus: 'text-blue-500',
  reflex: 'text-yellow-500',
  strength: 'text-red-500',
  control: 'text-green-500',
  trust: 'text-pink-500',
};

const SKILL_BAR_COLORS: Record<SkillCategory, string> = {
  mentality: 'bg-purple-500',
  focus: 'bg-blue-500',
  reflex: 'bg-yellow-500',
  strength: 'bg-red-500',
  control: 'bg-green-500',
  trust: 'bg-pink-500',
};

export default function ScoutingReportPage() {
   const { user, role } = useAuth();
  const [selectedSkill, setSelectedSkill] = useState<SkillCategory | null>(null);
  const [reflexCompletedToday, setReflexCompletedToday] = useState(false);
  const [focusCompletedToday, setFocusCompletedToday] = useState(false);
  const [strengthCompletedToday, setStrengthCompletedToday] = useState(false);
  const { 
    scores, 
    loading, 
    totalPoints, 
    maxPoints, 
    level, 
    levelTitle, 
    nextLevelInfo,
    completedCategories,
    completedCategoriesMap,
  } = useSkillScores();
  const { activeQuest, quests, getWeeklyQuestCount } = useSkillQuests();
  const { hasClaimed } = useShirtReward();
  const { getTodayPointsAwarded: getReflexPointsAwarded } = useDailyGamePlays();
  const { getTodayPointsAwarded: getFocusPointsAwarded } = useBreathingExercises();
  const { getTodayPointsAwarded: getStrengthPointsAwarded } = usePhysicalExercises();

  const weeklyQuestCount = getWeeklyQuestCount();
  const recentQuests = quests.slice(0, 5);

  // Check reflex/focus/strength completion status when dialog opens
  useEffect(() => {
    if (selectedSkill === 'reflex') {
      getReflexPointsAwarded().then(setReflexCompletedToday);
    }
    if (selectedSkill === 'focus') {
      getFocusPointsAwarded().then(setFocusCompletedToday);
    }
    if (selectedSkill === 'strength') {
      getStrengthPointsAwarded().then(setStrengthCompletedToday);
    }
  }, [selectedSkill, getReflexPointsAwarded, getFocusPointsAwarded, getStrengthPointsAwarded]);

   // Redirect free users to upgrade page
   if (role === "free") {
     return <Navigate to="/portal/upgrade" replace />;
   }
 
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-32 bg-muted/30 rounded-lg" />
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 bg-muted/30 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Button */}
      <Link 
        to="/portal" 
        className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors text-sm"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Locker Room
      </Link>

      {/* Active Quest Banner */}
      {activeQuest && (
        <ActiveQuestBanner quest={activeQuest} />
      )}

      {/* Header Card */}
      <GlassCard padding="lg" className="border-primary/20">
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
          <UserAvatar 
            avatarUrl={user?.avatar_url}
            avatarCrop={user?.avatar_crop}
            fullName={user?.full_name}
            size="lg"
            className="w-20 h-20 md:w-24 md:h-24 border-4 border-primary/20"
          />
          <div className="text-center md:text-left flex-1">
            <Headline as="h1" size="lg" className="text-xl md:text-3xl">
              Scouting Report
            </Headline>
            <p className="text-muted-foreground mt-1">{user?.full_name}</p>
            <div className="mt-2">
              <LevelBadge level={level} size="lg" showTitle />
            </div>
          </div>
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-bold text-primary">{totalPoints}</p>
            <p className="text-sm text-muted-foreground">Total Points</p>
          </div>
        </div>
      </GlassCard>

      {/* Level Progress */}
      <GlassCard padding="lg" className="bg-muted/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-2">Level Progress</h3>
            
            {/* Rookie-specific: Show category completion checklist */}
            {level === 1 ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Reach {ROOKIE_CATEGORY_THRESHOLD} points in all 6 categories to become a Grinder
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SKILL_CATEGORIES.map((category) => {
                    const isComplete = completedCategoriesMap[category];
                    return (
                      <div 
                        key={category}
                        className={cn(
                          "flex items-center gap-2 p-2 rounded-lg text-sm",
                          isComplete ? "bg-green-500/10" : "bg-muted/30"
                        )}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        )}
                        <span className={isComplete ? "text-green-600" : "text-muted-foreground"}>
                          {SKILL_LABELS[category]}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="text-sm font-medium text-primary">
                  {completedCategories}/6 categories complete
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span>Total Points: {totalPoints}/{nextLevelInfo?.pointsRequired || maxPoints} to {nextLevelInfo?.title || 'Max'}</span>
                  {nextLevelInfo && (
                    <span className="text-muted-foreground">
                      {Math.max(0, nextLevelInfo.pointsRequired - totalPoints)} pts needed
                    </span>
                  )}
                </div>
                
                <Progress 
                  value={nextLevelInfo 
                    ? Math.min(100, (totalPoints / nextLevelInfo.pointsRequired) * 100) 
                    : 100
                  } 
                  className="h-2"
                />

                {nextLevelInfo && (
                  <p className="text-sm text-muted-foreground mt-3">
                    {nextLevelInfo.pointsRequired - totalPoints} points until Level {nextLevelInfo.nextLevel} ({nextLevelInfo.title})
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Level Rewards */}
      <GlassCard padding="lg">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Level Rewards</h3>
        </div>
        
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-2">
          {LEVEL_THRESHOLDS.map((threshold) => {
            const isUnlocked = level >= threshold.level;
            const isCurrent = level === threshold.level;
            const hasReward = threshold.reward;
            
            return (
              <div 
                key={threshold.level}
                className={cn(
                  'relative p-2 rounded-lg text-center transition-all',
                  isCurrent && 'ring-2 ring-primary',
                  isUnlocked ? 'bg-primary/10' : 'bg-muted/30'
                )}
              >
                <div className={cn(
                  'text-lg font-bold',
                  isUnlocked ? 'text-primary' : 'text-muted-foreground'
                )}>
                  {threshold.level}
                </div>
                <div className={cn(
                  'text-[10px] truncate',
                  isUnlocked ? 'text-foreground' : 'text-muted-foreground'
                )}>
                  {threshold.title}
                </div>
                {hasReward && (
                  <div className="absolute -top-1 -right-1">
                    <Gift className={cn(
                      'w-4 h-4',
                      isUnlocked && !hasClaimed ? 'text-primary' : 
                      hasClaimed ? 'text-muted-foreground' : 'text-muted-foreground/50'
                    )} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        {level >= 4 && !hasClaimed && (
          <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">Free shirt reward available!</span>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Skills Grid */}
      <div className="space-y-4">
        <Headline as="h2" size="md" className="text-lg">Skill Categories</Headline>
        
        {SKILL_CATEGORIES.map((category) => {
          const Icon = SKILL_ICONS[category];
          const points = scores[category];
          const colorClass = SKILL_COLORS[category];
          const barColorClass = SKILL_BAR_COLORS[category];

          return (
            <GlassCard 
              key={category} 
              padding="md" 
              className="hover:bg-muted/30 transition-colors cursor-pointer group"
              onClick={() => setSelectedSkill(category)}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
                  colorClass.replace('text-', 'bg-') + '/10'
                )}>
                  <Icon className={cn("w-6 h-6", colorClass)} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-semibold">{SKILL_LABELS[category]}</h3>
                      <p className="text-xs text-muted-foreground hidden sm:block">
                        {SKILL_DESCRIPTIONS[category]}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {level === 1 ? (
                        <>
                          <span className="text-lg font-bold tabular-nums">
                            {points}<span className="text-muted-foreground text-sm">/{ROOKIE_CATEGORY_THRESHOLD}</span>
                          </span>
                          {points >= ROOKIE_CATEGORY_THRESHOLD ? (
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                          ) : null}
                        </>
                      ) : (
                        <span className="text-lg font-bold tabular-nums">
                          {points}<span className="text-muted-foreground text-sm">/100</span>
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                  
                  <div className="relative h-3 w-full overflow-hidden rounded-full bg-secondary">
                    <div 
                      className={cn("h-full transition-all duration-500", barColorClass)}
                      style={{ width: `${level === 1 ? Math.min(100, (points / ROOKIE_CATEGORY_THRESHOLD) * 100) : points}%` }}
                    />
                  </div>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Quest History */}
      <GlassCard padding="lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Weekly Quests</h3>
          </div>
          <span className="text-sm text-muted-foreground">
            {weeklyQuestCount}/2 this week
          </span>
        </div>
        
        {recentQuests.length > 0 ? (
          <div className="space-y-2">
            {recentQuests.map((quest) => (
              <div 
                key={quest.id}
                className="flex items-center gap-3 p-2 rounded-lg bg-muted/20"
              >
                {quest.status === 'completed' ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{quest.title}</p>
                  <p className="text-xs text-muted-foreground capitalize">{quest.category}</p>
                </div>
                <span className={cn(
                  "text-xs font-medium px-2 py-0.5 rounded-full",
                  quest.status === 'completed' 
                    ? 'bg-green-500/10 text-green-500' 
                    : 'bg-muted text-muted-foreground'
                )}>
                  {quest.status === 'completed' ? `+${quest.points_reward}` : 'Expired'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">
            No quests yet. Random quests will appear throughout the week!
          </p>
        )}
      </GlassCard>

      {/* Skill Detail Dialog */}
      <SkillDetailDialog 
        skill={selectedSkill}
        points={selectedSkill ? scores[selectedSkill] : 0}
        onClose={() => setSelectedSkill(null)}
        reflexCompletedToday={reflexCompletedToday}
        focusCompletedToday={focusCompletedToday}
        strengthCompletedToday={strengthCompletedToday}
      />
    </div>
  );
}
