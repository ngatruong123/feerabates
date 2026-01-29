-- ================================================
-- Migration: Email OTP and Security Tables
-- Created: 2026-01-20
-- Description: Email OTP verification for withdrawals and security
-- ================================================

-- 1. Email OTPs table
CREATE TABLE email_otps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  otp_code TEXT NOT NULL, -- Hashed 6-digit code
  purpose TEXT NOT NULL CHECK (purpose IN ('withdrawal', 'email_verification', '2fa_setup')),
  expires_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ,
  attempts INT DEFAULT 0,
  max_attempts INT DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_otps_user_purpose ON email_otps(user_id, purpose, expires_at);
CREATE INDEX idx_otps_expires ON email_otps(expires_at) WHERE verified_at IS NULL;

-- Auto-cleanup expired OTPs (run daily)
CREATE OR REPLACE FUNCTION cleanup_expired_otps()
RETURNS void AS $$
BEGIN
  DELETE FROM email_otps
  WHERE expires_at < NOW() - INTERVAL '1 day';
END;
$$ LANGUAGE plpgsql;

-- 2. VIP Tier system
CREATE TABLE rebate_tiers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tier_name TEXT NOT NULL UNIQUE,
  min_monthly_volume DECIMAL(18,2) NOT NULL,
  rebate_boost_pct DECIMAL(5,2) NOT NULL, -- Additional % on top of base rate
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed tier data
INSERT INTO rebate_tiers (tier_name, min_monthly_volume, rebate_boost_pct) VALUES
  ('Bronze', 0, 0),
  ('Silver', 10000, 2.5),
  ('Gold', 50000, 5.0),
  ('Platinum', 200000, 10.0);

-- Add foreign key to profiles
ALTER TABLE profiles
  ADD CONSTRAINT fk_profiles_tier 
  FOREIGN KEY (current_tier_id) 
  REFERENCES rebate_tiers(id);

-- RLS for tiers (public read)
ALTER TABLE rebate_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view tiers"
  ON rebate_tiers
  FOR SELECT
  USING (true);

-- 3. User sessions for "remember me"
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  refresh_token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  remember_me BOOLEAN DEFAULT false,
  user_agent TEXT,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_sessions_expires ON user_sessions(expires_at);

-- Auto-cleanup expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM user_sessions
  WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Comments
COMMENT ON TABLE email_otps IS 'Email OTP codes for critical operations (withdrawal, 2FA)';
COMMENT ON TABLE rebate_tiers IS 'VIP tier system with volume-based bonus rates';
COMMENT ON TABLE user_sessions IS 'Active user sessions for remember me functionality';
