'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { useRouter } from 'next/navigation'
import {
    Users, Plus, Eye, EyeOff, Shield, ShieldOff, Copy, Check,
    LayoutDashboard, ArrowLeft
} from 'lucide-react'
import Link from 'next/link'

interface UserRow {
    id: number
    username: string
    displayName: string
    role: 'admin' | 'user'
    isActive: boolean
    createdAt: string
}

function generatePassword(length = 12): string {
    const chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export default function AdminPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()

    const [users, setUsers] = useState<UserRow[]>([])
    const [isCreating, setIsCreating] = useState(false)
    const [newUser, setNewUser] = useState({ username: '', displayName: '', password: '', role: 'user' as 'admin' | 'user' })
    const [showNewPw, setShowNewPw] = useState(true)
    const [copiedId, setCopiedId] = useState<number | null>(null)
    const [error, setError] = useState('')
    const [successMsg, setSuccessMsg] = useState('')

    useEffect(() => {
        if (!isLoading && (!user || user.role !== 'admin')) {
            router.replace('/')
        }
    }, [user, isLoading, router])

    const loadUsers = useCallback(async () => {
        const res = await fetch('/api/admin/users')
        if (res.ok) setUsers(await res.json())
    }, [])

    useEffect(() => { loadUsers() }, [loadUsers])

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault()
        setError('')
        const res = await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser),
        })
        const data = await res.json()
        if (!res.ok) { setError(data.error); return }
        setSuccessMsg(`✅ Created "${data.username}" — share these credentials with the user`)
        setIsCreating(false)
        setNewUser({ username: '', displayName: '', password: '', role: 'user' })
        loadUsers()
    }

    async function toggleActive(u: UserRow) {
        await fetch('/api/admin/users', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: u.id, isActive: !u.isActive }),
        })
        loadUsers()
    }

    function copyToClipboard(text: string, id: number) {
        navigator.clipboard.writeText(text)
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 2000)
    }

    if (isLoading || !user) return null

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="border-b border-border bg-card">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-semibold flex items-center gap-2">
                            <Users className="w-5 h-5 text-primary" />
                            Admin — User Management
                        </h1>
                    </div>
                    <Link
                        href="/admin/pipeline"
                        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <LayoutDashboard className="w-4 h-4" />
                        Pipeline
                    </Link>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
                {/* Success / Error messages */}
                {successMsg && (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 text-sm text-green-400">
                        {successMsg}
                    </div>
                )}
                {error && (
                    <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {/* Create user form */}
                <div className="bg-card border border-border rounded-xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold">Create New User</h2>
                        <button
                            onClick={() => {
                                setIsCreating(v => !v)
                                setNewUser({ username: '', displayName: '', password: generatePassword(), role: 'user' })
                            }}
                            className="flex items-center gap-1.5 text-sm bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            New User
                        </button>
                    </div>

                    {isCreating && (
                        <form onSubmit={handleCreate} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Username</label>
                                    <input
                                        required
                                        value={newUser.username}
                                        onChange={e => setNewUser(u => ({ ...u, username: e.target.value }))}
                                        className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        placeholder="e.g. student01"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Display Name</label>
                                    <input
                                        required
                                        value={newUser.displayName}
                                        onChange={e => setNewUser(u => ({ ...u, displayName: e.target.value }))}
                                        className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        placeholder="e.g. Zhang Wei"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Password</label>
                                    <div className="relative">
                                        <input
                                            required
                                            type={showNewPw ? 'text' : 'password'}
                                            value={newUser.password}
                                            onChange={e => setNewUser(u => ({ ...u, password: e.target.value }))}
                                            className="w-full pl-3 pr-16 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono"
                                        />
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                                            <button type="button" onClick={() => setShowNewPw(v => !v)} className="text-muted-foreground hover:text-foreground">
                                                {showNewPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setNewUser(u => ({ ...u, password: generatePassword() }))}
                                                className="text-xs text-primary hover:underline"
                                            >
                                                New
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Role</label>
                                    <select
                                        value={newUser.role}
                                        onChange={e => setNewUser(u => ({ ...u, role: e.target.value as 'admin' | 'user' }))}
                                        className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-1">
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                                >
                                    Create User
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsCreating(false)}
                                    className="px-4 py-2 text-sm bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                {/* Users list */}
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border">
                        <h2 className="font-semibold">All Users ({users.length})</h2>
                    </div>
                    <div className="divide-y divide-border">
                        {users.map(u => (
                            <div key={u.id} className={`px-5 py-4 flex items-center gap-4 ${!u.isActive ? 'opacity-50' : ''}`}>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-sm">{u.displayName}</span>
                                        {u.role === 'admin' && (
                                            <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded font-medium">Admin</span>
                                        )}
                                        {!u.isActive && (
                                            <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded">Disabled</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-xs text-muted-foreground font-mono">@{u.username}</span>
                                        <button
                                            onClick={() => copyToClipboard(u.username, u.id)}
                                            className="text-muted-foreground hover:text-foreground transition-colors"
                                            title="Copy username"
                                        >
                                            {copiedId === u.id ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                                        </button>
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-0.5">
                                        Created {new Date(u.createdAt).toLocaleDateString()}
                                    </div>
                                </div>

                                {/* Toggle active (can't disable yourself) */}
                                {u.id !== user?.userId && (
                                    <button
                                        onClick={() => toggleActive(u)}
                                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors ${
                                            u.isActive
                                                ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                                                : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                                        }`}
                                    >
                                        {u.isActive ? <><ShieldOff className="w-3.5 h-3.5" /> Disable</> : <><Shield className="w-3.5 h-3.5" /> Enable</>}
                                    </button>
                                )}
                            </div>
                        ))}
                        {users.length === 0 && (
                            <div className="px-5 py-8 text-center text-sm text-muted-foreground">
                                No users yet — create one above.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
