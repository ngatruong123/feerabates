# FeeBack Backend - Setup Guide

## 🚀 Quick Start (Without Supabase CLI)

### Step 1: Create Supabase Project

1. Go to [app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Fill in details:
   - **Name**: `feeback-production`
   - **Database Password**: (save this!)
   - **Region**: Southeast Asia (Singapore)
   - **Pricing Plan**: Free (for now)

### Step 2: Get API Keys

1. In your project dashboard, go to **Settings → API**
2. Copy these values:
   - **Project URL**: `https://xxx.supabase.co`
   - **anon/public key**: `eyJhbG...`
   - **service_role key**: `eyJhbG...` (⚠️ Keep secret!)

### Step 3: Configure Environment

```bash
# Copy example file
cp .env.example .env.local

# Edit .env.local with your actual values
```

### Step 4: Run Database Migrations

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Open each migration file in `supabase/migrations/` folder
4. Copy the SQL content
5. Paste into SQL Editor and click **Run**

**Migrations to run in order:**
1. `20260120000001_init_extensions.sql`
2. `20260120000002_profiles_table.sql` (coming next)
3. ... (more as we create them)

### Step 5: Verify Setup

In SQL Editor, run:
```sql
-- Check extensions
SELECT * FROM pg_extension WHERE extname IN ('uuid-ossp', 'pg_cron', 'pgcrypto');

-- Should show 3 rows
```

## 📋 Next Steps

After database is setup:
- [ ] Create profiles table
- [ ] Create exchange tables
- [ ] Create auth functions
- [ ] Deploy Edge Functions

## 🔧 Troubleshooting

**Issue: Extension not found**
- Solution: Some extensions need to be enabled in Dashboard → Database → Extensions

**Issue: Permission denied**
- Solution: Make sure you're using service_role key for admin operations
