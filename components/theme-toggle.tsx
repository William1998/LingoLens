"use client"

import { useTheme, THEMES } from "@/contexts/theme-context"
import { Palette } from "lucide-react"
import { useState, useRef, useEffect } from "react"

export function ThemeToggle() {
    const { theme, setTheme } = useTheme()
    const [isOpen, setIsOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    // Close on outside click
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    const current = THEMES.find(t => t.id === theme) || THEMES[0]

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(v => !v)}
                className="rounded-md p-2 transition-colors hover:bg-secondary flex items-center gap-1.5"
                aria-label="Change theme"
                title={`Theme: ${current.label}`}
            >
                <span className="text-base">{current.emoji}</span>
                <Palette className="h-4 w-4 hidden sm:block" />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border shadow-xl z-50 py-1 overflow-hidden"
                style={{ backgroundColor: 'rgb(var(--background))' }}
            >
                    {THEMES.map(t => (
                        <button
                            key={t.id}
                            onClick={() => { setTheme(t.id); setIsOpen(false) }}
                            className={`
                                w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors
                                ${theme === t.id ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted'}
                            `}
                        >
                            <span
                                className="w-5 h-5 rounded-md border shadow-sm flex items-center justify-center text-xs"
                                style={{ backgroundColor: t.preview.bg, borderColor: t.preview.accent }}
                            >
                                {t.emoji}
                            </span>
                            <span>{t.label}</span>
                            <span className="text-muted-foreground text-xs ml-auto">{t.labelZh}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
