export type Category =
    | 'technology'
    | 'business'
    | 'culture'
    | 'food'
    | 'education'
    | 'travel'
    | 'art'
    | 'wellness'
    | 'engineering'
    | 'nature'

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
    startTime: number
    endTime: number
    text: string
    translation?: string
}

export interface VocabularyWord {
    word: string                    // The word or phrase
    phonetic: string                // IPA pronunciation (UK)
    definition: string              // Chinese definition
    englishDefinition?: string      // Optional English definition
    partOfSpeech: string           // n., v., adj., etc.
    cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'  // Difficulty level

    // Context from subtitle
    sentenceContext: string         // Full sentence containing the word
    timestamp: string               // Formatted "MM:SS" (first occurrence)
    timeInSeconds: number          // Time in seconds (first occurrence)

    // Multiple occurrences support
    allTimestamps?: Array<{
        timestamp: string
        timeInSeconds: number
        sentenceContext: string
    }>

    // Optional fields
    example?: string                // Additional example sentence
    synonyms?: string[]            // Synonyms for learning
}

export interface VocabularyData {
    videoId: string
    extractedAt: string            // ISO timestamp
    difficulty: string             // Video difficulty level
    totalWords: number
    words: VocabularyWord[]
}

// Transcript types
export interface TranscriptEntry {
    index: number
    timestamp: string              // "2:13"
    timeInSeconds: number          // 133.5
    english: string                // "So peaceful."
    chinese: string                // "很平静。"
    vocabularyWords?: string[]     // ["peaceful"] - words from vocab
}

export interface TranscriptData {
    videoId: string
    extractedAt: string
    totalEntries: number
    entries: TranscriptEntry[]
}


export interface VideoMetadata {
    id: string
    title: string
    title_zh?: string
    category: Category
    videoFile: string      // relative path from /public/videos/
    subtitleFile: string   // TTML file path
    duration: number       // seconds
    difficulty: Difficulty
    thumbnailUrl?: string
    description?: string
    description_zh?: string
}

export interface VideoWithVocabulary extends VideoMetadata {
    vocabulary: VocabularyWord[]
    subtitles: SubtitleEntry[]
}
