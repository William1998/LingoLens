"use client"

import { Star, Search, X, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"
import { useI18n } from "@/contexts/i18n-context"
import { useState, useEffect } from "react"

interface HeaderProps {
    onFavoritesClick?: () => void
    onHomeClick?: () => void
    showSearch?: boolean
    searchQuery?: string
    onSearchChange?: (query: string) => void
}

export function Header({ onFavoritesClick, onHomeClick, showSearch, searchQuery = '', onSearchChange }: HeaderProps = {}) {
    const { t } = useI18n()
    const [dailyMinutes, setDailyMinutes] = useState(0)
    const dailyGoal = 30 // 30 minutes daily goal

    // Load daily minutes from localStorage
    useEffect(() => {
        const updateDailyMinutes = () => {
            const stored = localStorage.getItem('lingoLens_dailyMinutes')
            if (stored) {
                const data = JSON.parse(stored)
                const today = new Date().toDateString()
                if (data.date === today) {
                    setDailyMinutes(data.minutes)
                } else {
                    setDailyMinutes(0)
                }
            }
        }

        updateDailyMinutes()

        // Listen for storage updates
        window.addEventListener('storage', updateDailyMinutes)
        return () => window.removeEventListener('storage', updateDailyMinutes)
    }, [])

    return (
        <header className="border-b border-border bg-background px-8 py-6">
            <div className="flex items-center justify-between gap-4">
                <button
                    onClick={onHomeClick}
                    className={`font-serif text-3xl font-bold tracking-tight text-foreground ${onHomeClick ? 'hover:text-primary transition-colors cursor-pointer' : ''
                        }`}
                >
                    {t("header.title")}
                </button>

                {/* Search Bar (only on library page) */}
                {showSearch && onSearchChange && (
                    <div className="flex-1 max-w-2xl mx-8">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search videos by title or category..."
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                                className="w-full pl-12 pr-12 py-3 rounded-xl border border-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => onSearchChange('')}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-3">
                    {/* Daily Goal Tracker */}
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 border border-border">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">
                            {dailyMinutes}/{dailyGoal} min
                        </span>
                    </div>

                    <LanguageToggle />
                    <ThemeToggle />
                    {onFavoritesClick && (
                        <Button
                            variant="default"
                            size="default"
                            className="group relative overflow-hidden"
                            onClick={onFavoritesClick}
                        >
                            <Star className="mr-2 h-4 w-4 transition-transform group-hover:scale-110" />
                            {t("favorites.viewFavorites")}
                        </Button>
                    )}
                </div>
            </div>
        </header>
    )
}
