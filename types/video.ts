export type Category =
    | 'technology'
    | 'business'
    | 'culture'
    | 'food'
    | 'education'
    | 'travel'
    | 'art'
    | 'wellness'

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export interface CategoryInfo {
    id: Category
    nameEn: string
    nameZh: string
    color: string
    emoji: string
}

export interface SubtitleEntry {
    index: number
    startTime: number  // seconds
    endTime: number    // seconds
    text: string
}

export interface VocabularyWord {
    word: string
    phonetic: string
    definition: string
    timestamp: string       // formatted "MM:SS"
    timeInSeconds: number
    sentenceContext?: string
    sentenceStartTime?: number
    sentenceEndTime?: number
}

export interface VideoMetadata {
    id: string
    title: string
    category: Category
    videoFile: string      // relative path from /public/videos/
    subtitleFile: string   // TTML file path
    duration: number       // seconds
    difficulty: Difficulty
    thumbnailUrl?: string
    description?: string
}

export interface VideoWithVocabulary extends VideoMetadata {
    vocabulary: VocabularyWord[]
    subtitles: SubtitleEntry[]
}
