-- Insert sample services for Naya's Luxe beauty salon
-- Clear existing services first
DELETE FROM public.services WHERE name IN (
  'Professional Bridal Makeup', 'Party Glam Makeup', 'Natural Daily Look',
  'Classic Lash Extensions', 'Volume Lash Extensions', 'Lash Fill & Maintenance',
  'Gel Manicure', 'Nail Art Design', 'Acrylic Extensions',
  'Box Braids', 'Knotless Braids', 'Protective Styling',
  'Hydrating Facial', 'Anti-Aging Treatment', 'Deep Cleansing Facial',
  'Relaxing Body Massage', 'Hot Stone Therapy', 'Wellness Package'
);

-- Insert makeup services
INSERT INTO public.services (name, category, description, price_min, price_max, duration_minutes, is_active) VALUES
('Professional Bridal Makeup', 'makeup', 'Complete bridal makeup with consultation, trial run available', 300, 500, 90, true),
('Party Glam Makeup', 'makeup', 'Glamorous makeup perfect for special events and parties', 200, 350, 60, true),
('Natural Daily Look', 'makeup', 'Subtle, natural makeup for everyday elegance', 150, 250, 45, true),
('Photoshoot Makeup', 'makeup', 'Professional makeup designed for photography and video', 250, 400, 75, true),
('Evening Glam', 'makeup', 'Bold, dramatic makeup for evening events', 220, 380, 60, true);

-- Insert lash services
INSERT INTO public.services (name, category, description, price_min, price_max, duration_minutes, is_active) VALUES
('Classic Lash Extensions', 'lashes', 'Natural-looking individual lash extensions for everyday wear', 200, 300, 120, true),
('Volume Lash Extensions', 'lashes', 'Full, dramatic lashes with Russian volume technique', 350, 450, 150, true),
('Lash Fill & Maintenance', 'lashes', 'Touch-up service for existing lash extensions', 120, 180, 60, true),
('Hybrid Lash Set', 'lashes', 'Perfect blend of classic and volume techniques', 280, 380, 135, true),
('Lash Removal Service', 'lashes', 'Safe removal of existing lash extensions', 50, 80, 30, true);

-- Insert nail services
INSERT INTO public.services (name, category, description, price_min, price_max, duration_minutes, is_active) VALUES
('Gel Manicure', 'nails', 'Long-lasting gel polish manicure with cuticle care', 120, 180, 60, true),
('Nail Art Design', 'nails', 'Custom nail art and creative designs', 150, 300, 75, true),
('Acrylic Extensions', 'nails', 'Durable acrylic nail extensions with shaping', 180, 250, 90, true),
('Classic Manicure', 'nails', 'Traditional manicure with regular polish', 80, 120, 45, true),
('Spa Pedicure', 'nails', 'Relaxing pedicure with foot massage and treatment', 150, 220, 75, true);

-- Insert hair services
INSERT INTO public.services (name, category, description, price_min, price_max, duration_minutes, is_active) VALUES
('Box Braids', 'hair', 'Traditional box braids in various sizes and lengths', 200, 400, 240, true),
('Knotless Braids', 'hair', 'Modern knotless braiding technique for comfort', 250, 450, 300, true),
('Protective Styling', 'hair', 'Various protective hairstyles for natural hair care', 150, 300, 180, true),
('Ghana Braids', 'hair', 'Beautiful Ghana braids with intricate patterns', 180, 350, 210, true),
('Bridal Hair Styling', 'hair', 'Elegant bridal hairstyles for your special day', 300, 500, 120, true);

-- Insert skincare services
INSERT INTO public.services (name, category, description, price_min, price_max, duration_minutes, is_active) VALUES
('Hydrating Facial', 'skincare', 'Deep hydrating treatment for dry and dehydrated skin', 180, 250, 60, true),
('Anti-Aging Treatment', 'skincare', 'Advanced anti-aging facial with premium products', 250, 400, 75, true),
('Deep Cleansing Facial', 'skincare', 'Thorough cleansing treatment for problematic skin', 150, 220, 60, true),
('Brightening Facial', 'skincare', 'Skin brightening treatment for even complexion', 200, 300, 70, true),
('Acne Treatment', 'skincare', 'Specialized treatment for acne-prone skin', 180, 280, 65, true);

-- Insert spa services
INSERT INTO public.services (name, category, description, price_min, price_max, duration_minutes, is_active) VALUES
('Relaxing Body Massage', 'spa', 'Full body Swedish massage for ultimate relaxation', 200, 350, 90, true),
('Hot Stone Therapy', 'spa', 'Therapeutic hot stone massage for deep muscle relief', 250, 400, 90, true),
('Wellness Package', 'spa', 'Complete wellness experience with massage and facial', 400, 600, 150, true),
('Aromatherapy Massage', 'spa', 'Relaxing massage with essential oils and aromatherapy', 220, 380, 75, true),
('Couples Massage', 'spa', 'Side-by-side relaxing massage experience for two', 400, 700, 90, true);