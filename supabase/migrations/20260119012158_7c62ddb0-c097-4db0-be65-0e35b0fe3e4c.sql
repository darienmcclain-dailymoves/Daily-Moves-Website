-- Create table to track which posts each user has viewed
CREATE TABLE public.community_post_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  viewed_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(post_id, user_id)
);

-- Enable RLS
ALTER TABLE public.community_post_views ENABLE ROW LEVEL SECURITY;

-- Users can view their own view records
CREATE POLICY "Users can view their own post views"
  ON public.community_post_views FOR SELECT
  USING (user_id = auth.uid());

-- Users can mark posts as viewed
CREATE POLICY "Users can create their own post views"
  ON public.community_post_views FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Enable realtime for instant updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_post_views;