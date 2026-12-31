import { Link } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { UserAvatar } from "@/components/portal/UserAvatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Medal, Users, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { LEVEL_NAMES, type SortMetric } from "@/hooks/useLeaderboard";

interface LeaderboardMember {
  user_id: string;
  score_ms: number;
  level: number;
  profiles: {
    full_name: string;
    handle: string | null;
    avatar_url: string | null;
    sport: string | null;
  } | null;
}

interface CommunityLeaderboardProps {
  members: LeaderboardMember[];
  isLoading: boolean;
  sortBy: SortMetric;
  onSortChange: (value: SortMetric) => void;
  currentUserId?: string;
}

const sortOptions: { value: SortMetric; label: string }[] = [
  { value: 1, label: "Level 1 - Basic Reaction" },
  { value: 2, label: "Level 2 - Color Focus" },
  { value: 3, label: "Level 3 - Speed Chain" },
  { value: 4, label: "Level 4 - Reflex Catch" },
];

function getMedalColor(rank: number) {
  if (rank === 1) return "text-yellow-500";
  if (rank === 2) return "text-slate-400";
  if (rank === 3) return "text-amber-600";
  return null;
}

function formatTime(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(2)}s`;
  }
  return `${ms}ms`;
}

export function CommunityLeaderboard({
  members,
  isLoading,
  sortBy,
  onSortChange,
  currentUserId,
}: CommunityLeaderboardProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sort Selector */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Game Level</span>
        <Select value={String(sortBy)} onValueChange={(v) => onSortChange(Number(v) as SortMetric)}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={String(option.value)}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Empty State */}
      {members.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Timer className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No scores for {LEVEL_NAMES[sortBy]} yet</p>
          <p className="text-sm mt-1">Be the first to set a record!</p>
        </div>
      ) : (
        /* Leaderboard List */
        <div className="space-y-2">
          {members.map((member, index) => {
            const rank = index + 1;
            const medalColor = getMedalColor(rank);
            const isCurrentUser = member.user_id === currentUserId;
            const profile = member.profiles;

            return (
              <Link
                key={member.user_id}
                to={profile?.handle ? `/portal/member/${profile.handle}` : "#"}
                className={cn(
                  "block transition-colors",
                  !profile?.handle && "pointer-events-none"
                )}
              >
                <GlassCard
                  variant="surface"
                  padding="sm"
                  className={cn(
                    "flex items-center gap-3 hover:bg-muted/50 transition-colors",
                    isCurrentUser && "ring-2 ring-primary/50 bg-primary/5"
                  )}
                >
                  {/* Rank */}
                  <div className="w-8 flex items-center justify-center shrink-0">
                    {medalColor ? (
                      <Medal className={cn("w-6 h-6", medalColor)} />
                    ) : (
                      <span className="text-lg font-bold text-muted-foreground">#{rank}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <UserAvatar
                    avatarUrl={profile?.avatar_url}
                    fullName={profile?.full_name || "Unknown"}
                    size="sm"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn("font-semibold truncate", isCurrentUser && "text-primary")}>
                        {profile?.full_name || "Unknown"}
                      </span>
                      {isCurrentUser && (
                        <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">You</span>
                      )}
                    </div>
                    {profile?.handle && (
                      <span className="text-sm text-muted-foreground">@{profile.handle}</span>
                    )}
                  </div>

                  {/* Best Time */}
                  <div className="text-right shrink-0">
                    <div className="font-semibold text-lg">{formatTime(member.score_ms)}</div>
                    <div className="text-xs text-muted-foreground">Best Time</div>
                  </div>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
