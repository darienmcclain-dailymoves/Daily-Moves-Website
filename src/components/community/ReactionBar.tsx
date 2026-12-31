import { cn } from '@/lib/utils';
import { usePostReactions, ReactionType } from '@/hooks/usePostReactions';
import { PostReaction } from '@/hooks/useCommunityPosts';

interface ReactionBarProps {
  postId: string;
  reactions: PostReaction[];
  compact?: boolean;
}

const REACTION_EMOJIS: Record<ReactionType, string> = {
  fire: '🔥',
  strong: '💪',
  clap: '👏',
  heart: '❤️',
  celebrate: '🎉',
};

export function ReactionBar({ postId, reactions, compact = false }: ReactionBarProps) {
  const { toggleReaction, hasUserReacted, getReactionCount } = usePostReactions();

  const handleReaction = (type: ReactionType) => {
    toggleReaction(postId, type);
  };

  // Get reactions that have counts
  const reactionsWithCounts = (Object.keys(REACTION_EMOJIS) as ReactionType[]).filter(
    type => getReactionCount(reactions, type) > 0
  );

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {/* Show reactions with counts */}
      {reactionsWithCounts.map((type) => {
        const count = getReactionCount(reactions, type);
        const hasReacted = hasUserReacted(reactions, type);

        return (
          <button
            key={type}
            onClick={() => handleReaction(type)}
            className={cn(
              'flex items-center gap-1 rounded-full px-2 py-0.5 text-xs transition-all duration-200',
              hasReacted
                ? 'bg-primary/20 text-primary'
                : 'bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground',
              'active:scale-95'
            )}
          >
            <span className="text-sm">{REACTION_EMOJIS[type]}</span>
            <span className="font-medium">{count}</span>
          </button>
        );
      })}

      {/* Full emoji picker - only shown when not compact */}
      {!compact &&
        (Object.keys(REACTION_EMOJIS) as ReactionType[])
          .filter(type => getReactionCount(reactions, type) === 0)
          .map((type) => {
            const hasReacted = hasUserReacted(reactions, type);
            
            return (
              <button
                key={type}
                onClick={() => handleReaction(type)}
                className={cn(
                  'flex items-center justify-center w-6 h-6 rounded-full text-sm transition-all duration-200',
                  hasReacted
                    ? 'bg-primary/20'
                    : 'bg-muted/30 hover:bg-muted opacity-50 hover:opacity-100',
                  'active:scale-95'
                )}
                title={`React with ${type}`}
              >
                {REACTION_EMOJIS[type]}
              </button>
            );
          })}
    </div>
  );
}
