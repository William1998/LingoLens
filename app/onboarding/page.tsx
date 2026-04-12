'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useTheme, THEMES, type ThemeId } from '@/contexts/theme-context'
import { CATEGORIES } from '@/data/categories'
import { BookOpen, ChevronRight, ChevronLeft, Check, Sparkles, Target, Palette, Heart } from 'lucide-react'

const DIFFICULTY_OPTIONS = [
    { id: 'beginner', label: 'Beginner', labelZh: '初级', emoji: '🌱', desc: 'Simple vocabulary & slow speech' },
    { id: 'intermediate', label: 'Intermediate', labelZh: '中级', emoji: '🌿', desc: 'Everyday conversations & idioms' },
    { id: 'advanced', label: 'Advanced', labelZh: '高级', emoji: '🌳', desc: 'Academic & nuanced language' },
] as const

const GOAL_OPTIONS = [
    { mins: 10, label: '10 min', labelZh: '10 分钟', emoji: '⚡' },
    { mins: 15, label: '15 min', labelZh: '15 分钟', emoji: '🔥' },
    { mins: 30, label: '30 min', labelZh: '30 分钟', emoji: '💪' },
    { mins: 45, label: '45 min', labelZh: '45 分钟', emoji: '🚀' },
    { mins: 60, label: '60 min', labelZh: '60 分钟', emoji: '🏆' },
] as const

