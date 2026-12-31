
-- Players table
CREATE TABLE public.players (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  handle text,
  sport text,
  position text,
  age_group text,
  skill_level text,
  goals text[],
  jersey_number text DEFAULT '00',
  jersey_color text DEFAULT '#FF6B00',
  skin_tone text DEFAULT '#C68642',
  hair_color text DEFAULT '#1a0a00',
  onboarding_complete boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own player" ON public.players FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own player" ON public.players FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own player" ON public.players FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can delete own player" ON public.players FOR DELETE USING (auth.uid() = id);

-- Player stats table
CREATE TABLE public.player_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mentality integer DEFAULT 35,
  strength integer DEFAULT 35,
  reflexes integer DEFAULT 35,
  skill integer DEFAULT 35,
  consistency integer DEFAULT 35,
  recovery integer DEFAULT 35,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own stats" ON public.player_stats FOR SELECT USING (auth.uid() = player_id);
CREATE POLICY "Users can insert own stats" ON public.player_stats FOR INSERT WITH CHECK (auth.uid() = player_id);
CREATE POLICY "Users can update own stats" ON public.player_stats FOR UPDATE USING (auth.uid() = player_id);
CREATE POLICY "Users can delete own stats" ON public.player_stats FOR DELETE USING (auth.uid() = player_id);

-- Player progress table
CREATE TABLE public.player_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  credits integer DEFAULT 150,
  xp integer DEFAULT 0,
  level integer DEFAULT 1,
  tournament_wins integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.player_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own progress" ON public.player_progress FOR SELECT USING (auth.uid() = player_id);
CREATE POLICY "Users can insert own progress" ON public.player_progress FOR INSERT WITH CHECK (auth.uid() = player_id);
CREATE POLICY "Users can update own progress" ON public.player_progress FOR UPDATE USING (auth.uid() = player_id);
CREATE POLICY "Users can delete own progress" ON public.player_progress FOR DELETE USING (auth.uid() = player_id);
