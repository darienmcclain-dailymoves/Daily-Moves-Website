-- Create starred_videos table for athletes to save up to 3 favorite videos
CREATE TABLE public.starred_videos (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position >= 1 AND position <= 3),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, video_id),
    UNIQUE (user_id, position)
);

-- Enable Row Level Security
ALTER TABLE public.starred_videos ENABLE ROW LEVEL SECURITY;

-- Users can view their own starred videos
CREATE POLICY "Users can view their own starred videos"
ON public.starred_videos
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own starred videos
CREATE POLICY "Users can insert their own starred videos"
ON public.starred_videos
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own starred videos
CREATE POLICY "Users can delete their own starred videos"
ON public.starred_videos
FOR DELETE
USING (auth.uid() = user_id);

-- Users can update their own starred videos
CREATE POLICY "Users can update their own starred videos"
ON public.starred_videos
FOR UPDATE
USING (auth.uid() = user_id);