-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info', -- info, success, warning, error
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create points redemption history table
CREATE TABLE public.points_redemption_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  points_redeemed INTEGER NOT NULL,
  reward_description TEXT NOT NULL,
  redeemed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on notifications table
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Enable RLS on points redemption history table
ALTER TABLE public.points_redemption_history ENABLE ROW LEVEL SECURITY;

-- Policies for notifications table
CREATE POLICY "Users can view their own notifications" 
ON public.notifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" 
ON public.notifications 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all notifications" 
ON public.notifications 
FOR SELECT 
USING (is_admin(auth.uid()));

CREATE POLICY "Admins can create notifications" 
ON public.notifications 
FOR INSERT 
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "System can create notifications" 
ON public.notifications 
FOR INSERT 
WITH CHECK (true);

-- Policies for points redemption history table
CREATE POLICY "Users can view their own redemption history" 
ON public.points_redemption_history 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all redemption history" 
ON public.points_redemption_history 
FOR SELECT 
USING (is_admin(auth.uid()));

CREATE POLICY "System can create redemption history" 
ON public.points_redemption_history 
FOR INSERT 
WITH CHECK (true);

-- Add trigger for notifications updated_at
CREATE TRIGGER update_notifications_updated_at
BEFORE UPDATE ON public.notifications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to create notification
CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_type TEXT DEFAULT 'info'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  notification_id UUID;
BEGIN
  INSERT INTO public.notifications (user_id, title, message, type)
  VALUES (p_user_id, p_title, p_message, p_type)
  RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$;

-- Function to notify admins about point redemptions
CREATE OR REPLACE FUNCTION public.notify_admins_redemption()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_record RECORD;
  user_name TEXT;
BEGIN
  -- Get user name
  SELECT full_name INTO user_name 
  FROM public.profiles 
  WHERE user_id = NEW.user_id;
  
  -- Notify all admins
  FOR admin_record IN 
    SELECT user_id FROM public.profiles WHERE role = 'admin'
  LOOP
    PERFORM public.create_notification(
      admin_record.user_id,
      'Points Redeemed',
      user_name || ' redeemed ' || NEW.points_redeemed || ' points for: ' || NEW.reward_description,
      'info'
    );
  END LOOP;
  
  RETURN NEW;
END;
$$;

-- Create trigger for redemption notifications
CREATE TRIGGER notify_admins_on_redemption
  AFTER INSERT ON public.points_redemption_history
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admins_redemption();