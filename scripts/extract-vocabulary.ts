#!/usr/bin/env node

/**
 * Batch Vocabulary Extraction Script
 * 
 * Extracts B1-B2 level vocabulary from video subtitles using Google AI (Gemini)
 * 
 * Usage:
 *   npm run extract-vocab                    # Process all new videos
 *   npm run extract-vocab -- --force         # Re-process ALL videos
 *   npm run extract-vocab -- --dry-run       # Test without API calls
 *   npm run extract-vocab -- --videos video-food-001,video-tech-002
 *   npm run extract-vocab -- --category food
 */

// Load environment variables
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(process.cwd(), '.env.local') })
dotenv.config() // fallback to .env

import * as fs from 'fs'
import { glob } from 'glob'
import chalk from 'chalk'
import { parseTTMLNode } from '../lib/subtitle-parser-node'
import { generateContent, parseJSONResponse, testConnection } from '../lib/gemini-client'
import type { SubtitleEntry, VocabularyWord, VocabularyData } from '../types/video'

// Parse command line arguments
const args = process.argv.slice(2)
const isDryRun = args.includes('--dry-run')
const forceReprocess = args.includes('--force')

// Handle --videos=val or --videos val
const selectedVideosArg = args.find(arg => arg.startsWith('--videos='))
const selectedVideos = selectedVideosArg?.split('=')[1]?.split(',') || []

// Handle --category=val or --category val
let selectedCategory: string | undefined
const categoryArgIndex = args.findIndex(arg => arg === '--category' || arg.startsWith('--category='))
if (categoryArgIndex !== -1) {
    const categoryArg = args[categoryArgIndex]
    if (categoryArg.startsWith('--category=')) {
        selectedCategory = categoryArg.split('=')[1]
    } else if (categoryArgIndex + 1 < args.length) {
        selectedCategory = args[categoryArgIndex + 1]
    }
}

// Configuration
const PUBLIC_DIR = path.join(process.cwd(), 'public')
const VIDEOS_DIR = path.join(PUBLIC_DIR, 'videos')

/**
 * Main extraction logic
 */
async function main() {
    console.log(chalk.bold.blue('\n🚀 LingoLens Vocabulary Extraction\n'))

    // Test API connection
    if (!isDryRun) {
        console.log(chalk.gray('Testing Gemini API connection...'))
        const isConnected = await testConnection()
        if (!isConnected) {
            console.error(chalk.red('❌ Failed to connect to Gemini API. Check your GEMINI_API_KEY.'))
            process.exit(1)
        }
        console.log(chalk.green('✅ API connection successful\n'))
    }

    // Find all TTML files
    console.log(chalk.gray('Scanning for subtitle files...'))
    const ttmlFiles = await glob('**/*.ttml', { cwd: VIDEOS_DIR })

    console.log(chalk.green(`Found ${ttmlFiles.length} subtitle files\n`))

    // Filter based on arguments
    const filesToProcess = filterFiles(ttmlFiles)

    console.log(chalk.cyan(`Processing ${filesToProcess.length} files...\n`))

    let processed = 0
    let skipped = 0
    let failed = 0

    // Process each file
    for (const ttmlFile of filesToProcess) {
        const result = await processFile(ttmlFile)

        if (result === 'processed') processed++
        else if (result === 'skipped') skipped++
        else failed++

        // Add delay to avoid rate limiting
        if (!isDryRun && result === 'processed') {
            await delay(1000) // 1 second between API calls
        }
    }

    // Summary
    console.log(chalk.bold('\n📊 Summary\n'))
    console.log(chalk.green(`✅ Processed: ${processed}`))
    console.log(chalk.yellow(`⏭️  Skipped: ${skipped}`))
    if (failed > 0) {
        console.log(chalk.red(`❌ Failed: ${failed}`))
    }
    console.log()
}

/**
 * Filter files based on command line arguments
 */
function filterFiles(files: string[]): string[] {
    let filtered = files

    // Filter by category
    if (selectedCategory) {
        filtered = filtered.filter(file => file.startsWith(`${selectedCategory}/`))
        console.log(chalk.cyan(`Filtering by category: ${selectedCategory}`))
    }

    // Filter by specific video IDs
    if (selectedVideos.length > 0) {
        filtered = filtered.filter(file => {
            const videoId = extractVideoId(file)
            return selectedVideos.includes(videoId)
        })
        console.log(chalk.cyan(`Filtering by videos: ${selectedVideos.join(', ')}`))
    }

    return filtered
}

