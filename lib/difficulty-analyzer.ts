import type { SubtitleEntry } from '@/types/video'
import { generateContent, parseJSONResponse } from './gemini-client'

/**
 * Analyze subtitle text to determine CEFR difficulty level
 * Uses linguistic analysis to classify: Easy (A1-A2), Intermediate (B1-B2), Advanced (C1-C2)
 */

interface DifficultyAnalysisResult {
    level: 'A1-A2' | 'B1-B2' | 'C1-C2'
    confidence: number // 0-1
    reasoning: string
    metrics: {
        avgWordLength: number
        avgSentenceLength: number
        vocabularyComplexity: string
        grammaticalComplexity: string
    }
}

/**
 * Analyze subtitle text to determine difficulty level
 */
export async function analyzeDifficulty(
    subtitles: SubtitleEntry[]
): Promise<DifficultyAnalysisResult> {
    // Combine all subtitle text
    const fullText = subtitles.map(s => s.text).join(' ')

    // Basic local analysis (fast, no API)
    const localMetrics = calculateLocalMetrics(fullText)

    // Use AI for more sophisticated analysis
    const prompt = `Analyze the following English text and determine its CEFR difficulty level.

Consider:
- Vocabulary complexity (common vs. advanced words)
- Sentence structure complexity
- Grammatical constructions used
- Overall comprehension difficulty

Classify as one of:
- "A1-A2" (Easy): Basic daily conversations, simple sentences, common vocabulary
- "B1-B2" (Intermediate): Standard topics, moderate complexity, practical language
- "C1-C2" (Advanced): Abstract concepts, complex structures, sophisticated vocabulary

TEXT TO ANALYZE:
${fullText.slice(0, 2000)}

Return your analysis as JSON matching this structure:
{
  "level": "A1-A2" | "B1-B2" | "C1-C2",
  "confidence": 0.85,
  "reasoning": "Brief explanation of your classification",
  "metrics": {
    "avgWordLength": ${localMetrics.avgWordLength},
    "avgSentenceLength": ${localMetrics.avgSentenceLength},
    "vocabularyComplexity": "basic|intermediate|advanced",
    "grammaticalComplexity": "simple|moderate|complex"
  }
}`

    try {
        const response = await generateContent(prompt)
        const result = parseJSONResponse<DifficultyAnalysisResult>(response)
        return result
    } catch (error) {
        console.warn('AI difficulty analysis failed, using fallback heuristics')
        return fallbackDifficultyAnalysis(localMetrics)
    }
}

/**
 * Calculate local metrics without AI
 */
function calculateLocalMetrics(text: string) {
    const words = text.split(/\s+/).filter(w => w.length > 0)
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)

    const avgWordLength = words.reduce((sum, w) => sum + w.length, 0) / words.length
    const avgSentenceLength = words.length / sentences.length

    return {
        avgWordLength: Math.round(avgWordLength * 10) / 10,
        avgSentenceLength: Math.round(avgSentenceLength * 10) / 10,
    }
}

/**
 * Fallback difficulty analysis using simple heuristics
 */
function fallbackDifficultyAnalysis(metrics: ReturnType<typeof calculateLocalMetrics>): DifficultyAnalysisResult {
    let level: 'A1-A2' | 'B1-B2' | 'C1-C2'
    let reasoning: string

    // Simple heuristics:
    // - Short words + short sentences = Easy
    // - Medium words + medium sentences = Intermediate
    // - Long words + long sentences = Advanced

    const wordScore = metrics.avgWordLength
    const sentenceScore = metrics.avgSentenceLength

    if (wordScore < 4.5 && sentenceScore < 12) {
        level = 'A1-A2'
        reasoning = 'Short words and simple sentences indicate beginner level'
    } else if (wordScore > 5.5 && sentenceScore > 18) {
        level = 'C1-C2'
        reasoning = 'Long words and complex sentences indicate advanced level'
    } else {
        level = 'B1-B2'
        reasoning = 'Moderate word and sentence length indicates intermediate level'
    }

    return {
        level,
        confidence: 0.6, // Lower confidence for heuristic approach
        reasoning,
        metrics: {
            avgWordLength: metrics.avgWordLength,
            avgSentenceLength: metrics.avgSentenceLength,
            vocabularyComplexity: level === 'A1-A2' ? 'basic' : level === 'B1-B2' ? 'intermediate' : 'advanced',
            grammaticalComplexity: level === 'A1-A2' ? 'simple' : level === 'B1-B2' ? 'moderate' : 'complex',
        },
    }
}
