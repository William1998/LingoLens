"use client"

import { X } from "lucide-react"
import { LEVEL_CONFIG } from "@/lib/level-config"
import { useUserProgress } from "@/hooks/use-user-progress"

interface LevelsModalProps {
    isOpen: boolean
    onClose: () => void
}

export function LevelsModal({ isOpen, onClose }: LevelsModalProps) {
    const { progress } = useUserProgress()

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-background border border-border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto m-4">
                {/* Header */}
                <div className="sticky top-0 bg-background border-b border-border px-6 py-4 flex items-center justify-between">
                    <h2 className="text-2xl font-bold">All Levels</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                        aria-label="Close modal"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <p className="text-sm text-muted-foreground mb-6">
                        Progress through 10 levels by watching videos and earning XP. Each level unlocks as you reach the required experience points!
                    </p>

                    {/* Levels Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {LEVEL_CONFIG.map((levelConfig) => {
                            const isCurrentLevel = levelConfig.level === progress.level
                            const isUnlocked = progress.experiencePoints >= levelConfig.xpRequired
                            const isNextLevel = levelConfig.level === progress.level + 1

                            return (
                                <div
                                    key={levelConfig.level}
                                    className={`
                                        relative rounded-xl p-5 border-2 transition-all
                                        ${isCurrentLevel
                                            ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20'
                                            : isUnlocked
                                                ? 'border-green-500/50 bg-green-500/5'
                                                : isNextLevel
                                                    ? 'border-orange-500/50 bg-orange-500/5'
                                                    : 'border-border bg-muted/30'
                                        }
                                    `}
                                >
                                    {/* Current Level Badge */}
                                    {isCurrentLevel && (
                                        <div className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full">
                                            CURRENT
                                        </div>
                                    )}

                                    {/* Next Level Badge */}
                                    {isNextLevel && !isCurrentLevel && (
                                        <div className="absolute top-3 right-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                            NEXT
                                        </div>
                                    )}

                                    <div className="flex items-center gap-4">
                                        <div className="text-5xl">{levelConfig.icon}</div>
                                        <div className="flex-1">
                                            <div className="flex items-baseline gap-2">
                                                <h3 className="text-2xl font-bold">Level {levelConfig.level}</h3>
                                                {isUnlocked && !isCurrentLevel && (
                                                    <span className="text-green-500 text-sm">✓</span>
                                                )}
                                            </div>
                                            <p className="text-muted-foreground font-medium">{levelConfig.title}</p>
                                            <p className="text-sm text-muted-foreground mt-2">
                                                {levelConfig.xpRequired === 0
                                                    ? 'Starting level'
                                                    : `${levelConfig.xpRequired.toLocaleString()} XP required`
                                                }
                                            </p>

                                            {/* Progress for current level */}
                                            {isCurrentLevel && (
                                                <div className="mt-3">
                                                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                                        <span>{Math.floor(progress.experiencePoints)} XP</span>
                                                        <span>
                                                            {levelConfig.level < LEVEL_CONFIG.length
                                                                ? `${LEVEL_CONFIG[levelConfig.level as 0]?.xpRequired.toLocaleString()} XP`
                                                                : 'MAX'
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-primary transition-all"
                                                            style={{
                                                                width: `${levelConfig.level < LEVEL_CONFIG.length
                                                                    ? Math.min(
                                                                        ((progress.experiencePoints - levelConfig.xpRequired) /
                                                                            ((LEVEL_CONFIG[levelConfig.level as 0]?.xpRequired ?? 0) - levelConfig.xpRequired)) * 100,
                                                                        100
                                                                    )
                                                                    : 100
                                                                    }%`
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
}
