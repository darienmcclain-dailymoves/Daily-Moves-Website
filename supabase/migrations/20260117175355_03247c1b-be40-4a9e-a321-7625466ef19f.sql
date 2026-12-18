-- Create blocked_users table for Team Huddle moderation
CREATE TABLE public.blocked_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  blocked_by uuid NOT NULL,
  reason text,
  blocked_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;

-- Only admins can view blocked users
CREATE POLICY "Admins can view blocked users"
ON public.blocked_users FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can block users
CREATE POLICY "Admins can block users"
ON public.blocked_users FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Only admins can unblock users
CREATE POLICY "Admins can unblock users"
ON public.blocked_users FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Users can check if they are blocked
CREATE POLICY "Users can check if blocked"
ON public.blocked_users FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Add resource_id column to messages for resource attachments
ALTER TABLE public.messages ADD COLUMN resource_id uuid REFERENCES resources(id) ON DELETE SET NULL;