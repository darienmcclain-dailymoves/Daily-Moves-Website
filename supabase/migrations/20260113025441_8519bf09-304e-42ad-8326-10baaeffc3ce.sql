-- Create storage bucket for resources
INSERT INTO storage.buckets (id, name, public)
VALUES ('resources', 'resources', false);

-- Storage RLS Policies for resources bucket
-- Allow authenticated users to view files they have access to
CREATE POLICY "Users can view accessible resource files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'resources'
    AND (
        -- Check if user is admin
        public.has_role(auth.uid(), 'admin')
        -- Check if user owns the file (path starts with their user_id)
        OR (storage.foldername(name))[1] = auth.uid()::text
        -- Check if file is in 'public' folder (shared by admins)
        OR (storage.foldername(name))[1] = 'public'
    )
);

-- Allow authenticated users to upload files to their own folder
CREATE POLICY "Users can upload their own resource files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'resources'
    AND (
        -- Admins can upload to public folder
        (public.has_role(auth.uid(), 'admin') AND (storage.foldername(name))[1] = 'public')
        -- Users can upload to their own folder
        OR (storage.foldername(name))[1] = auth.uid()::text
    )
);

-- Allow users to delete their own files
CREATE POLICY "Users can delete their own resource files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'resources'
    AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR (public.has_role(auth.uid(), 'admin') AND (storage.foldername(name))[1] = 'public')
    )
);