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

    const discoveredVideos: DiscoveredVideo[] = []

    // Process each video
    for (const videoFile of videoFiles) {
        const result = await processVideo(videoFile)
        if (result) {
            discoveredVideos.push(result)
        }
    }

    // Sort by category, then by ID
    discoveredVideos.sort((a, b) => {
        if (a.category !== b.category) {
            return a.category.localeCompare(b.category)
        }
        return a.id.localeCompare(b.id)
    })

    // Generate TypeScript file
    generateVideosFile(discoveredVideos)

    // Summary
    console.log(chalk.bold('\n📊 Summary\n'))
    console.log(chalk.green(`✅ Discovered: ${discoveredVideos.length} videos`))
    console.log(chalk.cyan(`📝 Generated: ${OUTPUT_FILE}`))

    // Show breakdown by category
    const byCategory = discoveredVideos.reduce((acc, v) => {
        acc[v.category] = (acc[v.category] || 0) + 1
        return acc
    }, {} as Record<string, number>)

    console.log(chalk.gray('\nBy category:'))
    Object.entries(byCategory).forEach(([cat, count]) => {
        console.log(chalk.gray(`  ${cat}: ${count}`))
    })
    console.log()
}

async function processVideo(videoPath: string): Promise<DiscoveredVideo | null> {
    const category = path.dirname(videoPath) as Category
    const filename = path.basename(videoPath, '.mp4')
    const videoId = filename

    console.log(chalk.blue(`🎥 ${videoId}`))

    // Check for subtitle file
    const subtitlePath = videoPath.replace('.mp4', '.ttml')
    const fullSubtitlePath = path.join(VIDEOS_DIR, subtitlePath)

    if (!fs.existsSync(fullSubtitlePath)) {
        console.log(chalk.yellow(`   ⚠️  No subtitle file found, skipping`))
        return null
    }

    // Parse subtitle to get duration and content
    let duration = 360 // default 6 minutes
    let description = 'English learning video'
    let subtitleContent = ''

    try {
        subtitleContent = fs.readFileSync(fullSubtitlePath, 'utf-8')
        const subtitles = parseTTMLNode(subtitleContent)

        if (subtitles.length > 0) {
            // Get duration from last subtitle
            const lastSubtitle = subtitles[subtitles.length - 1]
            duration = Math.ceil(lastSubtitle.endTime / 10) * 10 // Round to nearest 10s

            // Use first subtitle as description
            if (subtitles[0]?.text) {
                description = subtitles[0].text.slice(0, 100)
                if (subtitles[0].text.length > 100) description += '...'
            }
        }
    } catch (error) {
        console.log(chalk.yellow(`   ⚠️  Could not parse subtitle file`))
    }

    // Generate title from filename
    const title = generateTitle(filename, category)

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
    // Parse patterns like: video-food-001, video-tech-001, etc.
    const match = filename.match(/video-([a-z]+)-(\d+)/)

    if (match) {
        const [, cat, num] = match
        const categoryName = cat.charAt(0).toUpperCase() + cat.slice(1)
        return `${categoryName} ${num.padStart(3, '0')}`
    }

    // Fallback: remove .mp4 extension
    return filename.replace('.mp4', '')
}

function generateVideosFile(videos: DiscoveredVideo[]): void {
    const indent = '    '
    const videoObjects = videos.map(v => {
        const baseObject = `    {
        id: '${v.id}',
        title: '${v.title}',
        category: '${v.category}',
        videoFile: '${v.videoFile}',
        subtitleFile: '${v.subtitleFile}',
        duration: ${v.duration},
        difficulty: '${v.difficulty}',
        description: '${v.description.replace(/'/g, "\\'")}'${v.thumbnailUrl ? `,\n        thumbnailUrl: '${v.thumbnailUrl}'` : ''}
    }`
        return baseObject
    }).join(',\n')

    const content = `import type { VideoMetadata } from '@/types/video'

// Auto-generated by discover-videos script
// To regenerate: npm run discover-videos
// Last updated: ${new Date().toISOString()}

export const SAMPLE_VIDEOS: VideoMetadata[] = [
${videoObjects}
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
}

// Run main function
main().catch(error => {
    console.error(chalk.red('\n❌ Fatal error:'), error)
    process.exit(1)
})
