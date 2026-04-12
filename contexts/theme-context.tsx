'use client'

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'

/**
 * 6 themes with a 晶莹剔透 (crystal-clear, translucent) aesthetic:
 *  - light / dark   → neutral base
 *  - jade           → green jade-like tones
 *  - amber          → warm yellow-orange glow
 *  - ruby           → soft red / rose translucence
 *  - sapphire       → cool blue glass feel
 */
export type ThemeId = 'light' | 'dark' | 'jade' | 'amber' | 'ruby' | 'sapphire'

export interface ThemeOption {
    id: ThemeId
    label: string
    labelZh: string
    emoji: string
    preview: { bg: string; fg: string; accent: string }
}

export const THEMES: ThemeOption[] = [
    { id: 'light',    label: 'Light',    labelZh: '明亮',  emoji: '☀️', preview: { bg: '#fafafa', fg: '#1a1a1a', accent: '#e5e5e5' } },
    { id: 'dark',     label: 'Dark',     labelZh: '深邃',  emoji: '🌙', preview: { bg: '#1a1a1a', fg: '#fafafa', accent: '#262626' } },
    { id: 'jade',     label: 'Jade',     labelZh: '翡翠',  emoji: '🍃', preview: { bg: '#f0fdf4', fg: '#14532d', accent: '#86efac' } },
    { id: 'amber',    label: 'Amber',    labelZh: '琥珀',  emoji: '🔶', preview: { bg: '#fffbeb', fg: '#78350f', accent: '#fbbf24' } },
    { id: 'ruby',     label: 'Ruby',     labelZh: '红宝石', emoji: '💎', preview: { bg: '#fff1f2', fg: '#881337', accent: '#fb7185' } },
    { id: 'sapphire', label: 'Sapphire', labelZh: '蓝宝石', emoji: '🧊', preview: { bg: '#eff6ff', fg: '#1e3a5f', accent: '#60a5fa' } },
]

const STORAGE_KEY = 'lingolens_theme'

interface ThemeContextValue {
    theme: ThemeId
    setTheme: (t: ThemeId) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function applyThemeToDOM(theme: ThemeId) {
    const html = document.documentElement
    // Remove all theme classes
    html.classList.remove('dark', 'theme-jade', 'theme-amber', 'theme-ruby', 'theme-sapphire')

    if (theme === 'dark') {
        html.classList.add('dark')
    } else if (theme !== 'light') {
        html.classList.add(`theme-${theme}`)
    }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<ThemeId>('light')

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY) as ThemeId | null
        const initial = saved || 'light'
        setThemeState(initial)
        applyThemeToDOM(initial)
    }, [])

    const setTheme = useCallback((t: ThemeId) => {
        setThemeState(t)
        localStorage.setItem(STORAGE_KEY, t)
        applyThemeToDOM(t)
    }, [])

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const ctx = useContext(ThemeContext)
    if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
    return ctx
}
