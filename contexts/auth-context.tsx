'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { Session, AuthState } from '@/types/auth'

interface AuthContextValue extends AuthState {
    login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>
    logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
    })

    // Check session on mount
    useEffect(() => {
        fetch('/api/auth/me')
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                setState({
                    user: data?.user ?? null,
                    isAuthenticated: !!data?.user,
                    isLoading: false,
                })
            })
            .catch(() => setState(s => ({ ...s, isLoading: false })))
    }, [])

    const login = useCallback(async (username: string, password: string) => {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        })

        const data = await res.json()

        if (!res.ok) {
            return { success: false, error: data.error ?? 'Login failed' }
        }

        setState({ user: data.user as Session, isAuthenticated: true, isLoading: false })
        return { success: true }
    }, [])

    const logout = useCallback(async () => {
        await fetch('/api/auth/logout', { method: 'POST' })
        setState({ user: null, isAuthenticated: false, isLoading: false })
        window.location.href = '/login'
    }, [])

    return (
        <AuthContext.Provider value={{ ...state, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used within AuthProvider')
    return ctx
}
