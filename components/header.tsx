"use client"

import { useState } from "react"
import { Star, Search, X, Settings } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"
import { useI18n } from "@/contexts/i18n-context"
import { useUserProgress } from "@/hooks/use-user-progress"
import { LevelBadge } from "./level-badge"
import { ProgressStatsModal } from "./progress-stats-modal"

interface HeaderProps {
    onFavoritesClick?: () => void
    onHomeClick?: () => void
    showSearch?: boolean
    searchQuery?: string
    onSearchChange?: (query: string) => void
}

export function Header({ onFavoritesClick, onHomeClick, showSearch, searchQuery = '', onSearchChange }: HeaderProps = {}) {
    const { t } = useI18n()
    const { progress, todayProgress, levelInfo, dailyGoal } = useUserProgress()
    const [showProgressModal, setShowProgressModal] = useState(false)

    const progressPercent = Math.min((todayProgress.minutesWatched / dailyGoal) * 100, 100)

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
                    {/* Level Badge with Daily Goal Progress - Clickable */}
                    <button
                        onClick={() => setShowProgressModal(true)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50 border border-border hover:bg-muted/70 hover:scale-105 transition-all cursor-pointer active:scale-100"
                        aria-label="View detailed progress statistics"
                        title="Click to view detailed stats"
                    >
                        {/* Circular progress */}
                        <div className="relative w-10 h-10">
                            <svg className="w-full h-full -rotate-90">
                                {/* Background circle */}
                                <circle
                                    cx="20"
                                    cy="20"
                                    r="16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    className="text-muted"
                                />
                                {/* Progress circle */}
                                <circle
                                    cx="20"
                                    cy="20"
                                    r="16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    strokeDasharray={`${2 * Math.PI * 16}`}
                                    strokeDashoffset={`${2 * Math.PI * 16 * (1 - progressPercent / 100)}`}
                                    className="text-primary transition-all duration-500"
                                    strokeLinecap="round"
                                />
                            </svg>
                            {/* Level icon in center */}
                            <div className="absolute inset-0 flex items-center justify-center text-lg">
                                {levelInfo.icon}
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="flex flex-col">
                            <span className="text-xs font-semibold">
                                Level {levelInfo.level}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {Math.floor(todayProgress.minutesWatched)}/{dailyGoal} min
                            </span>
                        </div>
                    </button>

                    <LanguageToggle />
                    <ThemeToggle />
                    <Link
                        href="/settings"
                        className="rounded-md p-2 transition-colors hover:bg-secondary text-muted-foreground hover:text-foreground"
                        aria-label="Settings"
                        title="Settings · 设置"
                    >
                        <Settings className="h-5 w-5" />
                    </Link>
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

            {/* Progress Stats Modal */}
            <ProgressStatsModal
                isOpen={showProgressModal}
                onClose={() => setShowProgressModal(false)}
            />
        </header>
    )
}
