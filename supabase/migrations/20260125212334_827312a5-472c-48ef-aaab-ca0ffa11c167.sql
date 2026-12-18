-- Add avatar_size column to profiles table for adjustable profile photo size
ALTER TABLE public.profiles 
ADD COLUMN avatar_size TEXT DEFAULT 'medium' 
CHECK (avatar_size IN ('small', 'medium', 'large'));