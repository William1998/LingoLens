'use client'

import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'lingoLens_flashcards'

export interface FlashcardReview {
    wordId: string
    easinessFactor: number  // 1.3 - 2.5
    interval: number        // days
    repetitions: number
    nextReview: string      // ISO date
    lastReviewed: string    // ISO date
    reviewHistory: ReviewRecord[]
}

export interface ReviewRecord {
    date: string
    quality: 0 | 1 | 2 | 3 | 4 | 5  // 0=fail, 5=perfect
    timeSpent: number  // seconds
}

export type ReviewQuality = 0 | 1 | 2 | 3 | 4 | 5

interface FlashcardsData {
    cards: Record<string, FlashcardReview>
}

export function useFlashcards() {
    const [flashcardsData, setFlashcardsData] = useState<FlashcardsData>({
        cards: {}
    })

    // Load from localStorage
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
            try {
                const data = JSON.parse(stored)
                setFlashcardsData(data)
            } catch (error) {
                console.error('Failed to load flashcards:', error)
            }
        }
    }, [])

    // Save to localStorage
    const saveFlashcards = useCallback((updater: FlashcardsData | ((prev: FlashcardsData) => FlashcardsData)) => {
        if (typeof updater === 'function') {
            setFlashcardsData((prev) => {
                const newData = updater(prev)
                localStorage.setItem(STORAGE_KEY, JSON.stringify(newData))
                return newData
            })
        } else {
            setFlashcardsData(updater)
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updater))
        }
    }, [])

    // Get today's date string
    const getTodayKey = () => new Date().toISOString().split('T')[0]

    // Get cards due for review
    const getDueCards = useCallback((wordIds: string[]): string[] => {
        const today = getTodayKey()
        return wordIds.filter(wordId => {
            const card = flashcardsData.cards[wordId]
            if (!card) return true // New cards are due
            return card.nextReview <= today
        })
    }, [flashcardsData.cards])

    // Get upcoming review count for next N days
    const getUpcomingCount = useCallback((days: number): number => {
        const today = new Date()
        const futureDate = new Date(today)
        futureDate.setDate(today.getDate() + days)
        const futureKey = futureDate.toISOString().split('T')[0]

        return Object.values(flashcardsData.cards).filter(card => {
            return card.nextReview > getTodayKey() && card.nextReview <= futureKey
        }).length
    }, [flashcardsData.cards])

    // Review a card using SM-2 algorithm
    const reviewCard = useCallback((wordId: string, quality: ReviewQuality, timeSpent: number) => {
        const today = getTodayKey()

        saveFlashcards((prev) => {
            const existingCard = prev.cards[wordId]

            // Initialize new card with SM-2 defaults
            const card: FlashcardReview = existingCard || {
                wordId,
                easinessFactor: 2.5,
                interval: 0,
                repetitions: 0,
                nextReview: today,
                lastReviewed: today,
                reviewHistory: []
            }

            // Add review to history
            const reviewRecord: ReviewRecord = {
                date: today,
                quality,
                timeSpent
            }

            // SM-2 Algorithm
            let newEF = card.easinessFactor
            let newInterval = card.interval
            let newRepetitions = card.repetitions

            // Update easiness factor
            newEF = card.easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))

            // Clamp EF to valid range
            if (newEF < 1.3) newEF = 1.3
            if (newEF > 2.5) newEF = 2.5

            // Determine next interval
            if (quality < 3) {
                // Failed - reset repetitions, review tomorrow
                newRepetitions = 0
                newInterval = 1
            } else {
                // Passed - calculate interval based on repetitions
                newRepetitions = card.repetitions + 1

                if (newRepetitions === 1) {
                    newInterval = 1
                } else if (newRepetitions === 2) {
                    newInterval = 6
                } else {
                    newInterval = Math.round(card.interval * newEF)
                }
            }

            // Calculate next review date
            const nextDate = new Date()
            nextDate.setDate(nextDate.getDate() + newInterval)
            const nextReview = nextDate.toISOString().split('T')[0]

            // Update card
            const updatedCard: FlashcardReview = {
                ...card,
                easinessFactor: newEF,
                interval: newInterval,
                repetitions: newRepetitions,
                nextReview,
                lastReviewed: today,
                reviewHistory: [...card.reviewHistory, reviewRecord]
            }

            return {
                ...prev,
                cards: {
                    ...prev.cards,
                    [wordId]: updatedCard
                }
            }
        })
    }, [saveFlashcards])

    // Reset a card (start from beginning)
    const resetCard = useCallback((wordId: string) => {
        const today = getTodayKey()

        saveFlashcards((prev) => {
            const existingCard = prev.cards[wordId]
            if (!existingCard) return prev

            return {
                ...prev,
                cards: {
                    ...prev.cards,
                    [wordId]: {
                        ...existingCard,
                        easinessFactor: 2.5,
                        interval: 0,
                        repetitions: 0,
                        nextReview: today,
                        lastReviewed: today,
                        reviewHistory: []
                    }
                }
            }
        })
    }, [saveFlashcards])

    // Get card data
    const getCard = useCallback((wordId: string): FlashcardReview | undefined => {
        return flashcardsData.cards[wordId]
    }, [flashcardsData.cards])

    return {
        flashcardsData,
        getDueCards,
        getUpcomingCount,
        reviewCard,
        resetCard,
        getCard
    }
}
