
-- Update the notify_push_on_insert function to use the anon key
-- Since verify_jwt=false on the edge function, the anon key is sufficient
CREATE OR REPLACE FUNCTION public.notify_push_on_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM net.http_post(
    url := 'https://xqgnmbvelvkjxvffwjbq.supabase.co/functions/v1/send-push-notification',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhxZ25tYnZlbHZranh2ZmZ3amJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyNTgwNjMsImV4cCI6MjA4MzgzNDA2M30.DTMpC88E97Ld5IHeAs_vIfpUEmVScatVjPex9_jljtE'
    ),
    body := jsonb_build_object(
      'user_id', NEW.user_id,
      'title', NEW.title,
      'message', NEW.message,
      'action_url', NEW.action_url,
      'notification_id', NEW.id
    )
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Don't fail the insert if push fails
  RETURN NEW;
END;
$function$;
