#!/usr/bin/env node

/**
 * Generate Video Thumbnails
 * 
 * Extracts thumbnail images from video files using ffmpeg
 * Extracts frame at 10% mark of video duration
 * 
 * Usage:
 *   npm run generate-thumbnails
 *   npm run generate-thumbnails -- --videos=video-wellness-001
 *   npm run generate-thumbnails -- --category=engineering
 * 
 * Requirements:
 *   - ffmpeg must be installed and in PATH
 */

import * as fs from 'fs'
import * as path from 'path'
import { glob } from 'glob'
import chalk from 'chalk'
import { execSync } from 'child_process'

// Parse command line arguments
const args = process.argv.slice(2)
const isDryRun = args.includes('--dry-run')
const forceRegenerate = args.includes('--force')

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
const EXTRACT_PERCENTAGE = 0.1 // Extract at 10% of video

async function main() {
    console.log(chalk.bold.blue('\n🖼️  Video Thumbnail Generator\n'))

    // Check if ffmpeg is installed
    if (!checkFfmpeg()) {
        console.log(chalk.red('❌ ffmpeg is not installed or not in PATH'))
        console.log(chalk.yellow('\nPlease install ffmpeg:'))
        console.log(chalk.gray('  Windows: choco install ffmpeg'))
        console.log(chalk.gray('  macOS:   brew install ffmpeg'))
        console.log(chalk.gray('  Linux:   sudo apt install ffmpeg\n'))
        process.exit(1)
    }

    console.log(chalk.green('✅ ffmpeg detected\n'))

    // Find all MP4 files
    console.log(chalk.gray('Scanning for video files...'))
    const videoFiles = await glob('**/*.mp4', { cwd: VIDEOS_DIR })

    console.log(chalk.green(`Found ${videoFiles.length} video files\n`))

    // Filter based on arguments
    const filesToProcess = filterFiles(videoFiles)

    console.log(chalk.cyan(`Processing ${filesToProcess.length} files...\n`))

    let processed = 0
    let skipped = 0
    let failed = 0

    // Process each file
    for (const videoFile of filesToProcess) {
        const result = await processFile(videoFile)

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

function checkFfmpeg(): boolean {
    try {
        execSync('ffmpeg -version', { stdio: 'ignore' })
        return true
    } catch {
        return false
    }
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

function extractVideoId(videoPath: string): string {
    const basename = path.basename(videoPath, '.mp4')
    return basename
}

async function processFile(videoPath: string): Promise<'processed' | 'skipped' | 'failed'> {
    const videoId = extractVideoId(videoPath)
    const fullVideoPath = path.join(VIDEOS_DIR, videoPath)
    const thumbnailPath = fullVideoPath.replace('.mp4', '.jpg')

    // Check if thumbnail already exists
    if (!forceRegenerate && fs.existsSync(thumbnailPath)) {
        console.log(chalk.gray(`⏭️  ${videoId}: thumbnail exists`))
        return 'skipped'
    }

    console.log(chalk.blue(`🔄 ${videoId}: extracting thumbnail...`))

    try {
        if (isDryRun) {
            console.log(chalk.gray(`   Dry run: would extract to ${path.basename(thumbnailPath)}`))
            return 'processed'
        }

        // Get video duration
        const duration = getVideoDuration(fullVideoPath)

        if (!duration) {
            throw new Error('Could not get video duration')
        }

        // Calculate timestamp (10% of duration)
        const timestamp = duration * EXTRACT_PERCENTAGE
        const timeString = formatTimestamp(timestamp)

        // Extract frame using ffmpeg
        const command = `ffmpeg -i "${fullVideoPath}" -ss ${timeString} -vframes 1 -q:v 2 "${thumbnailPath}" -y`

        execSync(command, { stdio: 'ignore' })

        // Verify thumbnail was created
        if (!fs.existsSync(thumbnailPath)) {
            throw new Error('Thumbnail file was not created')
        }

        const stats = fs.statSync(thumbnailPath)
        const sizeMB = (stats.size / 1024 / 1024).toFixed(2)

        console.log(chalk.green(`✅ ${videoId}: created (${sizeMB} MB)`))

        return 'processed'
    } catch (error) {
        console.log(chalk.red(`❌ ${videoId}: failed - ${error}`))
        return 'failed'
    }
}

function getVideoDuration(videoPath: string): number | null {
    try {
        const command = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`
        const output = execSync(command, { encoding: 'utf-8' })
        return parseFloat(output.trim())
    } catch {
        return null
    }
}

function formatTimestamp(seconds: number): string {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Run main function
main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
