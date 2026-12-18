import { useAuth } from '@/contexts/AuthContext';
import { useCommunityPosts } from '@/hooks/useCommunityPosts';
import { usePostViews } from '@/hooks/usePostViews';
import { GlassCard } from '@/components/ui/GlassCard';
import { PostComposer } from '@/components/community/PostComposer';
import { CommunityPost } from '@/components/community/CommunityPost';
import { MessageSquare } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function CommunityPage() {
  const { role } = useAuth();
  const { posts, loading, createPost, deletePost, togglePin } = useCommunityPosts();
  const { isPostUnread, markPostAsViewed } = usePostViews();

  const isAdmin = role === 'admin';

  const handleCreatePost = async (content: string) => {
    return await createPost(content, 'update');
  };

  return (
    <div className="space-y-0 md:space-y-6 pb-24 md:pb-6">
      {/* Header - Hidden on mobile */}
      <div className="text-center mb-4 hidden md:block">
        <h1 className="text-xl md:text-2xl font-bebas tracking-wide text-foreground">
          Huddle
        </h1>
        <p className="text-muted-foreground text-sm">
          Team messages
        </p>
      </div>

      {/* Messages Feed */}
      <div className="space-y-3">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <GlassCard key={i} className="p-4">
                <Skeleton className="h-3 w-24 mx-auto mb-4" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-8 w-48 mt-4" />
              </GlassCard>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <MessageSquare size={48} className="mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No messages yet
            </h3>
            <p className="text-muted-foreground">
              Check back soon for updates from the Daily Moves team.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {posts.map(post => (
              <CommunityPost
                key={post.id}
                post={post}
                onDelete={deletePost}
                onTogglePin={togglePin}
                isUnread={isPostUnread(post.id, post.author_id)}
                onMarkAsViewed={markPostAsViewed}
              />
            ))}
          </div>
        )}
      </div>

      {/* Composer Fixed at Bottom */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 md:left-64 p-3 bg-background/95 backdrop-blur-sm border-t border-border z-40">
        <div className="max-w-3xl mx-auto">
          <PostComposer onSubmit={handleCreatePost} />
        </div>
      </div>
    </div>
  );
}
