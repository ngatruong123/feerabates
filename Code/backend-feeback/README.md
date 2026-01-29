# FeeBack Backend - README

## 📦 Project Overview

Backend for **FeeBack** - A modern crypto trading rebate platform with hybrid rebate model (exchange auto-rebate + platform bonus).

**Tech Stack:**
- Database: Supabase (PostgreSQL)
- Backend: Supabase Edge Functions (Deno)
- Frontend: Next.js 15 + TypeScript

## 🗂️ Project Structure

```
backend-feeback/
├── supabase/
│   ├── migrations/        # Database migrations (run in order)
│   │   ├── 20260120000001_init_extensions.sql
│   │   ├── 20260120000002_profiles_table.sql
│   │   ├── 20260120000003_exchange_tables.sql
│   │   ├── 20260120000004_trades_rebates.sql
│   │   ├── 20260120000005_wallet_withdrawals.sql
│   │   └── 20260120000006_security_tiers.sql
│   └── functions/         # Edge Functions (to be created)
├── .env.example           # Environment variables template
├── .gitignore
├── SETUP.md              # Detailed setup instructions
├── PROGRESS.md           # Implementation progress log
└── README.md             # This file
```

## 🚀 Quick Start

### 1. Setup Supabase Project

Follow instructions in [SETUP.md](./SETUP.md)

### 2. Run Migrations

In Supabase Dashboard → SQL Editor, run migrations in order:
1. `init_extensions.sql`
2. `profiles_table.sql`
3. `exchange_tables.sql`
4. `trades_rebates.sql`
5. `wallet_withdrawals.sql`
6. `security_tiers.sql`

### 3. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

## 📊 Database Schema

### Core Tables

| Table | Purpose | Key Features |
|-------|---------|--------------|
| `profiles` | User profiles | Auto-created on signup, RLS enabled |
| `exchange_configs` | Exchange settings | Hybrid rebate % config (auto + platform) |
| `exchange_connections` | User-exchange links | UID/API key storage, sync status |
| `trades` | Trading history | Auto-rebate calculation trigger |
| `rebates` | Rebate records | State machine (pending→confirmed→settled) |
| `wallet_balances` | User balances | Auto-update on rebate settlement |
| `withdrawal_requests` | Withdrawal queue | OTP verification required |
| `email_otps` | Security codes | For withdrawals & 2FA |
| `rebate_tiers` | VIP system | Bronze/Silver/Gold/Platinum |

### Hybrid Rebate Model

Each exchange has TWO rebate components:

1. **Auto-Rebate** (`auto_rebate_pct`): Processed directly by exchange (e.g., 20%)
2. **Platform Bonus** (`platform_bonus_pct`): Processed by FeeBack (e.g., 30%)
3. **Total**: 50% (example for OKX)

```sql
-- Example: OKX configuration
SELECT * FROM exchange_configs WHERE exchange_slug = 'okx';
-- total_rebate_pct: 50.0
-- auto_rebate_pct: 20.0
-- platform_bonus_pct: 30.0
```

## 🔐 Security Features

✅ Row-Level Security (RLS) on all user tables
✅ Email OTP for withdrawals (6-digit code, 10 min expiry)
✅ Password hashing with pgcrypto
✅ API secrets encryption via Supabase Vault
✅ Session management with "remember me"

## 📋 Implementation Status

**✅ Completed:**
- Database schema (6 migrations)
- RLS policies for all tables
- Auto-triggers (profile creation, rebate calculation, wallet updates)
- VIP tier system (4 tiers)
- 7 exchanges configured (Binance, OKX, Bybit, etc.)

**⏳ In Progress:**
- Edge Functions (auth, exchange linking, withdrawals)
- Mock data generator
- Testing suite

**📅 Planned:**
- Scheduled jobs (pg_cron for settlement)
- Partner API integrations
- Production deployment

## 🧪 Testing

```bash
# After migrations are run, verify setup:
# In SQL Editor:
SELECT count(*) FROM exchange_configs;  -- Should return 7

# Test profile auto-creation trigger:
-- Create a test user via Supabase Auth Dashboard
-- Check profiles table - should auto-create record

# Test rebate calculation trigger:
INSERT INTO trades (user_id, exchange_slug, symbol, side, volume_usd, fee_paid, trade_type, executed_at)
VALUES ('user-uuid', 'binance', 'BTC/USDT', 'buy', 10000, 10, 'spot', NOW());

-- Check rebates table - should auto-create 2 records (auto + platform)
SELECT * FROM rebates WHERE trade_id = 'inserted-trade-id';
```

## 📚 Documentation

- [Setup Guide](./SETUP.md) - Detailed setup instructions
- [Progress Log](./PROGRESS.md) - Implementation progress
- [API Reference](../artifacts/api_reference.md) - Complete API docs (35+ endpoints)
- [Execution Roadmap](../artifacts/execution_roadmap.md) - Sprint-based timeline

## 🛠️ Development

### Prerequisites
- Supabase account
- Node.js 18+ (for Edge Functions)
- PostgreSQL knowledge (for custom migrations)

### Next Steps
1. Create Edge Functions for authentication
2. Implement mock data generator
3. Deploy first Edge Function
4. Test end-to-end flow

## 📞 Support

For issues or questions, refer to:
- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Triggers](https://www.postgresql.org/docs/current/triggers.html)
- [Edge Functions Guide](https://supabase.com/docs/guides/functions)

---

**Last Updated**: 2026-01-20
**Status**: Foundation Complete ✅
