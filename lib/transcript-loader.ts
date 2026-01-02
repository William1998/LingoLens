import type { TranscriptData } from '@/types/video'

/**
 * Load transcript data for a video
 */
export async function loadTranscript(videoFile: string): Promise<TranscriptData | null> {
    try {
        // Convert video file path to transcript JSON path
        // e.g., "food/video-food-001.mp4" -> "/videos/food/video-food-001.transcript.json"
        const transcriptPath = `/videos/${videoFile.replace('.mp4', '.transcript.json')}`

        const response = await fetch(transcriptPath)

        if (!response.ok) {
            return null
        }

        const data: TranscriptData = await response.json()
        return data
    } catch (error) {
        console.error('Error loading transcript:', error)
        return null
    }
}

/**
 * Check if transcript exists for a video
 */
export async function hasTranscript(videoFile: string): Promise<boolean> {
    const transcriptPath = `/videos/${videoFile.replace('.mp4', '.transcript.json')}`

    try {
        const response = await fetch(transcriptPath, { method: 'HEAD' })
        return response.ok
    } catch {
        return false
    }
}
