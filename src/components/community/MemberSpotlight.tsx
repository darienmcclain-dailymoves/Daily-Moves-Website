import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GlassCard } from '@/components/ui/GlassCard';
import { UserAvatar } from '@/components/portal/UserAvatar';
import { StreakBadge } from './StreakBadge';
import { LevelBadge } from './LevelBadge';
import { supabase } from '@/integrations/supabase/client';
import { Flame, Trophy, Star } from 'lucide-react';

interface SpotlightMember {
  id: string;
  full_name: string;
  handle: string | null;
  avatar_url: string | null;
  avatar_crop: string | null;
  current_streak: number;
  total_wins: number;
  level: number;
}

export function MemberSpotlight() {
  const [topMembers, setTopMembers] = useState<SpotlightMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopMembers = async () => {
      try {
        // Fetch member streaks with profile info
        const { data: streaksData, error } = await supabase
          .from('member_streaks')
          .select('user_id, current_streak, total_wins, level')
          .order('current_streak', { ascending: false })
          .limit(5);

        if (error) throw error;

        if (!streaksData || streaksData.length === 0) {
          setTopMembers([]);
          return;
        }

        // Fetch profiles for these users
        const userIds = streaksData.map(s => s.user_id);
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, avatar_crop, handle')
          .in('id', userIds);

        const profilesMap = new Map(profilesData?.map(p => [p.id, p]) || []);

        const members: SpotlightMember[] = streaksData
          .map(s => ({
            id: s.user_id,
            full_name: profilesMap.get(s.user_id)?.full_name || 'Unknown',
            handle: profilesMap.get(s.user_id)?.handle || null,
            avatar_url: profilesMap.get(s.user_id)?.avatar_url || null,
            avatar_crop: profilesMap.get(s.user_id)?.avatar_crop || null,
            current_streak: s.current_streak,
            total_wins: s.total_wins,
            level: s.level,
          }))
          .filter(m => m.current_streak > 0 || m.total_wins > 0);

        setTopMembers(members);
      } catch (error) {
        console.error('Error fetching top members:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTopMembers();
  }, []);

  if (loading) {
    return (
      <GlassCard className="p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-5 bg-muted rounded w-24"></div>
          <div className="flex gap-3 overflow-x-auto">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 w-20 bg-muted rounded-lg flex-shrink-0"></div>
            ))}
          </div>
        </div>
      </GlassCard>
    );
  }

  if (topMembers.length === 0) {
    return (
      <GlassCard className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Star className="text-amber-500" size={18} />
          <h3 className="font-semibold text-foreground">Top Movers</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Start posting wins to appear here!
        </p>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <Star className="text-amber-500" size={18} />
        <h3 className="font-semibold text-foreground">Top Movers</h3>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
        {topMembers.map((member, index) => {
          const cardContent = (
            <>
              <div className="relative">
                <UserAvatar 
                  avatarUrl={member.avatar_url}
                  avatarCrop={member.avatar_crop}
                  fullName={member.full_name}
                  size="sm"
                  className="h-12 w-12 border-2 border-primary/30"
                />
                {index === 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center">
                    <Trophy size={10} className="text-white" />
                  </div>
                )}
              </div>
              
              <span className="mt-2 text-xs font-medium text-foreground text-center truncate max-w-[80px]">
                {member.full_name.split(' ')[0]}
              </span>
              
              {member.handle && (
                <span className="text-primary text-[10px] truncate max-w-[80px]">
                  @{member.handle}
                </span>
              )}
              
              <div className="mt-1 flex flex-col items-center gap-0.5">
                <LevelBadge level={member.level} size="sm" showTitle={false} />
                {member.current_streak > 0 && (
                  <StreakBadge streak={member.current_streak} size="sm" showLabel={false} />
                )}
              </div>
            </>
          );

          return member.handle ? (
            <Link
              key={member.id}
              to={`/portal/member/${member.handle}`}
              className="flex-shrink-0 flex flex-col items-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors min-w-[90px]"
            >
              {cardContent}
            </Link>
          ) : (
            <div
              key={member.id}
              className="flex-shrink-0 flex flex-col items-center p-3 rounded-lg bg-muted/30 min-w-[90px]"
            >
              {cardContent}
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
