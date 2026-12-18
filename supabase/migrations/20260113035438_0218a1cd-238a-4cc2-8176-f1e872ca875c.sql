-- Create a function to get the admin user ID
-- This uses SECURITY DEFINER to bypass RLS safely
CREATE OR REPLACE FUNCTION public.get_admin_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT user_id
  FROM public.user_roles
  WHERE role = 'admin'
  LIMIT 1
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_admin_user_id() TO authenticated;