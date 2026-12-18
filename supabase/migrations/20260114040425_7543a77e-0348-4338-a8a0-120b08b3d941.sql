-- Create function to get a user's public profile safely
-- This allows members to see their coach's name without direct RLS bypass
CREATE OR REPLACE FUNCTION public.get_public_profile(profile_id uuid)
RETURNS TABLE(id uuid, full_name text, email text, avatar_url text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.id, p.full_name, p.email, p.avatar_url
  FROM public.profiles p
  WHERE p.id = profile_id
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_public_profile(uuid) TO authenticated;

-- Enable realtime for resources table (for upload notifications)
ALTER PUBLICATION supabase_realtime ADD TABLE public.resources;