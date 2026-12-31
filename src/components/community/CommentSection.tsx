import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePostComments } from '@/hooks/usePostComments';
import { useAuth } from '@/contexts/AuthContext';
import { UserAvatar } from '@/components/portal/UserAvatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface CommentSectionProps {
  postId: string;
  isExpanded: boolean;
  isBlocked?: boolean;
}

export function CommentSection({ postId, isExpanded, isBlocked = false }: CommentSectionProps) {
  const { comments, loading, addComment, deleteComment } = usePostComments(postId);
  const { user, role } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting || isBlocked) return;

    setSubmitting(true);
    await addComment(newComment.trim());
    setNewComment('');
    setSubmitting(false);
  };

  if (!isExpanded) return null;

  return (
    <div className="mt-3 pt-3 border-t border-border/50 space-y-3">
      {/* Comments List */}
      {loading ? (
        <div className="text-sm text-muted-foreground">Loading comments...</div>
      ) : comments.length > 0 ? (
        <div className="space-y-2">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-2 group">
              {comment.author?.handle ? (
                <Link to={`/portal/member/${comment.author.handle}`}>
                  <UserAvatar 
                    avatarUrl={comment.author?.avatar_url}
                    avatarCrop={comment.author?.avatar_crop}
                    fullName={comment.author?.full_name}
                    size="xs"
                    className="hover:ring-2 hover:ring-primary/50 transition-all cursor-pointer"
                  />
                </Link>
              ) : (
                <UserAvatar 
                  avatarUrl={comment.author?.avatar_url}
                  avatarCrop={comment.author?.avatar_crop}
                  fullName={comment.author?.full_name}
                  size="xs"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {comment.author?.handle ? (
                    <Link to={`/portal/member/${comment.author.handle}`} className="hover:underline">
                      <span className="font-medium text-sm">
                        {comment.author?.full_name || 'Unknown'}
                      </span>
                    </Link>
                  ) : (
                    <span className="font-medium text-sm">
                      {comment.author?.full_name || 'Unknown'}
                    </span>
                  )}
                  {comment.author?.handle && (
                    <Link 
                      to={`/portal/member/${comment.author.handle}`}
                      className="text-primary text-xs hover:underline"
                    >
                      @{comment.author.handle}
                    </Link>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                  </span>
                  {(user?.id === comment.author_id || role === 'admin') && (
                    <button
                      onClick={() => deleteComment(comment.id)}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <p className="text-sm text-foreground/90 break-words">
                  {comment.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No comments yet. Be the first!</p>
      )}

      {/* Add Comment Form */}
      {isBlocked ? (
        <p className="text-sm text-muted-foreground italic">You cannot comment at this time.</p>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="min-h-[36px] h-9 resize-none text-sm py-2"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <Button
            type="submit"
            size="sm"
            disabled={!newComment.trim() || submitting}
            className="h-9 px-3"
          >
            <Send size={14} />
          </Button>
        </form>
      )}
    </div>
  );
}
