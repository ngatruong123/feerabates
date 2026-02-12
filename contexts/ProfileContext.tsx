'use client'

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react'
import * as api from '@/lib/api'

interface Profile {
    id: string
    email: string
    first_name: string
    last_name: string
    full_name: string
    phone_number?: string
    email_verified?: boolean
    is_admin?: boolean
}

interface ProfileContextType {
    profile: Profile | null
    loading: boolean
    error: string | null
    refresh: () => Promise<void>
    updateProfile: (data: { first_name?: string; last_name?: string; phone_number?: string }) => Promise<void>
}

const ProfileContext = createContext<ProfileContextType | null>(null)

export function ProfileProvider({ children }: { children: ReactNode }) {
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const refresh = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token')
            if (!token) {
                setProfile(null)
                setLoading(false)
                return
            }

            const res = await api.getProfile()
            if (res.error) throw new Error(res.error)
            setProfile(res.profile)
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unknown error')
        } finally {
            setLoading(false)
        }
    }, [])

    const updateProfile = useCallback(async (data: { first_name?: string; last_name?: string; phone_number?: string }) => {
        const res = await api.updateProfile(data)
        if (res.error) throw new Error(res.error)
        // Update local state immediately
        setProfile(prev => prev ? {
            ...prev,
            ...data,
            full_name: `${data.first_name || prev.first_name} ${data.last_name || prev.last_name}`.trim()
        } : null)
        return res.profile
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    return (
        <ProfileContext.Provider value={{ profile, loading, error, refresh, updateProfile }}>
            {children}
        </ProfileContext.Provider>
    )
}

export function useProfileContext() {
    const context = useContext(ProfileContext)
    if (!context) {
        throw new Error('useProfileContext must be used within a ProfileProvider')
    }
    return context
}
