// FeeBack API Client - Complete Implementation
const BASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL + '/functions/v1'
const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// ===== HELPERS =====
function getHeaders(token?: string) {
    return {
        'Content-Type': 'application/json',
        'apikey': API_KEY,
        'Authorization': `Bearer ${token || API_KEY}`
    }
}

function getToken() {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('access_token')
}

export function saveTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem('access_token', accessToken)
    localStorage.setItem('refresh_token', refreshToken)
}

export function clearTokens() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
}

export function getAccessToken() {
    return getToken()
}

// ===== AUTH APIs =====
export async function signupStep1(data: {
    first_name: string
    last_name: string
    email: string
    phone_number?: string
}) {
    const res = await fetch(`${BASE_URL}/auth-signup-step1`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function signupStep2(data: {
    session_id: string
    first_name: string
    last_name: string
    email: string
    password: string
    password_confirmation: string
}) {
    const res = await fetch(`${BASE_URL}/auth-signup-step2`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function login(data: {
    email: string
    password: string
    remember_me?: boolean
}) {
    const res = await fetch(`${BASE_URL}/auth-signin`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function generateOtp(purpose: 'withdrawal' | 'verification' = 'withdrawal') {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/generate-otp`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify({ purpose })
    })
    return res.json()
}

export async function verifyOtp(otp_code: string, purpose: string = 'withdrawal') {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/verify-otp`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify({ otp_code, purpose })
    })
    return res.json()
}

// ===== PUBLIC APIs =====
export async function getExchanges() {
    const res = await fetch(`${BASE_URL}/get-exchanges`, {
        method: 'GET',
        headers: getHeaders()
    })
    return res.json()
}

// ===== PROFILE APIs =====
export async function getProfile() {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/get-profile`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function updateProfile(data: {
    first_name?: string
    last_name?: string
    phone_number?: string
}) {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/update-profile`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

// ===== WALLET APIs =====
export async function getWallet() {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/get-wallet`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

// ===== DASHBOARD APIs =====
export async function getDashboard() {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/get-dashboard`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

// ===== EXCHANGE CONNECTIONS APIs =====
export async function getConnections() {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/get-connections`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function connectExchange(data: {
    exchange_id: string
    api_key: string
    api_secret: string
    passphrase?: string
}) {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/connect-exchange`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

// ===== TRADES APIs =====
export async function getTrades(params?: {
    limit?: number
    offset?: number
    exchange_id?: string
}) {
    const token = getToken()
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.offset) searchParams.set('offset', params.offset.toString())
    if (params?.exchange_id) searchParams.set('exchange_id', params.exchange_id)

    const res = await fetch(`${BASE_URL}/get-trades?${searchParams}`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

// ===== WITHDRAWAL APIs =====
export async function getWithdrawals(params?: {
    limit?: number
    offset?: number
    status?: 'pending' | 'processing' | 'completed' | 'rejected'
}) {
    const token = getToken()
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.offset) searchParams.set('offset', params.offset.toString())
    if (params?.status) searchParams.set('status', params.status)

    const res = await fetch(`${BASE_URL}/get-withdrawals?${searchParams}`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function requestWithdrawal(data: {
    amount: number
    wallet_address: string
    wallet_network?: string
    otp_code: string
}) {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/request-withdrawal`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}
