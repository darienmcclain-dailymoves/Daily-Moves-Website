import { useState, useEffect, useRef } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { Pin, Trash2, MoreVertical, Plus, SmilePlus, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CommunityPost as CommunityPostType } from '@/hooks/useCommunityPosts';
import { ReactionBar } from './ReactionBar';
import { CommentSection } from './CommentSection';
import { UserAvatar } from '@/components/portal/UserAvatar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { MemberProfileDialog } from './MemberProfileDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface CommunityPostProps {
  post: CommunityPostType;
  onDelete: (postId: string) => void;
  onTogglePin: (postId: string, isPinned: boolean) => void;
  onBlockUser?: (userId: string) => void;
  isUnread?: boolean;
  onMarkAsViewed?: (postId: string) => void;
}

export function CommunityPost({ post, onDelete, onTogglePin, isUnread, onMarkAsViewed }: CommunityPostProps) {
  const [showHighlight, setShowHighlight] = useState(isUnread);
  const [profileDialogMemberId, setProfileDialogMemberId] = useState<string | null>(null);
  const [showReactions, setShowReactions] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const postRef = useRef<HTMLDivElement>(null);
  const hasMarkedAsViewed = useRef(false);
  
  const isOwner = user?.id === post.author_id;
  const isAdmin = role === 'admin';
  const canModerate = isOwner || isAdmin;

  const handleAvatarClick = () => {
    if (post.author_id) {
      setProfileDialogMemberId(post.author_id);
    }
  };

  const handleAuthorClick = () => {
    if (post.author?.handle) {
      navigate(`/portal/member/${post.author.handle}`);
    }
  };

  const formattedDate = format(new Date(post.created_at), "MMM d, h:mm a");

  useEffect(() => {
    if (!showHighlight || hasMarkedAsViewed.current) return;
    if (!postRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasMarkedAsViewed.current) {
          if (onMarkAsViewed) {
            onMarkAsViewed(post.id);
          }
          hasMarkedAsViewed.current = true;
          setTimeout(() => {
            setShowHighlight(false);
          }, 2000);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(postRef.current);
    return () => observer.disconnect();
  }, [showHighlight, onMarkAsViewed, post.id]);

  return (
    <div ref={postRef} className="relative">
      <GlassCard 
        className={cn(
          'p-2 transition-all duration-300',
          post.is_pinned && 'border-primary/50 bg-primary/5',
          showHighlight && 'border-2 border-yellow-500 bg-yellow-500/5'
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          {post.author && (
            <>
              <button
                onClick={handleAvatarClick}
                className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full transition-transform hover:scale-105 flex-shrink-0"
                title={post.author.full_name}
              >
                <UserAvatar
                  avatarUrl={post.author.avatar_url}
                  avatarCrop={post.author.avatar_crop}
                  fullName={post.author.full_name}
                  size="sm"
                />
              </button>
              <button
                onClick={handleAuthorClick}
                className="text-sm font-medium text-foreground hover:underline truncate"
              >
                {post.author.full_name}
              </button>
              <span className="text-xs text-muted-foreground flex-shrink-0">
                · {formattedDate}
              </span>
            </>
          )}
          
          {post.is_pinned && (
            <div className="flex items-center gap-1 text-primary text-xs font-medium ml-auto">
              <Pin size={10} className="fill-current" />
            </div>
          )}

          {canModerate && (
            <div className={cn("flex-shrink-0", !post.is_pinned && "ml-auto")}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <MoreVertical size={14} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-background">
                  {isAdmin && (
                    <DropdownMenuItem onClick={() => onTogglePin(post.id, post.is_pinned)}>
                      <Pin size={14} className={cn('mr-2', post.is_pinned && 'fill-current')} />
                      {post.is_pinned ? 'Unpin' : 'Pin'}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem 
                    onClick={() => onDelete(post.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 size={14} className="mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        {/* Message Content */}
        <div className="text-foreground whitespace-pre-wrap break-words text-sm leading-relaxed">
          {post.content}
        </div>

        {/* Reactions row: compact pills + plus button */}
        <div className="mt-1.5 pt-1.5 flex items-center gap-1.5">
          <ReactionBar postId={post.id} reactions={post.reactions || []} compact />
          
          <Popover open={plusOpen} onOpenChange={setPlusOpen}>
            <PopoverTrigger asChild>
              <button
                className="flex items-center justify-center w-6 h-6 rounded-full bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200 active:scale-95"
              >
                <Plus size={14} />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-36 p-1 bg-background" sideOffset={4}>
              <button
                onClick={() => {
                  setShowReactions(true);
                  setPlusOpen(false);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <SmilePlus size={14} />
                React
              </button>
              <button
                onClick={() => {
                  setShowComments(true);
                  setPlusOpen(false);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <MessageSquare size={14} />
                Reply
              </button>
            </PopoverContent>
          </Popover>
        </div>

        {/* Expanded reactions row */}
        {showReactions && (
          <div className="mt-1.5">
            <ReactionBar postId={post.id} reactions={post.reactions || []} compact={false} />
          </div>
        )}

        {/* Comment section */}
        <CommentSection postId={post.id} isExpanded={showComments} />
      </GlassCard>
      
      <MemberProfileDialog 
        memberId={profileDialogMemberId} 
        onClose={() => setProfileDialogMemberId(null)} 
      />
    </div>
  );
}
