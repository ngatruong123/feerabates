-- ================================================
-- Migration: Fix handle_new_user (Unified)
-- Created: 2026-01-30
-- Description: Combined referral support + error handling
-- ================================================

-- 1. Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- 2. Create fixed function with ALL features:
--    - referred_by support
--    - phone_number support
--    - telegram_username support
--    - Exception handling (never fails)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_referrer_id UUID := NULL;
BEGIN
  -- Parse referrer_id if provided (may be null or 'null' string)
  IF NEW.raw_user_meta_data->>'referrer_id' IS NOT NULL 
     AND NEW.raw_user_meta_data->>'referrer_id' != ''
     AND NEW.raw_user_meta_data->>'referrer_id' != 'null' THEN
    BEGIN
      v_referrer_id := (NEW.raw_user_meta_data->>'referrer_id')::UUID;
    EXCEPTION WHEN OTHERS THEN
      v_referrer_id := NULL;
    END;
  END IF;

  -- Insert profile
  INSERT INTO public.profiles (
    id, 
    email, 
    first_name, 
    last_name,
    phone_number,
    telegram_username,
    referred_by
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.email, 'no-email@example.com'),
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    NEW.raw_user_meta_data->>'phone_number',
    NEW.raw_user_meta_data->>'telegram_username',
    v_referrer_id
  )
  ON CONFLICT (id) DO UPDATE SET
    phone_number = EXCLUDED.phone_number,
    telegram_username = EXCLUDED.telegram_username,
    referred_by = COALESCE(profiles.referred_by, EXCLUDED.referred_by);
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Never fail user creation - just log and continue
  RAISE WARNING 'handle_new_user failed for user %: % - %', NEW.id, SQLSTATE, SQLERRM;
  RETURN NEW;
END;
$$;

-- 3. Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 4. Verify
SELECT 'handle_new_user unified with referral + error handling!' AS status;
