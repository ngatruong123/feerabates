# Deploy Edge Functions to Supabase

Complete list of all Edge Functions with deployment commands.

## Quick Deploy (CLI)

```bash
cd /Users/ngatruong/Work-Spacing/Code/backend-feeback

# Deploy all functions at once
supabase functions deploy auth-signup-step1 --no-verify-jwt
supabase functions deploy auth-signup-step2 --no-verify-jwt
supabase functions deploy auth-signin --no-verify-jwt
supabase functions deploy generate-otp --no-verify-jwt
supabase functions deploy verify-otp --no-verify-jwt
supabase functions deploy forgot-password --no-verify-jwt
supabase functions deploy reset-password --no-verify-jwt
supabase functions deploy resend-verification --no-verify-jwt
supabase functions deploy update-password --no-verify-jwt
supabase functions deploy update-profile --no-verify-jwt
supabase functions deploy get-profile --no-verify-jwt
supabase functions deploy get-dashboard --no-verify-jwt
supabase functions deploy get-wallet --no-verify-jwt
supabase functions deploy get-trades --no-verify-jwt
supabase functions deploy get-exchanges --no-verify-jwt
supabase functions deploy get-connections --no-verify-jwt
supabase functions deploy get-referrals --no-verify-jwt
supabase functions deploy get-withdrawals --no-verify-jwt
supabase functions deploy connect-exchange --no-verify-jwt
supabase functions deploy sync-trades --no-verify-jwt
supabase functions deploy request-withdrawal --no-verify-jwt

# Admin Functions
supabase functions deploy admin-dashboard --no-verify-jwt
supabase functions deploy admin-users --no-verify-jwt
supabase functions deploy admin-payments --no-verify-jwt
supabase functions deploy admin-exchanges --no-verify-jwt
supabase functions deploy admin-settings --no-verify-jwt
supabase functions deploy admin-reports --no-verify-jwt
supabase functions deploy admin-settle-rebates --no-verify-jwt
supabase functions deploy admin-process-withdrawal --no-verify-jwt
```

## Function Categories

### Auth (8 functions)
| Function | Method | Description |
|----------|--------|-------------|
| auth-signup-step1 | POST | Start signup, send OTP |
| auth-signup-step2 | POST | Complete signup |
| auth-signin | POST | Login |
| generate-otp | POST | Generate OTP |
| verify-otp | POST | Verify OTP |
| forgot-password | POST | Send reset email |
| reset-password | POST | Reset with token |
| resend-verification | POST | Resend OTP |

### User Profile (3 functions)
| Function | Method | Description |
|----------|--------|-------------|
| get-profile | GET | Get user profile |
| update-profile | PUT | Update profile |
| update-password | PUT | Change password |

### Dashboard & Wallet (5 functions)
| Function | Method | Description |
|----------|--------|-------------|
| get-dashboard | GET | Dashboard stats |
| get-wallet | GET | Wallet balance |
| get-trades | GET | Trade history |
| get-withdrawals | GET | Withdrawal history |
| request-withdrawal | POST | Request withdrawal |

### Exchange (4 functions)
| Function | Method | Description |
|----------|--------|-------------|
| get-exchanges | GET | List exchanges |
| get-connections | GET | User connections |
| connect-exchange | POST | Connect exchange |
| sync-trades | POST | Sync trades |

### Referrals (1 function)
| Function | Method | Description |
|----------|--------|-------------|
| get-referrals | GET | Referral stats |

### Admin (8 functions)
| Function | Method | Description |
|----------|--------|-------------|
| admin-dashboard | GET | Admin stats |
| admin-users | GET | User list/detail |
| admin-payments | GET | Payment history |
| admin-exchanges | GET/POST/PUT/DELETE | Exchange CRUD |
| admin-settings | GET/PUT | System settings |
| admin-reports | GET | Analytics data |
| admin-settle-rebates | POST | Settle rebates |
| admin-process-withdrawal | POST | Process withdrawal |

## Database Migrations

```bash
cd /Users/ngatruong/Work-Spacing/Code/backend-feeback

# Push all migrations
supabase db push
```

### Migration Files
- `20260120000001_init.sql` - Core schema
- `20260120000002_auth_triggers.sql` - Auth triggers
- `20260120000003_exchange_data.sql` - Exchange seed
- `20260120000004_referral_system.sql` - Referrals
- `20260120000005_wallet_functions.sql` - Wallet logic
- `20260120000006_security_tiers.sql` - Security
- `20260127000001_exchanges_table.sql` - Admin exchanges
- `20260127000002_fix_exchanges_rls.sql` - Fix RLS
- `20260127000003_system_settings.sql` - Settings

## Environment Variables

Required in Supabase Dashboard → Edge Functions → Secrets:

```
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx
```

## Testing

See `test-all-apis.sh` for full API test suite.
