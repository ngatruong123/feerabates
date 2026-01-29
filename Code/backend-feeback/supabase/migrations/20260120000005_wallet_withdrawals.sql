-- ================================================
-- Migration: Wallet and Withdrawal Tables
-- Created: 2026-01-20
-- Description: Wallet balance tracking and withdrawal management
-- ================================================

-- 1. Wallet balances table
CREATE TABLE wallet_balances (
  user_id UUID PRIMARY KEY REFERENCES auth.users,
  available_balance DECIMAL(18,8) DEFAULT 0 CHECK (available_balance >= 0),
  pending_balance DECIMAL(18,8) DEFAULT 0 CHECK (pending_balance >= 0),
  total_earned DECIMAL(18,8) DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE wallet_balances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own wallet"
  ON wallet_balances
  FOR SELECT
  USING (auth.uid() = user_id);

-- Auto-create wallet on profile creation
CREATE OR REPLACE FUNCTION create_wallet_on_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO wallet_balances (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_profile_create_wallet
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_wallet_on_profile();

-- Update pending balance when rebate created
CREATE OR REPLACE FUNCTION update_pending_on_rebate()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.rebate_type = 'platform_bonus' AND NEW.status = 'pending' THEN
    UPDATE wallet_balances
    SET pending_balance = pending_balance + NEW.rebate_amount,
        last_updated = NOW()
    WHERE user_id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_rebate_update_pending
  AFTER INSERT ON rebates
  FOR EACH ROW
  EXECUTE FUNCTION update_pending_on_rebate();

-- Move to available balance on settlement
CREATE OR REPLACE FUNCTION settle_rebate_to_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'settled' AND OLD.status = 'confirmed' AND NEW.rebate_type = 'platform_bonus' THEN
    UPDATE wallet_balances
    SET available_balance = available_balance + NEW.rebate_amount,
        pending_balance = pending_balance - NEW.rebate_amount,
        total_earned = total_earned + NEW.rebate_amount,
        last_updated = NOW()
    WHERE user_id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_rebate_settle
  AFTER UPDATE ON rebates
  FOR EACH ROW
  EXECUTE FUNCTION settle_rebate_to_balance();

-- 2. Withdrawal requests table
CREATE TABLE withdrawal_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  amount DECIMAL(18,8) NOT NULL CHECK (amount >= 10), -- Minimum $10
  network TEXT NOT NULL CHECK (network IN ('TRC20', 'ERC20', 'BEP20')),
  wallet_address TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'pending_otp', 'processing', 'completed', 'failed', 'cancelled')),
  network_fee DECIMAL(18,8),
  platform_fee DECIMAL(18,8) DEFAULT 0,
  tx_hash TEXT, -- Blockchain transaction hash
  error_message TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_withdrawals_user_status ON withdrawal_requests(user_id, status);
CREATE INDEX idx_withdrawals_status_created ON withdrawal_requests(status, created_at);

-- RLS
ALTER TABLE withdrawal_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own withdrawals"
  ON withdrawal_requests
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users create withdrawals"
  ON withdrawal_requests
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Updated_at trigger
CREATE TRIGGER withdrawals_updated_at
  BEFORE UPDATE ON withdrawal_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Deduct from balance on withdrawal completion
CREATE OR REPLACE FUNCTION process_withdrawal_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    UPDATE wallet_balances
    SET available_balance = available_balance - NEW.amount,
        last_updated = NOW()
    WHERE user_id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_withdrawal_completed
  AFTER UPDATE ON withdrawal_requests
  FOR EACH ROW
  EXECUTE FUNCTION process_withdrawal_completion();

-- Comments
COMMENT ON TABLE wallet_balances IS 'User wallet balances in USDT';
COMMENT ON TABLE withdrawal_requests IS 'Withdrawal requests with OTP verification';
COMMENT ON COLUMN wallet_balances.available_balance IS 'Ready to withdraw';
COMMENT ON COLUMN wallet_balances.pending_balance IS 'Pending settlement (7 days)';
