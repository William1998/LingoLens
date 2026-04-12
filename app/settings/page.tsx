'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useTheme, THEMES, type ThemeId } from '@/contexts/theme-context'
import { useUserPreferences } from '@/hooks/use-user-preferences'
import { CATEGORIES } from '@/data/categories'
import {
    ArrowLeft, User, Palette, Target, Heart, RefreshCw,
    LogOut, Shield, Check, ChevronRight, Sparkles, Save
} from 'lucide-react'
import Link from 'next/link'

const DIFFICULTY_OPTIONS = [
    { id: 'beginner',     label: 'Beginner',     labelZh: '初级', emoji: '🌱' },
    { id: 'intermediate', label: 'Intermediate', labelZh: '中级', emoji: '🌿' },
    { id: 'advanced',     label: 'Advanced',     labelZh: '高级', emoji: '🌳' },
] as const

const GOAL_OPTIONS = [10, 15, 30, 45, 60]

type Section = 'profile' | 'appearance' | 'learning' | 'topics'

export default function SettingsPage() {
    const { user, logout, isLoading } = useAuth()
    const { theme, setTheme } = useTheme()
    const { preferences, updatePreferences, isLoaded } = useUserPreferences()
    const router = useRouter()

    const [activeSection, setActiveSection] = useState<Section>('appearance')
    const [localTheme, setLocalTheme] = useState<ThemeId>(theme)
    const [localDifficulty, setLocalDifficulty] = useState('intermediate')
    const [localGoal, setLocalGoal] = useState(30)
    const [localTopics, setLocalTopics] = useState<string[]>([])
    const [isSaving, setIsSaving] = useState(false)
    const [savedMsg, setSavedMsg] = useState(false)
    const [retriggerConfirm, setRetriggerConfirm] = useState(false)

    useEffect(() => {
        if (!isLoading && !user) router.replace('/login')
    }, [user, isLoading, router])

    // Sync local state once preferences are loaded
    useEffect(() => {
        if (isLoaded) {
            setLocalTheme(preferences.theme as ThemeId)
            setLocalDifficulty(preferences.difficulty)
            setLocalGoal(preferences.dailyGoal)
            setLocalTopics(preferences.interestedCategories)
        }
    }, [isLoaded, preferences])

    function handleThemeChange(t: ThemeId) {
        setLocalTheme(t)
        setTheme(t) // live preview
    }

    function toggleTopic(id: string) {
        setLocalTopics(prev =>
            prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
        )
    }

    async function handleSave() {
        setIsSaving(true)
        updatePreferences({
            theme: localTheme,
            difficulty: localDifficulty,
            dailyGoal: localGoal,
            interestedCategories: localTopics,
        })
        await new Promise(r => setTimeout(r, 600))
        setIsSaving(false)
        setSavedMsg(true)
        setTimeout(() => setSavedMsg(false), 2500)
    }

    async function handleRetriggerOnboarding() {
        await fetch('/api/user/preferences', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ onboardingCompleted: false }),
        })
        // Clear the onboarding cookie so middleware re-checks
        document.cookie = 'lingolens_onboarded=; Max-Age=0; path=/'
        router.push('/onboarding')
    }

    if (isLoading || !user) return null

    const NAV = [
        { id: 'appearance' as Section, icon: Palette,   label: 'Appearance',  labelZh: '外观' },
        { id: 'learning'   as Section, icon: Target,    label: 'Learning',    labelZh: '学习设置' },
        { id: 'topics'     as Section, icon: Heart,     label: 'Interests',   labelZh: '兴趣话题' },
        { id: 'profile'    as Section, icon: User,      label: 'Account',     labelZh: '账户' },
    ]

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="border-b border-border bg-card sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-semibold text-lg">Settings · 设置</h1>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center gap-1.5 text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-all disabled:opacity-60"
                    >
                        {isSaving ? (
                            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                        ) : savedMsg ? (
                            <><Check className="w-4 h-4" /> Saved!</>
                        ) : (
                            <><Save className="w-4 h-4" /> Save</>
                        )}
                    </button>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-6 flex gap-6">
                {/* Sidebar nav */}
                <nav className="w-44 flex-shrink-0 space-y-1">
                    {NAV.map(n => {
                        const Icon = n.icon
                        return (
                            <button
                                key={n.id}
                                onClick={() => setActiveSection(n.id)}
                                className={`
                                    w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm transition-colors
                                    ${activeSection === n.id
                                        ? 'bg-primary/10 text-primary font-medium'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'}
                                `}
                            >
                                <Icon className="w-4 h-4 flex-shrink-0" />
                                <div>
                                    <div>{n.label}</div>
                                    <div className="text-[10px] text-muted-foreground">{n.labelZh}</div>
                                </div>
                                {activeSection === n.id && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
                            </button>
                        )
                    })}
                </nav>

                {/* Main content */}
                <div className="flex-1 space-y-4">

                    {/* ── Appearance ── */}
                    {activeSection === 'appearance' && (
                        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                            <h2 className="font-semibold flex items-center gap-2">
                                <Palette className="w-4 h-4 text-primary" /> Theme · 主题
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Choose your interface color theme. Changes apply instantly.
                            </p>
                            <div className="grid grid-cols-3 gap-3">
                                {THEMES.map(t => (
                                    <button
                                        key={t.id}
                                        onClick={() => handleThemeChange(t.id)}
                                        className={`
                                            relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all
                                            ${localTheme === t.id
                                                ? 'border-primary shadow-lg shadow-primary/20 scale-[1.03]'
                                                : 'border-border hover:border-primary/40 hover:scale-[1.01]'}
                                        `}
                                    >
                                        {localTheme === t.id && (
                                            <div className="absolute top-2 right-2">
                                                <Check className="w-3.5 h-3.5 text-primary" />
                                            </div>
                                        )}
                                        {/* Live preview swatch */}
                                        <div
                                            className="w-12 h-12 rounded-xl border-2 shadow-sm flex items-center justify-center text-xl"
                                            style={{
                                                backgroundColor: t.preview.bg,
                                                borderColor: t.preview.accent,
                                            }}
                                        >
                                            {t.emoji}
                                        </div>
                                        <div className="text-center">
                                            <div className="text-xs font-semibold">{t.label}</div>
                                            <div className="text-[10px] text-muted-foreground">{t.labelZh}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ── Learning ── */}
                    {activeSection === 'learning' && (
                        <div className="space-y-4">
                            {/* Difficulty */}
                            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                                <h2 className="font-semibold flex items-center gap-2">
                                    <Target className="w-4 h-4 text-primary" /> English Level · 英语水平
                                </h2>
                                <div className="space-y-2">
                                    {DIFFICULTY_OPTIONS.map(d => (
                                        <button
                                            key={d.id}
                                            onClick={() => setLocalDifficulty(d.id)}
                                            className={`
                                                w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all
                                                ${localDifficulty === d.id
                                                    ? 'border-primary bg-primary/5'
                                                    : 'border-border hover:border-primary/40'}
                                            `}
                                        >
                                            <span className="text-2xl">{d.emoji}</span>
                                            <span className="text-sm font-medium">{d.label} · {d.labelZh}</span>
                                            {localDifficulty === d.id && <Check className="w-4 h-4 text-primary ml-auto" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Daily goal */}
                            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                                <h2 className="font-semibold flex items-center gap-2">
                                    <Target className="w-4 h-4 text-primary" /> Daily Goal · 每日目标
                                </h2>
                                <div className="flex gap-2 flex-wrap">
                                    {GOAL_OPTIONS.map(mins => (
                                        <button
                                            key={mins}
                                            onClick={() => setLocalGoal(mins)}
                                            className={`
                                                px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all
                                                ${localGoal === mins
                                                    ? 'border-primary bg-primary/5 text-primary'
                                                    : 'border-border hover:border-primary/40'}
                                            `}
                                        >
                                            {mins} min
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Topics ── */}
                    {activeSection === 'topics' && (
                        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                            <div>
                                <h2 className="font-semibold flex items-center gap-2">
                                    <Heart className="w-4 h-4 text-primary" /> Interested Topics · 兴趣话题
                                </h2>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Videos from selected topics appear first in the library.
                                    选择的话题视频会优先展示。
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {CATEGORIES.map(cat => {
                                    const isSelected = localTopics.includes(cat.id)
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => toggleTopic(cat.id)}
                                            className={`
                                                flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all
                                                ${isSelected
                                                    ? 'border-primary bg-primary/5'
                                                    : 'border-border hover:border-primary/40'}
                                            `}
                                        >
                                            <span className="text-xl">{cat.emoji}</span>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-semibold">{cat.nameEn}</div>
                                                <div className="text-xs text-muted-foreground">{cat.nameZh}</div>
                                            </div>
                                            {isSelected && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
                                        </button>
                                    )
                                })}
                            </div>
                            {localTopics.length > 0 && (
                                <button
                                    onClick={() => setLocalTopics([])}
                                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    Clear all selections · 清除所有选择
                                </button>
                            )}
                        </div>
                    )}

                    {/* ── Account ── */}
                    {activeSection === 'profile' && (
                        <div className="space-y-4">
                            {/* User info */}
                            <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                                <h2 className="font-semibold flex items-center gap-2">
                                    <User className="w-4 h-4 text-primary" /> Account · 账户
                                </h2>
                                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                        {user.displayName.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="font-medium text-sm">{user.displayName}</div>
                                        <div className="text-xs text-muted-foreground font-mono">@{user.username}</div>
                                    </div>
                                    {user.role === 'admin' && (
                                        <span className="ml-auto flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
                                            <Shield className="w-3 h-3" /> Admin
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Redo onboarding */}
                            <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                                <h2 className="font-semibold flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-primary" /> Onboarding · 引导设置
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Re-run the setup wizard to change your theme, difficulty, and topic preferences.
                                    <br />
                                    重新运行向导以修改主题、难度和话题偏好。
                                </p>
                                {!retriggerConfirm ? (
                                    <button
                                        onClick={() => setRetriggerConfirm(true)}
                                        className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                                    >
                                        <RefreshCw className="w-4 h-4" />
                                        Redo Setup Wizard · 重新设置向导
                                    </button>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={handleRetriggerOnboarding}
                                            className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                                        >
                                            <RefreshCw className="w-4 h-4" /> Yes, restart setup
                                        </button>
                                        <button
                                            onClick={() => setRetriggerConfirm(false)}
                                            className="text-sm px-4 py-2.5 rounded-lg border border-border hover:bg-muted transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Admin panel link */}
                            {user.role === 'admin' && (
                                <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                                    <h2 className="font-semibold flex items-center gap-2">
                                        <Shield className="w-4 h-4 text-primary" /> Admin Panel · 管理面板
                                    </h2>
                                    <Link
                                        href="/admin"
                                        className="inline-flex items-center gap-2 text-sm px-4 py-2.5 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                                    >
                                        <Shield className="w-4 h-4" />
                                        Manage Users · 用户管理
                                        <ChevronRight className="w-4 h-4 ml-auto" />
                                    </Link>
                                </div>
                            )}

                            {/* Sign out */}
                            <div className="bg-card border border-border rounded-xl p-5">
                                <button
                                    onClick={logout}
                                    className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition-colors"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Sign Out · 退出登录
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
