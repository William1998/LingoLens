'use client'

import { useState, useEffect, useCallback } from 'react'

// Futureproof: This interface can easily map to database schema
// When we add user auth, this becomes a user_preferences table entry
export type RepeatMode = 'none' | 'video' | 'sentence'

export interface RepeatState {
    mode: RepeatMode
    currentSentenceIndex: number | null
    videoId: string // Track which video the setting applies to
}

interface UseRepeatModeReturn {
    repeatMode: RepeatMode
    currentSentenceIndex: number | null
    setRepeatMode: (mode: RepeatMode) => void
    setCurrentSentenceIndex: (index: number | null) => void
    isVideoLoop: boolean
    isSentenceLoop: boolean
    resetRepeatMode: () => void
}

const STORAGE_KEY = 'lingolens-repeat-mode'

/**
 * Custom hook for managing video repeat modes
 * Supports: none (single play), video loop, sentence loop
 * 
 * Futureproof Design:
 * - Data structure maps directly to future backend schema
 * - videoId field ready for multi-user environment
 * - Easy migration path: localStorage → API calls
 */
export function useRepeatMode(videoId: string): UseRepeatModeReturn {
    const [repeatState, setRepeatState] = useState<RepeatState>({
        mode: 'none',
        currentSentenceIndex: null,
        videoId
    })

    // Load saved repeat mode from localStorage on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            if (saved) {
                const parsed: RepeatState = JSON.parse(saved)

                // Only restore if it's for the same video
                if (parsed.videoId === videoId) {
                    setRepeatState(parsed)
                }
            }
        } catch (error) {
            console.error('Failed to load repeat mode:', error)
        }
    }, [videoId])

    // Save to localStorage whenever state changes
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(repeatState))
        } catch (error) {
            console.error('Failed to save repeat mode:', error)
        }
    }, [repeatState])

    const setRepeatMode = useCallback((mode: RepeatMode) => {
        setRepeatState(prev => ({
            ...prev,
            mode,
            // Reset sentence index when changing modes
            currentSentenceIndex: mode === 'sentence' ? prev.currentSentenceIndex : null
        }))
    }, [])

    const setCurrentSentenceIndex = useCallback((index: number | null) => {
        setRepeatState(prev => ({
            ...prev,
            currentSentenceIndex: index
        }))
    }, [])

    const resetRepeatMode = useCallback(() => {
        setRepeatState({
            mode: 'none',
            currentSentenceIndex: null,
            videoId
        })
    }, [videoId])

    return {
        repeatMode: repeatState.mode,
        currentSentenceIndex: repeatState.currentSentenceIndex,
        setRepeatMode,
        setCurrentSentenceIndex,
        isVideoLoop: repeatState.mode === 'video',
        isSentenceLoop: repeatState.mode === 'sentence',
        resetRepeatMode
    }
}

// Futureproof: Migration helper for when we move to backend
export interface RepeatModeDTO {
    userId?: string // Will be populated when auth is added
    videoId: string
    mode: RepeatMode
    currentSentenceIndex: number | null
    updatedAt: string
}

/**
 * Convert localStorage state to backend DTO format
 * This makes migration easier when we add authentication
 */
export function toRepeatModeDTO(state: RepeatState, userId?: string): RepeatModeDTO {
    return {
        userId,
        videoId: state.videoId,
        mode: state.mode,
        currentSentenceIndex: state.currentSentenceIndex,
        updatedAt: new Date().toISOString()
    }
}
