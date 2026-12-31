-- Create shirt_rewards table for Level 4 reward tracking
CREATE TABLE public.shirt_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  claimed_at TIMESTAMPTZ DEFAULT now(),
  shirt_size TEXT NOT NULL,
  shipping_name TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  shipping_city TEXT NOT NULL,
  shipping_state TEXT NOT NULL,
  shipping_zip TEXT NOT NULL,
  shipping_country TEXT DEFAULT 'USA',
  status TEXT DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on shirt_rewards
ALTER TABLE public.shirt_rewards ENABLE ROW LEVEL SECURITY;

-- Users can view their own reward
CREATE POLICY "Users can view own shirt reward" ON public.shirt_rewards
  FOR SELECT USING (auth.uid() = user_id);

-- Users can claim reward once
CREATE POLICY "Users can claim shirt reward once" ON public.shirt_rewards
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can manage all rewards
CREATE POLICY "Admins can manage shirt rewards" ON public.shirt_rewards
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Create skill_quests table for random quest system
CREATE TABLE public.skill_quests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  points_reward INTEGER NOT NULL DEFAULT 5,
  expires_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'active',
  week_number INTEGER NOT NULL,
  year INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on skill_quests
ALTER TABLE public.skill_quests ENABLE ROW LEVEL SECURITY;

-- Users can view their own quests
CREATE POLICY "Users can view own quests" ON public.skill_quests
  FOR SELECT USING (auth.uid() = user_id);

-- Users can update their own quests (to mark complete)
CREATE POLICY "Users can update own quests" ON public.skill_quests
  FOR UPDATE USING (auth.uid() = user_id);

-- Admins can manage all quests (for quest generation)
CREATE POLICY "Admins can manage all quests" ON public.skill_quests
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Create indexes for performance
CREATE INDEX idx_skill_quests_user_active ON public.skill_quests(user_id, status, expires_at);
CREATE INDEX idx_skill_quests_user_week ON public.skill_quests(user_id, year, week_number);
CREATE INDEX idx_shirt_rewards_status ON public.shirt_rewards(status);

-- Trigger for updated_at on shirt_rewards
CREATE TRIGGER update_shirt_rewards_updated_at
  BEFORE UPDATE ON public.shirt_rewards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();