-- Add promotional fields to services table
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS discount_percentage integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS promotion_tag text,
ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;

-- Add check constraint to ensure discount is valid
ALTER TABLE public.services 
ADD CONSTRAINT valid_discount_percentage 
CHECK (discount_percentage >= 0 AND discount_percentage <= 100);