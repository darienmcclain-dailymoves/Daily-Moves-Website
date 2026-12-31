-- Add 'free' value to app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'free';

-- Update handle_new_user() to default new signups to 'free' role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
    -- Create profile
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
    );
    
    -- Assign role based on email
    IF NEW.email = 'coach@dailymoves.co' THEN
        INSERT INTO public.user_roles (user_id, role)
        VALUES (NEW.id, 'admin');
    ELSE
        -- Default to 'free' role (limited access)
        INSERT INTO public.user_roles (user_id, role)
        VALUES (NEW.id, 'free');
    END IF;
    
    RETURN NEW;
END;
$function$;