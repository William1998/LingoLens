'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

export interface UserPreferences {
    theme: string
    difficulty: string
    dailyGoal: number
    interestedCategories: string[]
    onboardingCompleted: boolean
}

const DEFAULT: UserPreferences = {
    theme: 'light',
    difficulty: 'intermediate',
    dailyGoal: 30,
    interestedCategories: [],
    onboardingCompleted: false,
}

export function useUserPreferences() {
    const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT)
    const [isLoaded, setIsLoaded] = useState(false)
    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch('/api/user/preferences')
                if (res.ok) {
                    const data = await res.json()
                    setPreferences(data)
                }
            } catch {
                // Use defaults
            }
            setIsLoaded(true)
        }
        load()
    }, [])

    const updatePreferences = useCallback((partial: Partial<UserPreferences>) => {
        setPreferences(prev => {
            const next = { ...prev, ...partial }

            // Debounced save to API
            if (saveTimer.current) clearTimeout(saveTimer.current)
            saveTimer.current = setTimeout(async () => {
                try {
                    await fetch('/api/user/preferences', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(partial),
                    })
                } catch { /* silent */ }
            }, 500)

            return next
        })
    }, [])

    return { preferences, updatePreferences, isLoaded }
}
