import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

interface VocabFile {
    videoId: string
    title?: string
    title_zh?: string
    description?: string
    description_zh?: string
}

interface VideoMetadata {
    id: string
    title: string
    title_zh?: string
    category: string
    videoFile: string
    subtitleFile: string
    duration: number
    difficulty: string
    description: string
    description_zh?: string
    thumbnailUrl: string
}

async function main() {
    const videosFilePath = path.join(__dirname, '../data/videos.ts')
    const videosDir = path.join(__dirname, '../public/videos')

    console.log('📖 Reading videos.ts...')
    const videosContent = fs.readFileSync(videosFilePath, 'utf-8')

    // Extract current video data
    const videoMatches = Array.from(videosContent.matchAll(/\{\s*id:\s*'([^']+)',\s*title:\s*'([^']+)',/gs))

    console.log(`Found ${videoMatches.length} videos in videos.ts\n`)

    const titleMap = new Map<string, { title: string, title_zh: string, description?: string, description_zh?: string }>()

    // Scan all vocab.json files
    const categories = fs.readdirSync(videosDir).filter(item => {
        const itemPath = path.join(videosDir, item)
        return fs.statSync(itemPath).isDirectory()
    })

    for (const category of categories) {
        const categoryPath = path.join(videosDir, category)
        const files = fs.readdirSync(categoryPath)

        const vocabFiles = files.filter(f => f.endsWith('.vocab.json'))

        for (const file of vocabFiles) {
            const filePath = path.join(categoryPath, file)
            const content = fs.readFileSync(filePath, 'utf-8')
            const data: VocabFile = JSON.parse(content)

            if (data.title && data.title_zh) {
                // Map multiple possible ID formats to the same title
                const baseId = data.videoId
                const legacyId = category + '-' + baseId.split('-').pop() // e.g., business-001

                titleMap.set(baseId, {
                    title: data.title,
                    title_zh: data.title_zh,
                    description: data.description,
                    description_zh: data.description_zh
                })
                titleMap.set(legacyId, {
                    title: data.title,
                    title_zh: data.title_zh,
                    description: data.description,
                    description_zh: data.description_zh
                })

                console.log(`✓ ${baseId}: ${data.title}`)
            }
        }
    }

    console.log(`\n📝 Updating ${titleMap.size} video titles...`)

    let updatedContent = videosContent
    let updateCount = 0

    // Replace titles in the content
    for (const [videoId, titles] of titleMap) {
        // Match the video entry and replace just the title line
        const titleRegex = new RegExp(`(id:\\s*'${videoId.replace(/[-]/g, '\\-')}',\\s*\\n\\s*title:\\s*)'[^']*'`, 'g')
        const match = titleRegex.exec(updatedContent)

        if (match) {
            updatedContent = updatedContent.replace(
                titleRegex,
                `$1'${titles.title.replace(/'/g, "\\'")}'`
            )
            updateCount++
        }
    }

    // Write back to file
    fs.writeFileSync(videosFilePath, updatedContent)

    console.log(`\n✅ Updated ${updateCount} video titles in videos.ts!`)
    console.log('💡 Note: Run this script whenever you add new videos or update vocab.json titles')
}

main().catch(console.error)
