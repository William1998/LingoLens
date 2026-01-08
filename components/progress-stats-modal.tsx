"use client"

import { useState } from "react"
import { X, TrendingUp, Target, Flame, Award, Calendar } from "lucide-react"
import { useUserProgress } from "@/hooks/use-user-progress"
import { getLevelInfo } from "@/lib/level-config"
import { XPProgressBar } from "./xp-progress-bar"
import { LevelsModal } from "./levels-modal"
import { CalendarView } from "./calendar-view"
import { DailyGoalSelector } from "./daily-goal-selector"

interface ProgressStatsModalProps {
    isOpen: boolean
    onClose: () => void
}

export function ProgressStatsModal({ isOpen, onClose }: ProgressStatsModalProps) {
    const { progress, todayProgress, levelInfo, dailyGoal, setDailyGoal } = useUserProgress()
    const [showLevelsModal, setShowLevelsModal] = useState(false)
    const [activeTab, setActiveTab] = useState<'stats' | 'calendar'>('stats')

    if (!isOpen) return null

    // Get the NEXT level info (not current level)
    const nextLevelInfo = getLevelInfo(levelInfo.nextLevelXp)
    // Calculate XP needed to reach next level
    const xpToNextLevel = Math.round(levelInfo.nextLevelXp - progress.experiencePoints)
    const todayXPFromWatch = Math.floor(todayProgress.minutesWatched * 10)
    const todayXPFromCompletion = todayProgress.videosCompleted.length * 50
    const todayTotalXP = todayXPFromWatch + todayXPFromCompletion

    const progressPercent = Math.min((todayProgress.minutesWatched / dailyGoal) * 100, 100)
    const goalMet = todayProgress.minutesWatched >= dailyGoal

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-background border border-border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col m-4">
                {/* Header */}
                <div className="bg-background border-b border-border px-6 py-4 flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Your Progress</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                        aria-label="Close modal"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-border bg-muted/30">
                    <button
                        onClick={() => setActiveTab('stats')}
                        className={`flex-1 px-6 py-3 font-medium transition-colors flex items-center justify-center gap-2 ${activeTab === 'stats'
                            ? 'bg-background text-foreground border-b-2 border-primary'
                            : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                            }`}
                    >
                        <Target className="w-4 h-4" />
                        Stats
                    </button>
                    <button
                        onClick={() => setActiveTab('calendar')}
                        className={`flex-1 px-6 py-3 font-medium transition-colors flex items-center justify-center gap-2 ${activeTab === 'calendar'
                            ? 'bg-background text-foreground border-b-2 border-primary'
                            : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                            }`}
                    >
                        <Calendar className="w-4 h-4" />
                        Calendar
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto">
                    {activeTab === 'stats' ? (
                        <div className="p-6 space-y-6">
                            {/* Current Level */}
                            <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-6 border border-primary/20">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="text-6xl">{levelInfo.icon}</div>
                                    <div>
                                        <h3 className="text-3xl font-bold">Level {levelInfo.level}</h3>
                                        <p className="text-xl text-muted-foreground">{levelInfo.title}</p>
                                    </div>
                                </div>
                                <XPProgressBar xp={progress.experiencePoints} />
                            </div>

                            {/* Today's Progress */}
                            <div className="bg-muted/50 rounded-xl p-6 border border-border">
                                <div className="flex items-center gap-2 mb-4">
                                    <Target className="w-5 h-5 text-primary" />
                                    <h3 className="text-xl font-semibold">Today's Progress</h3>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    {/* Watch Time */}
                                    <div className="bg-background rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm text-muted-foreground">Watch Time</span>
                                            <div className="flex items-center gap-2">
                                                {goalMet && <span className="text-xs bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded-full">Goal Met! 🎉</span>}
                                                <button
                                                    onClick={() => {
                                                        const newGoal = prompt('Set daily goal (minutes):', dailyGoal.toString())
                                                        if (newGoal) {
                                                            const goal = parseInt(newGoal)
                                                            if (!isNaN(goal) && goal > 0 && goal <= 1440) {
                                                                setDailyGoal(goal)
                                                            } else {
                                                                alert('Please enter a valid number of minutes (1-1440)')
                                                            }
                                                        }
                                                    }}
                                                    className="text-xs text-primary hover:underline cursor-pointer"
                                                >
                                                    Change
                                                </button>
                                            </div>
                                        </div>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-3xl font-bold">{Math.floor(todayProgress.minutesWatched)}</span>
                                            <span className="text-muted-foreground">/ {dailyGoal} min</span>
                                        </div>
                                        {/* Progress bar */}
                                        <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all duration-500"
                                                style={{ width: `${Math.min(progressPercent, 100)}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Videos Completed */}
                                    <div className="bg-background rounded-lg p-4">
                                        <span className="text-sm text-muted-foreground">Videos Completed</span>
                                        <div className="text-3xl font-bold mt-2">{todayProgress.videosCompleted.length}</div>
                                    </div>
                                </div>

                                {/* Today's XP Breakdown */}
                                <div className="bg-background rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-sm font-semibold">Today's XP Earned</span>
                                        <span className="text-2xl font-bold text-primary">{Math.round(todayTotalXP)} XP</span>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>Watch time ({Math.floor(todayProgress.minutesWatched)} min × 10 XP)</span>
                                            <span>{Math.round(todayXPFromWatch)} XP</span>
                                        </div>
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>Video completions ({todayProgress.videosCompleted.length} × 50 XP)</span>
                                            <span>{Math.round(todayXPFromCompletion)} XP</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Overall Statistics */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-muted/50 rounded-xl p-4 border border-border">
                                    <div className="flex items-center gap-2 mb-2">
                                        <TrendingUp className="w-4 h-4 text-primary" />
                                        <span className="text-sm text-muted-foreground">Total Watch Time</span>
                                    </div>
                                    <div className="text-2xl font-bold">{Math.floor(progress.totalMinutesWatched)} min</div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                        {(progress.totalMinutesWatched / 60).toFixed(1)} hours
                                    </div>
                                </div>

                                <div className="bg-muted/50 rounded-xl p-4 border border-border">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Flame className="w-4 h-4 text-orange-500" />
                                        <span className="text-sm text-muted-foreground">Current Streak</span>
                                    </div>
                                    <div className="text-2xl font-bold">{progress.currentStreak} days</div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                        Best: {progress.longestStreak} days
                                    </div>
                                </div>
                            </div>

                            {/* Next Level Preview */}
                            <div className="bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl p-6 border border-border">
                                <div className="flex items-center gap-2 mb-3">
                                    <Award className="w-5 h-5 text-primary" />
                                    <h3 className="text-lg font-semibold">Next Level</h3>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-5xl">{nextLevelInfo.icon}</div>
                                    <div className="flex-1">
                                        <p className="text-xl font-bold">Level {nextLevelInfo.level}</p>
                                        <p className="text-muted-foreground">{nextLevelInfo.title}</p>
                                        <p className="text-sm text-primary mt-2">
                                            {xpToNextLevel > 0
                                                ? `${xpToNextLevel} XP to go!`
                                                : "You're at max level! 🎉"
                                            }
                                        </p>
                                    </div>
                                </div>
                                {xpToNextLevel > 0 && (
                                    <p className="mt-4 text-sm text-muted-foreground italic">
                                        Keep watching! You're making great progress 🚀
                                    </p>
                                )}

                                {/* View All Levels Button */}
                                <button
                                    onClick={() => setShowLevelsModal(true)}
                                    className="mt-4 w-full py-2 px-4 rounded-lg border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary font-medium transition-colors"
                                >
                                    View All Levels
                                </button>
                            </div>
                        </div>
                    ) : (
                        <CalendarView />
                    )}
                </div>

                {/* Levels Modal */}
                <LevelsModal isOpen={showLevelsModal} onClose={() => setShowLevelsModal(false)} />
            </div>
        </div >
    )
}
