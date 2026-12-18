-- Add for_user_id column to resources table
ALTER TABLE public.resources 
ADD COLUMN for_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create index for faster lookups
CREATE INDEX idx_resources_for_user_id ON public.resources(for_user_id);

-- Drop and recreate the SELECT policy to include resources assigned to the user
DROP POLICY IF EXISTS "Users can view accessible resources" ON public.resources;

CREATE POLICY "Users can view accessible resources" 
ON public.resources 
FOR SELECT 
USING (
  has_role(auth.uid(), 'admin'::app_role) OR 
  (uploaded_by = auth.uid()) OR 
  (visibility = 'all_members'::text) OR
  (for_user_id = auth.uid())
);

-- Drop and recreate the INSERT policy to allow admins to set for_user_id
DROP POLICY IF EXISTS "Users can insert resources" ON public.resources;

CREATE POLICY "Users can insert resources" 
ON public.resources 
FOR INSERT 
WITH CHECK (
  (uploaded_by = auth.uid()) AND 
  (
    has_role(auth.uid(), 'admin'::app_role) OR 
    (visibility = 'private'::text AND for_user_id IS NULL)
  )
);