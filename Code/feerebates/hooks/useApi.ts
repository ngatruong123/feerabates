'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import * as api from '@/lib/api'
import { getCached, setCache, getCacheKey } from '@/lib/cache'
import type { Dashboard, Wallet, Profile, Exchange, ExchangeConnection, Trade, Withdrawal } from '@/types/api'

// ===== useDashboard =====
export function useDashboard() {
    const [data, setData] = useState<Dashboard | null>(() => {
        // Initialize from cache if available
        return getCached<Dashboard>(getCacheKey('dashboard'));
    })
    const [loading, setLoading] = useState(!data) // Only show loading if no cached data
    const [error, setError] = useState<string | null>(null)
    const isMounted = useRef(true)

    const refresh = useCallback(async (forceRefresh = false) => {
        // Check cache first unless forcing refresh
        if (!forceRefresh) {
            const cached = getCached<Dashboard>(getCacheKey('dashboard'))
            if (cached) {
                setData(cached)
                setLoading(false)
                return
            }
        }

        setLoading(true)
        setError(null)
        try {
            const res = await api.getDashboard()
            if (res.error) throw new Error(res.error)
            if (isMounted.current) {
                setData(res.dashboard)
                setCache(getCacheKey('dashboard'), res.dashboard)
            }
        } catch (e: unknown) {
            if (isMounted.current) {
                setError(e instanceof Error ? e.message : 'Unknown error')
            }
        } finally {
            if (isMounted.current) {
                setLoading(false)
            }
        }
    }, [])

    useEffect(() => {
        isMounted.current = true
        refresh()
        return () => { isMounted.current = false }
    }, [refresh])

    return { data, loading, error, refresh: () => refresh(true) }
}

// ===== useWallet =====
export function useWallet() {
    const cacheKey = getCacheKey('wallet')
    const [data, setData] = useState<Wallet | null>(() => getCached<Wallet>(cacheKey))
    const [loading, setLoading] = useState(!data)
    const [error, setError] = useState<string | null>(null)
    const isMounted = useRef(true)

    const refresh = useCallback(async (forceRefresh = false) => {
        if (!forceRefresh) {
            const cached = getCached<Wallet>(cacheKey)
            if (cached) { setData(cached); setLoading(false); return }
        }
        setLoading(true)
        setError(null)
        try {
            const res = await api.getWallet()
            if (res.error) throw new Error(res.error)
            if (isMounted.current) {
                setData(res.balance)
                setCache(cacheKey, res.balance)
            }
        } catch (e: unknown) {
            if (isMounted.current) setError(e instanceof Error ? e.message : 'Unknown error')
        } finally {
            if (isMounted.current) setLoading(false)
        }
    }, [cacheKey])

    useEffect(() => { isMounted.current = true; refresh(); return () => { isMounted.current = false } }, [refresh])

    return { data, loading, error, refresh: () => refresh(true) }
}

// ===== useProfile =====
export function useProfile() {
    const cacheKey = getCacheKey('profile')
    const [data, setData] = useState<Profile | null>(() => getCached<Profile>(cacheKey))
    const [loading, setLoading] = useState(!data)
    const [error, setError] = useState<string | null>(null)
    const isMounted = useRef(true)

    const refresh = useCallback(async (forceRefresh = false) => {
        if (!forceRefresh) {
            const cached = getCached<Profile>(cacheKey)
            if (cached) { setData(cached); setLoading(false); return }
        }
        setLoading(true)
        setError(null)
        try {
            const res = await api.getProfile()
            if (res.error) throw new Error(res.error)
            if (isMounted.current) {
                setData(res.profile)
                setCache(cacheKey, res.profile)
            }
        } catch (e: unknown) {
            if (isMounted.current) setError(e instanceof Error ? e.message : 'Unknown error')
        } finally {
            if (isMounted.current) setLoading(false)
        }
    }, [cacheKey])

    const update = async (updates: { first_name?: string; last_name?: string; phone_number?: string }) => {
        const res = await api.updateProfile(updates)
        if (res.error) throw new Error(res.error)
        setData(res.profile)
        setCache(cacheKey, res.profile) // Update cache
        return res.profile
    }

    useEffect(() => { isMounted.current = true; refresh(); return () => { isMounted.current = false } }, [refresh])

    return { data, loading, error, refresh: () => refresh(true), update }
}

