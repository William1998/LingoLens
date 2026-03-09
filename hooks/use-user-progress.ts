'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { UserProgress, DailyProgress, XPReward } from '@/types/user-progress'
import { getLevelInfo, calculateXPForTime, XP_REWARDS } from '@/lib/level-config'

const LOCAL_KEY = 'lingoLens_userProgress'
const GOAL_KEY = 'lingoLens_dailyGoal'
const DEFAULT_DAILY_GOAL = 30

const DEFAULT_PROGRESS: UserProgress = {
    userId: 'default',
    dailyHistory: {},
    currentStreak: 0,
    longestStreak: 0,
    totalMinutesWatched: 0,
    level: 1,
    experiencePoints: 0,
}

async function fetchProgress(): Promise<UserProgress | null> {
    try {
        const res = await fetch('/api/user/progress')
        if (!res.ok) return null
        const data = await res.json()
        return Object.keys(data).length ? data : null
    } catch {
        return null
    }
}

async function saveProgressToApi(data: UserProgress): Promise<void> {
    try {
        await fetch('/api/user/progress', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        })
    } catch {
        // Fail silently — data is still saved locally
    }
}

export function useUserProgress() {
    const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS)
    const [dailyGoal, setDailyGoalState] = useState(DEFAULT_DAILY_GOAL)
    const [isLoaded, setIsLoaded] = useState(false)

    // Debounce API saves to avoid hammering on rapid XP updates
    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Load progress — API first, fall back to localStorage
    useEffect(() => {
        async function load() {
            const apiData = await fetchProgress()
            if (apiData) {
                setProgress(apiData)
                localStorage.setItem(LOCAL_KEY, JSON.stringify(apiData))
            } else {
                const stored = localStorage.getItem(LOCAL_KEY)
                if (stored) {
                    try { setProgress(JSON.parse(stored)) } catch { /* ignore */ }
                }
            }

            const goalStored = localStorage.getItem(GOAL_KEY)
            if (goalStored) setDailyGoalState(parseInt(goalStored, 10))

            setIsLoaded(true)
        }
        load()
    }, [])

    const saveProgress = useCallback((updater: UserProgress | ((prev: UserProgress) => UserProgress)) => {
        if (typeof updater === 'function') {
            setProgress(prev => {
                const next = updater(prev)
                localStorage.setItem(LOCAL_KEY, JSON.stringify(next))
                // Debounced API save
                if (saveTimer.current) clearTimeout(saveTimer.current)
                saveTimer.current = setTimeout(() => saveProgressToApi(next), 1000)
                return next
            })
        } else {
            setProgress(updater)
            localStorage.setItem(LOCAL_KEY, JSON.stringify(updater))
            if (saveTimer.current) clearTimeout(saveTimer.current)
            saveTimer.current = setTimeout(() => saveProgressToApi(updater), 1000)
        }
    }, [])

    const getTodayKey = () => new Date().toISOString().split('T')[0]

    const getTodayProgress = useCallback((): DailyProgress => {
        const today = getTodayKey()
        return progress.dailyHistory[today] || {
            date: today,
            minutesWatched: 0,
            videosCompleted: [],
            vocabularyLearned: 0,
            sentencesReviewed: 0,
        }
    }, [progress.dailyHistory])

    const addWatchTime = useCallback((minutes: number) => {
        const today = getTodayKey()
        let result: { xpEarned: number; leveledUp: boolean; newLevel: number; oldLevel: number } | undefined

        saveProgress(prev => {
            const todayProg = prev.dailyHistory[today] || {
                date: today, minutesWatched: 0, videosCompleted: [], vocabularyLearned: 0, sentencesReviewed: 0,
            }
            const xpEarned = calculateXPForTime(minutes)
            const newXP = prev.experiencePoints + xpEarned
            const oldLevel = getLevelInfo(prev.experiencePoints).level
            const newLevel = getLevelInfo(newXP).level

            result = { xpEarned, leveledUp: newLevel > oldLevel, newLevel, oldLevel }

            return {
                ...prev,
                dailyHistory: {
                    ...prev.dailyHistory,
                    [today]: { ...todayProg, minutesWatched: todayProg.minutesWatched + minutes },
                },
                totalMinutesWatched: prev.totalMinutesWatched + minutes,
                experiencePoints: newXP,
                level: newLevel,
            }
        })

        return result!
    }, [saveProgress])

    const completeVideo = useCallback((videoId: string) => {
        const today = getTodayKey()
        let result: { xpEarned: number; leveledUp: boolean; newLevel: number; oldLevel: number } | undefined

        saveProgress(prev => {
            const todayProg = prev.dailyHistory[today] || {
                date: today, minutesWatched: 0, videosCompleted: [], vocabularyLearned: 0, sentencesReviewed: 0,
            }
            if (todayProg.videosCompleted.includes(videoId)) return prev

            const xpEarned = XP_REWARDS.completeVideo
            const newXP = prev.experiencePoints + xpEarned
            const oldLevel = getLevelInfo(prev.experiencePoints).level
            const newLevel = getLevelInfo(newXP).level

            result = { xpEarned, leveledUp: newLevel > oldLevel, newLevel, oldLevel }

            return {
                ...prev,
                dailyHistory: {
                    ...prev.dailyHistory,
                    [today]: { ...todayProg, videosCompleted: [...todayProg.videosCompleted, videoId] },
                },
                experiencePoints: newXP,
                level: newLevel,
            }
        })

        return result
    }, [saveProgress])

    const awardXP = useCallback((reward: XPReward) => {
        let result: { xpEarned: number; leveledUp: boolean; newLevel: number; oldLevel: number } | undefined

        saveProgress(prev => {
            const newXP = prev.experiencePoints + reward.amount
            const oldLevel = getLevelInfo(prev.experiencePoints).level
            const newLevel = getLevelInfo(newXP).level

            result = { xpEarned: reward.amount, leveledUp: newLevel > oldLevel, newLevel, oldLevel }

            return { ...prev, experiencePoints: newXP, level: newLevel }
        })

        return result!
    }, [saveProgress])

    // Calculate streak
    useEffect(() => {
        if (!isLoaded) return

        const dates = Object.keys(progress.dailyHistory).sort().reverse()
        let streak = 0
        const today = getTodayKey()
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

        for (let i = 0; i < dates.length; i++) {
            const date = dates[i]
            const dayProg = progress.dailyHistory[date]
            if (dayProg.minutesWatched >= dailyGoal) {
                if (i === 0 && (date === today || date === yesterday)) {
                    streak++
                } else if (i > 0) {
                    const prev = dates[i - 1]
                    const diff = (new Date(prev).getTime() - new Date(date).getTime()) / 86400000
                    if (diff === 1) streak++
                    else break
                }
            } else break
        }

        if (streak !== progress.currentStreak || streak > progress.longestStreak) {
            saveProgress({ ...progress, currentStreak: streak, longestStreak: Math.max(streak, progress.longestStreak) })
        }
    }, [progress, dailyGoal, saveProgress, isLoaded])

    const setDailyGoal = useCallback((goal: number) => {
        setDailyGoalState(goal)
        localStorage.setItem(GOAL_KEY, goal.toString())
    }, [])

    return { progress, todayProgress: getTodayProgress(), levelInfo: getLevelInfo(progress.experiencePoints), dailyGoal, setDailyGoal, addWatchTime, completeVideo, awardXP }
}
