-- Create rewards table for admin-managed loyalty rewards
CREATE TABLE public.loyalty_rewards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  points_required INTEGER NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  icon TEXT DEFAULT 'gift',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Enable Row Level Security
ALTER TABLE public.loyalty_rewards ENABLE ROW LEVEL SECURITY;

-- Create policies for loyalty_rewards
CREATE POLICY "Anyone can view active rewards" 
ON public.loyalty_rewards 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage all rewards" 
ON public.loyalty_rewards 
FOR ALL 
USING (is_admin(auth.uid()));

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_loyalty_rewards_updated_at
BEFORE UPDATE ON public.loyalty_rewards
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some default rewards
INSERT INTO public.loyalty_rewards (title, description, points_required, category, icon) VALUES
('₵5 Service Discount', 'Get ₵5 off any service', 50, 'discount', 'gift'),
('₵10 Service Discount', 'Get ₵10 off any service', 100, 'discount', 'star'),
('₵25 Service Discount', 'Get ₵25 off any service', 250, 'discount', 'sparkles'),
('Free Basic Service', 'Complimentary basic beauty service', 500, 'service', 'crown'),
('VIP Premium Package', 'Exclusive VIP treatment package', 1000, 'premium', 'trophy');