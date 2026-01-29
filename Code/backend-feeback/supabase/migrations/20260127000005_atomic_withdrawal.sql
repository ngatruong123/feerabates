-- Atomic withdrawal function to prevent race condition
-- This function checks balance and deducts in a single atomic operation

CREATE OR REPLACE FUNCTION process_withdrawal_request(
    p_user_id UUID,
    p_amount NUMERIC,
    p_wallet_address TEXT,
    p_wallet_network TEXT DEFAULT 'USDT-TRC20'
)
RETURNS TABLE (
    success BOOLEAN,
    withdrawal_id UUID,
    error_message TEXT
) AS $$
DECLARE
    v_current_balance NUMERIC;
    v_withdrawal_id UUID;
BEGIN
    -- Lock the row for update to prevent concurrent modifications
    SELECT available_balance INTO v_current_balance
    FROM wallet_balances
    WHERE user_id = p_user_id
    FOR UPDATE;
    
    -- Check if wallet exists
    IF v_current_balance IS NULL THEN
        RETURN QUERY SELECT FALSE::BOOLEAN, NULL::UUID, 'Wallet not found'::TEXT;
        RETURN;
    END IF;
    
    -- Check sufficient balance
    IF v_current_balance < p_amount THEN
        RETURN QUERY SELECT FALSE::BOOLEAN, NULL::UUID, 'Insufficient balance'::TEXT;
        RETURN;
    END IF;
    
    -- Deduct balance atomically
    UPDATE wallet_balances
    SET available_balance = available_balance - p_amount,
        last_updated = NOW()
    WHERE user_id = p_user_id;
    
    -- Create withdrawal record
    INSERT INTO withdrawals (
        user_id,
        amount,
        wallet_address,
        wallet_network,
        status,
        requested_at
    ) VALUES (
        p_user_id,
        p_amount,
        p_wallet_address,
        p_wallet_network,
        'pending',
        NOW()
    )
    RETURNING id INTO v_withdrawal_id;
    
    RETURN QUERY SELECT TRUE::BOOLEAN, v_withdrawal_id, NULL::TEXT;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION process_withdrawal_request TO authenticated;
