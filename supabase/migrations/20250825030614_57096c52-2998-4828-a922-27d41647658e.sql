-- Fix function search path for security
ALTER FUNCTION public.update_updated_at_column() SET search_path = 'public';
ALTER FUNCTION public.update_loyalty_points() SET search_path = 'public';