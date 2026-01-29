'use client'

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import * as api from '@/lib/api'

interface User {
    id: string
    email: string
    full_name?: string
}

interface AuthContextType {
    user: User | null
    isLoading: boolean
    isAuthenticated: boolean
    signup: (firstName: string, lastName: string, email: string, password: string) => Promise<User>
    signin: (email: string, password: string, rememberMe?: boolean) => Promise<User>
    signout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Check for existing token on load
        const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]))
                // Check if token is expired
                if (payload.exp * 1000 > Date.now()) {
                    setUser({
                        id: payload.sub,
                        email: payload.email,
                        full_name: payload.user_metadata?.first_name
                            ? `${payload.user_metadata.first_name} ${payload.user_metadata.last_name || ''}`.trim()
                            : undefined
                    })
                } else {
                    // Token expired
                    api.clearTokens()
                }
            } catch {
                api.clearTokens()
            }
        }
        setIsLoading(false)
    }, [])

    const signup = async (firstName: string, lastName: string, email: string, password: string): Promise<User> => {
        // Step 1: Validate email
        const step1 = await api.signupStep1({ first_name: firstName, last_name: lastName, email })
        if (!step1.success) throw new Error(step1.error || 'Email validation failed')

        // Step 2: Create account
        const step2 = await api.signupStep2({
            session_id: step1.session_id,
            first_name: firstName,
            last_name: lastName,
            email,
            password,
            password_confirmation: password
        })

        if (step2.error) throw new Error(step2.error)

        api.saveTokens(step2.access_token, step2.refresh_token)
        const newUser = { ...step2.user, full_name: `${firstName} ${lastName}`.trim() }
        setUser(newUser)
        return newUser
    }

    const signin = async (email: string, password: string, rememberMe = false): Promise<User> => {
        const res = await api.login({ email, password, remember_me: rememberMe })
        if (res.error) throw new Error(res.error)

        api.saveTokens(res.access_token, res.refresh_token)
        setUser(res.user)
        return res.user
    }

    const signout = () => {
        api.clearTokens()
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated: !!user,
            signup,
            signin,
            signout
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

// Protected route wrapper
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
    return function AuthenticatedComponent(props: P) {
        const { isAuthenticated, isLoading } = useAuth()

        if (isLoading) {
            return (
                <div className="min-h-screen flex items-center justify-center">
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
