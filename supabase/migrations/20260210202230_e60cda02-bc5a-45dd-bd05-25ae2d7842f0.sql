
-- Drop existing policies on messages table
DROP POLICY IF EXISTS "Admin and members can view their messages" ON public.messages;
DROP POLICY IF EXISTS "Admin and members can send messages" ON public.messages;
DROP POLICY IF EXISTS "Admin and members can mark messages as read" ON public.messages;
DROP POLICY IF EXISTS "Admin and members can delete sent messages" ON public.messages;

-- Recreate with user and coach roles included
CREATE POLICY "Users can view their messages"
ON public.messages FOR SELECT
TO authenticated
USING (
  (auth.uid() = sender_id OR auth.uid() = receiver_id)
  AND (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'member')
    OR public.has_role(auth.uid(), 'user')
    OR public.has_role(auth.uid(), 'coach')
  )
);

CREATE POLICY "Users can send messages"
ON public.messages FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = sender_id
  AND (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'member')
    OR public.has_role(auth.uid(), 'user')
    OR public.has_role(auth.uid(), 'coach')
  )
);

CREATE POLICY "Users can mark messages as read"
ON public.messages FOR UPDATE
TO authenticated
USING (
  auth.uid() = receiver_id
  AND (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'member')
    OR public.has_role(auth.uid(), 'user')
    OR public.has_role(auth.uid(), 'coach')
  )
);

CREATE POLICY "Users can delete sent messages"
ON public.messages FOR DELETE
TO authenticated
USING (
  auth.uid() = sender_id
  AND (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'member')
    OR public.has_role(auth.uid(), 'user')
    OR public.has_role(auth.uid(), 'coach')
  )
);
