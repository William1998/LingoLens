"use client"

import { useState } from "react"
import { Target } from "lucide-react"
import { useUserProgress } from "@/hooks/use-user-progress"

const DAILY_GOAL_OPTIONS = [15, 30, 45, 60] as const

export function DailyGoalSelector() {
    const { dailyGoal, setDailyGoal } = useUserProgress()
    const [isEditing, setIsEditing] = useState(false)

    return (
        <div className="bg-muted/50 rounded-xl p-4 border border-border">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold">Daily Goal</span>
                </div>
                {!isEditing && (
                    <button
                        onClick={() => setIsEditing(true)}
                        className="text-xs text-primary hover:underline"
                    >
                        Change
                    </button>
                )}
            </div>

            {isEditing ? (
                <div className="space-y-3">
                    <p className="text-xs text-muted-foreground">
                        Choose your daily watch time goal:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                        {DAILY_GOAL_OPTIONS.map((goal) => (
                            <button
                                key={goal}
                                onClick={() => {
                                    setDailyGoal(goal)
                                    setIsEditing(false)
                                }}
                                className={`
                                    px-4 py-2 rounded-lg font-medium transition-all
                                    ${dailyGoal === goal
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-background hover:bg-muted border border-border'
                                    }
                                `}
                            >
                                {goal} min
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={() => setIsEditing(false)}
                        className="w-full text-xs text-muted-foreground hover:text-foreground"
                    >
                        Cancel
                    </button>
                </div>
            ) : (
                <div className="text-center">
                    <div className="text-3xl font-bold">{dailyGoal}</div>
                    <div className="text-sm text-muted-foreground">minutes per day</div>
                </div>
            )}
        </div>
    )
}
