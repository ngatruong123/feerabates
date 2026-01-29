-- ================================================
-- Migration: Trades and Rebates Tables
-- Created: 2026-01-20
-- Description: Core trading and rebate tracking tables
-- ================================================

-- 1. Trades table
CREATE TABLE trades (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  exchange_slug TEXT NOT NULL,
  symbol TEXT NOT NULL, -- e.g., "BTC/USDT"
  side TEXT CHECK (side IN ('buy', 'sell')),
  volume_usd DECIMAL(18,8) NOT NULL,
  fee_paid DECIMAL(18,8) NOT NULL,
  trade_type TEXT CHECK (trade_type IN ('spot', 'futures')),
  executed_at TIMESTAMPTZ NOT NULL,
  is_reversed BOOLEAN DEFAULT false,
  is_mock BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_trades_user_created ON trades(user_id, created_at DESC);
CREATE INDEX idx_trades_exchange_created ON trades(exchange_slug, created_at DESC);
CREATE INDEX idx_trades_user_exchange ON trades(user_id, exchange_slug);
CREATE INDEX idx_trades_executed ON trades(executed_at DESC);

-- RLS
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own trades"
  ON trades
  FOR SELECT
  USING (auth.uid() = user_id);

-- 2. Rebate types and statuses
CREATE TYPE rebate_type AS ENUM ('auto_exchange', 'platform_bonus');
CREATE TYPE rebate_status AS ENUM ('pending', 'confirmed', 'settled', 'paid', 'reversed');

-- 3. Rebates table
CREATE TABLE rebates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  trade_id UUID REFERENCES trades(id) ON DELETE CASCADE,
  exchange_slug TEXT NOT NULL,
  rebate_type rebate_type DEFAULT 'platform_bonus',
  rebate_amount DECIMAL(18,8) NOT NULL,
  status rebate_status DEFAULT 'pending',
  settled_at TIMESTAMPTZ,
  reversed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_rebates_user_status ON rebates(user_id, status);
CREATE INDEX idx_rebates_trade ON rebates(trade_id);
CREATE INDEX idx_rebates_user_created ON rebates(user_id, created_at DESC);
CREATE INDEX idx_rebates_status_created ON rebates(status, created_at) WHERE status = 'pending';

-- RLS
ALTER TABLE rebates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own rebates"
  ON rebates
  FOR SELECT
  USING (auth.uid() = user_id);

-- 4. Auto-calculate rebate trigger
CREATE OR REPLACE FUNCTION calculate_and_create_rebate()
RETURNS TRIGGER AS $$
DECLARE
  exchange_config RECORD;
  auto_rebate_amount DECIMAL(18,8);
  platform_bonus_amount DECIMAL(18,8);
BEGIN
  -- Get exchange configuration
  SELECT * INTO exchange_config
  FROM exchange_configs
  WHERE exchange_slug = NEW.exchange_slug;
  
  IF NOT FOUND THEN
    RAISE WARNING 'Exchange config not found for: %', NEW.exchange_slug;
    RETURN NEW;
  END IF;
  
  -- Calculate rebate amounts
  auto_rebate_amount := NEW.fee_paid * (exchange_config.auto_rebate_pct / 100);
  platform_bonus_amount := NEW.fee_paid * (exchange_config.platform_bonus_pct / 100);
  
  -- Create auto rebate record (processed by exchange)
  INSERT INTO rebates (
    user_id, trade_id, exchange_slug, 
    rebate_type, rebate_amount, status
  ) VALUES (
    NEW.user_id, NEW.id, NEW.exchange_slug,
    'auto_exchange', auto_rebate_amount, 'confirmed'
  );
  
  -- Create platform bonus record (pending settlement)
  INSERT INTO rebates (
    user_id, trade_id, exchange_slug,
    rebate_type, rebate_amount, status
  ) VALUES (
    NEW.user_id, NEW.id, NEW.exchange_slug,
    'platform_bonus', platform_bonus_amount, 'pending'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger on trade insertion
CREATE TRIGGER on_trade_calculate_rebate
  AFTER INSERT ON trades
  FOR EACH ROW
  EXECUTE FUNCTION calculate_and_create_rebate();

-- Comments
COMMENT ON TABLE trades IS 'Trading history synced from exchanges';
COMMENT ON TABLE rebates IS 'Calculated rebates with hybrid model (auto + platform)';
COMMENT ON COLUMN rebates.rebate_type IS 'auto_exchange: processed by CEX, platform_bonus: processed by FeeBack';
