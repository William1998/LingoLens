'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { BookOpen, Eye, EyeOff, Loader2, Lock, User } from 'lucide-react'

export default function LoginPage() {
    const { login, isAuthenticated, isLoading } = useAuth()
    const router = useRouter()

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [isPending, setIsPending] = useState(false)

    // Already logged in — redirect home
    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            router.replace('/')
        }
    }, [isAuthenticated, isLoading, router])

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError('')
        setIsPending(true)

        const result = await login(username.trim(), password)

        if (result.success) {
            router.replace('/')
        } else {
            setError(result.error ?? '用户名或密码错误 / Invalid credentials')
            setIsPending(false)
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
            {/* Background gradient blobs */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />
            </div>

            <div className="relative w-full max-w-sm">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 ring-1 ring-primary/20 mb-4">
                        <BookOpen className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">LingoLens</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        AI-Powered English Learning · 智能英语学习
                    </p>
                </div>

                {/* Card */}
                <div className="bg-card border border-border rounded-2xl shadow-xl p-6 space-y-5">
                    <div>
                        <h2 className="text-lg font-semibold">Welcome back · 欢迎回来</h2>
                        <p className="text-sm text-muted-foreground">Sign in to continue learning</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Username */}
                        <div className="space-y-1.5">
                            <label htmlFor="username" className="text-sm font-medium">
                                Username · 用户名
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    autoComplete="username"
                                    autoCapitalize="none"
                                    required
                                    className="w-full pl-9 pr-4 py-2.5 bg-background border border-border rounded-lg text-sm 
                                               focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
                                               transition-colors"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5">
                            <label htmlFor="password" className="text-sm font-medium">
                                Password · 密码
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full pl-9 pr-10 py-2.5 bg-background border border-border rounded-lg text-sm 
                                               focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
                                               transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isPending || !username || !password}
                            className="w-full py-2.5 px-4 bg-primary text-primary-foreground font-medium rounded-lg text-sm
                                       hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed
                                       transition-colors flex items-center justify-center gap-2"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                'Sign In · 登录'
                            )}
                        </button>
                    </form>

                    <p className="text-xs text-muted-foreground text-center">
                        Need an account? Contact your administrator.
                        <br />
                        需要账号？请联系管理员。
                    </p>
                </div>
            </div>
        </div>
    )
}
