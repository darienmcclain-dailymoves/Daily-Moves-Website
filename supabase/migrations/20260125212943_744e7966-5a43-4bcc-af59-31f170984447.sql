-- Add column for avatar crop settings (zoom level and position)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS avatar_crop TEXT DEFAULT NULL;