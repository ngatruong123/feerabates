# API Testing Guide

Complete test scenarios for FeeBack backend APIs.

## Setup

1. Deploy all migrations to Supabase
2. Deploy Edge Functions
3. Get your project URL and API keys from Supabase Dashboard

## Test Scenarios

### Scenario 1: New User Signup (2-Step)

**Step 1: Validate Email & Basic Info**

```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/auth-signup-step1 \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone_number": "+84123456789",
    "telegram_username": "@johndoe"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "session_id": "uuid-here",
  "next_step": "create_password",
  "temp_data": {
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone_number": "+84123456789",
    "telegram_username": "@johndoe"
  }
}
```

**Step 2: Create Account**

```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/auth-signup-step2 \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "uuid-from-step-1",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone_number": "+84123456789",
    "telegram_username": "@johndoe",
    "password": "SecurePassword123",
    "password_confirmation": "SecurePassword123"
  }'
```

**Expected Response:**
```json
{
  "access_token": "eyJhbGc...",
  "refresh_token": "refresh...",
  "expires_in": 3600,
  "user": {
    "id": "user-uuid",
    "email": "john.doe@example.com",
    "created_at": "2026-01-20T..."
  }
}
```

**Verify in Database:**
```sql
-- Check profiles table
SELECT * FROM profiles WHERE email = 'john.doe@example.com';

-- Check wallet created
SELECT * FROM wallet_balances WHERE user_id = 'user-uuid';
```

---

### Scenario 2: Existing User Login

**With Remember Me:**

```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/auth-signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePassword123",
    "remember_me": true
  }'
```

**Expected Response:**
```json
{
  "access_token": "eyJhbGc...",
  "refresh_token": "refresh...",
  "expires_in": 604800,
  "user": {
    "id": "user-uuid",
    "email": "john.doe@example.com",
    "full_name": "John Doe"
  }
}
```

**Verify Session:**
```sql
SELECT * FROM user_sessions WHERE user_id = 'user-uuid';
-- Should show remember_me = true and expires_at = 7 days from now
```

---

### Scenario 3: Withdrawal with OTP

**Step 1: Request Withdrawal (triggers OTP)**

First, ensure user has balance:
```sql
UPDATE wallet_balances 
SET available_balance = 100 
WHERE user_id = 'user-uuid';
```

**Step 2: Generate OTP**

```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/generate-otp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "user_id": "user-uuid",
    "purpose": "withdrawal"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "expires_in": 600,
  "email_sent_to": "john.doe@example.com",
  "otp_code": "123456"  // Only in development!
}
```

**Step 3: Verify OTP**

```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/verify-otp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "user_id": "user-uuid",
    "otp_code": "123456",
    "purpose": "withdrawal"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "verified": true
}
```

**Verify in Database:**
```sql
SELECT * FROM email_otps 
WHERE user_id = 'user-uuid' 
AND purpose = 'withdrawal'
ORDER BY created_at DESC LIMIT 1;
-- Should show verified_at populated
```

---

### Scenario 4: Test Rebate Calculation

**Insert Mock Trade:**

```sql
INSERT INTO trades (
  user_id, exchange_slug, symbol, side, 
  volume_usd, fee_paid, trade_type, executed_at
) VALUES (
  'user-uuid', 'binance', 'BTC/USDT', 'buy',
  10000.00, 10.00, 'spot', NOW()
);
```

**Verify Rebates Auto-Created:**

```sql
SELECT * FROM rebates WHERE trade_id = 'inserted-trade-id';

-- Should return 2 rows:
-- 1. rebate_type = 'auto_exchange', amount = 1.50 (15% of 10)
-- 2. rebate_type = 'platform_bonus', amount = 2.50 (25% of 10)
```

**Verify Wallet Updated:**

```sql
SELECT * FROM wallet_balances WHERE user_id = 'user-uuid';
-- pending_balance should increase by 2.50
```

---

### Scenario 5: Error Handling

**Test Duplicate Email:**

```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/auth-signup-step1 \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email": "john.doe@example.com"  // Already exists
  }'
```

**Expected:**
```json
{
  "error": "Email already registered"
}
```

**Test Invalid Password:**

```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/auth-signin \
  -H "Content-Type": "application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "WrongPassword"
  }'
```

**Expected:**
```json
{
  "error": "Invalid email or password"
}
```

**Test Expired OTP:**

```sql
-- Manually expire OTP
UPDATE email_otps 
SET expires_at = NOW() - INTERVAL '1 hour'
WHERE user_id = 'user-uuid';
```

Then try to verify - should fail with "Invalid or expired OTP code"

**Test Max OTP Attempts:**

Try verifying with wrong code 3 times:
```bash
# Attempt 1
curl -X POST .../verify-otp -d '{"otp_code": "000000", ...}'
# Attempt 2
curl -X POST .../verify-otp -d '{"otp_code": "111111", ...}'
# Attempt 3
curl -X POST .../verify-otp -d '{"otp_code": "222222", ...}'
```

**Expected:** After 3rd attempt, should return "Max attempts reached"

---

## Automated Testing Script

Save as `test-apis.sh`:

```bash
#!/bin/bash

BASE_URL="https://YOUR_PROJECT.supabase.co/functions/v1"
EMAIL="test-$(date +%s)@example.com"

echo "🧪 Testing FeeBack APIs..."

# Test 1: Signup Step 1
echo "\n1️⃣ Testing signup step 1..."
STEP1_RESPONSE=$(curl -s -X POST "$BASE_URL/auth-signup-step1" \
  -H "Content-Type: application/json" \
  -d "{
    \"first_name\": \"Test\",
    \"last_name\": \"User\",
    \"email\": \"$EMAIL\"
  }")

echo "$STEP1_RESPONSE" | jq '.'

# Test 2: Signup Step 2
echo "\n2️⃣ Testing signup step 2..."
STEP2_RESPONSE=$(curl -s -X POST "$BASE_URL/auth-signup-step2" \
  -H "Content-Type: application/json" \
  -d "{
    \"first_name\": \"Test\",
    \"last_name\": \"User\",
    \"email\": \"$EMAIL\",
    \"password\": \"TestPass123\",
    \"password_confirmation\": \"TestPass123\"
  }")

echo "$STEP2_RESPONSE" | jq '.'

ACCESS_TOKEN=$(echo "$STEP2_RESPONSE" | jq -r '.access_token')
USER_ID=$(echo "$STEP2_RESPONSE" | jq -r '.user.id')

# Test 3: Login
echo "\n3️⃣ Testing login..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth-signin" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"TestPass123\",
    \"remember_me\": true
  }")

echo "$LOGIN_RESPONSE" | jq '.'

# Test 4: Generate OTP
echo "\n4️⃣ Testing OTP generation..."
OTP_RESPONSE=$(curl -s -X POST "$BASE_URL/generate-otp" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d "{
    \"user_id\": \"$USER_ID\",
    \"purpose\": \"withdrawal\"
  }")

echo "$OTP_RESPONSE" | jq '.'

echo "\n✅ All tests completed!"
```

Make executable:
```bash
chmod +x test-apis.sh
./test-apis.sh
```

---

## Success Criteria

All tests should pass:
- [x] Signup flow creates user and profile
- [x] Wallet auto-created on signup
- [x] Login returns JWT tokens
- [x] Remember me extends token expiry
- [x] OTP generation stores hashed code
- [x] OTP verification marks as verified
- [x] Trades auto-calculate rebates
- [x] Wallet balance updates on rebate creation
- [x] Error handling works correctly
