-- Create video_notes table for athlete notes during video playback
CREATE TABLE public.video_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  video_id UUID NOT NULL,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  video_timestamp INTEGER DEFAULT 0, -- timestamp in seconds when note was taken
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.video_notes ENABLE ROW LEVEL SECURITY;

-- Users can view their own notes
CREATE POLICY "Users can view their own video notes"
ON public.video_notes
FOR SELECT
USING (user_id = auth.uid());

-- Users can create their own notes
CREATE POLICY "Users can create their own video notes"
ON public.video_notes
FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Users can update their own notes
CREATE POLICY "Users can update their own video notes"
ON public.video_notes
FOR UPDATE
USING (user_id = auth.uid());

-- Users can delete their own notes
CREATE POLICY "Users can delete their own video notes"
ON public.video_notes
FOR DELETE
USING (user_id = auth.uid());

-- Admins can view all video notes (to see athlete notes)
CREATE POLICY "Admins can view all video notes"
ON public.video_notes
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));