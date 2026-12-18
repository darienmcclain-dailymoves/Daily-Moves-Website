-- Create skill_scores table for gamification system
CREATE TABLE public.skill_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('mentality', 'focus', 'reflex', 'strength', 'control')),
  points INTEGER DEFAULT 0 CHECK (points >= 0 AND points <= 100),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, category)
);

-- Add foreign key to profiles table (not auth.users)
ALTER TABLE public.skill_scores
  ADD CONSTRAINT skill_scores_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- Enable RLS
ALTER TABLE public.skill_scores ENABLE ROW LEVEL SECURITY;

-- Users can view their own scores
CREATE POLICY "Users can view own scores" ON public.skill_scores
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own scores (for initialization)
CREATE POLICY "Users can insert own scores" ON public.skill_scores
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own scores
CREATE POLICY "Users can update own scores" ON public.skill_scores
  FOR UPDATE USING (auth.uid() = user_id);

-- Admins can manage all scores
CREATE POLICY "Admins can manage all scores" ON public.skill_scores
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_skill_scores_updated_at
  BEFORE UPDATE ON public.skill_scores
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();