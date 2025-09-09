-- Allow users to delete their own points redemption history
CREATE POLICY "Users can delete their own redemption history" 
ON public.points_redemption_history 
FOR DELETE 
USING (auth.uid() = user_id);

-- Allow users to delete their own completed/cancelled appointments  
CREATE POLICY "Users can delete their own completed appointments" 
ON public.appointments 
FOR DELETE 
USING (auth.uid() = client_id AND status IN ('completed', 'cancelled'));