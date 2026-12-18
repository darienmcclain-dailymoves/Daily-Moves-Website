import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { UserAvatar } from '@/components/portal/UserAvatar';
import { Button } from '@/components/ui/button';
import { StreakBadge } from '@/components/community/StreakBadge';
import { LevelBadge } from '@/components/community/LevelBadge';
import { Trophy, Calendar, Dumbbell, Mail, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

interface MemberProfileDialogProps {
  memberId: string | null;
  onClose: () => void;
}

interface MemberProfile {
  id: string;
  full_name: string;
  handle: string | null;
  avatar_url: string | null;
  avatar_crop: string | null;
  bio: string | null;
  sport: string | null;
  created_at: string;
}

interface MemberStreak {
  current_streak: number;
  total_wins: number;
  level: number;
}

export function MemberProfileDialog({ memberId, onClose }: MemberProfileDialogProps) {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [streak, setStreak] = useState<MemberStreak | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMemberData = async () => {
      if (!memberId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Fetch profile by ID
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, full_name, handle, avatar_url, avatar_crop, bio, sport, created_at')
          .eq('id', memberId)
          .single();

        if (profileError || !profileData) {
          setProfile(null);
          setLoading(false);
          return;
        }

        setProfile(profileData);

        // Fetch member streak data
        const { data: streakData } = await supabase
          .from('member_streaks')
          .select('current_streak, total_wins, level')
          .eq('user_id', memberId)
          .single();

        if (streakData) {
          setStreak(streakData);
        } else {
          setStreak(null);
        }
      } catch (error) {
        console.error('Error fetching member profile:', error);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    if (memberId) {
      fetchMemberData();
    }
  }, [memberId]);

  const isOwnProfile = user?.id === profile?.id;
  const canMessage = role === 'admin' || role === 'member';

  const handleViewFullProfile = () => {
    if (profile?.handle) {
      onClose();
      navigate(`/portal/member/${profile.handle}`);
    }
  };

  const handleSendMessage = () => {
    if (profile?.id) {
      onClose();
      navigate(`/portal/messages?to=${profile.id}`);
    }
  };

  return (
    <Dialog open={!!memberId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <VisuallyHidden>
          <DialogTitle>Member Profile</DialogTitle>
        </VisuallyHidden>
        
        {loading ? (
          <div className="flex flex-col items-center py-4 space-y-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-24" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        ) : profile ? (
          <div className="flex flex-col items-center text-center py-2">
            {/* Avatar */}
            <UserAvatar 
              avatarUrl={profile.avatar_url}
              avatarCrop={profile.avatar_crop}
              fullName={profile.full_name}
              size="lg"
              className="border-4 border-primary/20"
            />

            {/* Name & Handle */}
            <h2 className="mt-3 text-xl font-bold">{profile.full_name}</h2>
            {profile.handle && (
              <p className="text-primary font-medium text-sm">@{profile.handle}</p>
            )}

            {/* Stats Badges */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {streak && streak.level > 0 && (
                <LevelBadge level={streak.level} size="sm" />
              )}
              {streak && streak.current_streak > 0 && (
                <StreakBadge streak={streak.current_streak} size="sm" />
              )}
              {streak && streak.total_wins > 0 && (
                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-medium">
                  <Trophy size={12} />
                  {streak.total_wins} {streak.total_wins === 1 ? 'Win' : 'Wins'}
                </div>
              )}
            </div>

            {/* Sport & Member Since */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
              {profile.sport && (
                <div className="flex items-center gap-1">
                  <Dumbbell size={12} />
                  {profile.sport}
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar size={12} />
                Since {format(new Date(profile.created_at), 'MMM yyyy')}
              </div>
            </div>

            {/* Bio */}
            {profile.bio && (
              <p className="mt-3 text-sm text-muted-foreground italic max-w-xs">
                "{profile.bio}"
              </p>
            )}

            {/* Action Buttons */}
            <div className="mt-4 flex gap-2 w-full justify-center">
              {!isOwnProfile && canMessage && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleSendMessage}
                >
                  <Mail size={14} className="mr-1.5" />
                  Message
                </Button>
              )}
              {profile.handle && (
                <Button 
                  variant="default" 
                  size="sm"
                  onClick={handleViewFullProfile}
                >
                  <ExternalLink size={14} className="mr-1.5" />
                  Full Profile
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-muted-foreground">Member not found</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
