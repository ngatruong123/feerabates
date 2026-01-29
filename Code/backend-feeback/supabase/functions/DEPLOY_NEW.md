# FeeBack Backend - New Edge Functions Deployment

Deploy these **8 new Edge Functions** to Supabase Dashboard:

## Quick Deploy (same process as auth functions)

### 1. get-exchanges (PUBLIC)
**Path:** `supabase/functions/get-exchanges/index.ts`
- **Method:** GET
- **Auth:** None (public)
- **Returns:** List of active exchanges with rebate rates

### 2. get-profile (AUTH REQUIRED)
**Path:** `supabase/functions/get-profile/index.ts`
- **Method:** GET  
- **Auth:** Bearer token
- **Returns:** User profile with VIP tier

### 3. update-profile (AUTH REQUIRED)
**Path:** `supabase/functions/update-profile/index.ts`
- **Method:** POST/PUT
- **Auth:** Bearer token
- **Body:** `{ first_name?, last_name?, phone_number? }`

### 4. get-wallet (AUTH REQUIRED)
**Path:** `supabase/functions/get-wallet/index.ts`
- **Method:** GET
- **Auth:** Bearer token
- **Returns:** Wallet balance (available, pending, total_earned)

### 5. get-dashboard (AUTH REQUIRED)
**Path:** `supabase/functions/get-dashboard/index.ts`
- **Method:** GET
- **Auth:** Bearer token
- **Returns:** Complete dashboard overview (wallet, profile, stats)

### 6. get-connections (AUTH REQUIRED)
**Path:** `supabase/functions/get-connections/index.ts`
- **Method:** GET
- **Auth:** Bearer token
- **Returns:** User's connected exchanges

### 7. connect-exchange (AUTH REQUIRED)
**Path:** `supabase/functions/connect-exchange/index.ts`
- **Method:** POST
- **Auth:** Bearer token
- **Body:** `{ exchange_id, api_key, api_secret, passphrase? }`

### 8. get-trades (AUTH REQUIRED)
**Path:** `supabase/functions/get-trades/index.ts`
- **Method:** GET
- **Auth:** Bearer token
- **Query:** `?limit=20&offset=0&exchange_id=xxx`
- **Returns:** Trade history with rebates (paginated)

### 9. request-withdrawal (AUTH REQUIRED)
**Path:** `supabase/functions/request-withdrawal/index.ts`
- **Method:** POST
- **Auth:** Bearer token
- **Body:** `{ amount, wallet_address, wallet_network?, otp_code }`
- **Requires:** Valid OTP from generate-otp

### 10. get-withdrawals (AUTH REQUIRED)
**Path:** `supabase/functions/get-withdrawals/index.ts`
- **Method:** GET
- **Auth:** Bearer token
- **Query:** `?limit=20&offset=0&status=pending`
- **Returns:** Withdrawal history (paginated)

---

## Deploy Steps (for each function):

1. Go to **Supabase Dashboard → Edge Functions**
2. Click **New Function**
3. Name it exactly as above (e.g., `get-exchanges`)
4. Copy the code from the corresponding index.ts file
5. Click **Deploy**

---

## Total Edge Functions After Deploy: 13

### Auth (5 - already deployed):
- auth-signup-step1
- auth-signup-step2
- auth-signin
- generate-otp
- verify-otp

### Data (8 - NEW):
- get-exchanges
- get-profile
- update-profile
- get-wallet
- get-dashboard
- get-connections
- connect-exchange
- get-trades
- request-withdrawal
- get-withdrawals
