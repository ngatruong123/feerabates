-- ================================================
-- Migration: Admin Helper Functions
-- Created: 2026-01-26
-- Description: SQL functions for admin operations
-- ================================================

-- 1. Function to settle rebates for a user
CREATE OR REPLACE FUNCTION settle_user_rebates(
    p_user_id UUID,
    p_amount DECIMAL(18,8)
)
RETURNS void AS $$
BEGIN
    -- Move from pending to available
    UPDATE wallet_balances
    SET 
        available_balance = available_balance + p_amount,
        pending_balance = GREATEST(pending_balance - p_amount, 0),
        total_earned = total_earned + p_amount,
        last_updated = NOW()
    WHERE user_id = p_user_id;
    
    -- Create if not exists
    IF NOT FOUND THEN
        INSERT INTO wallet_balances (user_id, available_balance, pending_balance, total_earned)
        VALUES (p_user_id, p_amount, 0, p_amount);
    END IF;
END;
$$ LANGUAGE plpgsql;

-- 2. Function to refund rejected withdrawal
CREATE OR REPLACE FUNCTION refund_withdrawal(
    p_user_id UUID,
    p_amount DECIMAL(18,8)
)
RETURNS void AS $$
BEGIN
    UPDATE wallet_balances
    SET 
        available_balance = available_balance + p_amount,
        last_updated = NOW()
    WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- 3. Add missing columns to withdrawals table if not exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'withdrawals' AND column_name = 'tx_hash') THEN
        ALTER TABLE withdrawals ADD COLUMN tx_hash TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'withdrawals' AND column_name = 'rejection_reason') THEN
        ALTER TABLE withdrawals ADD COLUMN rejection_reason TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'withdrawals' AND column_name = 'processed_by') THEN
        ALTER TABLE withdrawals ADD COLUMN processed_by UUID REFERENCES auth.users;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'withdrawals' AND column_name = 'processed_at') THEN
        ALTER TABLE withdrawals ADD COLUMN processed_at TIMESTAMPTZ;
    END IF;
END$$;

-- 4. Add settled_at column to rebates if not exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'rebates' AND column_name = 'settled_at') THEN
        ALTER TABLE rebates ADD COLUMN settled_at TIMESTAMPTZ;
    END IF;
END$$;

-- 5. View for admin dashboard - pending withdrawals
CREATE OR REPLACE VIEW admin_pending_withdrawals AS
SELECT 
    w.id,
    w.user_id,
    p.email,
    p.full_name,
    w.amount,
    w.wallet_address,
    w.wallet_network,
    w.status,
    w.requested_at,
    wb.available_balance as user_balance
FROM withdrawals w
JOIN profiles p ON w.user_id = p.id
LEFT JOIN wallet_balances wb ON w.user_id = wb.user_id
WHERE w.status = 'pending'
ORDER BY w.requested_at ASC;

-- 6. View for admin dashboard - pending rebates  
CREATE OR REPLACE VIEW admin_pending_rebates AS
SELECT 
    r.user_id,
    p.email,
    p.full_name,
    COUNT(*) as pending_count,
    SUM(r.rebate_amount) as total_pending
FROM rebates r
JOIN profiles p ON r.user_id = p.id
WHERE r.status = 'confirmed' AND r.rebate_type = 'platform_bonus'
GROUP BY r.user_id, p.email, p.full_name
ORDER BY total_pending DESC;

-- 7. View for platform stats
CREATE OR REPLACE VIEW admin_platform_stats AS
SELECT
    (SELECT COUNT(*) FROM profiles) as total_users,
    (SELECT COUNT(*) FROM exchange_connections WHERE status = 'active') as active_connections,
    (SELECT COALESCE(SUM(amount), 0) FROM withdrawals WHERE status = 'pending') as pending_withdrawals,
    (SELECT COALESCE(SUM(rebate_amount), 0) FROM rebates WHERE status = 'confirmed') as pending_rebates,
    (SELECT COALESCE(SUM(total_earned), 0) FROM wallet_balances) as total_earned_all_time,
    (SELECT COALESCE(SUM(fee_paid), 0) FROM trades) as total_fees_tracked;

-- Grant access to authenticated users (admin check is done in Edge Function)
GRANT SELECT ON admin_pending_withdrawals TO authenticated;
GRANT SELECT ON admin_pending_rebates TO authenticated;
GRANT SELECT ON admin_platform_stats TO authenticated;

COMMENT ON FUNCTION settle_user_rebates IS 'Admin function to settle pending rebates to available balance';
COMMENT ON FUNCTION refund_withdrawal IS 'Refund rejected withdrawal amount to user wallet';
