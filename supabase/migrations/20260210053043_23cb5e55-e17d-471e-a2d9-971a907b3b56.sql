
-- Create admin notification settings table
CREATE TABLE public.admin_notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role public.app_role NOT NULL,
  notification_type text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (role, notification_type)
);

-- Enable RLS
ALTER TABLE public.admin_notification_settings ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read (needed for notification generator)
CREATE POLICY "Authenticated users can read notification settings"
ON public.admin_notification_settings
FOR SELECT
USING (true);

-- Only admins can insert
CREATE POLICY "Admins can insert notification settings"
ON public.admin_notification_settings
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can update
CREATE POLICY "Admins can update notification settings"
ON public.admin_notification_settings
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can delete
CREATE POLICY "Admins can delete notification settings"
ON public.admin_notification_settings
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Seed default data: all combinations enabled by default
INSERT INTO public.admin_notification_settings (role, notification_type, enabled)
SELECT r.role, nt.notification_type, true
FROM (VALUES ('free'::app_role), ('user'::app_role), ('member'::app_role), ('coach'::app_role), ('admin'::app_role)) AS r(role)
CROSS JOIN (VALUES ('daily_goals'), ('weekly_goals'), ('monthly_goals'), ('yearly_goals'), ('meeting_reminder')) AS nt(notification_type);

-- Add updated_at trigger
CREATE TRIGGER update_admin_notification_settings_updated_at
BEFORE UPDATE ON public.admin_notification_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
