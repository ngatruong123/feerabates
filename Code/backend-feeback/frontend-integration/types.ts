// TypeScript Types for FeeBack API
// Add to: types/api.ts

// ===== AUTH TYPES =====

export interface SignupStep1Request {
    first_name: string
    last_name: string
    email: string
    phone_number?: string
}

export interface SignupStep1Response {
    success: boolean
    session_id: string
    next_step: 'create_password'
    temp_data: {
        first_name: string
        last_name: string
        email: string
        phone_number?: string
    }
    error?: string
}

export interface SignupStep2Request {
    session_id: string
    first_name: string
    last_name: string
    email: string
    password: string
    password_confirmation: string
}

export interface LoginRequest {
    email: string
    password: string
    remember_me?: boolean
}

export interface AuthResponse {
    access_token: string
    refresh_token: string
    expires_in: number
    user: {
        id: string
        email: string
        full_name?: string
        created_at?: string
    }
    error?: string
}

// ===== PROFILE TYPES =====

export interface Profile {
    id: string
    email: string
    first_name: string
    last_name: string
    full_name: string
    phone_number?: string
    email_verified: boolean
    phone_verified: boolean
    current_tier?: {
        id: string
        tier_name: string
        min_monthly_volume: number
        rebate_boost_pct: number
    }
    created_at: string
    updated_at: string
}

export interface UpdateProfileRequest {
    first_name?: string
    last_name?: string
    phone_number?: string
}

// ===== WALLET TYPES =====

export interface Wallet {
    available: number
    pending: number
    total_earned: number
    last_updated: string
}

// ===== EXCHANGE TYPES =====

export interface Exchange {
    id: string
    exchange_name: string
    logo_url?: string
    spot_rebate_pct: number
    futures_rebate_pct: number
    base_fee_pct: number
    referral_code?: string
    signup_link?: string
    sort_order: number
    is_active: boolean
}

export interface ExchangeConnection {
    id: string
    user_id: string
    exchange_id: string
    verification_status: 'pending' | 'verified' | 'failed'
    is_active: boolean
    created_at: string
    last_synced_at?: string
    exchange: Exchange
}

export interface ConnectExchangeRequest {
    exchange_id: string
    api_key: string
    api_secret: string
    passphrase?: string
}

// ===== TRADE TYPES =====

export interface Trade {
    id: string
    user_id: string
    exchange_id: string
    trade_type: 'spot' | 'futures'
    symbol: string
    side: 'buy' | 'sell'
    volume_usd: number
    fee_usd: number
    trade_timestamp: string
    exchange: {
        exchange_name: string
        logo_url?: string
    }
    rebate?: {
        rebate_amount: number
        rebate_status: 'pending' | 'settled'
        settled_at?: string
    }
}

export interface TradesResponse {
    success: boolean
    trades: Trade[]
    pagination: {
        total: number
        limit: number
        offset: number
        has_more: boolean
    }
}

// ===== WITHDRAWAL TYPES =====

export interface Withdrawal {
    id: string
    user_id: string
    amount: number
    wallet_address: string
    wallet_network: string
    status: 'pending' | 'processing' | 'completed' | 'rejected'
    tx_hash?: string
    requested_at: string
    processed_at?: string
    rejection_reason?: string
}

export interface WithdrawalRequest {
    amount: number
    wallet_address: string
    wallet_network?: string
    otp_code: string
}

export interface WithdrawalsResponse {
    success: boolean
    withdrawals: Withdrawal[]
    pagination: {
        total: number
        limit: number
        offset: number
        has_more: boolean
    }
}

// ===== DASHBOARD TYPES =====

export interface Dashboard {
    wallet: Wallet
    profile: {
        full_name: string
        email: string
        tier: string
        tier_boost: number
    }
    stats: {
        connected_exchanges: number
        monthly_volume: number
        monthly_fees: number
        monthly_trades: number
    }
}

// ===== OTP TYPES =====

export interface GenerateOtpRequest {
    purpose: 'withdrawal' | 'verification'
}

export interface GenerateOtpResponse {
    success: boolean
    message: string
    expires_in_minutes: number
    error?: string
}

export interface VerifyOtpRequest {
    otp_code: string
    purpose: string
}

export interface VerifyOtpResponse {
    success: boolean
    message: string
    error?: string
}
