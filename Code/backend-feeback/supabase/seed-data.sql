-- =====================================================
-- FeeBack - Seed Data for MVP
-- Run in Supabase SQL Editor
-- =====================================================

-- =====================================================
-- 1. EXCHANGE CONFIGS (6 Major Exchanges)
-- =====================================================
INSERT INTO exchange_configs (
  exchange_name, 
  logo_url,
  spot_rebate_pct, 
  futures_rebate_pct, 
  base_fee_pct, 
  referral_code,
  signup_link,
  is_active, 
  sort_order
) VALUES 
  ('Binance', '/exchanges/binance.svg', 20, 25, 0.10, 'FEEBACK20', 'https://accounts.binance.com/register?ref=FEEBACK20', true, 1),
  ('OKX', '/exchanges/okx.svg', 25, 30, 0.08, 'FEEBACK25', 'https://www.okx.com/join/FEEBACK25', true, 2),
  ('Bybit', '/exchanges/bybit.svg', 20, 25, 0.10, 'FEEBACK20', 'https://www.bybit.com/invite?ref=FEEBACK20', true, 3),
  ('Bitget', '/exchanges/bitget.svg', 25, 30, 0.10, 'FEEBACK25', 'https://www.bitget.com/referral/register?clacCode=FEEBACK25', true, 4),
  ('MEXC', '/exchanges/mexc.svg', 30, 35, 0.10, 'FEEBACK30', 'https://www.mexc.com/register?inviteCode=FEEBACK30', true, 5),
  ('Gate.io', '/exchanges/gateio.svg', 25, 30, 0.10, 'FEEBACK25', 'https://www.gate.io/signup?ref_type=103&ref=FEEBACK25', true, 6)
ON CONFLICT (exchange_name) DO UPDATE SET
  logo_url = EXCLUDED.logo_url,
  spot_rebate_pct = EXCLUDED.spot_rebate_pct,
  futures_rebate_pct = EXCLUDED.futures_rebate_pct,
  base_fee_pct = EXCLUDED.base_fee_pct,
  referral_code = EXCLUDED.referral_code,
  signup_link = EXCLUDED.signup_link,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;

-- =====================================================
-- 2. REBATE TIERS (VIP Levels)
-- =====================================================
INSERT INTO rebate_tiers (tier_name, min_monthly_volume, rebate_boost_pct, color_hex) VALUES
  ('Standard', 0, 0, '#6B7280'),
  ('Bronze', 10000, 5, '#CD7F32'),
  ('Silver', 50000, 10, '#C0C0C0'),
  ('Gold', 100000, 15, '#FFD700'),
  ('Platinum', 500000, 20, '#E5E4E2'),
  ('Diamond', 1000000, 25, '#B9F2FF')
ON CONFLICT (tier_name) DO UPDATE SET
  min_monthly_volume = EXCLUDED.min_monthly_volume,
  rebate_boost_pct = EXCLUDED.rebate_boost_pct,
  color_hex = EXCLUDED.color_hex;

-- =====================================================
-- 3. Verify Seeded Data
-- =====================================================
SELECT 'Exchanges' as table_name, COUNT(*) as count FROM exchange_configs
UNION ALL
SELECT 'Rebate Tiers', COUNT(*) FROM rebate_tiers;

-- Show exchanges
SELECT exchange_name, spot_rebate_pct || '%' as spot, futures_rebate_pct || '%' as futures, referral_code 
FROM exchange_configs 
ORDER BY sort_order;

-- Show tiers
SELECT tier_name, min_monthly_volume as min_volume, rebate_boost_pct || '%' as boost 
FROM rebate_tiers 
ORDER BY min_monthly_volume;
