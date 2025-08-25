-- First create the missing update function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create apprenticeships table for available courses
CREATE TABLE public.apprenticeships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  duration_weeks INTEGER NOT NULL DEFAULT 12,
  max_capacity INTEGER NOT NULL DEFAULT 10,
  price INTEGER NOT NULL, -- Price in smallest currency unit (e.g., cents)
  requirements TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create apprenticeship_applications table
CREATE TABLE public.apprenticeship_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  apprenticeship_id UUID NOT NULL REFERENCES public.apprenticeships(id) ON DELETE CASCADE,
  applicant_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  motivation_letter TEXT,
  experience_level TEXT NOT NULL CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles(user_id),
  notes TEXT
);

-- Add birthday field to profiles for birthday gifting
ALTER TABLE public.profiles ADD COLUMN birthday DATE;

-- Update settings table with new loyalty point settings
INSERT INTO public.settings (key, value, description) VALUES 
  ('points_per_booking', '50', 'Default loyalty points awarded per accepted booking'),
  ('birthday_bonus_points', '100', 'Bonus points awarded on customer birthday'),
  ('enable_birthday_gifting', 'true', 'Whether to automatically award birthday bonus points')
ON CONFLICT (key) DO UPDATE SET 
  value = EXCLUDED.value,
  description = EXCLUDED.description;

-- Enable RLS on new tables
ALTER TABLE public.apprenticeships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apprenticeship_applications ENABLE ROW LEVEL SECURITY;

-- RLS policies for apprenticeships
CREATE POLICY "Anyone can view active apprenticeships" ON public.apprenticeships
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins and staff can manage apprenticeships" ON public.apprenticeships
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE user_id = auth.uid() 
      AND role IN ('admin', 'staff')
    )
  );

-- RLS policies for apprenticeship applications
CREATE POLICY "Users can view their own applications" ON public.apprenticeship_applications
  FOR SELECT USING (applicant_id = auth.uid());

CREATE POLICY "Users can create their own applications" ON public.apprenticeship_applications
  FOR INSERT WITH CHECK (applicant_id = auth.uid());

CREATE POLICY "Users can update their pending applications" ON public.apprenticeship_applications
  FOR UPDATE USING (applicant_id = auth.uid() AND status = 'pending');

CREATE POLICY "Admins and staff can view all applications" ON public.apprenticeship_applications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE user_id = auth.uid() 
      AND role IN ('admin', 'staff')
    )
  );

CREATE POLICY "Admins and staff can update applications" ON public.apprenticeship_applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE user_id = auth.uid() 
      AND role IN ('admin', 'staff')
    )
  );

-- Create triggers for updated_at
CREATE TRIGGER update_apprenticeships_updated_at
  BEFORE UPDATE ON public.apprenticeships
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Update loyalty points function to use settings
CREATE OR REPLACE FUNCTION public.update_loyalty_points()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  points_rate INTEGER;
BEGIN
  -- Only update points when status changes to 'completed'
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Get current points per booking rate
    SELECT CAST(value AS INTEGER) INTO points_rate 
    FROM public.settings 
    WHERE key = 'points_per_booking';
    
    -- Award points per booking
    UPDATE public.profiles 
    SET loyalty_points = loyalty_points + COALESCE(points_rate, 50)
    WHERE user_id = NEW.client_id;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create the trigger for automatic loyalty points
DROP TRIGGER IF EXISTS update_loyalty_points_trigger ON public.appointments;
CREATE TRIGGER update_loyalty_points_trigger
  AFTER UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_loyalty_points();