-- Add admin_override column to user_roles table
ALTER TABLE public.user_roles 
ADD COLUMN admin_override BOOLEAN DEFAULT false;

-- Add a comment for clarity
COMMENT ON COLUMN public.user_roles.admin_override IS 
  'When true, automated Stripe sync will not modify this role';