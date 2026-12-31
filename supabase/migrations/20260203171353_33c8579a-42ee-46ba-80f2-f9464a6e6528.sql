-- Create breathing exercise logs table
CREATE TABLE public.breathing_exercise_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  exercise_date DATE NOT NULL,
  technique TEXT NOT NULL,
  rounds_completed INTEGER NOT NULL DEFAULT 0,
  points_awarded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.breathing_exercise_logs ENABLE ROW LEVEL SECURITY;

-- Users can only see their own logs
CREATE POLICY "Users can view their own breathing logs"
  ON public.breathing_exercise_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own logs
CREATE POLICY "Users can insert their own breathing logs"
  ON public.breathing_exercise_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own logs
CREATE POLICY "Users can update their own breathing logs"
  ON public.breathing_exercise_logs FOR UPDATE
  USING (auth.uid() = user_id);

-- Index for efficient queries
CREATE INDEX idx_breathing_exercise_logs_user_date 
  ON public.breathing_exercise_logs(user_id, exercise_date);