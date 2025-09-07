-- Fix the RLS policy to allow clients to cancel their own pending appointments
DROP POLICY IF EXISTS "Clients can update their own pending appointments" ON public.appointments;

CREATE POLICY "Clients can update their own pending appointments" 
ON public.appointments 
FOR UPDATE 
TO authenticated
USING (auth.uid() = client_id AND status = 'pending'::appointment_status)
WITH CHECK (auth.uid() = client_id AND (status = 'pending'::appointment_status OR status = 'cancelled'::appointment_status));