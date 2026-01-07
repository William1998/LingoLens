'use client'

import { getLevelInfo } from '@/lib/level-config'

interface LevelBadgeProps {
    xp: number
    size?: 'sm' | 'md' | 'lg'
    showTitle?: boolean
}

export function LevelBadge({ xp, size = 'md', showTitle = true }: LevelBadgeProps) {
    const levelInfo = getLevelInfo(xp)

    const sizeClasses = {
        sm: 'text-2xl',
        md: 'text-4xl',
        lg: 'text-6xl'
    }

    const containerSizes = {
        sm: 'w-12 h-12',
        md: 'w-16 h-16',
        lg: 'w-24 h-24'
    }

    return (
        <div className="flex flex-col items-center gap-2">
            <div className={`
                ${containerSizes[size]}
                rounded-full
                bg-gradient-to-br from-primary/20 to-primary/10
                border-2 border-primary/30
                flex items-center justify-center
                relative
                overflow-hidden
                shadow-lg
            `}>
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent animate-pulse" />

                {/* Icon */}
                <span className={`${sizeClasses[size]} relative z-10`}>
                    {levelInfo.icon}
                </span>
            </div>

            {showTitle && (
                <div className="text-center">
                    <div className="text-sm font-semibold">
                        Level {levelInfo.level}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {levelInfo.title}
                    </div>
                </div>
            )}
        </div>
    )
}
