-- Add 'user' to the app_role enum
ALTER TYPE app_role ADD VALUE 'user';

-- Update the handle_new_user function to default to 'user' role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
        -- Default to 'user' role (no messages access)
        INSERT INTO public.user_roles (user_id, role)
        VALUES (NEW.id, 'user');
    END IF;
    
    RETURN NEW;
END;
$$;

-- Update RLS policies for messages table to restrict to admin/member only
DROP POLICY IF EXISTS "Users can view their own messages" ON messages;
CREATE POLICY "Admin and members can view their messages"
ON messages FOR SELECT
TO authenticated
USING (
  ((sender_id = auth.uid()) OR (receiver_id = auth.uid()))
  AND (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'member'))
);

DROP POLICY IF EXISTS "Users can insert messages they send" ON messages;
CREATE POLICY "Admin and members can send messages"
ON messages FOR INSERT
TO authenticated
WITH CHECK (
  (sender_id = auth.uid())
  AND (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'member'))
);

DROP POLICY IF EXISTS "Users can delete their sent messages" ON messages;
CREATE POLICY "Admin and members can delete sent messages"
ON messages FOR DELETE
TO authenticated
USING (
  (sender_id = auth.uid())
  AND (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'member'))
);

DROP POLICY IF EXISTS "Users can mark received messages as read" ON messages;
CREATE POLICY "Admin and members can mark messages as read"
ON messages FOR UPDATE
TO authenticated
USING (
  (receiver_id = auth.uid())
  AND (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'member'))
)
WITH CHECK (
  (receiver_id = auth.uid())
  AND (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'member'))
);