export default function OnboardingPage() {
    const { user, isLoading } = useAuth()
    const { theme, setTheme } = useTheme()
    const router = useRouter()

    const [step, setStep] = useState(0) // 0=theme, 1=difficulty+goal, 2=topics
    const [selectedTheme, setSelectedTheme] = useState<ThemeId>(theme)
    const [selectedDifficulty, setSelectedDifficulty] = useState('intermediate')
    const [selectedGoal, setSelectedGoal] = useState(30)
    const [selectedTopics, setSelectedTopics] = useState<string[]>([])
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (!isLoading && !user) router.replace('/login')
    }, [user, isLoading, router])

    // Apply theme preview in real time
    function handleThemeSelect(t: ThemeId) {
        setSelectedTheme(t)
        setTheme(t)
    }

    function toggleTopic(id: string) {
        setSelectedTopics(prev =>
            prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
        )
    }

    async function handleComplete() {
        setIsSaving(true)
        try {
            await fetch('/api/user/preferences', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    theme: selectedTheme,
                    difficulty: selectedDifficulty,
                    dailyGoal: selectedGoal,
                    interestedCategories: selectedTopics,
                    onboardingCompleted: true,
                }),
            })
            router.replace('/')
        } catch {
            setIsSaving(false)
        }
    }

    if (isLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    const STEPS = [
        { icon: Palette, title: 'Choose Your Theme', titleZh: '选择你的主题' },
        { icon: Target, title: 'Set Your Goals', titleZh: '设定你的目标' },
        { icon: Heart, title: 'Pick Your Interests', titleZh: '选择感兴趣的话题' },
    ]

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-8 transition-colors duration-500">
            {/* Decorative background blobs */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl animate-pulse" />
                <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-accent/20 blur-3xl" />
            </div>

            <div className="relative w-full max-w-lg">
                {/* Logo */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 ring-1 ring-primary/20 mb-3">
                        <BookOpen className="w-7 h-7 text-primary" />
                    </div>
                    <h1 className="text-xl font-bold tracking-tight">Welcome, {user.displayName}!</h1>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Let&apos;s personalize your learning experience · 来个性化你的学习体验
                    </p>
                </div>

                {/* Step indicators */}
                <div className="flex items-center justify-center gap-2 mb-6">
                    {STEPS.map((s, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <button
                                onClick={() => i < step && setStep(i)}
                                className={`
                                    flex items-center justify-center w-9 h-9 rounded-full text-sm font-bold transition-all duration-300
                                    ${i === step ? 'bg-primary text-primary-foreground scale-110 shadow-lg' :
                                      i < step ? 'bg-primary/20 text-primary cursor-pointer hover:scale-105' :
                                      'bg-muted text-muted-foreground'}
                                `}
                            >
                                {i < step ? <Check className="w-4 h-4" /> : i + 1}
                            </button>
                            {i < STEPS.length - 1 && (
                                <div className={`w-8 h-0.5 rounded-full transition-colors ${i < step ? 'bg-primary/40' : 'bg-border'}`} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Card */}
                <div className="bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl p-6 space-y-5">
                    {/* Step title */}
                    <div className="flex items-center gap-2">
                        {(() => { const Icon = STEPS[step].icon; return <Icon className="w-5 h-5 text-primary" /> })()}
                        <h2 className="text-lg font-semibold">{STEPS[step].title} · {STEPS[step].titleZh}</h2>
                    </div>

                    {/* ─── Step 0: Theme selection ─── */}
                    {step === 0 && (
                        <div className="grid grid-cols-3 gap-3">
                            {THEMES.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => handleThemeSelect(t.id)}
                                    className={`
                                        relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200
                                        ${selectedTheme === t.id
                                            ? 'border-primary shadow-lg shadow-primary/20 scale-[1.03]'
                                            : 'border-border hover:border-primary/40 hover:scale-[1.01]'}
                                    `}
                                >
                                    {selectedTheme === t.id && (
                                        <div className="absolute top-2 right-2">
                                            <Check className="w-3.5 h-3.5 text-primary" />
                                        </div>
                                    )}
                                    {/* Preview swatch */}
                                    <div
                                        className="w-10 h-10 rounded-lg border shadow-sm flex items-center justify-center text-lg"
                                        style={{ backgroundColor: t.preview.bg, borderColor: t.preview.accent, color: t.preview.fg }}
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
                    )}

                    {/* ─── Step 1: Difficulty + Daily Goal ─── */}
                    {step === 1 && (
                        <div className="space-y-5">
                            {/* Difficulty */}
                            <div>
                                <p className="text-sm font-medium mb-2.5">Your English level · 你的英语水平</p>
                                <div className="space-y-2">
                                    {DIFFICULTY_OPTIONS.map(d => (
                                        <button
                                            key={d.id}
                                            onClick={() => setSelectedDifficulty(d.id)}
                                            className={`
                                                w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all
                                                ${selectedDifficulty === d.id
                                                    ? 'border-primary bg-primary/5 shadow-sm'
                                                    : 'border-border hover:border-primary/40'}
                                            `}
                                        >
                                            <span className="text-2xl">{d.emoji}</span>
                                            <div className="flex-1">
                                                <div className="text-sm font-semibold">{d.label} · {d.labelZh}</div>
                                                <div className="text-xs text-muted-foreground">{d.desc}</div>
                                            </div>
                                            {selectedDifficulty === d.id && <Check className="w-4 h-4 text-primary" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Daily Goal */}
                            <div>
                                <p className="text-sm font-medium mb-2.5">Daily watch goal · 每日学习目标</p>
                                <div className="grid grid-cols-5 gap-2">
                                    {GOAL_OPTIONS.map(g => (
                                        <button
                                            key={g.mins}
                                            onClick={() => setSelectedGoal(g.mins)}
                                            className={`
                                                flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all
                                                ${selectedGoal === g.mins
                                                    ? 'border-primary bg-primary/5 shadow-sm'
                                                    : 'border-border hover:border-primary/40'}
                                            `}
                                        >
                                            <span className="text-lg">{g.emoji}</span>
                                            <span className="text-xs font-semibold">{g.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ─── Step 2: Topic interests ─── */}
                    {step === 2 && (
                        <div>
                            <p className="text-sm text-muted-foreground mb-3">
                                Select topics you&apos;re interested in. We&apos;ll show these first.
                                <br />
                                选择你感兴趣的话题，我们会优先展示这些内容。
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                {CATEGORIES.map(cat => {
                                    const isSelected = selectedTopics.includes(cat.id)
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => toggleTopic(cat.id)}
                                            className={`
                                                flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all
                                                ${isSelected
                                                    ? 'border-primary bg-primary/5 shadow-sm'
                                                    : 'border-border hover:border-primary/40'}
                                            `}
                                        >
                                            <span className="text-xl">{cat.emoji}</span>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-semibold truncate">{cat.nameEn}</div>
                                                <div className="text-[11px] text-muted-foreground">{cat.nameZh}</div>
                                            </div>
                                            {isSelected && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
                                        </button>
                                    )
                                })}
                            </div>
                            <p className="text-xs text-muted-foreground mt-3 text-center">
                                {selectedTopics.length === 0 ? "Skip to see all topics equally · 跳过则平等展示所有话题" :
                                 `${selectedTopics.length} topic${selectedTopics.length > 1 ? 's' : ''} selected · 已选 ${selectedTopics.length} 个话题`}
                            </p>
                        </div>
                    )}

                    {/* Navigation buttons */}
                    <div className="flex items-center justify-between pt-2">
                        {step > 0 ? (
                            <button
                                onClick={() => setStep(s => s - 1)}
                                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2"
                            >
                                <ChevronLeft className="w-4 h-4" /> Back
                            </button>
                        ) : (
                            <div />
                        )}

                        {step < 2 ? (
                            <button
                                onClick={() => setStep(s => s + 1)}
                                className="flex items-center gap-1.5 text-sm font-medium bg-primary text-primary-foreground px-5 py-2.5 rounded-xl hover:bg-primary/90 transition-colors shadow-sm"
                            >
                                Next <ChevronRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <button
                                onClick={handleComplete}
                                disabled={isSaving}
                                className="flex items-center gap-1.5 text-sm font-medium bg-primary text-primary-foreground px-5 py-2.5 rounded-xl hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50"
                            >
                                {isSaving ? (
                                    <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <Sparkles className="w-4 h-4" />
                                )}
                                Start Learning · 开始学习
                            </button>
                        )}
                    </div>
                </div>

                {/* Skip link */}
                <button
                    onClick={handleComplete}
                    className="block mx-auto mt-4 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                    Skip for now · 暂时跳过
                </button>
            </div>
        </div>
    )
}
