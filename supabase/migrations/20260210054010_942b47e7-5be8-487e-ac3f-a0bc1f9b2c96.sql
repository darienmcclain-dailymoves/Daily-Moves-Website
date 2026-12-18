
-- Create app_settings table
CREATE TABLE public.app_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- SELECT: all authenticated users
CREATE POLICY "Authenticated users can read app settings"
  ON public.app_settings FOR SELECT
  USING (auth.role() = 'authenticated');

-- INSERT/UPDATE/DELETE: admins only
CREATE POLICY "Admins can insert app settings"
  ON public.app_settings FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update app settings"
  ON public.app_settings FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete app settings"
  ON public.app_settings FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Seed default PWA values
INSERT INTO public.app_settings (key, value) VALUES
  ('pwa_name', 'Daily Moves'),
  ('pwa_short_name', 'Daily Moves'),
  ('pwa_icon_url', '/favicon.png');

-- Create pwa-assets storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('pwa-assets', 'pwa-assets', true);

-- Storage policies: anyone can read (public bucket)
CREATE POLICY "Anyone can read pwa assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'pwa-assets');

-- Admins can upload
CREATE POLICY "Admins can upload pwa assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'pwa-assets' AND public.has_role(auth.uid(), 'admin'));

-- Admins can update
CREATE POLICY "Admins can update pwa assets"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'pwa-assets' AND public.has_role(auth.uid(), 'admin'));

-- Admins can delete
CREATE POLICY "Admins can delete pwa assets"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'pwa-assets' AND public.has_role(auth.uid(), 'admin'));
