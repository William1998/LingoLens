#!/usr/bin/env node

/**
 * Generate Chinese Translations for Video Transcripts
 * 
 * Usage:
 *   npm run generate-translations
 *   npm run generate-translations -- --videos=video-food-001
 *   npm run generate-translations -- --category=engineering
 *   npm run generate-translations -- --force
 */

import dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(process.cwd(), '.env.local') })
dotenv.config()

import * as fs from 'fs'
import { glob } from 'glob'
import chalk from 'chalk'
import { parseTTMLNode } from '../lib/subtitle-parser-node'
import { generateContent, parseJSONResponse, testConnection } from '../lib/gemini-client'
import type { SubtitleEntry, VocabularyWord } from '../types/video'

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

interface TranscriptEntry {
    index: number
    timestamp: string
    timeInSeconds: number
    english: string
    chinese: string
    vocabularyWords?: string[]
}

interface TranscriptData {
    videoId: string
    extractedAt: string
    totalEntries: number
    entries: TranscriptEntry[]
}

async function main() {
    console.log(chalk.bold.blue('\n🌐 LingoLens Translation Generator\n'))

    // Test API connection
    if (!isDryRun) {
        console.log(chalk.gray('Testing Gemini API connection...'))
        const connected = await testConnection()
        if (!connected) {
            console.log(chalk.red('❌ API connection failed. Check your GEMINI_API_KEY'))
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

function extractVideoId(ttmlPath: string): string {
    const basename = path.basename(ttmlPath, '.ttml')
    return basename
}

async function processFile(ttmlPath: string): Promise<'processed' | 'skipped' | 'failed'> {
    const videoId = extractVideoId(ttmlPath)
    const fullTtmlPath = path.join(VIDEOS_DIR, ttmlPath)
    const outputPath = fullTtmlPath.replace('.ttml', '.transcript.json')

    // Check if already exists
    if (!forceReprocess && fs.existsSync(outputPath)) {
        console.log(chalk.yellow(`⏭️  ${videoId}: transcript already exists (use --force to reprocess)`))
        return 'skipped'
    }

    console.log(chalk.blue(`🔄 ${videoId}: generating translations...`))

    try {
        // Parse subtitles
        const subtitleContent = fs.readFileSync(fullTtmlPath, 'utf-8')
        const subtitles = parseTTMLNode(subtitleContent)

        if (subtitles.length === 0) {
            console.log(chalk.yellow(`   ⚠️  No subtitles found`))
            return 'failed'
        }

        if (isDryRun) {
            console.log(chalk.gray(`   Dry run: would translate ${subtitles.length} sentences`))
            return 'processed'
        }

        // Generate translations
        const translations = await translateBatch(subtitles)

        // Load vocabulary if exists
        const vocabularyPath = fullTtmlPath.replace('.ttml', '.vocab.json')
        let vocabularyWords: VocabularyWord[] = []
        if (fs.existsSync(vocabularyPath)) {
            const vocabData = JSON.parse(fs.readFileSync(vocabularyPath, 'utf-8'))
            vocabularyWords = vocabData.words || []
        }

        // Build transcript entries
        const entries: TranscriptEntry[] = subtitles.map((subtitle, index) => {
            const timestamp = formatTimestamp(subtitle.startTime)
            const chinese = translations[index] || ''

            // Find vocabulary words in this sentence
            const wordsInSentence = findVocabularyInSentence(subtitle.text, vocabularyWords)

            return {
                index: index + 1,
                timestamp,
                timeInSeconds: subtitle.startTime,
                english: subtitle.text,
                chinese,
                vocabularyWords: wordsInSentence.length > 0 ? wordsInSentence : undefined
            }
        })

        // Save transcript data
        const transcriptData: TranscriptData = {
            videoId,
            extractedAt: new Date().toISOString(),
            totalEntries: entries.length,
            entries
        }

        fs.writeFileSync(outputPath, JSON.stringify(transcriptData, null, 2), 'utf-8')
        console.log(chalk.green(`✅ ${videoId}: translated ${entries.length} sentences`))

        return 'processed'
    } catch (error) {
        console.log(chalk.red(`❌ ${videoId}: translation failed - ${error}`))
        return 'failed'
    }
}

/**
 * Translate sentences in batches
 */
async function translateBatch(subtitles: SubtitleEntry[]): Promise<string[]> {
    const BATCH_SIZE = 50 // Process 50 sentences at a time
    const allTranslations: string[] = []

    for (let i = 0; i < subtitles.length; i += BATCH_SIZE) {
        const batch = subtitles.slice(i, i + BATCH_SIZE)
        const batchNumber = Math.floor(i / BATCH_SIZE) + 1
        const totalBatches = Math.ceil(subtitles.length / BATCH_SIZE)

        console.log(chalk.gray(`   Translating batch ${batchNumber}/${totalBatches} (${batch.length} sentences)...`))

        const sentences = batch.map(s => s.text)
        const translations = await translateSentences(sentences)

        allTranslations.push(...translations)

        // Delay between batches
        if (i + BATCH_SIZE < subtitles.length) {
            await delay(500)
        }
    }

    return allTranslations
}

/**
 * Translate array of sentences to Chinese
 */
async function translateSentences(sentences: string[]): Promise<string[]> {
    const prompt = `
You are a professional translator specializing in language learning materials.

Translate these English sentences to Simplified Chinese for intermediate-level learners.

**Requirements:**
- Natural, conversational Chinese
- Appropriate for language learning context
- Maintain the tone and style of original
- Use common vocabulary when possible

**Sentences:**
${sentences.map((s, i) => `${i + 1}. ${s}`).join('\n')}

Return ONLY a JSON array of translations in the same order:
["translation 1", "translation 2", "translation 3", ...]

IMPORTANT: Return exactly ${sentences.length} translations in a JSON array.
`.trim()

    try {
        const response = await generateContent(prompt)
        const translations = parseJSONResponse(response) as string[]

        if (Array.isArray(translations) && translations.length === sentences.length) {
            return translations
        }

        throw new Error(`Expected ${sentences.length} translations, got ${translations?.length || 0}`)
    } catch (error) {
        console.log(chalk.yellow(`   ⚠️  Translation failed, using fallback`))
        // Fallback: return empty strings
        return sentences.map(() => '[Translation unavailable]')
    }
}

/**
 * Find vocabulary words present in sentence
 */
function findVocabularyInSentence(sentence: string, vocabularyWords: VocabularyWord[]): string[] {
    const sentenceLower = sentence.toLowerCase()
    const foundWords: string[] = []

    for (const vocabWord of vocabularyWords) {
        const wordLower = vocabWord.word.toLowerCase()
        // Whole word match
        const regex = new RegExp(`\\b${wordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
        if (regex.test(sentenceLower)) {
            foundWords.push(vocabWord.word)
        }
    }

    return foundWords
}

function formatTimestamp(seconds: number): string {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}

// Run main function
main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
