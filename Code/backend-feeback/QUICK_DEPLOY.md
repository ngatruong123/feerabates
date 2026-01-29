# 🚀 Quick Deployment Guide

**Follow these steps in order. Estimated time: 30-45 minutes**

---

## ✅ Step 1: Create Supabase Project (5 mins)

1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill:
   - Name: `feeback-production`
   - Password: (generate & save!)
   - Region: Southeast Asia (Singapore)
4. Wait 2-3 mins for setup
5. Go to Settings → API
6. Copy:
   - Project URL
   - anon key
   - service_role key
7. Save to `.env.local`

---

## 📊 Step 2: Run Database Migrations (15 mins)

**In Supabase Dashboard → SQL Editor:**

Run these files **in order**:

### 1. Extensions
```
File: supabase/migrations/20260120000001_init_extensions.sql
```
Copy → Paste → Run

Verify: `SELECT * FROM pg_extension WHERE extname IN ('uuid-ossp', 'pg_cron');`

### 2. Profiles
```
File: 20260120000002_profiles_table.sql
```
Copy → Paste → Run

### 3. Exchanges
```
File: 20260120000003_exchange_tables.sql
```
Copy → Paste → Run

Verify: `SELECT COUNT(*) FROM exchange_configs;` → Should be 7

### 4. Trades & Rebates
```
File: 20260120000004_trades_rebates.sql
```
Copy → Paste → Run

### 5. Wallet & Withdrawals
```
File: 20260120000005_wallet_withdrawals.sql
```
Copy → Paste → Run

### 6. Security & Tiers
```
File: 20260120000006_security_tiers.sql
```
Copy → Paste → Run

Verify: `SELECT COUNT(*) FROM rebate_tiers;` → Should be 4

---

## 🔧 Step 3: Deploy Edge Functions (10 mins)

**In Dashboard → Edge Functions:**

For each function:
1. Click "+ Create new function"
2. Enter name
3. Copy file content
4. Paste
5. Deploy

### Functions to deploy:

1. **Name:** `auth-signup-step1`
   **File:** `supabase/functions/auth-signup-step1/index.ts`

2. **Name:** `auth-signup-step2`
   **File:** `supabase/functions/auth-signup-step2/index.ts`

3. **Name:** `auth-signin`
   **File:** `supabase/functions/auth-signin/index.ts`

4. **Name:** `generate-otp`
   **File:** `supabase/functions/generate-otp/index.ts`

5. **Name:** `verify-otp`
   **File:** `supabase/functions/verify-otp/index.ts`

**Verify:** All 5 functions show "Active" status

---

## ✅ Step 4: Quick Test (5 mins)

**In SQL Editor, run:**

```sql
-- 1. Create test user
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_user_meta_data, created_at, updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(), 'authenticated', 'authenticated',
  'demo@feeback.app', crypt('DemoPass123', gen_salt('bf')),
  NOW(), '{"first_name": "Demo", "last_name": "User"}'::jsonb,
  NOW(), NOW()
) RETURNING id;
```

Save the returned UUID!

```sql
-- 2. Check profile created
SELECT * FROM profiles WHERE email = 'demo@feeback.app';
-- Should show: Demo User

-- 3. Check wallet created
SELECT * FROM wallet_balances 
WHERE user_id = 'YOUR_USER_UUID';
-- Should show: 0 balance

-- 4. Insert test trade
INSERT INTO trades (
  user_id, exchange_slug, symbol, side,
  volume_usd, fee_paid, trade_type, executed_at
) VALUES (
  'YOUR_USER_UUID', 'binance', 'BTC/USDT', 'buy',
  10000.00, 10.00, 'spot', NOW()
) RETURNING id;

-- 5. Check rebates auto-calculated
SELECT rebate_type, rebate_amount, status 
FROM rebates WHERE trade_id = 'YOUR_TRADE_ID';
-- Should show 2 rows: auto (1.50) + platform (2.50)

-- 6. Check wallet updated
SELECT pending_balance FROM wallet_balances 
WHERE user_id = 'YOUR_USER_UUID';
-- Should be: 2.50
```

**All checks passed? ✅ You're done!**

---

## 🐛 Common Issues

**"Extension not found"**
→ Dashboard → Database → Extensions → Enable manually

**"Trigger not created"**
→ Run CREATE TRIGGER statements separately

**"RLS error"**
→ Use service_role key OR temporarily disable:
```sql
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
```

**Edge Function fails to deploy**
→ Check syntax errors in TypeScript
→ View logs in function details

---

## 📚 Detailed Guides

- Full walkthrough: `deployment_walkthrough.md`
- API testing: `API_TESTING.md`
- Project overview: `PROJECT_SUMMARY.md`

---

## 🎉 Success!

You now have:
- ✅ 10 database tables
- ✅ 7 exchanges configured
- ✅ 4 VIP tiers
- ✅ 5 authentication APIs
- ✅ 7 automated triggers
- ✅ Complete security layer

**Next:** Test APIs or integrate with frontend!
