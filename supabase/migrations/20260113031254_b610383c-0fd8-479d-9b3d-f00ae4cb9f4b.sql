-- Create messages table
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Indexes for performance
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_receiver ON public.messages(receiver_id);
CREATE INDEX idx_messages_created ON public.messages(created_at DESC);

-- RLS Policies for messages
CREATE POLICY "Users can view their own messages"
ON public.messages FOR SELECT
USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can insert messages they send"
ON public.messages FOR INSERT
WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Users can mark received messages as read"
ON public.messages FOR UPDATE
USING (receiver_id = auth.uid())
WITH CHECK (receiver_id = auth.uid());

CREATE POLICY "Users can delete their sent messages"
ON public.messages FOR DELETE
USING (sender_id = auth.uid());

-- Fix storage INSERT policy to allow admins to upload anywhere
DROP POLICY IF EXISTS "Users can upload their own resource files" ON storage.objects;

CREATE POLICY "Users can upload resource files"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'resources' AND (
    has_role(auth.uid(), 'admin'::app_role) OR
    (storage.foldername(name))[1] = auth.uid()::text
  )
);

-- Fix resources table INSERT policy for proper admin/member permissions
DROP POLICY IF EXISTS "Users can insert resources" ON public.resources;

CREATE POLICY "Users can insert resources"
ON public.resources FOR INSERT
WITH CHECK (
  uploaded_by = auth.uid() AND (
    has_role(auth.uid(), 'admin'::app_role) OR
    (visibility = 'private' AND for_user_id IS NULL)
  )
);