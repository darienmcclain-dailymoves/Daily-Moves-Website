-- Create game_scores table to store best times per user per level
CREATE TABLE public.game_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  game_type text NOT NULL DEFAULT 'speedtest',
  level integer NOT NULL,
  score_ms integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  
  -- Constraint to track best per user per level
  CONSTRAINT game_scores_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  CONSTRAINT game_scores_level_check CHECK (level >= 1 AND level <= 4),
  CONSTRAINT game_scores_user_game_level_unique UNIQUE(user_id, game_type, level)
);

-- Enable RLS
ALTER TABLE public.game_scores ENABLE ROW LEVEL SECURITY;

-- Users can view all scores (for leaderboard)
CREATE POLICY "Anyone can view scores" ON public.game_scores
  FOR SELECT TO authenticated USING (true);

-- Users can only insert their own scores
CREATE POLICY "Users can insert own scores" ON public.game_scores
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Users can update their own scores
CREATE POLICY "Users can update own scores" ON public.game_scores
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Create index for faster leaderboard queries
CREATE INDEX idx_game_scores_level_score ON public.game_scores(level, score_ms ASC);