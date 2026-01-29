# 🧪 Testing Quick Start

**You have 2 ways to test:**

## Option 1: Automated API Test (Recommended)

```bash
# 1. Edit the script
nano test-apis.sh

# 2. Replace YOUR_PROJECT_REF with your actual project ref
# Find it in: https://app.supabase.com/project/YOUR_PROJECT/settings/api
# Example: "abcdefghijk"

# 3. Run the test
./test-apis.sh
```

**This will test:**
- ✅ Signup flow (2 steps)
- ✅ Login with remember me
- ✅ OTP generation & verification
- ✅ Error handling (duplicate email, wrong password)

**Expected output:**
```
✅ PASS - Signup step 1 successful
✅ PASS - User created successfully
✅ PASS - Login successful (remember_me working: 7 days)
✅ PASS - OTP generated
✅ PASS - OTP verified successfully
✅ PASS - Duplicate email prevention working
✅ PASS - Wrong password handling working
```

---

## Option 2: Manual Database Test

```bash
# 1. Go to Supabase Dashboard → SQL Editor
# 2. Click "New query"
# 3. Copy paste from: test-database.sql
# 4. Run each section step by step
```

**This will verify:**
- ✅ All tables exist
- ✅ Exchanges & tiers seeded
- ✅ Triggers installed
- ✅ Profile auto-creation
- ✅ Wallet auto-creation
- ✅ Rebate auto-calculation
- ✅ Wallet balance updates

---

## Quick Command Reference

```bash
# Make script executable
chmod +x test-apis.sh

# Run API tests
./test-apis.sh

# View test results
cat test-results.log
```

---

## What to Check

### ✅ All Tests Pass
Your backend is ready! ✅

### ❌ Some Tests Fail
1. Check function logs in Supabase Dashboard
2. Verify migrations ran successfully
3. Check environment variables
4. See troubleshooting in `testing_walkthrough.md`

---

## Files Created

- `test-apis.sh` - Automated API testing
- `test-database.sql` - Database verification queries
- `testing_walkthrough.md` - Complete testing guide

**Start with:** `./test-apis.sh`
