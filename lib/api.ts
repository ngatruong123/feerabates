// Trading Heist API Client - Complete Implementation with Remember Me support
const BASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL + '/functions/v1'
const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// ===== STORAGE HELPERS =====
// Determines which storage to use based on rememberMe setting
let _useLocalStorage = true // Default to localStorage

export function setRememberMe(remember: boolean) {
    _useLocalStorage = remember
    // Store the preference for page reload
    if (typeof window !== 'undefined') {
        if (remember) {
            localStorage.setItem('remember_me', 'true')
        } else {
            localStorage.removeItem('remember_me')
        }
    }
}

function _getStorage() {
    if (typeof window === 'undefined') return null
    // Check if user chose to be remembered
    const remembered = localStorage.getItem('remember_me')
    return remembered === 'true' ? localStorage : sessionStorage
}

function getHeaders(token?: string) {
    return {
        'Content-Type': 'application/json',
        'apikey': API_KEY,
        'Authorization': `Bearer ${token || API_KEY}`
    }
}

function getToken() {
    if (typeof window === 'undefined') return null
    // Try localStorage first (for remembered users), then sessionStorage
    return localStorage.getItem('access_token') || sessionStorage.getItem('access_token')
}

async function safeFetch(url: string, options: RequestInit): Promise<Response> {
    try {
        const res = await fetch(url, options)
        if (!res.ok) {
            const error = await res.json().catch(() => ({ error: res.statusText }))
            return new Response(JSON.stringify({ success: false, error: error.error || res.statusText }), {
                status: res.status,
                headers: { 'Content-Type': 'application/json' }
            })
        }
        return res
    } catch {
        return new Response(JSON.stringify({ success: false, error: 'Network error' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
        })
    }
}

export function saveTokens(accessToken: string, refreshToken: string, rememberMe: boolean = true) {
    if (typeof window === 'undefined') return

    setRememberMe(rememberMe)
    const storage = rememberMe ? localStorage : sessionStorage

    // Clear from both storages first
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('refresh_token')

    // Save to appropriate storage
    storage.setItem('access_token', accessToken)
    storage.setItem('refresh_token', refreshToken)
}

export function clearTokens() {
    if (typeof window === 'undefined') return
    // Clear from both storages
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('remember_me')
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('refresh_token')
}

export function getAccessToken() {
    return getToken()
}

export function isEmailVerified(): boolean {
    const token = getToken()
    if (!token) return false
    try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        return payload.email_confirmed_at !== null
    } catch {
        return false
    }
}

