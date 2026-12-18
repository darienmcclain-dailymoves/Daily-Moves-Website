import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface CommunityPost {
  id: string;
  author_id: string;
  content: string;
  post_type: 'win' | 'question' | 'update' | 'milestone';
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  author?: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    avatar_crop: string | null;
    handle: string | null;
  };
  reactions?: PostReaction[];
  comments_count?: number;
}

export interface PostReaction {
  id: string;
  post_id: string;
  user_id: string;
  reaction_type: 'fire' | 'strong' | 'clap' | 'heart' | 'celebrate';
  created_at: string;
  user?: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    avatar_crop: string | null;
    handle: string | null;
  };
}

export function useCommunityPosts() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, role } = useAuth();
  const { toast } = useToast();

  // Fetch blocked users list
  const fetchBlockedUsers = useCallback(async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('blocked_users')
        .select('user_id');

      if (data) {
        setBlockedUserIds(data.map(b => b.user_id));
      }
    } catch (error) {
      console.error('Error fetching blocked users:', error);
    }
  }, [user]);

  const fetchPosts = useCallback(async () => {
    try {
      // Fetch posts
      const { data: postsData, error: postsError } = await supabase
        .from('community_posts')
        .select('*')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      if (!postsData || postsData.length === 0) {
        setPosts([]);
        return;
      }

      // Get unique author IDs
      const authorIds = [...new Set(postsData.map(p => p.author_id))];
      
      // Fetch author profiles
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, avatar_crop, handle')
        .in('id', authorIds);

      // Fetch reactions for all posts
      const postIds = postsData.map(p => p.id);
      const { data: reactionsData } = await supabase
        .from('post_reactions')
        .select('*')
        .in('post_id', postIds);

      // Fetch comment counts
      const { data: commentsData } = await supabase
        .from('post_comments')
        .select('post_id')
        .in('post_id', postIds);

      // Get unique reactor user IDs
      const reactorIds = [...new Set(reactionsData?.map(r => r.user_id) || [])];
      
      // Fetch reactor profiles
      const { data: reactorProfilesData } = reactorIds.length > 0
        ? await supabase
            .from('profiles')
            .select('id, full_name, avatar_url, avatar_crop, handle')
            .in('id', reactorIds)
        : { data: [] };

      // Map profiles to posts
      const profilesMap = new Map(profilesData?.map(p => [p.id, p]) || []);
      const reactorProfilesMap = new Map<string, { id: string; full_name: string; avatar_url: string | null; avatar_crop: string | null; handle: string | null }>();
      if (reactorProfilesData) {
        reactorProfilesData.forEach(p => {
          reactorProfilesMap.set(p.id, p);
        });
      }
      const reactionsMap = new Map<string, PostReaction[]>();
      const commentsCountMap = new Map<string, number>();

      reactionsData?.forEach(r => {
        const existing = reactionsMap.get(r.post_id) || [];
        const reactorProfile = reactorProfilesMap.get(r.user_id);
        const reactionWithUser: PostReaction = {
          ...r,
          reaction_type: r.reaction_type as PostReaction['reaction_type'],
          user: reactorProfile ? {
            id: reactorProfile.id,
            full_name: reactorProfile.full_name,
            avatar_url: reactorProfile.avatar_url,
            avatar_crop: reactorProfile.avatar_crop,
            handle: reactorProfile.handle,
          } : undefined,
        };
        reactionsMap.set(r.post_id, [...existing, reactionWithUser]);
      });

      commentsData?.forEach(c => {
        const count = commentsCountMap.get(c.post_id) || 0;
        commentsCountMap.set(c.post_id, count + 1);
      });

      const enrichedPosts: CommunityPost[] = postsData.map(post => ({
        ...post,
        post_type: post.post_type as CommunityPost['post_type'],
        author: profilesMap.get(post.author_id),
        reactions: reactionsMap.get(post.id) || [],
        comments_count: commentsCountMap.get(post.id) || 0,
      }));

      setPosts(enrichedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast({
        title: 'Error',
        description: 'Failed to load community posts',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const createPost = async (content: string, postType: CommunityPost['post_type']) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('community_posts')
        .insert({
          author_id: user.id,
          content,
          post_type: postType,
        })
        .select()
        .single();

      if (error) throw error;

      // Refresh posts
      await fetchPosts();
      
      return data;
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: 'Error',
        description: 'Failed to create post',
        variant: 'destructive',
      });
      return null;
    }
  };

  const deletePost = async (postId: string) => {
    try {
      const { error } = await supabase
        .from('community_posts')
        .delete()
        .eq('id', postId);

      if (error) throw error;

      setPosts(prev => prev.filter(p => p.id !== postId));
      toast({
        title: 'Post deleted',
        description: 'Your post has been removed',
      });
    } catch (error) {
      console.error('Error deleting post:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete post',
        variant: 'destructive',
      });
    }
  };

  const togglePin = async (postId: string, isPinned: boolean) => {
    try {
      const { error } = await supabase
        .from('community_posts')
        .update({ is_pinned: !isPinned })
        .eq('id', postId);

      if (error) throw error;

      await fetchPosts();
    } catch (error) {
      console.error('Error toggling pin:', error);
      toast({
        title: 'Error',
        description: 'Failed to update post',
        variant: 'destructive',
      });
    }
  };

  // Filter out posts from blocked users (for non-admins)
  const filteredPosts = useMemo(() => {
    if (role === 'admin') {
      return posts; // Admins see all posts
    }
    return posts.filter(post => !blockedUserIds.includes(post.author_id));
  }, [posts, blockedUserIds, role]);

  // Check if current user is blocked
  const isCurrentUserBlocked = useMemo(() => {
    if (!user) return false;
    return blockedUserIds.includes(user.id);
  }, [blockedUserIds, user]);

  // Subscribe to realtime updates
  useEffect(() => {
    fetchPosts();
    fetchBlockedUsers();

    const channel = supabase
      .channel('community_posts_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'community_posts' },
        () => {
          fetchPosts();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'post_reactions' },
        () => {
          fetchPosts();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'post_comments' },
        () => {
          fetchPosts();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'blocked_users' },
        () => {
          fetchBlockedUsers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchPosts, fetchBlockedUsers]);

  return {
    posts: filteredPosts,
    loading,
    isCurrentUserBlocked,
    createPost,
    deletePost,
    togglePin,
    refetch: fetchPosts,
  };
}
