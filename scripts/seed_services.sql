-- Seed services for Nayas Luxe Appointments
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor > New Query) to insert services.

INSERT INTO public.services (name, description, category, price_min, price_max, duration_minutes, image_url, discount_percentage, promotion_tag, is_featured, is_active)
VALUES
  ('Bridal Makeup', 'Full-day bridal makeup package', 'makeup_artistry', 500, 1500, 180, NULL, 0, 'BRIDE', true, true),
  ('Glam Night Look', 'Evening glam for special nights', 'makeup_artistry', 150, 350, 90, NULL, 0, NULL, false, true),
  ('Classic Lash Extensions', 'Natural-looking lash extensions', 'lash_extensions', 120, 200, 90, NULL, 0, NULL, false, true),
  ('Volume Lash Extensions', 'Full-volume lash set', 'lash_extensions', 220, 400, 120, NULL, 0, NULL, true, true),
  ('Signature Manicure', 'Includes shaping, polish, and finish', 'nail_artistry', 80, 120, 60, NULL, 0, NULL, false, true),
  ('Deluxe Nail Art', 'Custom nail art with embellishments', 'nail_artistry', 150, 300, 90, NULL, 0, NULL, true, true),
  ('Blowout & Style', 'Professional blowout with styling', 'hair_styling', 120, 220, 60, NULL, 0, NULL, false, true),
  ('Bridal Hair', 'Complete bridal hair styling package', 'hair_styling', 400, 1000, 180, NULL, 0, NULL, true, true),
  ('Deep Cleansing Facial', 'Revitalizing deep-clean facial treatment', 'skin_care_spa', 200, 350, 60, NULL, 0, NULL, false, true),
  ('Hydrating Facial', 'Intense hydration facial for radiant skin', 'skin_care_spa', 250, 400, 75, NULL, 0, NULL, true, true),
  ('Aromatherapy Massage', 'Relaxing full-body aromatherapy massage', 'wellness_spa', 300, 600, 60, NULL, 0, NULL, false, true),
  ('Detox Body Wrap', 'Detoxifying body wrap treatment', 'wellness_spa', 350, 700, 90, NULL, 0, NULL, true, true)
ON CONFLICT DO NOTHING;
