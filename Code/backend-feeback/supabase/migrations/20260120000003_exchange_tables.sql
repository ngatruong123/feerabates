-- ================================================
-- Migration: Exchange Configuration Tables
-- Created: 2026-01-20
-- Description: Exchange configs and user connections
-- ================================================

-- 1. Exchange configurations (static data)
CREATE TABLE exchange_configs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exchange_slug TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  logo_url TEXT,
  total_rebate_pct DECIMAL(5,2) NOT NULL,
  auto_rebate_pct DECIMAL(5,2) NOT NULL,
  platform_bonus_pct DECIMAL(5,2) NOT NULL,
  referral_code TEXT,
  registration_url TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: Public read-only
ALTER TABLE exchange_configs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view exchange configs"
  ON exchange_configs
  FOR SELECT
  USING (true);

-- 2. Exchange connections (user-specific)
CREATE TABLE exchange_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  exchange_slug TEXT NOT NULL REFERENCES exchange_configs(exchange_slug),
  connection_type TEXT CHECK (connection_type IN ('uid', 'api_key', 'transfer_ib')),
  
  -- UID method
  exchange_uid TEXT,
  
  -- API Key method (encrypted via Supabase Vault)
  api_key_encrypted TEXT,
  api_secret_encrypted TEXT,
  
  -- Status tracking
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'failed', 'disconnected')),
  verification_status TEXT CHECK (verification_status IN ('verifying', 'verified', 'failed')),
  
  -- Sync metadata
  linked_at TIMESTAMPTZ,
  last_sync_at TIMESTAMPTZ,
  sync_frequency_mins INT DEFAULT 15,
  
  -- Error tracking
  error_message TEXT,
  retry_count INT DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- One connection per exchange per user
  UNIQUE(user_id, exchange_slug)
);

-- RLS
ALTER TABLE exchange_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own connections"
  ON exchange_connections
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users create connections"
  ON exchange_connections
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own connections"
  ON exchange_connections
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_connections_user_status ON exchange_connections(user_id, status);
CREATE INDEX idx_connections_status ON exchange_connections(status);
CREATE INDEX idx_connections_last_sync ON exchange_connections(last_sync_at);

-- Updated_at trigger
CREATE TRIGGER exchange_connections_updated_at
  BEFORE UPDATE ON exchange_connections
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- 3. Seed exchange configurations
INSERT INTO exchange_configs (
  exchange_slug, display_name, total_rebate_pct, 
  auto_rebate_pct, platform_bonus_pct, referral_code, sort_order
) VALUES
  ('binance', 'Binance', 40.0, 15.0, 25.0, 'VIPFEEBACK', 1),
  ('okx', 'OKX', 50.0, 20.0, 30.0, 'VIPFEEBACK', 2),
  ('bybit', 'Bybit', 50.0, 20.0, 30.0, 'VIPFEEBACK', 3),
  ('bingx', 'BingX', 50.0, 20.0, 30.0, 'VIPFEEBACK', 4),
  ('kucoin', 'KuCoin', 60.0, 25.0, 35.0, 'VIPFEEBACK', 5),
  ('gateio', 'Gate.io', 60.0, 25.0, 35.0, 'VIPFEEBACK', 6),
  ('mexc', 'MEXC', 50.0, 20.0, 30.0, 'VIPFEEBACK', 7);

-- Comments
COMMENT ON TABLE exchange_configs IS 'Static configuration for supported exchanges';
COMMENT ON TABLE exchange_connections IS 'User-specific exchange account linkings';
COMMENT ON COLUMN exchange_connections.exchange_uid IS 'User ID on the exchange platform';
