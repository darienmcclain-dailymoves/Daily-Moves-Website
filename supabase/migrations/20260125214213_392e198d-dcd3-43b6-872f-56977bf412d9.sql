-- Add columns to track Calendly bookings
ALTER TABLE public.appointments 
ADD COLUMN IF NOT EXISTS calendly_event_uri TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS calendly_invitee_uri TEXT,
ADD COLUMN IF NOT EXISTS invitee_email TEXT,
ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'manual';

-- Create policy to allow service role (for webhook) to insert appointments
CREATE POLICY "Service role can insert appointments"
ON public.appointments
FOR INSERT
TO service_role
WITH CHECK (true);

-- Create policy to allow service role to update appointments
CREATE POLICY "Service role can update appointments"
ON public.appointments
FOR UPDATE
TO service_role
USING (true);

-- Create policy to allow service role to delete appointments
CREATE POLICY "Service role can delete appointments"
ON public.appointments
FOR DELETE
TO service_role
USING (true);