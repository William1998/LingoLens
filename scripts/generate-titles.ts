#!/usr/bin/env node

/**
 * Generate Descriptive Titles for Videos
 * 
 * Analyzes video transcripts and generates concise, engaging titles
 * to replace generic titles like "Engineering 003".
 * 
 * Usage:
 *   npm run generate-titles                    # All videos
 *   npm run generate-titles -- --videos=video-food-001
 *   npm run generate-titles -- --category=engineering
 *   npm run generate-titles -- --dry-run       # Preview without saving
 */

import dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(process.cwd(), '.env.local') })
dotenv.config()

import * as fs from 'fs'
import { glob } from 'glob'
import chalk from 'chalk'
import { generateContent, testConnection } from '../lib/ai-client'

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
const DATA_DIR = path.join(process.cwd(), 'data')
const VIDEOS_TS_PATH = path.join(DATA_DIR, 'videos.ts')

interface VideoMetadata {
    id: string
    title: string
    category: string
    videoFile: string
    subtitleFile: string
    duration: number
    difficulty: string
    description: string
    thumbnailUrl: string
}

interface TranscriptEntry {
    index: number
    timestamp: string
    timeInSeconds: number
    english: string
    chinese: string
}

interface TranscriptData {
    videoId: string
    entries: TranscriptEntry[]
}

async function main() {
    console.log(chalk.bold.blue('\n🎬 Video Title Generator\n'))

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

    // Find all transcript files
    console.log(chalk.gray('Scanning for transcript files...'))
    const transcriptFiles = await glob('**/*.transcript.json', { cwd: VIDEOS_DIR })

    console.log(chalk.green(`Found ${transcriptFiles.length} transcript files\n`))

    // Filter based on arguments
    const filesToProcess = filterFiles(transcriptFiles)

    console.log(chalk.cyan(`Processing ${filesToProcess.length} files...\n`))

    const titleUpdates: Map<string, string> = new Map()
    let processed = 0
    let skipped = 0
    let failed = 0

    // Process each file
    for (const transcriptFile of filesToProcess) {
        const result = await processFile(transcriptFile, titleUpdates)

        if (result === 'processed') processed++
        else if (result === 'skipped') skipped++
        else failed++

        // Add delay to avoid rate limiting
        if (!isDryRun && result === 'processed') {
            await delay(1000) // 1 second between API calls
        }
    }

    // Update videos.ts if not dry run
    if (!isDryRun && titleUpdates.size > 0) {
        console.log(chalk.blue('\n📝 Updating videos.ts...'))
        await updateVideosFile(titleUpdates)
        console.log(chalk.green('✅ Updated videos.ts'))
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

function extractVideoId(transcriptPath: string): string {
    const basename = path.basename(transcriptPath, '.transcript.json')
    return basename
}

async function processFile(transcriptPath: string, titleUpdates: Map<string, string>): Promise<'processed' | 'skipped' | 'failed'> {
    const videoId = extractVideoId(transcriptPath)
    const fullTranscriptPath = path.join(VIDEOS_DIR, transcriptPath)

    console.log(chalk.blue(`🔄 ${videoId}: generating title...`))

    try {
        // Read transcript
        const transcriptContent = fs.readFileSync(fullTranscriptPath, 'utf-8')
        const transcriptData: TranscriptData = JSON.parse(transcriptContent)

        if (!transcriptData.entries || transcriptData.entries.length === 0) {
            console.log(chalk.yellow(`   ⚠️  No transcript entries found`))
            return 'failed'
        }

        // Extract first 500 characters for context
        const fullText = transcriptData.entries.map(e => e.english).join(' ')
        const excerpt = fullText.substring(0, 500)

        if (isDryRun) {
            console.log(chalk.gray(`   Dry run: would generate title from ${excerpt.length} chars`))
            return 'processed'
        }

        // Generate title
        const title = await generateTitle(excerpt, videoId)

        if (!title) {
            console.log(chalk.red(`   ❌ Failed to generate title`))
            return 'failed'
        }

        titleUpdates.set(videoId, title)
        console.log(chalk.green(`✅ ${videoId}: "${title}"`))

        return 'processed'
    } catch (error) {
        console.log(chalk.red(`❌ ${videoId}: generation failed - ${error}`))
        return 'failed'
    }
}

/**
 * Generate a concise, engaging title from transcript excerpt
 */
async function generateTitle(excerpt: string, videoId: string): Promise<string | null> {
    const prompt = `
You are a content strategist creating titles for language learning videos.

Analyze this video transcript excerpt and generate a concise, engaging title.

**Transcript excerpt:**
${excerpt}

**Requirements:**
- Maximum 60 characters
- Descriptive and specific (not generic)
- Appeal to English language learners
- Focus on the main topic or learning outcome
- No click-bait or sensationalism
- Capitalize properly (Title Case)

**Examples of good titles:**
- "How Skyscrapers Reach New Heights"
- "The Immune System Explained"
- "Building the Channel Tunnel"
- "Why Ultra-Processed Foods Are Addictive"

Return ONLY the title text, nothing else.
`.trim()

    try {
        const response = await generateContent(prompt)
        let title = response.trim().replace(/^["']|["']$/g, '') // Remove quotes if present

        // Truncate if too long
        if (title.length > 60) {
            title = title.substring(0, 57) + '...'
        }

        return title
    } catch (error) {
        console.log(chalk.yellow(`   ⚠️  Title generation failed: ${error}`))
        return null
    }
}

/**
 * Update videos.ts file with new titles
 */
async function updateVideosFile(titleUpdates: Map<string, string>): Promise<void> {
    const content = fs.readFileSync(VIDEOS_TS_PATH, 'utf-8')

    let updatedContent = content

    // Replace each title in the file
    for (const [videoId, newTitle] of titleUpdates.entries()) {
        // Find the video metadata block and replace the title
        const idPattern = new RegExp(`id:\\s*['"]${videoId}['"]`, 'g')
        const match = idPattern.exec(updatedContent)

        if (match) {
            const startIndex = match.index
            // Find the title field after this id
            const afterId = updatedContent.substring(startIndex)
            const titleMatch = /title:\s*['"]([^'"]*)['"]/.exec(afterId)

            if (titleMatch) {
                const oldTitle = titleMatch[1]
                const fullMatch = titleMatch[0]
                const newTitleLine = `title: '${newTitle.replace(/'/g, "\\'")}'`

                // Replace in the substring and update full content
                const replacedAfter = afterId.replace(fullMatch, newTitleLine)
                updatedContent = updatedContent.substring(0, startIndex) + replacedAfter

                console.log(chalk.gray(`   ${videoId}: "${oldTitle}" → "${newTitle}"`))
            }
        }
    }

    // Update the last modified comment
    const now = new Date().toISOString()
    updatedContent = updatedContent.replace(
        /\/\/ Last updated: .*/,
        `// Last updated: ${now}`
    )

    fs.writeFileSync(VIDEOS_TS_PATH, updatedContent, 'utf-8')
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}

// Run main function
main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
