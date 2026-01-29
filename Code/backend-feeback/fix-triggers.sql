-- =====================================================
-- FeeBack Backend - COMPLETE Trigger Fix (v2)
-- Run this ENTIRELY in Supabase SQL Editor
-- =====================================================

-- =====================================================
-- STEP 1: Create Profile Trigger Function
-- (Note: full_name is auto-generated, don't insert it)
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    first_name,
    last_name,
    phone_number,
    email_verified,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    NEW.raw_user_meta_data->>'phone_number',
    true,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Profile creation failed for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STEP 2: Create Wallet Trigger Function  
-- =====================================================
CREATE OR REPLACE FUNCTION public.create_wallet_for_new_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.wallet_balances (
    user_id,
    available_balance,
    pending_balance,
    total_earned,
    last_updated
  )
  VALUES (
    NEW.id,
    0,
    0,
    0,
    NOW()
  )
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Wallet creation failed for profile %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STEP 3: Drop and Recreate Triggers
-- =====================================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_profile_create_wallet ON public.profiles;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER on_profile_create_wallet
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.create_wallet_for_new_profile();

-- =====================================================
-- STEP 4: Backfill Missing Profiles
-- (full_name auto-generated from first_name + last_name)
-- =====================================================
INSERT INTO public.profiles (
  id,
  email,
  first_name,
  last_name,
  email_verified,
  created_at,
  updated_at
)
SELECT 
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'first_name', 'User'),
  COALESCE(u.raw_user_meta_data->>'last_name', ''),
  true,
  u.created_at,
  NOW()
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- STEP 5: Backfill Missing Wallets
-- =====================================================
INSERT INTO public.wallet_balances (
  user_id,
  available_balance,
  pending_balance,
  total_earned,
  last_updated
)
SELECT 
  p.id,
  0,
  0,
  0,
  NOW()
FROM public.profiles p
LEFT JOIN public.wallet_balances wb ON p.id = wb.user_id
WHERE wb.user_id IS NULL
ON CONFLICT (user_id) DO NOTHING;

-- =====================================================
-- STEP 6: Verification
-- =====================================================

-- Check triggers exist
SELECT tgname, tgenabled, tgrelid::regclass 
FROM pg_trigger 
WHERE tgname IN ('on_auth_user_created', 'on_profile_create_wallet');

-- Check all users have profiles
SELECT 
  'Users' as metric,
  COUNT(*) as total,
  (SELECT COUNT(*) FROM public.profiles) as with_profiles
FROM auth.users;

-- Check all profiles have wallets  
SELECT
  'Profiles' as metric,
  COUNT(*) as total,
  (SELECT COUNT(*) FROM public.wallet_balances) as with_wallets
FROM public.profiles;

-- Show recent data
SELECT 
  u.email,
  p.full_name,
  wb.available_balance
FROM auth.users u
JOIN public.profiles p ON u.id = p.id
JOIN public.wallet_balances wb ON p.id = wb.user_id
ORDER BY u.created_at DESC
LIMIT 5;
