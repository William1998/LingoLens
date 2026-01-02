import type { VocabularyData } from '@/types/video'

/**
 * Load vocabulary data for a video at runtime
 */

/**
 * Load vocabulary JSON file for a given video
 */
export async function loadVocabulary(videoId: string): Promise<VocabularyData | null> {
    try {
        // Construct path to vocabulary file
        // Assumes vocab files are in /public/videos/[category]/[videoId].vocab.json
        const response = await fetch(`/api/vocabulary/${videoId}`)

        if (!response.ok) {
            console.warn(`Vocabulary not found for video: ${videoId}`)
            return null
        }

        const data: VocabularyData = await response.json()
        return data
    } catch (error) {
        console.error(`Failed to load vocabulary for ${videoId}:`, error)
        return null
    }
}

/** 
 * Direct file load (for client-side)
 * Tries to load from the same directory as the video
 */
export async function loadVocabularyDirect(videoPath: string): Promise<VocabularyData | null> {
    try {
        // Replace video extension with .vocab.json
        const vocabPath = videoPath.replace(/\.(mp4|webm|mov)$/, '.vocab.json')

        const response = await fetch(vocabPath)
        if (!response.ok) {
            return null
        }

        const data: VocabularyData = await response.json()
        return data
    } catch (error) {
        console.error('Failed to load vocabulary:', error)
        return null
    }
}
