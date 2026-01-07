'use client'

import { useState, useEffect, useCallback } from 'react'
import type { UserProgress, DailyProgress, XPReward } from '@/types/user-progress'
import { getLevelInfo, calculateXPForTime, XP_REWARDS } from '@/lib/level-config'

const STORAGE_KEY = 'lingoLens_userProgress'
const DEFAULT_DAILY_GOAL = 30 // minutes

export function useUserProgress() {
    const [progress, setProgress] = useState<UserProgress>({
        userId: 'default',
        dailyHistory: {},
        currentStreak: 0,
        longestStreak: 0,
        totalMinutesWatched: 0,
        level: 1,
        experiencePoints: 0
    })

    const [dailyGoal, setDailyGoal] = useState(DEFAULT_DAILY_GOAL)

    // Load progress from localStorage
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
            try {
                const data = JSON.parse(stored)
                setProgress(data)
            } catch (error) {
                console.error('Failed to load user progress:', error)
            }
        }

        const goalStored = localStorage.getItem('lingoLens_dailyGoal')
        if (goalStored) {
            setDailyGoal(parseInt(goalStored, 10))
        }
    }, [])

    // Save progress to localStorage
    const saveProgress = useCallback((updater: UserProgress | ((prev: UserProgress) => UserProgress)) => {
        if (typeof updater === 'function') {
            // Use setProgress's functional form to get latest state
            setProgress((prev) => {
                const newProgress = updater(prev)
                localStorage.setItem(STORAGE_KEY, JSON.stringify(newProgress))
                return newProgress
            })
        } else {
            // Direct value update
            setProgress(updater)
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updater))
        }
    }, [])

    // Get today's date string
    const getTodayKey = () => new Date().toISOString().split('T')[0]

    // Get today's progress
    const getTodayProgress = useCallback((): DailyProgress => {
        const today = getTodayKey()
        return progress.dailyHistory[today] || {
            date: today,
            minutesWatched: 0,
            videosCompleted: [],
            vocabularyLearned: 0,
            sentencesReviewed: 0
        }
    }, [progress.dailyHistory])

    // Add watch time
    const addWatchTime = useCallback((minutes: number) => {
        const today = getTodayKey()

        let levelUpResult: { xpEarned: number, leveledUp: boolean, newLevel: number, oldLevel: number } | undefined

        saveProgress((prevProgress) => {
            const todayProgress = prevProgress.dailyHistory[today] || {
                date: today,
                minutesWatched: 0,
                videosCompleted: [],
                vocabularyLearned: 0,
                sentencesReviewed: 0
            }

            const xpEarned = calculateXPForTime(minutes)
            const newXP = prevProgress.experiencePoints + xpEarned
            const oldLevel = getLevelInfo(prevProgress.experiencePoints).level
            const newLevel = getLevelInfo(newXP).level

            // Store result for return value
            levelUpResult = {
                xpEarned,
                leveledUp: newLevel > oldLevel,
                newLevel: newLevel,
                oldLevel: oldLevel
            }

            return {
                ...prevProgress,
                dailyHistory: {
                    ...prevProgress.dailyHistory,
                    [today]: {
                        ...todayProgress,
                        minutesWatched: todayProgress.minutesWatched + minutes
                    }
                },
                totalMinutesWatched: prevProgress.totalMinutesWatched + minutes,
                experiencePoints: newXP,
                level: newLevel
            }
        })

        return levelUpResult!
    }, [saveProgress])

    // Mark video as completed
    const completeVideo = useCallback((videoId: string) => {
        const today = getTodayKey()

        let levelUpResult: { xpEarned: number, leveledUp: boolean, newLevel: number, oldLevel: number } | undefined

        saveProgress((prevProgress) => {
            const todayProgress = prevProgress.dailyHistory[today] || {
                date: today,
                minutesWatched: 0,
                videosCompleted: [],
                vocabularyLearned: 0,
                sentencesReviewed: 0
            }

            if (todayProgress.videosCompleted.includes(videoId)) {
                // Already completed today - no changes
                return prevProgress
            }

            const xpEarned = XP_REWARDS.completeVideo
            const newXP = prevProgress.experiencePoints + xpEarned
            const oldLevel = getLevelInfo(prevProgress.experiencePoints).level
            const newLevel = getLevelInfo(newXP).level

            // Store result for return value
            levelUpResult = {
                xpEarned,
                leveledUp: newLevel > oldLevel,
                newLevel: newLevel,
                oldLevel: oldLevel
            }

            return {
                ...prevProgress,
                dailyHistory: {
                    ...prevProgress.dailyHistory,
                    [today]: {
                        ...todayProgress,
                        videosCompleted: [...todayProgress.videosCompleted, videoId]
                    }
                },
                experiencePoints: newXP,
                level: newLevel
            }
        })

        return levelUpResult
    }, [saveProgress])

    // Award XP
    const awardXP = useCallback((reward: XPReward) => {
        let levelUpResult: { xpEarned: number, leveledUp: boolean, newLevel: number, oldLevel: number } | undefined

        saveProgress((prevProgress) => {
            const newXP = prevProgress.experiencePoints + reward.amount
            const oldLevel = getLevelInfo(prevProgress.experiencePoints).level
            const newLevel = getLevelInfo(newXP).level

            // Store result for return value
            levelUpResult = {
                xpEarned: reward.amount,
                leveledUp: newLevel > oldLevel,
                newLevel: newLevel,
                oldLevel: oldLevel
            }

            return {
                ...prevProgress,
                experiencePoints: newXP,
                level: newLevel
            }
        })

        return levelUpResult!
    }, [saveProgress])

    // Calculate streak
    useEffect(() => {
        const calculateStreak = () => {
            const dates = Object.keys(progress.dailyHistory).sort().reverse()
            let streak = 0
            const today = getTodayKey()
            const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

            for (let i = 0; i < dates.length; i++) {
                const date = dates[i]
                const dayProgress = progress.dailyHistory[date]

                if (dayProgress.minutesWatched >= dailyGoal) {
                    if (i === 0 && (date === today || date === yesterday)) {
                        streak++
                    } else if (i > 0) {
                        const prevDate = dates[i - 1]
                        const dayDiff = (new Date(prevDate).getTime() - new Date(date).getTime()) / 86400000
                        if (dayDiff === 1) {
                            streak++
                        } else {
                            break
                        }
                    }
                } else {
                    break
                }
            }

            if (streak !== progress.currentStreak || streak > progress.longestStreak) {
                saveProgress({
                    ...progress,
                    currentStreak: streak,
                    longestStreak: Math.max(streak, progress.longestStreak)
                })
            }
        }

        calculateStreak()
    }, [progress, dailyGoal, saveProgress])

    return {
        progress,
        todayProgress: getTodayProgress(),
        levelInfo: getLevelInfo(progress.experiencePoints),
        dailyGoal,
        setDailyGoal: (goal: number) => {
            setDailyGoal(goal)
            localStorage.setItem('lingoLens_dailyGoal', goal.toString())
        },
        addWatchTime,
        completeVideo,
        awardXP
    }
}
