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
 * Load vocabulary file directly from public folder
 * @param videoFile - The video file path (e.g., "food/video-food-001.mp4")
 */
export async function loadVocabularyForVideo(videoFile: string): Promise<VocabularyData | null> {
    try {
        // Construct vocab path: replace .mp4/.webm with .vocab.json
        const vocabPath = `/videos/${videoFile.replace(/\.(mp4|webm|mov)$/, '.vocab.json')}`

        const response = await fetch(vocabPath)
        if (!response.ok) {
            console.warn(`Vocabulary not found: ${vocabPath}`)
            return null
        }

        const data: VocabularyData = await response.json()
        return data
    } catch (error) {
        console.error('Failed to load vocabulary:', error)
        return null
    }
}
