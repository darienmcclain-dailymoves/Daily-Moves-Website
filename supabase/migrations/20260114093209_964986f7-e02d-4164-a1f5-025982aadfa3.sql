-- Create habits table for storing user habits
CREATE TABLE public.habits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  goal INTEGER NOT NULL DEFAULT 30,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create habit_completions table for tracking daily completions
CREATE TABLE public.habit_completions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  completed_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(habit_id, completed_date)
);

-- Enable RLS
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_completions ENABLE ROW LEVEL SECURITY;

-- Habits policies
CREATE POLICY "Users can view their own habits"
ON public.habits FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own habits"
ON public.habits FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own habits"
ON public.habits FOR UPDATE
USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own habits"
ON public.habits FOR DELETE
USING (user_id = auth.uid());

-- Habit completions policies
CREATE POLICY "Users can view their own completions"
ON public.habit_completions FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own completions"
ON public.habit_completions FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own completions"
ON public.habit_completions FOR DELETE
USING (user_id = auth.uid());