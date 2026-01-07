export interface DailyProgress {
    date: string // ISO date (YYYY-MM-DD)
    minutesWatched: number
    videosCompleted: string[] // video file IDs
    vocabularyLearned: number
    sentencesReviewed: number
}

export interface UserProgress {
    userId: string // For future multi-user support
    dailyHistory: Record<string, DailyProgress>
    currentStreak: number
    longestStreak: number
    totalMinutesWatched: number
    level: number
    experiencePoints: number
}

export interface XPReward {
    type: 'watch' | 'complete' | 'vocabulary' | 'sentence' | 'goal' | 'streak' | 'flashcard'
    amount: number
    description: string
}

export interface LevelInfo {
    level: number
    title: string
    icon: string
    xpRequired: number
    nextLevelXp: number
}
