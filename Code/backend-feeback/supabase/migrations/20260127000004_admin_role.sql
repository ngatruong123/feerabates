-- Add is_admin flag to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- Add index for admin lookups
CREATE INDEX IF NOT EXISTS idx_profiles_is_admin ON profiles(is_admin) WHERE is_admin = true;

-- Set existing admin emails as admin
UPDATE profiles SET is_admin = true WHERE email IN ('admin@feeback.io', 'ngatruong@gmail.com');

-- Allow service role full CRUD on profiles (for admin operations)
DROP POLICY IF EXISTS "Service role can manage profiles" ON profiles;
CREATE POLICY "Service role can manage profiles" ON profiles
    FOR ALL USING (true) WITH CHECK (true);

-- Allow service role to delete users via auth admin
-- Note: auth.users deletion cascades to profiles due to FK
