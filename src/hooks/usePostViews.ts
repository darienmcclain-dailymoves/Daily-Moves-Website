import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function usePostViews() {
  const [viewedPostIds, setViewedPostIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchViewedPosts = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('community_post_views')
        .select('post_id')
        .eq('user_id', user.id);

      if (error) throw error;

      if (data) {
        setViewedPostIds(new Set(data.map(v => v.post_id)));
      }
    } catch (error) {
      console.error('Error fetching viewed posts:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const markPostAsViewed = useCallback(async (postId: string) => {
    if (!user) return;
    
    // Already viewed, skip
    if (viewedPostIds.has(postId)) return;

    try {
      const { error } = await supabase
        .from('community_post_views')
        .insert({
          post_id: postId,
          user_id: user.id,
        });

      // Ignore unique constraint errors (already viewed)
      if (error && !error.message.includes('duplicate')) {
        throw error;
      }

      // Update local state
      setViewedPostIds(prev => new Set([...prev, postId]));
    } catch (error) {
      console.error('Error marking post as viewed:', error);
    }
  }, [user, viewedPostIds]);

  const isPostUnread = useCallback((postId: string, authorId?: string) => {
    if (!user) return false;
    // User's own posts are never "unread" to them
    if (authorId && authorId === user.id) return false;
    return !viewedPostIds.has(postId);
  }, [user, viewedPostIds]);

  useEffect(() => {
    fetchViewedPosts();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('post_views_changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'community_post_views' },
        (payload) => {
          if (payload.new && (payload.new as { user_id: string }).user_id === user?.id) {
            setViewedPostIds(prev => new Set([...prev, (payload.new as { post_id: string }).post_id]));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchViewedPosts, user]);

  return {
    viewedPostIds,
    loading,
    markPostAsViewed,
    isPostUnread,
    refetch: fetchViewedPosts,
  };
}
