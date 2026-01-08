'use client'

import { getLevelInfo } from '@/lib/level-config'

interface XPProgressBarProps {
    xp: number
    className?: string
}

export function XPProgressBar({ xp, className = '' }: XPProgressBarProps) {
    const levelInfo = getLevelInfo(xp)
    const progressPercent = (levelInfo.progressToNext / (levelInfo.nextLevelXp - levelInfo.xpRequired)) * 100

    return (
        <div className={`space-y-2 ${className}`}>
            {/* Level info */}
            <div className="flex items-center justify-between text-sm">
                <span className="font-medium">
                    Level {levelInfo.level} - {levelInfo.title}
                </span>
                <span className="text-muted-foreground">
                    {levelInfo.xpNeeded.toLocaleString()} XP to next level
                </span>
            </div>

            {/* Progress bar */}
            <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(progressPercent, 100)}%` }}
                >
                    {/* Shine effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                </div>
            </div>

            {/* XP numbers */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{Math.round(xp).toLocaleString()} XP</span>
                <span>{Math.round(levelInfo.nextLevelXp).toLocaleString()} XP</span>
            </div>
        </div>
    )
}