/**
 * Process a single subtitle file
 */
async function processFile(ttmlPath: string): Promise<'processed' | 'skipped' | 'failed'> {
    const videoId = extractVideoId(ttmlPath)
    const category = path.dirname(ttmlPath)
    const fullPath = path.join(VIDEOS_DIR, ttmlPath)
    const vocabPath = fullPath.replace('.ttml', '.vocab.json')

    // Check if vocab already exists
    if (!forceReprocess && fs.existsSync(vocabPath)) {
        console.log(chalk.gray(`⏭️  ${videoId}: vocabulary already exists (use --force to reprocess)`))
        return 'skipped'
    }

    console.log(chalk.blue(`🔄 ${videoId}: extracting vocabulary...`))

    try {
        // Read and parse subtitle file
        const ttmlContent = fs.readFileSync(fullPath, 'utf-8')
        const subtitles = parseTTMLNode(ttmlContent)

        if (subtitles.length === 0) {
            console.log(chalk.yellow(`⚠️  ${videoId}: no subtitles found`))
            return 'failed'
        }

        // Determine difficulty level (from video metadata or analyze)
        const difficulty = await getDifficultyLevel(videoId, subtitles)

        if (isDryRun) {
            console.log(chalk.gray(`   Dry run: would extract vocabulary for ${difficulty} level`))
            console.log(chalk.gray(`   Subtitle preview: "${subtitles[0].text.slice(0, 50)}..."`))
            return 'processed'
        }

        // Extract vocabulary using AI
        const vocabulary = await extractVocabulary(subtitles, difficulty)

        // Save vocabulary data
        const vocabData: VocabularyData = {
            videoId,
            extractedAt: new Date().toISOString(),
            difficulty,
            totalWords: vocabulary.length,
            words: vocabulary,
        }

        fs.writeFileSync(vocabPath, JSON.stringify(vocabData, null, 2), 'utf-8')

        console.log(chalk.green(`✅ ${videoId}: extracted ${vocabulary.length} words`))
        return 'processed'

    } catch (error: any) {
        console.log(chalk.red(`❌ ${videoId}: ${error.message}`))
        return 'failed'
    }
}

/**
 * Extract video ID from TTML path
 */
function extractVideoId(ttmlPath: string): string {
    const filename = path.basename(ttmlPath, '.ttml')
    return filename
}

/**
 * Get difficulty level for a video
 * First tries to read from videos.ts metadata, falls back to AI analysis
 */
async function getDifficultyLevel(videoId: string, subtitles: SubtitleEntry[]): Promise<string> {
    // For now, return default intermediate level
    // In future, could import from videos.ts or use difficulty analyzer
    return 'B1-B2'
}

/**
 * Extract vocabulary from subtitles using Gemini AI
 */
async function extractVocabulary(
    subtitles: SubtitleEntry[],
    difficulty: string
): Promise<VocabularyWord[]> {
    const fullText = subtitles.map(s => s.text).join(' ')

    // Build prompt based on difficulty
    const prompt = buildExtractionPrompt(fullText, difficulty)

    // Call Gemini API
    const response = await generateContent(prompt)

    // Parse JSON response
    const extracted = parseJSONResponse<{ words: VocabularyWord[] }>(response)

    // Match words to subtitle timestamps
    const wordsWithTimestamps = matchWordsToTimestamps(extracted.words, subtitles)

    return wordsWithTimestamps
}

/**
 * Build extraction prompt based on difficulty level
 */
