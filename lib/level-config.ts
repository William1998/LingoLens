export const LEVEL_CONFIG = [
    { level: 1, title: 'Beginner', icon: '🌱', xpRequired: 0 },
    { level: 2, title: 'Learner', icon: '🌿', xpRequired: 100 },
    { level: 3, title: 'Explorer', icon: '🍃', xpRequired: 250 },
    { level: 4, title: 'Adventurer', icon: '🌳', xpRequired: 500 },
    { level: 5, title: 'Scholar', icon: '📚', xpRequired: 1000 },
    { level: 6, title: 'Expert', icon: '🎓', xpRequired: 2000 },
    { level: 7, title: 'Master', icon: '🧙', xpRequired: 3500 },
    { level: 8, title: 'Sage', icon: '⭐', xpRequired: 5500 },
    { level: 9, title: 'Legend', icon: '🏆', xpRequired: 8000 },
    { level: 10, title: 'Grandmaster', icon: '👑', xpRequired: 12000 }
] as const

export const XP_REWARDS = {
    watchMinute: 10,           // 10 XP per minute watched
    completeVideo: 50,         // Finish a full video (>90% watched)
    learnVocabulary: 5,        // Per word added to favorites
    reviewSentence: 3,         // Repeat sentence in loop mode
    achieveDailyGoal: 100,     // Meet daily goal
    maintainStreak: 20,        // Per day streak
    flashcardCorrect: 5,       // Correct flashcard answer
    flashcardSessionComplete: 50 // Complete 20+ cards
} as const

export function getLevelInfo(xp: number) {
    // Find current level based on XP
    const currentLevelConfig = [...LEVEL_CONFIG].reverse().find(l => xp >= l.xpRequired) || LEVEL_CONFIG[0]
    const currentLevelIndex = LEVEL_CONFIG.findIndex(l => l.level === currentLevelConfig.level)
    const nextLevelConfig = LEVEL_CONFIG[currentLevelIndex + 1] || currentLevelConfig

    return {
        level: currentLevelConfig.level,
        title: currentLevelConfig.title,
        icon: currentLevelConfig.icon,
        xpRequired: currentLevelConfig.xpRequired,
        nextLevelXp: nextLevelConfig.xpRequired,
        progressToNext: xp - currentLevelConfig.xpRequired,
        xpNeeded: nextLevelConfig.xpRequired - xp
    }
}

export function calculateXPForTime(minutes: number): number {
    // Don't floor immediately - allow fractional XP to accumulate
    // The UI can round for display, but storage should keep precision
    return minutes * XP_REWARDS.watchMinute
}
