-- Drop the restrictive policy that only allows users to view their own profile
DROP POLICY "Users can view their own profile" ON public.profiles;

-- Create new policy allowing all authenticated users to view profiles
-- This is safe because email is protected at the application layer (not queried in community features)
CREATE POLICY "Authenticated users can view profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);