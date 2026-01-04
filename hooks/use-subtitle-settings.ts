import { useState, useEffect } from 'react'

export interface SubtitleSettings {
    fontSize: number // 12-24px
    fontFamily: 'default' | 'serif' | 'sans-serif' | 'monospace'
    position: 'top' | 'center' | 'bottom'
}

const DEFAULT_SETTINGS: SubtitleSettings = {
    fontSize: 16,
    fontFamily: 'default',
    position: 'bottom'
}

const STORAGE_KEY = 'lingolens-subtitle-settings'

export function useSubtitleSettings() {
    const [settings, setSettings] = useState<SubtitleSettings>(DEFAULT_SETTINGS)
    const [isLoaded, setIsLoaded] = useState(false)

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY)
            if (stored) {
                const parsed = JSON.parse(stored) as SubtitleSettings
                setSettings(parsed)
            }
        } catch (error) {
            console.error('Failed to load subtitle settings:', error)
        } finally {
            setIsLoaded(true)
        }
    }, [])

    // Save to localStorage whenever settings change
    useEffect(() => {
        if (isLoaded) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
            } catch (error) {
                console.error('Failed to save subtitle settings:', error)
            }
        }
    }, [settings, isLoaded])

    const updateSettings = (partial: Partial<SubtitleSettings>) => {
        setSettings(prev => ({ ...prev, ...partial }))
    }

    const resetSettings = () => {
        setSettings(DEFAULT_SETTINGS)
    }

    return {
        settings,
        updateSettings,
        resetSettings,
        isLoaded
    }
}
