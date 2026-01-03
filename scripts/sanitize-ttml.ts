#!/usr/bin/env node

/**
 * Sanitize TTML Subtitle Files
 * 
 * Fixes common issues in TTML files:
 * - Replaces <br /> tags with actual space characters
 * - Normalizes whitespace
 * - Preserves all timing and formatting
 * 
 * Usage:
 *   npm run sanitize-ttml                    # All files
 *   npm run sanitize-ttml -- --videos=video-wellness-001
 *   npm run sanitize-ttml -- --category=engineering
 *   npm run sanitize-ttml -- --backup        # Create .bak files
 */

import * as fs from 'fs'
import * as path from 'path'
import { glob } from 'glob'
import chalk from 'chalk'

// Parse command line arguments
const args = process.argv.slice(2)
const createBackup = args.includes('--backup')
const isDryRun = args.includes('--dry-run')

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

async function main() {
    console.log(chalk.bold.blue('\n🧹 TTML Sanitization Tool\n'))

    // Find all TTML files
    console.log(chalk.gray('Scanning for TTML files...'))
    const ttmlFiles = await glob('**/*.ttml', { cwd: VIDEOS_DIR })

    console.log(chalk.green(`Found ${ttmlFiles.length} TTML files\n`))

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

    try {
        // Read original file
        const originalContent = fs.readFileSync(fullTtmlPath, 'utf-8')

        // Check if file needs sanitization
        const hasBrTags = originalContent.includes('<br')

        if (!hasBrTags) {
            console.log(chalk.gray(`⏭️  ${videoId}: already clean`))
            return 'skipped'
        }

        console.log(chalk.blue(`🔄 ${videoId}: sanitizing...`))

        // Sanitize content
        const sanitizedContent = sanitizeTTML(originalContent)

        // Count changes
        const brTagCount = (originalContent.match(/<br\s*\/?>/gi) || []).length
        console.log(chalk.gray(`   Removed ${brTagCount} <br /> tags`))

        if (isDryRun) {
            console.log(chalk.gray(`   Dry run: would save sanitized file`))
            return 'processed'
        }

        // Create backup if requested
        if (createBackup) {
            const backupPath = fullTtmlPath + '.bak'
            fs.writeFileSync(backupPath, originalContent, 'utf-8')
            console.log(chalk.gray(`   Created backup: ${path.basename(backupPath)}`))
        }

        // Write sanitized file
        fs.writeFileSync(fullTtmlPath, sanitizedContent, 'utf-8')
        console.log(chalk.green(`✅ ${videoId}: sanitized`))

        return 'processed'
    } catch (error) {
        console.log(chalk.red(`❌ ${videoId}: failed - ${error}`))
        return 'failed'
    }
}

/**
 * Sanitize TTML content
 * - Replace <br /> with space
 * - Normalize whitespace
 */
function sanitizeTTML(content: string): string {
    // Replace all variations of br tags with a single space
    let sanitized = content
        .replace(/<br\s*\/>/gi, ' ')     // <br />
        .replace(/<br>/gi, ' ')          // <br>
        .replace(/<br\s+>/gi, ' ')       // <br >

    // Normalize multiple spaces to single space (but preserve line breaks)
    sanitized = sanitized.replace(/([^\n]) {2,}/g, '$1 ')

    return sanitized
}

// Run main function
main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
