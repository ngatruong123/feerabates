-- ================================================
-- FeeBack Backend - Database Verification Queries
-- Run these in Supabase SQL Editor to verify deployment
-- ================================================

-- ============================================
-- PART 1: TABLE VERIFICATION
-- ============================================

-- Check all tables exist
SELECT table_name, 
       pg_size_pretty(pg_total_relation_size(quote_ident(table_name)::regclass)) as size
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
-- Expected: 10 tables

-- ============================================
-- PART 2: SEEDED DATA VERIFICATION
-- ============================================

-- Check exchanges seeded (should be 7)
SELECT 
  exchange_slug, 
  display_name,
  total_rebate_pct || '% (' || auto_rebate_pct || '% + ' || platform_bonus_pct || '%)' as rebate_breakdown,
  referral_code
FROM exchange_configs
ORDER BY sort_order;

-- Check VIP tiers seeded (should be 4)
SELECT 
  tier_name,
  '$' || min_monthly_volume as min_volume,
  '+' || rebate_boost_pct || '%' as bonus
FROM rebate_tiers
ORDER BY min_monthly_volume;

-- ============================================
-- PART 3: TRIGGER VERIFICATION
-- ============================================

-- Check all triggers installed
SELECT 
  trigger_name,
  event_manipulation as event,
  event_object_table as on_table
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;
-- Expected: At least 7 triggers

-- ============================================
-- PART 4: TEST USER CREATION
-- ============================================

-- Create test user manually (for quick testing)
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_user_meta_data,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'quicktest@feeback.app',
  crypt('TestPass123', gen_salt('bf')),
  NOW(),
  '{"first_name": "Quick", "last_name": "Test"}'::jsonb,
  NOW(),
  NOW()
) RETURNING id, email;
-- SAVE THE RETURNED UUID!

-- ============================================
-- PART 5: PROFILE AUTO-CREATION TEST
-- ============================================

-- Check profile was auto-created for test user
SELECT 
  id,
  first_name,
  last_name,
  full_name,  -- Should be auto-generated!
  email,
  created_at
FROM profiles 
WHERE email = 'quicktest@feeback.app';
-- Expected: 1 row with full_name = "Quick Test"

-- ============================================
-- PART 6: WALLET AUTO-CREATION TEST
-- ============================================

-- Check wallet was auto-created
SELECT 
  user_id,
  available_balance,
  pending_balance,
  total_earned,
  last_updated
FROM wallet_balances
WHERE user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app');
-- Expected: 1 row with all balances = 0

-- ============================================
-- PART 7: TRADE & REBATE CALCULATION TEST
-- ============================================

-- Insert test trade
INSERT INTO trades (
  user_id,
  exchange_slug,
  symbol,
  side,
  volume_usd,
  fee_paid,
  trade_type,
  executed_at
) VALUES (
  (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app'),
  'binance',
  'BTC/USDT',
  'buy',
  10000.00,  -- $10k volume
  10.00,     -- $10 fee
  'spot',
  NOW()
) RETURNING id;
-- SAVE THE TRADE ID!

-- Check rebates auto-calculated (should create 2 rows)
SELECT 
  r.rebate_type,
  r.rebate_amount,
  r.status,
  r.created_at,
  t.symbol,
  t.fee_paid,
  e.auto_rebate_pct,
  e.platform_bonus_pct
FROM rebates r
JOIN trades t ON r.trade_id = t.id
JOIN exchange_configs e ON r.exchange_slug = e.exchange_slug
WHERE t.user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app')
ORDER BY r.rebate_type;
-- Expected: 2 rows
-- Row 1: auto_exchange, 1.50 (15% of $10), confirmed
-- Row 2: platform_bonus, 2.50 (25% of $10), pending

-- ============================================
-- PART 8: WALLET UPDATE TEST
-- ============================================

-- Check wallet was updated with pending balance
SELECT 
  available_balance,  -- Should be 0 (not settled)
  pending_balance,    -- Should be 2.50 from platform bonus
  total_earned        -- Should be 0 (not settled)
FROM wallet_balances
WHERE user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app');

-- ============================================
-- PART 9: SETTLEMENT TEST
-- ============================================

-- Manually settle rebates (simulating weekly cron job)
UPDATE rebates 
SET status = 'confirmed'
WHERE user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app')
AND status = 'pending';

-- Then settle to wallet
UPDATE rebates 
SET status = 'settled',
    settled_at = NOW()
WHERE user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app')
AND status = 'confirmed'
AND rebate_type = 'platform_bonus';

-- Check wallet after settlement
SELECT 
  available_balance,  -- Should be 2.50 now!
  pending_balance,    -- Should be 0
  total_earned        -- Should be 2.50
FROM wallet_balances
WHERE user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app');

-- ============================================
-- PART 10: COMPREHENSIVE STATUS CHECK
-- ============================================

-- Get complete status for test user
SELECT 
  'Profile' as entity,
  p.email,
  p.full_name as name,
  NULL::numeric as amount,
  p.created_at::text as timestamp
FROM profiles p
WHERE p.email = 'quicktest@feeback.app'

UNION ALL

SELECT 
  'Wallet',
  p.email,
  'Available: $' || w.available_balance || ' | Pending: $' || w.pending_balance,
  w.total_earned,
  w.last_updated::text
FROM wallet_balances w
JOIN profiles p ON w.user_id = p.id
WHERE p.email = 'quicktest@feeback.app'

UNION ALL

SELECT 
  'Trade #' || ROW_NUMBER() OVER (ORDER BY t.executed_at),
  p.email,
  t.symbol || ' ' || t.side || ' $' || t.volume_usd,
  t.fee_paid,
  t.executed_at::text
FROM trades t
JOIN profiles p ON t.user_id = p.id
WHERE p.email = 'quicktest@feeback.app'

UNION ALL

SELECT 
  'Rebate (' || r.rebate_type || ')',
  p.email,
  r.status::text,
  r.rebate_amount,
  r.created_at::text
FROM rebates r
JOIN profiles p ON r.user_id = p.id
WHERE p.email = 'quicktest@feeback.app'

ORDER BY timestamp;

-- ============================================
-- PART 11: CLEANUP (OPTIONAL)
-- ============================================

-- If you want to remove test data:
/*
DELETE FROM rebates WHERE user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app');
DELETE FROM trades WHERE user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app');
DELETE FROM wallet_balances WHERE user_id = (SELECT id FROM profiles WHERE email = 'quicktest@feeback.app');
DELETE FROM profiles WHERE email = 'quicktest@feeback.app';
DELETE FROM auth.users WHERE email = 'quicktest@feeback.app';
*/

-- ============================================
-- SUCCESS CHECKLIST
-- ============================================

-- [ ] 10 tables exist
-- [ ] 7 exchanges seeded
-- [ ] 4 VIP tiers seeded
-- [ ] 7+ triggers installed
-- [ ] Profile auto-created on user insert
-- [ ] Wallet auto-created on profile insert
-- [ ] 2 rebates auto-created on trade insert
-- [ ] Wallet pending_balance updated on rebate insert
-- [ ] Wallet available_balance updated on rebate settlement