function buildExtractionPrompt(subtitleText: string, difficulty: string): string {
    const levelMap: Record<string, string> = {
        'A1-A2': 'A1-A2 (beginner) level. Focus on foundational, everyday vocabulary.',
        'B1-B2': 'B1-B2 (intermediate) level. Focus on practical, useful vocabulary for daily life and common topics.',
        'C1-C2': 'C1-C2 (advanced) level. Focus on sophisticated, academic vocabulary and nuanced expressions.',
    }

    const levelInstruction = levelMap[difficulty] || levelMap['B1-B2']

    return `You are an English language teacher helping learners study vocabulary.

Analyze the following English subtitle text and extract 8-10 vocabulary words or phrases that would be valuable for students to learn.

TARGET LEVEL: ${levelInstruction}

CRITERIA:
- Prioritize useful, practical words and phrases
- Include a mix of:
  - Common phrasal verbs and idioms
  - Collocations and expressions
  - Context-appropriate vocabulary
- Avoid extremely common words (unless they're in useful phrases)
- Provide accurate IPA phonetic transcription (UK English)
- Give clear, concise Chinese definitions (简体中文)

SUBTITLE TEXT:
${subtitleText}

Return your response as a JSON object with this EXACT structure:
{
  "words": [
    {
      "word": "the word or phrase exactly as it appears",
      "phonetic": "/fəˈnetɪk/",
      "definition": "中文定义",
      "partOfSpeech": "n., v., adj., etc.",
      "cefrLevel": "A1|A2|B1|B2|C1|C2",
      "sentenceContext": "The full sentence from the subtitle where this word appears",
      "example": "An additional example sentence (optional)"
    }
  ]
}

IMPORTANT: Return ONLY the JSON, no additional text or code blocks.`
}

/**
 * Match extracted words to subtitle timestamps and find all occurrences
 */
function matchWordsToTimestamps(
    words: VocabularyWord[],
    subtitles: SubtitleEntry[]
): VocabularyWord[] {
    // Load Oxford 5000 word list for CEFR validation
    let oxfordWords: Map<string, string> = new Map()
    try {
        const oxfordPath = path.join(process.cwd(), 'data', 'full-word.json')
        if (fs.existsSync(oxfordPath)) {
            const oxfordData = JSON.parse(fs.readFileSync(oxfordPath, 'utf-8'))
            // Build lookup map: word -> CEFR level
            for (const entry of oxfordData) {
                if (entry.value?.word && entry.value?.level) {
                    oxfordWords.set(entry.value.word.toLowerCase(), entry.value.level)
                }
            }
            console.log(chalk.gray(`   Loaded ${oxfordWords.size} Oxford 5000 words for CEFR validation`))
        }
    } catch (error) {
        console.warn(chalk.yellow('   Could not load Oxford 5000 word list, using AI levels'))
    }

    return words.map(word => {
        // Validate CEFR level against Oxford 5000
        const oxfordLevel = oxfordWords.get(word.word.toLowerCase())
        if (oxfordLevel && oxfordLevel !== word.cefrLevel) {
            console.log(chalk.yellow(`   Updating "${word.word}" CEFR: ${word.cefrLevel} -> ${oxfordLevel} (Oxford)`))
            word.cefrLevel = oxfordLevel as any
        }

        // Find ALL occurrences of this word in subtitles
        const allOccurrences: Array<{
            timestamp: string
            timeInSeconds: number
            sentenceContext: string
        }> = []

        const wordLower = word.word.toLowerCase()

        for (const subtitle of subtitles) {
            const textLower = subtitle.text.toLowerCase()
            // Check if word appears in this subtitle (whole word match)
            const regex = new RegExp(`\\b${wordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
            if (regex.test(textLower)) {
                allOccurrences.push({
                    timestamp: formatTimestamp(subtitle.startTime),
                    timeInSeconds: subtitle.startTime,
                    sentenceContext: subtitle.text
                })
            }
        }

        if (allOccurrences.length > 0) {
            // Use first occurrence as primary
            const first = allOccurrences[0]
            return {
                ...word,
                timestamp: first.timestamp,
                timeInSeconds: first.timeInSeconds,
                sentenceContext: first.sentenceContext,
                allTimestamps: allOccurrences.length > 1 ? allOccurrences : undefined
            }
        }

        // Fallback: try to find by sentence context match
        const subtitle = subtitles.find(s =>
            s.text.includes(word.sentenceContext) ||
            word.sentenceContext.includes(s.text)
        )

        if (subtitle) {
            return {
                ...word,
                timestamp: formatTimestamp(subtitle.startTime),
                timeInSeconds: subtitle.startTime,
            }
        }

        // Final fallback
        return {
            ...word,
            timestamp: '0:00',
            timeInSeconds: 0,
        }
    })
}

/**
 * Format seconds to MM:SS
 */
function formatTimestamp(seconds: number): string {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
}

/**
 * Delay helper
 */
function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}

// Run main function
main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
