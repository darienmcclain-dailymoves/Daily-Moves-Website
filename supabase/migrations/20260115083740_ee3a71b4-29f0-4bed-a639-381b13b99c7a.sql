-- Enable realtime for initiatives table
ALTER PUBLICATION supabase_realtime ADD TABLE public.initiatives;

-- Enable realtime for initiative_milestones table
ALTER PUBLICATION supabase_realtime ADD TABLE public.initiative_milestones;