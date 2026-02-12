'use client'

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react'
import * as api from '@/lib/api'

interface User {
    id: string
    email: string
    full_name?: string
    email_verified?: boolean
}

interface AuthContextType {
    user: User | null
    isLoading: boolean
    isAuthenticated: boolean
    isEmailVerified: boolean
    signup: (firstName: string, lastName: string, email: string, password: string, phone?: string) => Promise<{ user: User; needsVerification: boolean }>
    signupWithSession: (sessionId: string, firstName: string, lastName: string, email: string, password: string, phone?: string, referrerId?: string) => Promise<{ user: User; needsVerification: boolean }>
    signin: (email: string, password: string, rememberMe?: boolean) => Promise<User>
    signout: () => void
    resendVerificationEmail: () => Promise<void>
    updateUser: (updates: Partial<User>) => void
    refreshUser: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Check both localStorage and sessionStorage for token
        const token = typeof window !== 'undefined'
            ? (localStorage.getItem('access_token') || sessionStorage.getItem('access_token'))
            : null

        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]))
                if (payload.exp * 1000 > Date.now()) {
                    setUser({
                        id: payload.sub,
                        email: payload.email,
                        full_name: payload.user_metadata?.first_name
                            ? `${payload.user_metadata.first_name} ${payload.user_metadata.last_name || ''}`.trim()
                            : undefined,
                        email_verified: !!payload.email_confirmed_at
                    })
                } else {
                    api.clearTokens()
                }
            } catch {
                api.clearTokens()
            }
        }
        setIsLoading(false)
    }, [])

    const signup = async (firstName: string, lastName: string, email: string, password: string, phone?: string) => {
        const step1 = await api.signupStep1({ first_name: firstName, last_name: lastName, email, phone_number: phone })
        if (!step1.success) throw new Error(step1.error || 'Email validation failed')

        const step2 = await api.signupStep2({
            session_id: step1.session_id,
            first_name: firstName,
            last_name: lastName,
            email,
            phone_number: phone,
            password,
            password_confirmation: password
        })

        if (step2.error) throw new Error(step2.error)

        // Check if email verification is required
        const needsVerification = step2.needs_verification === true

        if (!needsVerification && step2.access_token) {
            // Auto-login if email is auto-confirmed
            api.saveTokens(step2.access_token, step2.refresh_token, true)
            const newUser = {
                ...step2.user,
                full_name: `${firstName} ${lastName}`.trim(),
                email_verified: true
            }
            setUser(newUser)
            return { user: newUser, needsVerification: false }
        }

        // Email verification needed
        return {
            user: { id: '', email, full_name: `${firstName} ${lastName}`.trim(), email_verified: false },
            needsVerification: true
        }
    }

    // Signup with existing session from step 1 (skips signupStep1 API call)
    const signupWithSession = async (
        sessionId: string,
        firstName: string,
        lastName: string,
        email: string,
        password: string,
        phone?: string,
        referrerId?: string
    ) => {
        const step2 = await api.signupStep2({
            session_id: sessionId,
            first_name: firstName,
            last_name: lastName,
            email,
            phone_number: phone,
            referrer_id: referrerId,
            password,
            password_confirmation: password
        })

        if (step2.error) throw new Error(step2.error)

        // Check if email verification is required
        const needsVerification = step2.needs_verification === true

        if (!needsVerification && step2.access_token) {
            // Auto-login if email is auto-confirmed
            api.saveTokens(step2.access_token, step2.refresh_token, true)
            const newUser = {
                ...step2.user,
                full_name: `${firstName} ${lastName}`.trim(),
                email_verified: true
            }
            setUser(newUser)
            return { user: newUser, needsVerification: false }
        }

        // Email verification needed
        return {
            user: { id: '', email, full_name: `${firstName} ${lastName}`.trim(), email_verified: false },
            needsVerification: true
        }
    }

    const signin = async (email: string, password: string, rememberMe = false): Promise<User> => {
        const res = await api.login({ email, password, remember_me: rememberMe })
        if (res.error) throw new Error(res.error)

        // Check if email is verified
        if (res.needs_verification) {
            throw new Error('Please verify your email before logging in. Check your inbox for the verification link.')
        }

        // Save tokens with rememberMe preference
        api.saveTokens(res.access_token, res.refresh_token, rememberMe)

        const userWithVerification = {
            ...res.user,
            email_verified: true
        }
        setUser(userWithVerification)
        return userWithVerification
    }

    const signout = () => {
        api.clearTokens()
        setUser(null)
    }

    const resendVerificationEmail = async () => {
        const res = await api.resendVerificationEmail()
        if (res.error) throw new Error(res.error)
    }

    // Update user info in context (e.g., after profile update)
    const updateUser = useCallback((updates: Partial<User>) => {
        setUser(prev => prev ? { ...prev, ...updates } : null)
    }, [])

    // Refresh user from token
    const refreshUser = useCallback(() => {
        const token = typeof window !== 'undefined'
            ? (localStorage.getItem('access_token') || sessionStorage.getItem('access_token'))
            : null

        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]))
                if (payload.exp * 1000 > Date.now()) {
                    setUser({
                        id: payload.sub,
                        email: payload.email,
                        full_name: payload.user_metadata?.first_name
                            ? `${payload.user_metadata.first_name} ${payload.user_metadata.last_name || ''}`.trim()
                            : undefined,
                        email_verified: !!payload.email_confirmed_at
                    })
                }
            } catch {
                // Token parse error
            }
        }
    }, [])

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated: !!user,
            isEmailVerified: user?.email_verified ?? false,
            signup,
            signupWithSession,
            signin,
            signout,
            resendVerificationEmail,
            updateUser,
            refreshUser
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

// Protected route HOC
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
    return function AuthenticatedComponent(props: P) {
        const { isAuthenticated, isLoading } = useAuth()

        if (isLoading) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-black">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                </div>
            )
        }

        if (!isAuthenticated) {
            if (typeof window !== 'undefined') {
                window.location.href = '/login'
            }
            return null
        }

        return <Component {...props} />
    }
}
