-- Create physical_exercise_logs table
CREATE TABLE public.physical_exercise_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  exercise_date DATE NOT NULL,
  routine_type TEXT NOT NULL,
  routine_name TEXT NOT NULL,
  points_awarded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.physical_exercise_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own physical exercise logs"
ON public.physical_exercise_logs
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own physical exercise logs"
ON public.physical_exercise_logs
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own physical exercise logs"
ON public.physical_exercise_logs
FOR UPDATE
USING (auth.uid() = user_id);

-- Create index for efficient lookups
CREATE INDEX idx_physical_exercise_logs_user_date 
ON public.physical_exercise_logs(user_id, exercise_date);