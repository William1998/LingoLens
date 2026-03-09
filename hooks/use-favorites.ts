"use client"

import { useState, useEffect, useCallback, useRef } from "react"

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

const DEFAULT_STATE: FavoritesState = { videos: [], sentences: [], words: [] }

async function fetchFavorites(): Promise<FavoritesState | null> {
    try {
        const res = await fetch('/api/user/favorites')
        if (!res.ok) return null
        const data = await res.json()
        return (data.videos || data.sentences || data.words) ? data : null
    } catch {
        return null
    }
}

async function saveFavoritesToApi(data: FavoritesState): Promise<void> {
    try {
        await fetch('/api/user/favorites', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        })
    } catch { /* silent fail, data saved locally */ }
}

export function useFavorites() {
    const [favorites, setFavorites] = useState<FavoritesState>(DEFAULT_STATE)
    const [isLoaded, setIsLoaded] = useState(false)
    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Load from API on mount, fall back to localStorage
    useEffect(() => {
        async function load() {
            const apiData = await fetchFavorites()
            if (apiData) {
                setFavorites(apiData)
                localStorage.setItem(STORAGE_KEY, JSON.stringify(apiData))
            } else {
                try {
                    const stored = localStorage.getItem(STORAGE_KEY)
                    if (stored) setFavorites(JSON.parse(stored))
                } catch { /* ignore */ }
            }
            setIsLoaded(true)
        }
        load()
    }, [])

    // Persistence helper
    const saveFavorites = (newState: FavoritesState) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
        setFavorites(newState)
        // Debounced API save
        if (saveTimer.current) clearTimeout(saveTimer.current)
        saveTimer.current = setTimeout(() => saveFavoritesToApi(newState), 1000)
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
