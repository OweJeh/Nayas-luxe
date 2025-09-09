-- Function to notify admins about new apprenticeship applications
CREATE OR REPLACE FUNCTION public.notify_admins_new_application()
RETURNS TRIGGER AS $$
DECLARE
  admin_record RECORD;
  apprenticeship_title TEXT;
BEGIN
  -- Get apprenticeship title
  SELECT title INTO apprenticeship_title 
  FROM public.apprenticeships 
  WHERE id = NEW.apprenticeship_id;
  
  -- Notify all admins
  FOR admin_record IN 
    SELECT user_id FROM public.profiles WHERE role = 'admin'
  LOOP
    PERFORM public.create_notification(
      admin_record.user_id,
      'New Application Received',
      NEW.full_name || ' applied for: ' || apprenticeship_title,
      'info'
    );
  END LOOP;
  
  -- Notify the user who applied
  PERFORM public.create_notification(
    NEW.applicant_id,
    'Application Submitted',
    'Your application for ' || apprenticeship_title || ' has been submitted successfully',
    'success'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to notify users about application status changes
CREATE OR REPLACE FUNCTION public.notify_application_status_change()
RETURNS TRIGGER AS $$
DECLARE
  apprenticeship_title TEXT;
  notification_type TEXT;
  notification_message TEXT;
BEGIN
  -- Only trigger on status changes
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;
  
  -- Get apprenticeship title
  SELECT title INTO apprenticeship_title 
  FROM public.apprenticeships 
  WHERE id = NEW.apprenticeship_id;
  
  -- Set notification type and message based on status
  CASE NEW.status
    WHEN 'approved' THEN
      notification_type := 'success';
      notification_message := 'Congratulations! Your application for ' || apprenticeship_title || ' has been approved';
    WHEN 'rejected' THEN
      notification_type := 'error';
      notification_message := 'Your application for ' || apprenticeship_title || ' has been declined';
    ELSE
      notification_type := 'info';
      notification_message := 'Your application status for ' || apprenticeship_title || ' has been updated to: ' || NEW.status;
  END CASE;
  
  -- Notify the applicant
  PERFORM public.create_notification(
    NEW.applicant_id,
    'Application Status Updated',
    notification_message,
    notification_type
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to notify about new appointments
CREATE OR REPLACE FUNCTION public.notify_new_appointment()
RETURNS TRIGGER AS $$
DECLARE
  admin_record RECORD;
  service_name TEXT;
BEGIN
  -- Get service name
  SELECT name INTO service_name 
  FROM public.services 
  WHERE id = NEW.service_id;
  
  -- Notify all admins about new appointment
  FOR admin_record IN 
    SELECT user_id FROM public.profiles WHERE role = 'admin'
  LOOP
    PERFORM public.create_notification(
      admin_record.user_id,
      'New Appointment Booked',
      'New appointment for ' || service_name || ' on ' || NEW.appointment_date || ' at ' || NEW.appointment_time,
      'info'
    );
  END LOOP;
  
  -- Notify the client
  PERFORM public.create_notification(
    NEW.client_id,
    'Appointment Confirmed',
    'Your appointment for ' || service_name || ' on ' || NEW.appointment_date || ' at ' || NEW.appointment_time || ' has been confirmed',
    'success'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to notify about appointment status changes
CREATE OR REPLACE FUNCTION public.notify_appointment_status_change()
RETURNS TRIGGER AS $$
DECLARE
  service_name TEXT;
  notification_type TEXT;
  notification_message TEXT;
BEGIN
  -- Only trigger on status changes
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;
  
  -- Get service name
  SELECT name INTO service_name 
  FROM public.services 
  WHERE id = NEW.service_id;
  
  -- Set notification type and message based on status
  CASE NEW.status
    WHEN 'confirmed' THEN
      notification_type := 'success';
      notification_message := 'Your appointment for ' || service_name || ' has been confirmed';
    WHEN 'completed' THEN
      notification_type := 'success';
      notification_message := 'Thank you! Your appointment for ' || service_name || ' has been completed. We hope you enjoyed the service!';
    WHEN 'cancelled' THEN
      notification_type := 'warning';
      notification_message := 'Your appointment for ' || service_name || ' has been cancelled';
    ELSE
      notification_type := 'info';
      notification_message := 'Your appointment status for ' || service_name || ' has been updated to: ' || NEW.status;
  END CASE;
  
  -- Notify the client
  PERFORM public.create_notification(
    NEW.client_id,
    'Appointment Status Updated',
    notification_message,
    notification_type
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create triggers for apprenticeship applications
CREATE TRIGGER trigger_notify_new_application
  AFTER INSERT ON public.apprenticeship_applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_admins_new_application();

CREATE TRIGGER trigger_notify_application_status_change
  AFTER UPDATE ON public.apprenticeship_applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_application_status_change();

-- Create triggers for appointments
CREATE TRIGGER trigger_notify_new_appointment
  AFTER INSERT ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_appointment();

CREATE TRIGGER trigger_notify_appointment_status_change
  AFTER UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.notify_appointment_status_change();