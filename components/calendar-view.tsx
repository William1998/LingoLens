"use client"

import { useMemo } from "react"
import { useUserProgress } from "@/hooks/use-user-progress"
import type { DailyProgress } from "@/types/user-progress"
import { ChevronLeft, ChevronRight, Flame, Trophy } from "lucide-react"
import { useState } from "react"
import { useI18n } from "@/contexts/i18n-context"

export function CalendarView() {
    const { t } = useI18n()
    const { progress, dailyGoal } = useUserProgress()
    const [currentDate, setCurrentDate] = useState(new Date())

    // Get month data
    const monthData = useMemo(() => {
        const year = currentDate.getFullYear()
        const month = currentDate.getMonth()

        const firstDay = new Date(year, month, 1)
        const lastDay = new Date(year, month + 1, 0)
        const daysInMonth = lastDay.getDate()
        const startingDayOfWeek = firstDay.getDay() // 0 = Sunday

        return {
            year,
            month,
            daysInMonth,
            startingDayOfWeek,
            monthName: firstDay.toLocaleString('default', { month: 'long' })
        }
    }, [currentDate])

    // Navigate months
    const previousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
    }

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
    }

    // Get progress for a specific date
    const getProgressForDate = (day: number): DailyProgress | null => {
        const dateKey = `${monthData.year}-${String(monthData.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
        return progress.dailyHistory[dateKey] || null
    }

    // Get color class based on minutes watched
    const getColorClass = (minutes: number): string => {
        if (minutes === 0) return 'bg-muted text-muted-foreground'
        if (minutes < 15) return 'bg-blue-200 dark:bg-blue-900 text-blue-900 dark:text-blue-200'
        if (minutes < 30) return 'bg-blue-400 dark:bg-blue-700 text-white'
        if (minutes < 60) return 'bg-blue-600 dark:bg-blue-500 text-white'
        return 'bg-green-600 dark:bg-green-500 text-white' // 60+
    }

    // Check if date is today
    const isToday = (day: number): boolean => {
        const today = new Date()
        return (
            day === today.getDate() &&
            monthData.month === today.getMonth() &&
            monthData.year === today.getFullYear()
        )
    }

    // Check if date is in the future
    const isFuture = (day: number): boolean => {
        const today = new Date()
        const checkDate = new Date(monthData.year, monthData.month, day)
        return checkDate > today
    }

    // Generate calendar grid
    const calendarDays = []

    // Empty cells for days before month starts
    for (let i = 0; i < monthData.startingDayOfWeek; i++) {
        calendarDays.push(<div key={`empty-${i}`} className="aspect-square" />)
    }

    // Days of the month
    for (let day = 1; day <= monthData.daysInMonth; day++) {
        const dayProgress = getProgressForDate(day)
        const minutes = dayProgress?.minutesWatched || 0
        const colorClass = getColorClass(minutes)
        const isCurrentDay = isToday(day)
        const isFutureDay = isFuture(day)

        calendarDays.push(
            <div
                key={day}
                className={`
                    aspect-square p-1 flex flex-col items-center justify-center rounded-lg
                    transition-all cursor-pointer group relative
                    ${colorClass}
                    ${isCurrentDay ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}
                    ${isFutureDay ? 'opacity-40 cursor-default' : 'hover:scale-105'}
                `}
                title={isFutureDay ? 'Future date' : `${Math.round(minutes)} min watched`}
            >
                <span className={`text-sm font-medium ${isCurrentDay ? 'font-bold' : ''}`}>
                    {day}
                </span>
                {minutes > 0 && !isFutureDay && (
                    <span className="text-xs opacity-80">
                        {Math.round(minutes)}m
                    </span>
                )}

                {/* Tooltip on hover */}
                {!isFutureDay && (
                    <div className="absolute bottom-full mb-2 hidden group-hover:block z-10 pointer-events-none">
                        <div className="bg-popover text-popover-foreground text-xs rounded-lg shadow-lg p-2 whitespace-nowrap border border-border">
                            <div className="font-semibold">{monthData.monthName} {day}, {monthData.year}</div>
                            <div>{Math.round(minutes)} minutes watched</div>
                            {dayProgress && (
                                <>
                                    <div>{dayProgress.videosCompleted.length} videos completed</div>
                                    {minutes >= dailyGoal && (
                                        <div className="text-green-500 flex items-center gap-1 mt-1">
                                            <Trophy size={12} /> Goal achieved!
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full p-6 space-y-6">
            {/* Header with stats */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold">{t('calendar.title')}</h1>
                    <p className="text-sm text-muted-foreground">{t('calendar.subtitle')}</p>
                </div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                        <Flame className="text-orange-500" size={20} />
                        <div>
                            <div className="text-xs text-muted-foreground">{t('calendar.currentStreak')}</div>
                            <div className="text-lg font-bold">{progress.currentStreak} {t('calendar.days')}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                        <Trophy className="text-yellow-600 dark:text-yellow-500" size={20} />
                        <div>
                            <div className="text-xs text-muted-foreground">{t('calendar.bestStreak')}</div>
                            <div className="text-lg font-bold">{progress.longestStreak} {t('calendar.days')}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Calendar month navigation */}
            <div className="flex items-center justify-between">
                <button
                    onClick={previousMonth}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                    <ChevronLeft size={20} />
                </button>
                <h2 className="text-xl font-semibold">
                    {monthData.monthName} {monthData.year}
                </h2>
                <button
                    onClick={nextMonth}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                    <ChevronRight size={20} />
                </button>
            </div>

            {/* Day labels */}
            <div className="grid grid-cols-7 gap-2 text-center">
                {[t('calendar.weekdays.sun'), t('calendar.weekdays.mon'), t('calendar.weekdays.tue'), t('calendar.weekdays.wed'), t('calendar.weekdays.thu'), t('calendar.weekdays.fri'), t('calendar.weekdays.sat')].map(day => (
                    <div key={day} className="text-sm font-medium text-muted-foreground">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-2 flex-1">
                {calendarDays}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-border">
                <span className="text-sm text-muted-foreground">{t('calendar.minutesWatched')}</span>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-muted" />
                    <span className="text-xs">0</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-blue-200 dark:bg-blue-900" />
                    <span className="text-xs">1-14</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-blue-400 dark:bg-blue-700" />
                    <span className="text-xs">15-29</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-blue-600 dark:bg-blue-500" />
                    <span className="text-xs">30-59</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-green-600 dark:bg-green-500" />
                    <span className="text-xs">60+</span>
                </div>
            </div>
        </div>
    )
}
