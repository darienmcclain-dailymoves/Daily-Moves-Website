import { GlassCard } from "@/components/ui/GlassCard";
import { BarChart3, Medal, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

interface LevelStats {
  level: number;
  levelName: string;
  icon: string;
  bestTime: number | null;
  rank: number | null;
  totalPlayers: number;
}

interface PersonalStats {
  levels: LevelStats[];
}

interface PersonalLeaderboardProps {
  stats: PersonalStats | null;
  isLoading: boolean;
}

function formatTime(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(2)}s`;
  }
  return `${ms}ms`;
}

function LevelStatCard({ stat }: { stat: LevelStats }) {
  const isTopThree = stat.rank !== null && stat.rank <= 3;
  
  const getMedalColor = () => {
    if (stat.rank === 1) return "text-yellow-500";
    if (stat.rank === 2) return "text-slate-400";
    if (stat.rank === 3) return "text-amber-600";
    return "text-muted-foreground";
  };

  const getIconBgColor = () => {
    switch (stat.level) {
      case 1: return "bg-green-500/20 text-green-500";
      case 2: return "bg-blue-500/20 text-blue-500";
      case 3: return "bg-purple-500/20 text-purple-500";
      case 4: return "bg-orange-500/20 text-orange-500";
      default: return "bg-primary/20 text-primary";
    }
  };

  return (
    <GlassCard variant="surface" padding="md" className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn("p-2 rounded-lg text-lg", getIconBgColor())}>
            {stat.icon}
          </div>
          <div>
            <span className="text-sm font-medium">Level {stat.level}</span>
            <p className="text-xs text-muted-foreground">{stat.levelName}</p>
          </div>
        </div>
        {isTopThree && <Medal className={cn("w-5 h-5", getMedalColor())} />}
      </div>
      <div className="flex items-baseline justify-between">
        {stat.bestTime !== null ? (
          <>
            <span className="text-2xl font-bold">{formatTime(stat.bestTime)}</span>
            <span className="text-sm text-muted-foreground">
              Rank <span className="font-semibold text-foreground">#{stat.rank}</span> of {stat.totalPlayers}
            </span>
          </>
        ) : (
          <>
            <span className="text-lg text-muted-foreground">No score yet</span>
            <span className="text-sm text-muted-foreground">Play to compete!</span>
          </>
        )}
      </div>
    </GlassCard>
  );
}

export function PersonalLeaderboard({ stats, isLoading }: PersonalLeaderboardProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Timer className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>No game scores yet</p>
        <p className="text-sm mt-1">Play Speed Test to see your rankings!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <GlassCard variant="solid" padding="lg" className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          <span className="text-lg font-semibold">Your Best Times</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Compete against the community across all 4 game levels
        </p>
      </GlassCard>

      {/* Stats Grid */}
      <div className="grid gap-3">
        {stats.levels.map((stat) => (
          <LevelStatCard key={stat.level} stat={stat} />
        ))}
      </div>
    </div>
  );
}
