#!/usr/bin/env node

/**
 * Content Guardrails - Check for Inappropriate Content
 * 
 * Analyzes video subtitles for:
 * - Sponsored/advertising content
 * - Sexual or inappropriate content
 * - Profanity or crude language
 * - Political or sensitive topics
 * 
 * Usage:
 *   npm run check-content                    # Audit all videos
 *   npm run check-content -- --videos=video-wellness-001
 *   npm run check-content -- --category=engineering
 *   npm run check-content -- --report        # Generate report only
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

// Parse command line arguments
const args = process.argv.slice(2)
const isDryRun = args.includes('--dry-run')
const generateReport = args.includes('--report') || args.includes('--all')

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
const REPORT_FILE = path.join(process.cwd(), 'content-report.json')

interface ContentCheck {
    videoId: string
    appropriate: boolean
    flags: string[]
    severity: 'low' | 'medium' | 'high'
    reasoning: string
}

async function main() {
    console.log(chalk.bold.blue('\n🛡️  Content Guardrails\n'))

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

    console.log(chalk.cyan(`Checking ${filesToProcess.length} videos...\n`))

    const results: ContentCheck[] = []
    let appropriate = 0
    let flagged = 0
    let failed = 0

    // Process each file
    for (const ttmlFile of filesToProcess) {
        const result = await processFile(ttmlFile, results)

        if (result === 'appropriate') appropriate++
        else if (result === 'flagged') flagged++
        else failed++

        // Add delay to avoid rate limiting
        if (!isDryRun && result !== 'failed') {
            await delay(1000)
        }
    }

    // Generate report if requested
    if (generateReport && results.length > 0) {
        saveReport(results)
    }

    // Summary
    console.log(chalk.bold('\n📊 Summary\n'))
    console.log(chalk.green(`✅ Appropriate: ${appropriate}`))
    console.log(chalk.yellow(`⚠️  Flagged: ${flagged}`))
    if (failed > 0) {
        console.log(chalk.red(`❌ Failed to check: ${failed}`))
    }

    if (flagged > 0) {
        console.log(chalk.yellow('\n⚠️  Some videos were flagged. Review content-report.json for details.'))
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

async function processFile(ttmlPath: string, results: ContentCheck[]): Promise<'appropriate' | 'flagged' | 'failed'> {
    const videoId = extractVideoId(ttmlPath)
    const fullTtmlPath = path.join(VIDEOS_DIR, ttmlPath)

    console.log(chalk.blue(`🔍 ${videoId}: checking content...`))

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
            console.log(chalk.gray(`   Dry run: would check content`))
            return 'appropriate'
        }

        // Check content
        const check = await checkContent(fullText, videoId)

        if (!check) {
            return 'failed'
        }

        results.push(check)

        if (check.appropriate) {
            console.log(chalk.green(`✅ ${videoId}: appropriate`))
            return 'appropriate'
        } else {
            const flagStr = check.flags.join(', ')
            console.log(chalk.yellow(`⚠️  ${videoId}: ${check.severity} - ${flagStr}`))
            console.log(chalk.gray(`   ${check.reasoning}`))
            return 'flagged'
        }
    } catch (error) {
        console.log(chalk.red(`❌ ${videoId}: check failed - ${error}`))
        return 'failed'
    }
}

async function checkContent(transcriptText: string, videoId: string): Promise<ContentCheck | null> {
    const prompt = `
You are a content moderator for a language learning app targeting Chinese learners of English.

Analyze this video transcript for content appropriateness.

**Transcript:**
${transcriptText.substring(0, 3000)} ${transcriptText.length > 3000 ? '...' : ''}

**Flag content if it contains:**
- Sponsored content or advertisements (brand promotions, product placements)
- Sexual content or innuendo
- Profanity or crude language (including mild profanity)
- Inappropriate topics for language learners
- Political or highly sensitive topics

**Severity levels:**
- low: Minor issues, may be acceptable (e.g., brief mention of a brand)
- medium: Notable concerns, needs review (e.g., crude humor)
- high: Clearly inappropriate, should be excluded (e.g., explicit content)

Return ONLY a JSON object:
{
  "appropriate": true or false,
  "flags": ["sponsored", "profanity", "sexual", "political"],
  "severity": "low" or "medium" or "high",
  "reasoning": "brief explanation"
}

Be strict but fair. Educational content about sensitive topics is acceptable.
`.trim()

    try {
        const response = await generateContent(prompt)
        const result = parseJSONResponse(response) as any

        if (result && typeof result.appropriate === 'boolean') {
            return {
                videoId,
                appropriate: result.appropriate,
                flags: result.flags || [],
                severity: result.severity || 'low',
                reasoning: result.reasoning || ''
            }
        }

        throw new Error('Invalid response format')
    } catch (error) {
        console.log(chalk.yellow(`   ⚠️  Content check failed`))
        return null
    }
}

function saveReport(results: ContentCheck[]) {
    console.log(chalk.gray('\n📝 Saving report...'))

    const report = {
        generatedAt: new Date().toISOString(),
        total: results.length,
        appropriate: results.filter(r => r.appropriate).length,
        flagged: results.filter(r => !r.appropriate).length,
        results: results
    }

    fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2), 'utf-8')
    console.log(chalk.green(`✅ Report saved to content-report.json`))
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}

// Run main function
main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
