import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export type ReactionType = 'fire' | 'strong' | 'clap' | 'heart' | 'celebrate';

export function usePostReactions() {
  const { user } = useAuth();
  const { toast } = useToast();

  const toggleReaction = async (postId: string, reactionType: ReactionType) => {
    if (!user) {
      toast({
        title: 'Login required',
        description: 'You need to be logged in to react',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Check if reaction exists
      const { data: existing } = await supabase
        .from('post_reactions')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', user.id)
        .eq('reaction_type', reactionType)
        .maybeSingle();

      if (existing) {
        // Remove reaction
        await supabase
          .from('post_reactions')
          .delete()
          .eq('id', existing.id);
      } else {
        // Add reaction
        await supabase
          .from('post_reactions')
          .insert({
            post_id: postId,
            user_id: user.id,
            reaction_type: reactionType,
          });
      }
    } catch (error) {
      console.error('Error toggling reaction:', error);
      toast({
        title: 'Error',
        description: 'Failed to update reaction',
        variant: 'destructive',
      });
    }
  };

  const hasUserReacted = (reactions: { user_id: string; reaction_type: string }[], reactionType: ReactionType) => {
    if (!user) return false;
    return reactions.some(r => r.user_id === user.id && r.reaction_type === reactionType);
  };

  const getReactionCount = (reactions: { reaction_type: string }[], reactionType: ReactionType) => {
    return reactions.filter(r => r.reaction_type === reactionType).length;
  };

  return {
    toggleReaction,
    hasUserReacted,
    getReactionCount,
  };
}
