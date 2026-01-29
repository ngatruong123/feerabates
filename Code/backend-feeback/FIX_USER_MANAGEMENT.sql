-- ============================================
-- FIX SCRIPT: Run this in Supabase Dashboard -> SQL Editor
-- ============================================

-- 1. Add is_admin column if not exists
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- 2. Create index for admin lookups
CREATE INDEX IF NOT EXISTS idx_profiles_is_admin ON profiles(is_admin) WHERE is_admin = true;

-- 3. Drop restrictive RLS policies on profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Service role can manage profiles" ON profiles;

-- 4. Create new permissive policies
-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile  
CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Service role has full access (for admin operations)
CREATE POLICY "Service role can manage profiles" ON profiles
    FOR ALL USING (true) WITH CHECK (true);

-- 5. Set your email as admin
UPDATE profiles SET is_admin = true WHERE email = 'ngatruong@gmail.com';

-- 6. Verify the fix
SELECT id, email, full_name, is_admin, created_at 
FROM profiles 
ORDER BY created_at DESC 
LIMIT 5;
