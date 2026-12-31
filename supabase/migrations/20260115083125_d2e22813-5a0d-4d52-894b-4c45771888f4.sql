-- Create initiatives table for multi-week phased projects
CREATE TABLE public.initiatives (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
  target_end_date DATE,
  current_phase INTEGER NOT NULL DEFAULT 1,
  total_phases INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create initiative_milestones table for tracking progress within initiatives
CREATE TABLE public.initiative_milestones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  initiative_id UUID NOT NULL REFERENCES public.initiatives(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  phase INTEGER NOT NULL DEFAULT 1,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.initiatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.initiative_milestones ENABLE ROW LEVEL SECURITY;

-- RLS Policies for initiatives
CREATE POLICY "Users can view their own initiatives"
ON public.initiatives FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own initiatives"
ON public.initiatives FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own initiatives"
ON public.initiatives FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own initiatives"
ON public.initiatives FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for initiative_milestones
CREATE POLICY "Users can view their own milestones"
ON public.initiative_milestones FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own milestones"
ON public.initiative_milestones FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own milestones"
ON public.initiative_milestones FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own milestones"
ON public.initiative_milestones FOR DELETE
USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_initiatives_user_id ON public.initiatives(user_id);
CREATE INDEX idx_initiatives_status ON public.initiatives(status);
CREATE INDEX idx_initiative_milestones_initiative_id ON public.initiative_milestones(initiative_id);
CREATE INDEX idx_initiative_milestones_user_id ON public.initiative_milestones(user_id);

-- Create trigger for updated_at on initiatives
CREATE TRIGGER update_initiatives_updated_at
BEFORE UPDATE ON public.initiatives
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();