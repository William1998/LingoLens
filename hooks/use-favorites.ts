"use client"

import { useState, useEffect, useCallback } from "react"

// Types of items that can be favorited
export type FavoriteType = 'video' | 'sentence' | 'word'

// Structure for a favorite item
export interface FavoriteItem {
    id: string           // Unique ID (video filename, sentence text/hash, or word)
    type: FavoriteType
    timestamp: number    // When it was favorited
    metadata?: any       // Optional extra data (e.g., video title for video favorites)
}

interface FavoritesState {
    videos: FavoriteItem[]
    sentences: FavoriteItem[]
    words: FavoriteItem[]
}

const STORAGE_KEY = 'lingolens-favorites'

export function useFavorites() {
    const [favorites, setFavorites] = useState<FavoritesState>({
        videos: [],
        sentences: [],
        words: []
    })
    const [isLoaded, setIsLoaded] = useState(false)

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY)
            if (stored) {
                setFavorites(JSON.parse(stored))
            }
        } catch (error) {
            console.error('Failed to load favorites:', error)
        } finally {
            setIsLoaded(true)
        }
    }, [])

    // Persistence helper
    const saveFavorites = (newState: FavoritesState) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
            setFavorites(newState)
        } catch (error) {
            console.error('Failed to save favorites:', error)
        }
    }

    // Toggle favorite status
    const toggleFavorite = useCallback((type: FavoriteType, id: string, metadata?: any) => {
        setFavorites(prev => {
            const collectionKey = type === 'video' ? 'videos' : type === 'sentence' ? 'sentences' : 'words'
            const list = prev[collectionKey]
            const exists = list.some(item => item.id === id)

            let newList
            if (exists) {
                // Remove
                newList = list.filter(item => item.id !== id)
            } else {
                // Add
                newList = [...list, {
                    id,
                    type,
                    timestamp: Date.now(),
                    metadata
                }]
            }

            const newState = {
                ...prev,
                [collectionKey]: newList
            }

            // Save to localStorage
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
            return newState
        })
    }, [])

    // Check if item is favorite
    const isFavorite = useCallback((type: FavoriteType, id: string) => {
        const collectionKey = type === 'video' ? 'videos' : type === 'sentence' ? 'sentences' : 'words'
        return favorites[collectionKey].some(item => item.id === id)
    }, [favorites])

    // Update metadata for an existing favorite
    const updateFavoriteMetadata = useCallback((type: FavoriteType, id: string, metadata: any) => {
        setFavorites(prev => {
            const collectionKey = type === 'video' ? 'videos' : type === 'sentence' ? 'sentences' : 'words'
            const list = prev[collectionKey]

            const updatedList = list.map(item => {
                if (item.id === id) {
                    return {
                        ...item,
                        metadata: {
                            ...item.metadata,
                            ...metadata
                        }
                    }
                }
                return item
            })

            const newState = {
                ...prev,
                [collectionKey]: updatedList
            }

            // Save to localStorage
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
            return newState
        })
    }, [])

    return {
        favorites,
        toggleFavorite,
        updateFavoriteMetadata,
        isFavorite,
        isLoaded
    }
}
