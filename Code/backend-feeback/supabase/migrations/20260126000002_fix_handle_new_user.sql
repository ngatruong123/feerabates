-- ================================================
-- UPDATED: handle_new_user trigger with phone_number
-- Run this in Supabase SQL Editor
-- ================================================

-- 1. Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- 2. Create updated function that saves phone_number
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  -- Insert profile with phone_number
  INSERT INTO public.profiles (
    id, 
    email, 
    first_name, 
    last_name,
    phone_number
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.email, 'no-email@example.com'),
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    NEW.raw_user_meta_data->>'phone_number'
  )
  ON CONFLICT (id) DO UPDATE SET
    phone_number = EXCLUDED.phone_number;
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Never fail, just log
  RAISE WARNING 'handle_new_user failed: % - %', SQLSTATE, SQLERRM;
  RETURN NEW;
END;
$$;

-- 3. Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 4. Verify
SELECT 'Trigger updated with phone_number support!' AS status;
