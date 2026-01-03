#!/usr/bin/env node

/**
 * Generate AI Descriptions for Videos
 * 
 * Creates engaging 2-sentence descriptions for videos based on subtitle content
 * 
 * Usage:
 *   npm run generate-descriptions
 *   npm run generate-descriptions -- --videos=video-wellness-001
 *   npm run generate-descriptions -- --category=engineering
 *   npm run generate-descriptions -- --force
 */

import dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(process.cwd(), '.env.local') })
dotenv.config()

import * as fs from 'fs'
import { glob } from 'glob'
import chalk from 'chalk'
import { parseTTMLNode } from '../lib/subtitle-parser-node'
import { generateContent, parseJSONResponse, testConnection } from '../lib/ai-client'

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
const VIDEOS_DATA_FILE = path.join(process.cwd(), 'data', 'videos.ts')

interface VideoDescription {
    videoId: string
    description: string
}

async function main() {
    console.log(chalk.bold.blue('\n📝 AI Description Generator\n'))

    // Test API connection
    if (!isDryRun) {
        console.log(chalk.gray('Testing AI connection...'))
        const connected = await testConnection()
        if (!connected) {
            console.log(chalk.red('❌ API connection failed. Check your OPENAI_API_KEY or GEMINI_API_KEY'))
            process.exit(1)
        }

        // Show which provider is active
        const { getActiveProvider } = await import('../lib/ai-client')
        console.log(chalk.green(`✅ Connected using: ${getActiveProvider()}\n`))
    }

    // Find all TTML files
    console.log(chalk.gray('Scanning for subtitle files...'))
    const ttmlFiles = await glob('**/*.ttml', { cwd: VIDEOS_DIR })

    console.log(chalk.green(`Found ${ttmlFiles.length} subtitle files\n`))

    // Filter based on arguments
    const filesToProcess = filterFiles(ttmlFiles)

    console.log(chalk.cyan(`Processing ${filesToProcess.length} files...\n`))

    const descriptions: VideoDescription[] = []
    let processed = 0
    let skipped = 0
    let failed = 0

    // Process each file
    for (const ttmlFile of filesToProcess) {
        const result = await processFile(ttmlFile, descriptions)

        if (result === 'processed') processed++
        else if (result === 'skipped') skipped++
        else failed++

        // Add delay to avoid rate limiting (3 seconds between requests)
        if (!isDryRun && result === 'processed') {
            await delay(3000)
        }
    }

    // Update videos.ts if we have descriptions
    if (!isDryRun && descriptions.length > 0) {
        updateVideosFile(descriptions)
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

async function processFile(ttmlPath: string, descriptions: VideoDescription[]): Promise<'processed' | 'skipped' | 'failed'> {
    const videoId = extractVideoId(ttmlPath)
    const fullTtmlPath = path.join(VIDEOS_DIR, ttmlPath)

    console.log(chalk.blue(`🔄 ${videoId}: generating description...`))

    try {
        // Parse subtitles
        const subtitleContent = fs.readFileSync(fullTtmlPath, 'utf-8')
        const subtitles = parseTTMLNode(subtitleContent)

        if (subtitles.length === 0) {
            console.log(chalk.yellow(`   ⚠️  No subtitles found`))
            return 'failed'
        }

        // Get full text
        const fullText = subtitles.map(s => s.text).join(' ')

        if (isDryRun) {
            console.log(chalk.gray(`   Dry run: would generate description`))
            return 'processed'
        }

        // Generate description
        const description = await generateDescription(fullText, videoId)

        if (!description) {
            return 'failed'
        }

        descriptions.push({ videoId, description })
        console.log(chalk.green(`✅ ${videoId}: "${description.substring(0, 60)}..."`))

        return 'processed'
    } catch (error) {
        console.log(chalk.red(`❌ ${videoId}: failed - ${error}`))
        return 'failed'
    }
}

async function generateDescription(transcriptText: string, videoId: string): Promise<string | null> {
    const prompt = `
You are a content specialist for a language learning app targeting Chinese learners of English.

Analyze this video transcript and create an engaging description.

**Transcript:**
${transcriptText.substring(0, 2000)} ${transcriptText.length > 2000 ? '...' : ''}

**Requirements:**
- EXACTLY 2 sentences
- Highlight the main topic/theme
- Make it appealing to language learners
- Be concise and clear
- Use simple, engaging language
- IMPORTANT: Do NOT use backticks (\`) in your response
- IMPORTANT: Do NOT repeat program names (e.g., "BBC Learning English", "6 Minute English") - just say "This video" instead

Return ONLY the 2-sentence description text, no extra formatting.
`.trim()

    try {
        const response = await generateContent(prompt)
        // Extract text from response
        const description = response.trim()

        if (description && description.length > 10) {
            return description
        }

        throw new Error('Invalid description format')
    } catch (error) {
        console.log(chalk.yellow(`   ⚠️  Description generation failed`))
        return null
    }
}

function updateVideosFile(descriptions: VideoDescription[]) {
    console.log(chalk.gray('\n📝 Updating videos.ts...'))

    // Read current videos.ts
    let content = fs.readFileSync(VIDEOS_DATA_FILE, 'utf-8')

    // Update descriptions
    for (const { videoId, description } of descriptions) {
        // Find and replace description for this video  
        // Match backtick, double quote, or single quote patterns
        const regexBacktick = new RegExp(
            `(id:\\s*'${videoId}'[\\s\\S]*?description:\\s*)\`[^\`]*\``,
            'g'
        )
        const regexDouble = new RegExp(
            `(id:\\s*'${videoId}'[\\s\\S]*?description:\\s*)"[^"]*"`,
            'g'
        )
        const regexSingle = new RegExp(
            `(id:\\s*'${videoId}'[\\s\\S]*?description:\\s*)'[^']*'`,
            'g'
        )

        // Escape backticks in description (unlikely but safe)
        const escapedDescription = description.replace(/`/g, '\\`')

        // Try all patterns (backtick preferred)
        if (content.match(regexBacktick)) {
            content = content.replace(regexBacktick, `$1\`${escapedDescription}\``)
        } else if (content.match(regexDouble)) {
            content = content.replace(regexDouble, `$1\`${escapedDescription}\``)
        } else {
            content = content.replace(regexSingle, `$1\`${escapedDescription}\``)
        }
    }

    fs.writeFileSync(VIDEOS_DATA_FILE, content, 'utf-8')
    console.log(chalk.green(`✅ Updated ${descriptions.length} descriptions in videos.ts`))
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}

// Run main function
main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