// ===== useExchanges =====
export function useExchanges() {
    const cacheKey = getCacheKey('exchanges')
    const [data, setData] = useState<Exchange[]>(() => getCached<Exchange[]>(cacheKey) || [])
    const [loading, setLoading] = useState(data.length === 0)
    const [error, setError] = useState<string | null>(null)
    const isMounted = useRef(true)

    const refresh = useCallback(async (forceRefresh = false) => {
        if (!forceRefresh) {
            const cached = getCached<Exchange[]>(cacheKey)
            if (cached && cached.length > 0) { setData(cached); setLoading(false); return }
        }
        setLoading(true)
        setError(null)
        try {
            const res = await api.getExchanges()
            if (res.error) throw new Error(res.error)
            if (isMounted.current) {
                setData(res.exchanges || [])
                setCache(cacheKey, res.exchanges || [])
            }
        } catch (e: unknown) {
            if (isMounted.current) setError(e instanceof Error ? e.message : 'Unknown error')
        } finally {
            if (isMounted.current) setLoading(false)
        }
    }, [cacheKey])

    useEffect(() => { isMounted.current = true; refresh(); return () => { isMounted.current = false } }, [refresh])

    return { data, loading, error, refresh: () => refresh(true) }
}

// ===== useConnections =====
export function useConnections() {
    const [data, setData] = useState<ExchangeConnection[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const refresh = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const res = await api.getConnections()
            if (res.error) throw new Error(res.error)
            setData(res.connections || [])
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unknown error')
        } finally {
            setLoading(false)
        }
    }, [])

    const connect = async (exchangeId: string, uid: string) => {
        const res = await api.connectExchange({ exchange_id: exchangeId, uid: uid })
        if (res.error) throw new Error(res.error)
        await refresh()
        return res.connection
    }

    useEffect(() => { refresh() }, [refresh])

    return { data, loading, error, refresh, connect }
}

// ===== useTrades =====
export function useTrades(pageSize = 20) {
    const [data, setData] = useState<Trade[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [hasMore, setHasMore] = useState(false)
    const [total, setTotal] = useState(0)
    const [offset, setOffset] = useState(0)

    const load = useCallback(async (newOffset = 0, exchangeId?: string) => {
        setLoading(true)
        setError(null)
        try {
            const res = await api.getTrades({ limit: pageSize, offset: newOffset, exchange_id: exchangeId })
            if (res.error) throw new Error(res.error)
            setData(prev => newOffset === 0 ? res.trades : [...prev, ...res.trades])
            setHasMore(res.pagination?.has_more || false)
            setTotal(res.pagination?.total || 0)
            setOffset(newOffset)
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unknown error')
        } finally {
            setLoading(false)
        }
    }, [pageSize])

    const loadMore = () => load(offset + pageSize)
    const refresh = () => { setOffset(0); load(0) }

    useEffect(() => { load(0) }, [load])

    return { data, loading, error, hasMore, total, loadMore, refresh }
}

// ===== useWithdrawals =====
export function useWithdrawals(pageSize = 20) {
    const [data, setData] = useState<Withdrawal[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [hasMore, setHasMore] = useState(false)
    const [total, setTotal] = useState(0)
    const [offset, setOffset] = useState(0)

    const load = useCallback(async (newOffset = 0, status?: string) => {
        setLoading(true)
        setError(null)
        try {
            const res = await api.getWithdrawals({ limit: pageSize, offset: newOffset, status: status as 'pending' | 'processing' | 'completed' | 'rejected' })
            if (res.error) throw new Error(res.error)
            setData(prev => newOffset === 0 ? res.withdrawals : [...prev, ...res.withdrawals])
            setHasMore(res.pagination?.has_more || false)
            setTotal(res.pagination?.total || 0)
            setOffset(newOffset)
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unknown error')
        } finally {
            setLoading(false)
        }
    }, [pageSize])

    const loadMore = () => load(offset + pageSize)
    const refresh = () => { setOffset(0); load(0) }

    const request = async (amount: number, walletAddress: string, otpCode: string, network = 'USDT-TRC20') => {
        const res = await api.requestWithdrawal({
            amount,
            wallet_address: walletAddress,
            wallet_network: network,
            otp_code: otpCode
        })
        if (res.error) throw new Error(res.error)
        await refresh()
        return res.withdrawal
    }

    useEffect(() => { load(0) }, [load])

    return { data, loading, error, hasMore, total, loadMore, refresh, request }
}

// ===== useReferrals =====
export interface ReferralStats {
    total_referrals: number
    active_referrals: number
    total_earnings: number
    pending_earnings: number
    commission_rate: number
}

export interface ReferralItem {
    id: string
    email_masked: string
    name_initial: string
    status: 'pending' | 'active' | 'inactive'
    joined_at: string
    total_earnings: number
    pending_earnings: number
}

export interface ReferralsData {
    referral_code: string
    referral_link: string
    stats: ReferralStats
    referrals: ReferralItem[]
}

export function useReferrals() {
    const [data, setData] = useState<ReferralsData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const refresh = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const res = await api.getReferrals()
            if (res.error) throw new Error(res.error)
            setData(res)
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unknown error')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { refresh() }, [refresh])

    return { data, loading, error, refresh }
}
