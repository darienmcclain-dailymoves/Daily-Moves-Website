import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { GlassCard } from '@/components/ui/GlassCard';
import { UserAvatar } from '@/components/portal/UserAvatar';
import { Button } from '@/components/ui/button';
import { StreakBadge } from '@/components/community/StreakBadge';
import { LevelBadge } from '@/components/community/LevelBadge';
import { ArrowLeft, Trophy, MessageSquare, HelpCircle, Target, Calendar, Dumbbell, Mail } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { cn } from '@/lib/utils';

interface MemberProfile {
  id: string;
  full_name: string;
  handle: string | null;
  avatar_url: string | null;
  avatar_crop: string | null;
  bio: string | null;
  sport: string | null;
  goals: string | null;
  created_at: string;
}

interface MemberStreak {
  current_streak: number;
  total_wins: number;
  level: number;
}

interface MemberPost {
  id: string;
  content: string;
  post_type: 'win' | 'question' | 'update' | 'milestone';
  created_at: string;
}

const POST_TYPE_CONFIG = {
  win: { icon: Trophy, color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'Win' },
  question: { icon: HelpCircle, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Question' },
  update: { icon: MessageSquare, color: 'text-primary', bg: 'bg-primary/10', label: 'Update' },
  milestone: { icon: Target, color: 'text-green-500', bg: 'bg-green-500/10', label: 'Milestone' },
};

export default function MemberProfilePage() {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [streak, setStreak] = useState<MemberStreak | null>(null);
  const [recentPosts, setRecentPosts] = useState<MemberPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchMemberProfile = async () => {
      if (!handle) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        // Fetch profile by handle
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, full_name, handle, avatar_url, avatar_crop, bio, sport, goals, created_at')
          .eq('handle', handle)
          .single();

        if (profileError || !profileData) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        setProfile(profileData);

        // Fetch member streak data
        const { data: streakData } = await supabase
          .from('member_streaks')
          .select('current_streak, total_wins, level')
          .eq('user_id', profileData.id)
          .single();

        if (streakData) {
          setStreak(streakData);
        }

        // Fetch recent posts by this member
        const { data: postsData } = await supabase
          .from('community_posts')
          .select('id, content, post_type, created_at')
          .eq('author_id', profileData.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (postsData) {
          setRecentPosts(postsData as MemberPost[]);
        }
      } catch (error) {
        console.error('Error fetching member profile:', error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchMemberProfile();
  }, [handle]);

  // Redirect to own profile page if viewing self
  const isOwnProfile = user?.id === profile?.id;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-muted rounded" />
          <GlassCard className="p-6">
            <div className="flex flex-col items-center gap-4">
              <div className="h-24 w-24 rounded-full bg-muted" />
              <div className="h-6 w-32 bg-muted rounded" />
              <div className="h-4 w-24 bg-muted rounded" />
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} className="mr-2" />
          Back
        </Button>
        <GlassCard className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Member Not Found</h2>
          <p className="text-muted-foreground">
            This member profile doesn't exist or has been removed.
          </p>
          <Button className="mt-4" onClick={() => navigate('/portal/community')}>
            Back to Team Huddle
          </Button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} className="mr-2" />
        Back to Team Huddle
      </Button>

      {/* Profile Card */}
      <GlassCard className="p-6">
        <div className="flex flex-col items-center text-center">
          {/* Avatar */}
          <UserAvatar 
            avatarUrl={profile.avatar_url}
            avatarCrop={profile.avatar_crop}
            fullName={profile.full_name}
            size="xl"
            className="border-4 border-primary/20"
          />

          {/* Name & Handle */}
          <h1 className="mt-4 text-2xl font-bold">{profile.full_name}</h1>
          {profile.handle && (
            <p className="text-primary font-medium">@{profile.handle}</p>
          )}

          {/* Stats Badges */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {streak && streak.level > 0 && (
              <LevelBadge level={streak.level} size="md" />
            )}
            {streak && streak.current_streak > 0 && (
              <StreakBadge streak={streak.current_streak} size="md" />
            )}
            {streak && streak.total_wins > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-500 text-sm font-medium">
                <Trophy size={14} />
                {streak.total_wins} {streak.total_wins === 1 ? 'Win' : 'Wins'}
              </div>
            )}
          </div>

          {/* Sport & Member Since */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            {profile.sport && (
              <div className="flex items-center gap-1.5">
                <Dumbbell size={14} />
                {profile.sport}
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Calendar size={14} />
              Member since {format(new Date(profile.created_at), 'MMMM yyyy')}
            </div>
          </div>

          {/* Bio */}
          {profile.bio && (
            <p className="mt-4 text-muted-foreground italic max-w-md">
              "{profile.bio}"
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex gap-3">
            {isOwnProfile ? (
              <Button onClick={() => navigate('/portal/profile')}>
                Edit Profile
              </Button>
            ) : (
              (role === 'admin' || role === 'member') && (
                <Button 
                  variant="outline" 
                  onClick={() => navigate(`/portal/messages?to=${profile.id}`)}
                >
                  <Mail size={16} className="mr-2" />
                  Send Message
                </Button>
              )
            )}
          </div>
        </div>
      </GlassCard>

      {/* Recent Activity */}
      {recentPosts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <div className="space-y-2">
            {recentPosts.map((post) => {
              const config = POST_TYPE_CONFIG[post.post_type];
              const Icon = config.icon;
              
              return (
                <GlassCard key={post.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={cn('p-2 rounded-lg flex-shrink-0', config.bg)}>
                      <Icon size={16} className={config.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm line-clamp-2">{post.content}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
