-- Create video_completions table to track fully watched videos
CREATE TABLE public.video_completions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  points_awarded BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(user_id, video_id)
);

-- Enable RLS
ALTER TABLE public.video_completions ENABLE ROW LEVEL SECURITY;

-- RLS policies for video_completions
CREATE POLICY "Users can view own completions"
  ON public.video_completions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own completions"
  ON public.video_completions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own completions"
  ON public.video_completions FOR UPDATE
  USING (auth.uid() = user_id);

-- Create game_play_logs table to track daily game plays
CREATE TABLE public.game_play_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  game_type TEXT NOT NULL DEFAULT 'speedtest',
  play_date DATE NOT NULL DEFAULT CURRENT_DATE,
  play_count INTEGER NOT NULL DEFAULT 1,
  points_awarded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, game_type, play_date)
);

-- Enable RLS
ALTER TABLE public.game_play_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies for game_play_logs
CREATE POLICY "Users can view own game logs"
  ON public.game_play_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own game logs"
  ON public.game_play_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own game logs"
  ON public.game_play_logs FOR UPDATE
  USING (auth.uid() = user_id);

-- Create trust_point_awards table to track daily habit completion bonuses
CREATE TABLE public.trust_point_awards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  award_date DATE NOT NULL,
  points_awarded INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, award_date)
);

-- Enable RLS
ALTER TABLE public.trust_point_awards ENABLE ROW LEVEL SECURITY;

-- RLS policies for trust_point_awards
CREATE POLICY "Users can view own trust awards"
  ON public.trust_point_awards FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trust awards"
  ON public.trust_point_awards FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own trust awards"
  ON public.trust_point_awards FOR DELETE
  USING (auth.uid() = user_id);