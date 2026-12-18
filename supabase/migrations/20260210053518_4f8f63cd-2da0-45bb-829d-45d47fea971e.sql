
-- Seed new_message notification type for member and admin roles
INSERT INTO public.admin_notification_settings (role, notification_type, enabled)
VALUES
  ('member', 'new_message', true),
  ('admin', 'new_message', true)
ON CONFLICT DO NOTHING;

-- Create the trigger function
CREATE OR REPLACE FUNCTION public.notify_on_new_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  sender_name text;
  receiver_role app_role;
  notif_enabled boolean;
BEGIN
  -- Get sender's name
  SELECT full_name INTO sender_name
  FROM public.profiles
  WHERE id = NEW.sender_id;

  -- Get receiver's role
  SELECT role INTO receiver_role
  FROM public.user_roles
  WHERE user_id = NEW.receiver_id
  LIMIT 1;

  -- Check if new_message notifications are enabled for receiver's role
  SELECT enabled INTO notif_enabled
  FROM public.admin_notification_settings
  WHERE role = receiver_role
    AND notification_type = 'new_message';

  -- If setting not found, default to true
  IF notif_enabled IS NULL THEN
    notif_enabled := true;
  END IF;

  -- Only create notification if enabled
  IF notif_enabled THEN
    INSERT INTO public.notifications (user_id, type, title, message, action_url)
    VALUES (
      NEW.receiver_id,
      'new_message',
      'New Message',
      COALESCE(sender_name, 'Someone') || ' sent you a message',
      '/portal/messages'
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Create the trigger
CREATE TRIGGER on_new_message
AFTER INSERT ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.notify_on_new_message();
