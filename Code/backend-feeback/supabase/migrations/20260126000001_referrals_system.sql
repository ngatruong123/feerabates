-- ================================================
-- Migration: Referral System
-- Created: 2026-01-26
-- Description: Complete referral tracking with earnings
-- ================================================

-- 1. Add referral columns to profiles table
ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES profiles(id);

-- 2. Create index for referral code lookups
CREATE INDEX IF NOT EXISTS idx_profiles_referral_code ON profiles(referral_code);
CREATE INDEX IF NOT EXISTS idx_profiles_referred_by ON profiles(referred_by) WHERE referred_by IS NOT NULL;

-- 3. Function to generate unique referral code
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- 4. Trigger to auto-generate referral code on profile insert
CREATE OR REPLACE FUNCTION set_referral_code()
RETURNS TRIGGER AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  -- Only set if not already set
  IF NEW.referral_code IS NULL THEN
    LOOP
      new_code := generate_referral_code();
      SELECT EXISTS(SELECT 1 FROM profiles WHERE referral_code = new_code) INTO code_exists;
      EXIT WHEN NOT code_exists;
    END LOOP;
    NEW.referral_code := new_code;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists to avoid conflicts
DROP TRIGGER IF EXISTS on_profile_set_referral_code ON profiles;
CREATE TRIGGER on_profile_set_referral_code
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_referral_code();

-- 5. Update existing profiles with referral codes
UPDATE profiles SET referral_code = generate_referral_code() WHERE referral_code IS NULL;

-- 6. Referrals table - tracks referrer/referred relationships
CREATE TABLE IF NOT EXISTS referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  referrer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referred_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive')),
  total_earnings DECIMAL(18,8) DEFAULT 0,
  pending_earnings DECIMAL(18,8) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(referrer_id, referred_id)
);

-- Indexes for referrals
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referred ON referrals(referred_id);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON referrals(status);

-- RLS for referrals
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view referrals they made"
  ON referrals
  FOR SELECT
  USING (auth.uid() = referrer_id);

-- 7. Referral earnings table - tracks individual earnings from referred users
CREATE TABLE IF NOT EXISTS referral_earnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  referral_id UUID NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
  rebate_id UUID REFERENCES rebates(id) ON DELETE SET NULL,
  amount DECIMAL(18,8) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'settled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for earnings
CREATE INDEX IF NOT EXISTS idx_referral_earnings_referral ON referral_earnings(referral_id);
CREATE INDEX IF NOT EXISTS idx_referral_earnings_status ON referral_earnings(status);

-- RLS for referral earnings
ALTER TABLE referral_earnings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their referral earnings"
  ON referral_earnings
  FOR SELECT
  USING (
    referral_id IN (SELECT id FROM referrals WHERE referrer_id = auth.uid())
  );

-- 8. Auto-create referral record when user signs up with referral code
CREATE OR REPLACE FUNCTION create_referral_on_signup()
RETURNS TRIGGER AS $$
DECLARE
  referrer_profile_id UUID;
BEGIN
  -- If user was referred, create referral record
  IF NEW.referred_by IS NOT NULL THEN
    INSERT INTO referrals (referrer_id, referred_id, status)
    VALUES (NEW.referred_by, NEW.id, 'pending')
    ON CONFLICT (referrer_id, referred_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_create_referral ON profiles;
CREATE TRIGGER on_profile_create_referral
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_referral_on_signup();

-- 9. Auto-calculate referral earnings when referred user gets rebate
CREATE OR REPLACE FUNCTION calculate_referral_earning()
RETURNS TRIGGER AS $$
DECLARE
  ref_record RECORD;
  earning_amount DECIMAL(18,8);
  commission_rate DECIMAL := 0.20; -- 20% commission
BEGIN
  -- Only process platform_bonus rebates
  IF NEW.rebate_type != 'platform_bonus' THEN
    RETURN NEW;
  END IF;

  -- Find if this user was referred
  SELECT r.* INTO ref_record
  FROM referrals r
  JOIN profiles p ON p.id = NEW.user_id
  WHERE r.referred_id = NEW.user_id
  LIMIT 1;

  IF ref_record.id IS NOT NULL THEN
    earning_amount := NEW.rebate_amount * commission_rate;

    -- Insert earning record
    INSERT INTO referral_earnings (referral_id, rebate_id, amount, status)
    VALUES (ref_record.id, NEW.id, earning_amount, 'pending');

    -- Update referral pending earnings
    UPDATE referrals
    SET pending_earnings = pending_earnings + earning_amount,
        status = 'active',
        updated_at = NOW()
    WHERE id = ref_record.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_rebate_calculate_referral ON rebates;
CREATE TRIGGER on_rebate_calculate_referral
  AFTER INSERT ON rebates
  FOR EACH ROW
  EXECUTE FUNCTION calculate_referral_earning();

-- 10. Settle referral earnings when rebate is settled
CREATE OR REPLACE FUNCTION settle_referral_earning()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'settled' AND OLD.status = 'confirmed' THEN
    -- Update earning status
    UPDATE referral_earnings
    SET status = 'settled'
    WHERE rebate_id = NEW.id;

    -- Move from pending to total earnings
    UPDATE referrals
    SET total_earnings = total_earnings + (
          SELECT COALESCE(SUM(amount), 0) FROM referral_earnings 
          WHERE rebate_id = NEW.id
        ),
        pending_earnings = pending_earnings - (
          SELECT COALESCE(SUM(amount), 0) FROM referral_earnings 
          WHERE rebate_id = NEW.id
        ),
        updated_at = NOW()
    WHERE id = (SELECT referral_id FROM referral_earnings WHERE rebate_id = NEW.id LIMIT 1);

    -- Add to referrer's wallet balance
    UPDATE wallet_balances
    SET available_balance = available_balance + (
          SELECT COALESCE(SUM(amount), 0) FROM referral_earnings 
          WHERE rebate_id = NEW.id
        ),
        total_earned = total_earned + (
          SELECT COALESCE(SUM(amount), 0) FROM referral_earnings 
          WHERE rebate_id = NEW.id
        ),
        last_updated = NOW()
    WHERE user_id = (
      SELECT referrer_id FROM referrals 
      WHERE id = (SELECT referral_id FROM referral_earnings WHERE rebate_id = NEW.id LIMIT 1)
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_rebate_settle_referral ON rebates;
CREATE TRIGGER on_rebate_settle_referral
  AFTER UPDATE ON rebates
  FOR EACH ROW
  EXECUTE FUNCTION settle_referral_earning();

-- 11. Updated_at trigger for referrals
CREATE TRIGGER referrals_updated_at
  BEFORE UPDATE ON referrals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- 12. Update handle_new_user function to include referrer_id
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name, phone_number, telegram_username, referred_by)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    NEW.raw_user_meta_data->>'phone_number',
    NEW.raw_user_meta_data->>'telegram_username',
    (NEW.raw_user_meta_data->>'referrer_id')::UUID
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comments
COMMENT ON TABLE referrals IS 'Tracks referrer/referred user relationships';
COMMENT ON TABLE referral_earnings IS 'Individual earnings from referred users rebates';
COMMENT ON COLUMN referrals.total_earnings IS 'Total settled earnings from this referral';
COMMENT ON COLUMN referrals.pending_earnings IS 'Pending earnings awaiting settlement';
COMMENT ON COLUMN profiles.referral_code IS 'Unique 8-char referral code for sharing';
COMMENT ON COLUMN profiles.referred_by IS 'UUID of the user who referred this user';

