-- Add handle column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN handle text UNIQUE;

-- Create index for faster handle lookups
CREATE INDEX idx_profiles_handle ON public.profiles(handle);