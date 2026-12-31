import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface BlockedUser {
  id: string;
  user_id: string;
  blocked_by: string;
  reason: string | null;
  blocked_at: string;
}

export function useBlockedUsers() {
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCurrentUserBlocked, setIsCurrentUserBlocked] = useState(false);
  const { user, role } = useAuth();
  const { toast } = useToast();

  const fetchBlockedUsers = async () => {
    if (!user) return;

    try {
      // Check if current user is blocked
      const { data: myBlockStatus } = await supabase
        .from('blocked_users')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      setIsCurrentUserBlocked(!!myBlockStatus);

      // Admins can see all blocked users
      if (role === 'admin') {
        const { data, error } = await supabase
          .from('blocked_users')
          .select('*')
          .order('blocked_at', { ascending: false });

        if (error) throw error;
        setBlockedUsers(data || []);
      }
    } catch (error) {
      console.error('Error fetching blocked users:', error);
    } finally {
      setLoading(false);
    }
  };

  const blockUser = async (userId: string, reason?: string) => {
    if (!user || role !== 'admin') {
      toast({
        title: 'Permission denied',
        description: 'Only admins can block users',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('blocked_users')
        .insert({
          user_id: userId,
          blocked_by: user.id,
          reason: reason || null,
        });

      if (error) throw error;

      toast({
        title: 'User blocked',
        description: 'This user can no longer post in Team Huddle',
      });

      await fetchBlockedUsers();
      return true;
    } catch (error) {
      console.error('Error blocking user:', error);
      toast({
        title: 'Error',
        description: 'Failed to block user',
        variant: 'destructive',
      });
      return false;
    }
  };

  const unblockUser = async (userId: string) => {
    if (!user || role !== 'admin') {
      toast({
        title: 'Permission denied',
        description: 'Only admins can unblock users',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('blocked_users')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;

      toast({
        title: 'User unblocked',
        description: 'This user can now post in Team Huddle again',
      });

      await fetchBlockedUsers();
      return true;
    } catch (error) {
      console.error('Error unblocking user:', error);
      toast({
        title: 'Error',
        description: 'Failed to unblock user',
        variant: 'destructive',
      });
      return false;
    }
  };

  const isUserBlocked = (userId: string): boolean => {
    return blockedUsers.some(b => b.user_id === userId);
  };

  useEffect(() => {
    fetchBlockedUsers();
  }, [user, role]);

  return {
    blockedUsers,
    loading,
    isCurrentUserBlocked,
    blockUser,
    unblockUser,
    isUserBlocked,
    refetch: fetchBlockedUsers,
  };
}