// ===== AUTH APIs =====
export async function signupStep1(data: {
    first_name: string
    last_name: string
    email: string
    phone_number?: string
    referral_code?: string
}) {
    const res = await safeFetch(`${BASE_URL}/auth-signup-step1`, {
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
    phone_number?: string
    referrer_id?: string
    password: string
    password_confirmation: string
}) {
    const res = await safeFetch(`${BASE_URL}/auth-signup-step2`, {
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
    const res = await safeFetch(`${BASE_URL}/auth-signin`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function resendVerificationEmail() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/resend-verification`, {
        method: 'POST',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function verifyEmail(verificationToken: string) {
    const res = await safeFetch(`${BASE_URL}/verify-email`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ token: verificationToken })
    })
    return res.json()
}

export async function forgotPassword(email: string) {
    const res = await safeFetch(`${BASE_URL}/forgot-password`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email })
    })
    return res.json()
}

export async function resetPassword(token: string, password: string) {
    const res = await safeFetch(`${BASE_URL}/reset-password`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ token, password })
    })
    return res.json()
}

export async function generateOtp(purpose: 'withdrawal' | 'verification' = 'withdrawal') {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/generate-otp`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify({ purpose })
    })
    return res.json()
}

export async function verifyOtp(otp_code: string, purpose: string = 'withdrawal') {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/verify-otp`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify({ otp_code, purpose })
    })
    return res.json()
}

// ===== PUBLIC APIs =====
export async function getExchanges() {
    const res = await safeFetch(`${BASE_URL}/get-exchanges`, {
        method: 'GET',
        headers: getHeaders()
    })
    return res.json()
}

// ===== AUTHENTICATED APIs =====
export async function getProfile() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/get-profile`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function updateProfile(data: {
    first_name?: string
    last_name?: string
    phone_number?: string
    preferred_language?: string
    timezone?: string
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/update-profile`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function getWallet() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/get-wallet`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function getReferrals() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/get-referrals`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function getDashboard() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/get-dashboard`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function getConnections() {
    const token = getToken()
    // Return empty connections if no token (not logged in)
    if (!token) {
        return { connections: [], count: 0, error: null }
    }
    const res = await safeFetch(`${BASE_URL}/get-connections`, {
        method: 'GET',
        headers: getHeaders(token)
    })
    return res.json()
}

export async function connectExchange(data: {
    exchange_id: string
    uid: string
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/connect-exchange`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function verifyExchangeUid(data: {
    connection_id?: string
    exchange_slug?: string
    uid?: string
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/verify-exchange-uid`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function getTrades(params?: { limit?: number; offset?: number; exchange_id?: string }) {
    const token = getToken()
    const queryParams = new URLSearchParams()
    if (params?.limit) queryParams.set('limit', params.limit.toString())
    if (params?.offset) queryParams.set('offset', params.offset.toString())
    if (params?.exchange_id) queryParams.set('exchange_id', params.exchange_id)

    const res = await safeFetch(`${BASE_URL}/get-trades?${queryParams}`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function getWithdrawals(params?: { limit?: number; offset?: number; status?: 'pending' | 'processing' | 'completed' | 'rejected' }) {
    const token = getToken()
    const queryParams = new URLSearchParams()
    if (params?.limit) queryParams.set('limit', params.limit.toString())
    if (params?.offset) queryParams.set('offset', params.offset.toString())
    if (params?.status) queryParams.set('status', params.status)

    const res = await safeFetch(`${BASE_URL}/get-withdrawals?${queryParams}`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function requestWithdrawal(data: {
    amount: number
    wallet_address: string
    wallet_network: string
    otp_code: string
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/request-withdrawal`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function updatePassword(data: {
    current_password: string
    new_password: string
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/update-password`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

// ===== ADMIN API =====

export async function getAdminDashboard() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-dashboard`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function syncTrades(userId?: string) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/sync-trades`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify({ user_id: userId })
    })
    return res.json()
}

export async function adminSettleRebates(data: {
    user_id?: string
    batch_all?: boolean
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-settle-rebates`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function adminProcessWithdrawal(data: {
    withdrawal_id: string
    action: 'approve' | 'reject'
    tx_hash?: string
    rejection_reason?: string
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-process-withdrawal`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function getAdminUsers(params?: {
    page?: number
    limit?: number
    search?: string
    user_id?: string
}) {
    const token = getToken()
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.set('page', params.page.toString())
    if (params?.limit) queryParams.set('limit', params.limit.toString())
    if (params?.search) queryParams.set('search', params.search)
    if (params?.user_id) queryParams.set('user_id', params.user_id)

    const res = await safeFetch(`${BASE_URL}/admin-users?${queryParams}`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function createAdminUser(data: {
    email: string
    password: string
    full_name?: string
    is_admin?: boolean
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-users`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function updateAdminUser(data: {
    user_id: string
    full_name?: string
    email?: string
    is_admin?: boolean
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-users`, {
        method: 'PUT',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function deleteAdminUser(user_id: string) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-users`, {
        method: 'DELETE',
        headers: getHeaders(token!),
        body: JSON.stringify({ user_id })
    })
    return res.json()
}

export async function toggleAdminStatus(user_id: string, is_admin: boolean) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-users`, {
        method: 'PATCH',
        headers: getHeaders(token!),
        body: JSON.stringify({ user_id, is_admin })
    })
    return res.json()
}

export async function getAdminPayments(params?: {
    page?: number
    limit?: number
    status?: string
    date_from?: string
    date_to?: string
}) {
    const token = getToken()
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.set('page', params.page.toString())
    if (params?.limit) queryParams.set('limit', params.limit.toString())
    if (params?.status) queryParams.set('status', params.status)
    if (params?.date_from) queryParams.set('date_from', params.date_from)
    if (params?.date_to) queryParams.set('date_to', params.date_to)

    const res = await safeFetch(`${BASE_URL}/admin-payments?${queryParams}`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

// Admin Exchange CRUD
export async function getAdminExchanges() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-exchanges`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function createAdminExchange(data: {
    slug: string
    name: string
    rebate_rate?: number
    status?: string
    logo_url?: string
    referral_link?: string
    api_supported?: boolean
    description?: string
    features?: string[]
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-exchanges`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function updateAdminExchange(data: {
    id: string
    name?: string
    rebate_rate?: number
    status?: string
    logo_url?: string
    referral_link?: string
    api_supported?: boolean
    description?: string
    features?: string[]
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-exchanges`, {
        method: 'PUT',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

export async function deleteAdminExchange(id: string) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-exchanges`, {
        method: 'DELETE',
        headers: getHeaders(token!),
        body: JSON.stringify({ id })
    })
    return res.json()
}

// Admin Settings
export async function getAdminSettings() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-settings`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

export async function updateAdminSetting(key: string, value: unknown) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-settings`, {
        method: 'PUT',
        headers: getHeaders(token!),
        body: JSON.stringify({ key, value })
    })
    return res.json()
}

// Admin Reports
export async function getAdminReports(period: number = 30) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-reports?period=${period}`, {
        method: 'GET',
        headers: getHeaders(token!)
    })
    return res.json()
}

// Admin Process Withdrawal
export async function processWithdrawal(data: {
    withdrawal_id: string
    action: 'approve' | 'reject'
    tx_hash?: string
    rejection_reason?: string
}) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/admin-process-withdrawal`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify(data)
    })
    return res.json()
}

// Calculate Rebates (Admin/Manual trigger)
export async function calculateRebates(user_id?: string) {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/calculate-rebates`, {
        method: 'POST',
        headers: getHeaders(token!),
        body: JSON.stringify({ user_id })
    })
    return res.json()
}

// Settle Rebates (Admin/Manual trigger)
export async function settleRebates() {
    const token = getToken()
    const res = await safeFetch(`${BASE_URL}/settle-rebates`, {
        method: 'POST',
        headers: getHeaders(token!)
    })
    return res.json()
}

// ===== NOTIFICATION APIs =====

export async function getNotifications(params?: {
    limit?: number
    offset?: number
    unread_only?: boolean
}) {
    const token = getToken()
    if (!token) {
        return { success: false, notifications: [], unread_count: 0 }
    }
    const queryParams = new URLSearchParams()
    if (params?.limit) queryParams.set('limit', params.limit.toString())
    if (params?.offset) queryParams.set('offset', params.offset.toString())
    if (params?.unread_only) queryParams.set('unread_only', 'true')

    const res = await safeFetch(`${BASE_URL}/get-notifications?${queryParams}`, {
        method: 'GET',
        headers: getHeaders(token)
    })
    return res.json()
}

export async function markNotificationRead(notificationId: string) {
    const token = getToken()
    if (!token) return { success: false }
    const res = await safeFetch(`${BASE_URL}/mark-notification-read`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ notification_id: notificationId })
    })
    return res.json()
}

export async function markAllNotificationsRead() {
    const token = getToken()
    if (!token) return { success: false }
    const res = await safeFetch(`${BASE_URL}/mark-all-notifications-read`, {
        method: 'POST',
        headers: getHeaders(token)
    })
    return res.json()
}
