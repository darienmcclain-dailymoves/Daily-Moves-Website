-- Create community_posts table
CREATE TABLE public.community_posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    content text NOT NULL,
    post_type text NOT NULL DEFAULT 'update' CHECK (post_type IN ('win', 'question', 'update', 'milestone')),
    is_pinned boolean NOT NULL DEFAULT false,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create post_reactions table
CREATE TABLE public.post_reactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES public.community_posts(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    reaction_type text NOT NULL CHECK (reaction_type IN ('fire', 'strong', 'clap', 'heart', 'celebrate')),
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    UNIQUE (post_id, user_id, reaction_type)
);

-- Create post_comments table
CREATE TABLE public.post_comments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES public.community_posts(id) ON DELETE CASCADE NOT NULL,
    author_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create member_streaks table
CREATE TABLE public.member_streaks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
    current_streak integer NOT NULL DEFAULT 0,
    longest_streak integer NOT NULL DEFAULT 0,
    last_activity_date date,
    total_wins integer NOT NULL DEFAULT 0,
    level integer NOT NULL DEFAULT 1 CHECK (level >= 1 AND level <= 10),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_streaks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for community_posts
CREATE POLICY "Authenticated users can view all posts"
ON public.community_posts FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can create their own posts"
ON public.community_posts FOR INSERT
TO authenticated
WITH CHECK (author_id = auth.uid());

CREATE POLICY "Users can update their own posts"
ON public.community_posts FOR UPDATE
TO authenticated
USING (author_id = auth.uid());

CREATE POLICY "Users can delete their own posts"
ON public.community_posts FOR DELETE
TO authenticated
USING (author_id = auth.uid());

CREATE POLICY "Admins can update any post"
ON public.community_posts FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete any post"
ON public.community_posts FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for post_reactions
CREATE POLICY "Authenticated users can view all reactions"
ON public.post_reactions FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can add their own reactions"
ON public.post_reactions FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can remove their own reactions"
ON public.post_reactions FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- RLS Policies for post_comments
CREATE POLICY "Authenticated users can view all comments"
ON public.post_comments FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can create their own comments"
ON public.post_comments FOR INSERT
TO authenticated
WITH CHECK (author_id = auth.uid());

CREATE POLICY "Users can update their own comments"
ON public.post_comments FOR UPDATE
TO authenticated
USING (author_id = auth.uid());

CREATE POLICY "Users can delete their own comments"
ON public.post_comments FOR DELETE
TO authenticated
USING (author_id = auth.uid());

CREATE POLICY "Admins can delete any comment"
ON public.post_comments FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for member_streaks
CREATE POLICY "Authenticated users can view all streaks"
ON public.member_streaks FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can insert their own streak"
ON public.member_streaks FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own streak"
ON public.member_streaks FOR UPDATE
TO authenticated
USING (user_id = auth.uid());

-- Create updated_at triggers
CREATE TRIGGER update_community_posts_updated_at
BEFORE UPDATE ON public.community_posts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_member_streaks_updated_at
BEFORE UPDATE ON public.member_streaks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for community tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.post_reactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.post_comments;

-- Create indexes for performance
CREATE INDEX idx_community_posts_author ON public.community_posts(author_id);
CREATE INDEX idx_community_posts_created ON public.community_posts(created_at DESC);
CREATE INDEX idx_community_posts_pinned ON public.community_posts(is_pinned) WHERE is_pinned = true;
CREATE INDEX idx_post_reactions_post ON public.post_reactions(post_id);
CREATE INDEX idx_post_comments_post ON public.post_comments(post_id);
CREATE INDEX idx_member_streaks_user ON public.member_streaks(user_id);
CREATE INDEX idx_member_streaks_level ON public.member_streaks(level DESC);