-- Add folder column to resources table for organizing files
ALTER TABLE public.resources 
ADD COLUMN folder TEXT DEFAULT NULL;