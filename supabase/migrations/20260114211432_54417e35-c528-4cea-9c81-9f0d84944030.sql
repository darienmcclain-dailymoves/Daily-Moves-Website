-- Create vision_goals table for yearly vision board
CREATE TABLE public.vision_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  year INTEGER NOT NULL,
  content TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add unique constraint to prevent duplicate positions per user/year
CREATE UNIQUE INDEX vision_goals_user_year_position_idx ON public.vision_goals (user_id, year, position);

-- Enable Row Level Security
ALTER TABLE public.vision_goals ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own vision goals" 
ON public.vision_goals 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own vision goals" 
ON public.vision_goals 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own vision goals" 
ON public.vision_goals 
FOR UPDATE 
USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own vision goals" 
ON public.vision_goals 
FOR DELETE 
USING (user_id = auth.uid());

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_vision_goals_updated_at
BEFORE UPDATE ON public.vision_goals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();