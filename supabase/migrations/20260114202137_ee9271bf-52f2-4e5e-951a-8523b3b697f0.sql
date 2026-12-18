-- Create daily_entries table for daily tasks, notes, and gratitude
CREATE TABLE public.daily_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  entry_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, entry_date)
);

-- Create daily_tasks table
CREATE TABLE public.daily_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entry_id UUID NOT NULL REFERENCES public.daily_entries(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create daily_notes table (for improvement notes)
CREATE TABLE public.daily_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entry_id UUID NOT NULL REFERENCES public.daily_entries(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create daily_gratitude table (for thanks/gratitude items)
CREATE TABLE public.daily_gratitude (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entry_id UUID NOT NULL REFERENCES public.daily_entries(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.daily_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_gratitude ENABLE ROW LEVEL SECURITY;

-- RLS policies for daily_entries
CREATE POLICY "Users can view their own entries" ON public.daily_entries
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own entries" ON public.daily_entries
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own entries" ON public.daily_entries
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own entries" ON public.daily_entries
  FOR DELETE USING (user_id = auth.uid());

-- RLS policies for daily_tasks
CREATE POLICY "Users can view their own tasks" ON public.daily_tasks
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own tasks" ON public.daily_tasks
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own tasks" ON public.daily_tasks
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own tasks" ON public.daily_tasks
  FOR DELETE USING (user_id = auth.uid());

-- RLS policies for daily_notes
CREATE POLICY "Users can view their own notes" ON public.daily_notes
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own notes" ON public.daily_notes
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own notes" ON public.daily_notes
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own notes" ON public.daily_notes
  FOR DELETE USING (user_id = auth.uid());

-- RLS policies for daily_gratitude
CREATE POLICY "Users can view their own gratitude" ON public.daily_gratitude
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own gratitude" ON public.daily_gratitude
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own gratitude" ON public.daily_gratitude
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own gratitude" ON public.daily_gratitude
  FOR DELETE USING (user_id = auth.uid());

-- Create trigger for updated_at on daily_entries
CREATE TRIGGER update_daily_entries_updated_at
  BEFORE UPDATE ON public.daily_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();