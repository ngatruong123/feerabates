# Debug: Database Error Creating User

## ✅ What's Working:
- Step 1 (email validation) PASSED ✅
- API key is correct ✅
- Function is deployed ✅

## ❌ What's Failing:
- Step 2: "Database error creating new user"

---

## 🔍 Possible Causes:

### Cause 1: Migrations Not Run
The `profiles` table and trigger might not exist.

**Quick Check in SQL Editor:**
```sql
-- Check if profiles table exists
SELECT * FROM profiles LIMIT 1;

-- Check if trigger exists
SELECT tgname FROM pg_trigger WHERE tgname = 'on_auth_user_created';
```

**If returns error:** Migrations not run! Go back to deployment guide.

---

### Cause 2: Edge Function Using Wrong Supabase Client

The function might be trying to use service_role but it's not set.

**Check in Dashboard:**
1. Go to Edge Functions
2. Click on `auth-signup-step2`
3. Click **Settings** tab
4. Check **Environment Variables**

**You need:**
```
SUPABASE_URL=https://bwkictycsqmeydgoscjz.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

## 🛠️ Solution Steps:

### Step 1: Verify Migrations

Run in SQL Editor:
```sql
-- 1. Check profiles table
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name = 'profiles';
-- Should return 1 row

-- 2. Check trigger
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
-- Should return 1 row

-- 3. Try creating user manually
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(), 'authenticated', 'authenticated',
  'manual-test@test.com', crypt('TestPass123', gen_salt('bf')),
  NOW(), '{"first_name": "Manual", "last_name": "Test"}'::jsonb,
  NOW(), NOW()
) RETURNING id;
```

**If this fails:** Migrations definitely not run!

---

### Step 2: Set Edge Function Environment Variables

1. Dashboard → Edge Functions
2. Click `auth-signup-step2`
3. Click **Settings** (tab)
4. Add environment variables:

```
SUPABASE_URL = https://bwkictycsqmeydgoscjz.supabase.co
SUPABASE_SERVICE_ROLE_KEY = your-service-role-key-here
```

**Get service_role key:**
- Dashboard → Settings → API
- Copy **service_role** key (secret - keep safe!)

**Redeploy function** after adding env vars.

---

### Step 3: Check Function Logs

1. Dashboard → Edge Functions
2. Click `auth-signup-step2`
3. Click **Logs** tab
4. Look for error details

**Common errors:**
- "relation profiles does not exist" → Migrations not run
- "permission denied" → Service role key issue
- "null value violates constraint" → Trigger not working

---

## 🚀 Quick Fix Commands:

```bash
# 1. Install jq (for script to work properly)
brew install jq

# 2. Run test again after fixing
./test-apis.sh
```

---

## 📋 Diagnostic Checklist:

Run these in SQL Editor:

```sql
-- ✓ Tables exist?
SELECT COUNT(*) FROM information_schema.tables 
WHERE table_schema = 'public';
-- Should be 10

-- ✓ Triggers exist?
SELECT COUNT(*) FROM pg_trigger 
WHERE tgname LIKE '%auth%' OR tgname LIKE '%profile%';
-- Should be at least 2

-- ✓ Can insert to auth.users?
SELECT COUNT(*) FROM auth.users;
-- Should work (even if 0)
```

---

## 💡 Most Likely Fix:

**If migrations ARE run:**
1. Add environment variables to Edge Function
2. Redeploy function

**If migrations NOT run:**
1. Go back to `QUICK_DEPLOY.md`
2. Run all 6 migrations in SQL Editor
3. Test again
