#!/usr/bin/env node

import * as fs from 'fs'
import * as path from 'path'
import { glob } from 'glob'
import chalk from 'chalk'
import { parseTTMLNode } from '../lib/subtitle-parser-node'
import { getVideoDifficulty } from './analyze-difficulty'
import type { Category, Difficulty } from '../types/video'

const PUBLIC_DIR = path.join(process.cwd(), 'public')
const VIDEOS_DIR = path.join(PUBLIC_DIR, 'videos')
const OUTPUT_FILE = path.join(process.cwd(), 'data', 'videos.ts')

// Parse command line arguments
const args = process.argv.slice(2)
const shouldAnalyzeDifficulty = args.includes('--analyze-difficulty')

// Types
interface DiscoveredVideo {
    id: string
    title: string
    category: Category
    videoFile: string
    subtitleFile: string
    duration: number
    difficulty: 'beginner' | 'intermediate' | 'advanced'
    description: string
    thumbnailUrl?: string
}

async function main() {
    console.log(chalk.bold.blue('\n🔍 LingoLens Video Discovery\n'))

    // Find all MP4 files
    console.log(chalk.gray('Scanning for video files...'))
    const videoFiles = await glob('**/*.mp4', { cwd: VIDEOS_DIR })

    console.log(chalk.green(`Found ${videoFiles.length} video files\n`))

    const videos: DiscoveredVideo[] = []

    for (const videoFile of videoFiles) {
        const video = await discoverVideo(videoFile)
        if (video) {
            videos.push(video)
        }
    }

    // Generate videos.ts file
    generateVideosFile(videos)

    // Summary
    console.log(chalk.bold('\n📊 Summary\n'))
    console.log(chalk.green(`✅ Discovered: ${videos.length} videos`))
    console.log(chalk.green(`📝 Generated: ${OUTPUT_FILE}`))

    // Group by category
    const categories = videos.reduce((acc, v) => {
        acc[v.category] = (acc[v.category] || 0) + 1
        return acc
    }, {} as Record<string, number>)

    console.log(chalk.cyan('\nBy category:'))
    Object.entries(categories).forEach(([cat, count]) => {
        console.log(chalk.gray(`  ${cat}: ${count}`))
    })
    console.log()
}

async function discoverVideo(videoPath: string): Promise<DiscoveredVideo | null> {
    const videoId = path.basename(videoPath, '.mp4')
    const category = path.dirname(videoPath) as Category

    console.log(chalk.blue(`🎥 ${videoId}`))

    // Check for subtitle file
    const subtitlePath = videoPath.replace('.mp4', '.ttml')
    const fullSubtitlePath = path.join(VIDEOS_DIR, subtitlePath)

    if (!fs.existsSync(fullSubtitlePath)) {
        console.log(chalk.yellow(`   ⚠️  No subtitle file found`))
        return null
    }

    // Get video duration using ffprobe
    const fullVideoPath = path.join(VIDEOS_DIR, videoPath)
    let duration = 300 // default

    try {
        const { execSync } = require('child_process')
        const output = execSync(
            `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${fullVideoPath}"`,
            { encoding: 'utf-8' }
        )
        duration = Math.round(parseFloat(output.trim()))
    } catch {
        // Fallback to default if ffprobe not available
    }

    // Parse subtitle for description
    let description = 'A LingoLens video'
    let subtitleContent: string | null = null

    try {
        subtitleContent = fs.readFileSync(fullSubtitlePath, 'utf-8')
        const subtitles = parseTTMLNode(subtitleContent)

        if (subtitles.length > 0) {
            // Use first subtitle sentence as description
            description = subtitles[0].text.slice(0, 100)
            if (subtitles[0].text.length > 100) description += '...'
        }
    } catch (error) {
        console.log(chalk.yellow(`   ⚠️  Could not parse subtitle file`))
    }

    // Generate title from filename
    const title = generateTitle(videoId, category)

    console.log(chalk.gray(`   ✓ ${title}`))
    console.log(chalk.gray(`   ✓ Duration: ${duration}s`))

    // Determine difficulty
    let difficulty: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'
    if (shouldAnalyzeDifficulty && subtitleContent) {
        difficulty = await getVideoDifficulty(subtitlePath, subtitleContent) as any
    }

    // Check for thumbnail
    const thumbnailPath = videoPath.replace('.mp4', '.jpg')
    const fullThumbnailPath = path.join(VIDEOS_DIR, thumbnailPath)
    const hasThumbnail = fs.existsSync(fullThumbnailPath)

    if (hasThumbnail) {
        console.log(chalk.gray(`   ✓ Thumbnail found`))
    }

    return {
        id: videoId,
        title,
        category,
        videoFile: videoPath.replace(/\\/g, '/'),
        subtitleFile: subtitlePath.replace(/\\/g, '/'),
        duration,
        difficulty,
        description,
        thumbnailUrl: hasThumbnail ? `/videos/${thumbnailPath.replace(/\\/g, '/')}` : undefined
    }
}

function generateTitle(filename: string, category: string): string {
    // Extract number from filename like 'video-wellness-001'
    const match = filename.match(/(\d+)$/)
    const number = match ? match[1] : '???'

    // Capitalize category
    const categoryName = category.charAt(0).toUpperCase() + category.slice(1)

    return `${categoryName} ${number}`
}

function generateVideosFile(videos: DiscoveredVideo[]): void {
    // Sort videos
    videos.sort((a, b) => {
        if (a.category !== b.category) {
            return a.category.localeCompare(b.category)
        }
        return a.id.localeCompare(b.id)
    })

    const videoEntries = videos.map(v => {
        const fields = [
            `        id: '${v.id}',`,
            `        title: '${v.title}',`,
            `        category: '${v.category}',`,
            `        videoFile: '${v.videoFile}',`,
            `        subtitleFile: '${v.subtitleFile}',`,
            `        duration: ${v.duration},`,
            `        difficulty: '${v.difficulty}',`,
            `        description: \`${v.description.replace(/`/g, '\\`')}\``,
        ]

        if (v.thumbnailUrl) {
            fields.push(`        thumbnailUrl: '${v.thumbnailUrl}'`)
        }

        return `    {\n${fields.join('\n')}\n    }`
    }).join(',\n')

    const content = `import type { VideoMetadata } from '@/types/video'

// Auto-generated by discover-videos script
// To regenerate: npm run discover-videos
// Last updated: ${new Date().toISOString()}

export const SAMPLE_VIDEOS: VideoMetadata[] = [
${videoEntries}
]

// Get all videos
export function getAllVideos(): VideoMetadata[] {
    return SAMPLE_VIDEOS
}

// Get videos by category
export function getVideosByCategory(category: string): VideoMetadata[] {
    if (category === 'all') {
        return SAMPLE_VIDEOS
    }
    return SAMPLE_VIDEOS.filter(v => v.category === category)
}

// Get video by ID
export function getVideoById(id: string): VideoMetadata | undefined {
    return SAMPLE_VIDEOS.find(v => v.id === id)
}
`

    fs.writeFileSync(OUTPUT_FILE, content, 'utf-8')
    console.log(chalk.green(`📝 Generated: ${OUTPUT_FILE}`))
}

main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
