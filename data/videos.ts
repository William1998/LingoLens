import type { VideoMetadata } from '@/types/video'

// Real videos from public/videos folder
// Update these titles based on your actual video content
export const SAMPLE_VIDEOS: VideoMetadata[] = [
    {
        id: 'tech-001',
        title: 'BBC Learning English - Technology Topic',
        category: 'technology',
        videoFile: 'technology/video-tech-001.mp4',
        subtitleFile: 'technology/video-tech-001.ttml',
        duration: 360, // ~6 minutes (typical BBC Learning English)
        difficulty: 'intermediate',
        description: 'Six Minute English episode about technology'
    },
    {
        id: 'biz-001',
        title: 'BBC Learning English - Work and Business',
        category: 'business',
        videoFile: 'business/video-biz-001.mp4',
        subtitleFile: 'business/video-biz-001.ttml',
        duration: 366, // Based on subtitle timing (0:00:07 to 0:06:06)
        difficulty: 'intermediate',
        description: 'Discussion about job satisfaction and work culture'
    },
    {
        id: 'food-001',
        title: 'BBC Learning English - Food and Cooking',
        category: 'food',
        videoFile: 'food/video-food-001.mp4',
        subtitleFile: 'food/video-food-001.ttml',
        duration: 360, // ~6 minutes
        difficulty: 'intermediate',
        description: 'Six Minute English episode about food and culinary topics'
    }
]

/**
 * Get all videos
 */
export function getAllVideos(): VideoMetadata[] {
    return SAMPLE_VIDEOS
}

/**
 * Get videos by category
 */
export function getVideosByCategory(category: string): VideoMetadata[] {
    if (category === 'all') {
        return SAMPLE_VIDEOS
    }
    return SAMPLE_VIDEOS.filter(v => v.category === category)
}

/**
 * Get video by ID
 */
export function getVideoById(id: string): VideoMetadata | undefined {
    return SAMPLE_VIDEOS.find(v => v.id === id)
}
