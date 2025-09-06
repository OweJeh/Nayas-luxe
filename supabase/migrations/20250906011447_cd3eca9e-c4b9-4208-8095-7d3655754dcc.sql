-- Fix the experience_level check constraint to match the form values
ALTER TABLE apprenticeship_applications DROP CONSTRAINT IF EXISTS apprenticeship_applications_experience_level_check;

-- Add the correct constraint with the values from the form
ALTER TABLE apprenticeship_applications 
ADD CONSTRAINT apprenticeship_applications_experience_level_check 
CHECK (experience_level IN ('beginner', 'some_experience', 'intermediate', 'advanced'));