-- Create custom types if they don't exist
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('client', 'staff', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE appointment_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create profiles table if not exists
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'client',
  loyalty_points INTEGER NOT NULL DEFAULT 0,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create services table if not exists
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  price_min INTEGER NOT NULL,
  price_max INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create appointments table if not exists
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  staff_id UUID REFERENCES public.profiles(user_id) ON DELETE SET NULL,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status appointment_status NOT NULL DEFAULT 'pending',
  price INTEGER NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create settings table if not exists
CREATE TABLE IF NOT EXISTS public.settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Insert default settings if they don't exist
INSERT INTO public.settings (key, value, description) 
SELECT * FROM (VALUES 
  ('loyalty_points_rate', '10', 'Points earned per 100 GHS spent'),
  ('points_to_currency_rate', '10', 'Points needed for 1 GHS discount')
) AS t(key, value, description)
WHERE NOT EXISTS (SELECT 1 FROM public.settings WHERE settings.key = t.key);

-- Insert default services if table is empty
INSERT INTO public.services (name, category, description, price_min, price_max, duration_minutes)
SELECT * FROM (VALUES
  ('Natural Day Look', 'makeup', 'Perfect for everyday wear', 150, 150, 45),
  ('Evening Glam', 'makeup', 'Stunning evening makeup', 200, 200, 60),
  ('Bridal Makeup', 'makeup', 'Complete bridal transformation', 300, 300, 90),
  ('Classic Lash Extensions', 'lashes', 'Natural looking lash extensions', 200, 200, 120),
  ('Volume Lash Extensions', 'lashes', 'Dramatic volume lashes', 280, 280, 150),
  ('Gel Manicure', 'nails', 'Long-lasting gel polish', 120, 120, 60),
  ('Nail Art Design', 'nails', 'Custom nail art designs', 150, 150, 75),
  ('Box Braids (Medium)', 'hair', 'Medium sized box braids', 200, 200, 240),
  ('Box Braids (Small)', 'hair', 'Small box braids', 250, 250, 300)
) AS t(name, category, description, price_min, price_max, duration_minutes)
WHERE NOT EXISTS (SELECT 1 FROM public.services LIMIT 1);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Create security definer functions for role checking
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid UUID)
RETURNS user_role
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE user_id = user_uuid;
$$;

CREATE OR REPLACE FUNCTION public.is_admin(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS(
    SELECT 1 FROM public.profiles 
    WHERE user_id = user_uuid AND role = 'admin'
  );
$$;