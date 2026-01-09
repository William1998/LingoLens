import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

interface VocabWord {
    word: string
    definition: string
    partOfSpeech: string
    cefrLevel?: string
}

interface VocabFile {
    videoId: string
    title?: string
    title_zh?: string
    extractedAt: string
    difficulty: string
    totalWords: number
    words: VocabWord[]
}

// Theme keywords for topic detection
const themeKeywords = {
    workplace: ['work', 'job', 'burnout', 'deadline', 'overtime', 'career', 'employee', 'boss', 'office'],
    technology: ['tech', 'digital', 'software', 'computer', 'internet', 'data', 'obsolete', 'innovation'],
    health: ['health', 'wellness', 'medical', 'fitness', 'mental', 'physical'],
    business: ['business', 'company', 'market', 'economy', 'finance', 'trade'],
    education: ['education', 'learning', 'student', 'teaching', 'school', 'knowledge'],
    environment: ['environment', 'climate', 'nature', 'pollution', 'sustainable', 'ecology'],
    culture: ['culture', 'tradition', 'art', 'music', 'festival', 'heritage'],
    travel: ['travel', 'tourism', 'journey', 'destination', 'adventure', 'explore'],
    food: ['food', 'cooking', 'cuisine', 'recipe', 'ingredient', 'culinary'],
    engineering: ['engineering', 'construction', 'building', 'design', 'structure', 'mechanical']
}

function analyzeTopics(words: VocabWord[]): string[] {
    const topicScores: Record<string, number> = {}

    // Analyze all words
    words.forEach(wordObj => {
        const text = `${wordObj.word} ${wordObj.definition}`.toLowerCase()

        // Score each theme
        Object.entries(themeKeywords).forEach(([theme, keywords]) => {
            const matches = keywords.filter(keyword => text.includes(keyword)).length
            topicScores[theme] = (topicScores[theme] || 0) + matches
        })
    })

    // Get top 2-3 themes
    return Object.entries(topicScores)
        .filter(([_, score]) => score > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([theme]) => theme)
}

function extractKeyPhrases(words: VocabWord[]): string[] {
    // Extract important multi-word phrases (B2+ difficulty)
    return words
        .filter(w => w.cefrLevel === 'B2' || !w.cefrLevel)
        .map(w => w.word)
        .filter(w => w.split(' ').length > 1) // Multi-word phrases
        .slice(0, 3)
}

function generateTitle(videoId: string, words: VocabWord[]): { title: string, title_zh: string } {
    const topics = analyzeTopics(words)
    const keyPhrases = extractKeyPhrases(words)

    // Extract main theme from vocabulary
    const mainWords = words.slice(0, 5).map(w => w.word).join(', ')

    // Generate English title based on topics and key phrases
    let title = ''
    let title_zh = ''

    if (topics.includes('workplace') || topics.includes('business')) {
        const workThemes = words.filter(w =>
            w.word.toLowerCase().includes('work') ||
            w.definition.includes('工作') ||
            w.definition.includes('职场')
        )

        if (workThemes.some(w => w.word.includes('balance') || w.definition.includes('平衡'))) {
            title = 'Work-Life Balance & Workplace Stress'
            title_zh = '工作与生活平衡及职场压力'
        } else if (workThemes.some(w => w.word.includes('burnout') || w.definition.includes('倦怠'))) {
            title = 'Avoiding Burnout at Work'
            title_zh = '避免职业倦怠'
        } else {
            title = 'Modern Workplace Challenges'
            title_zh = '现代职场挑战'
        }
    } else if (topics.includes('technology')) {
        if (words.some(w => w.word.includes('obsolete') || w.definition.includes('过时'))) {
            title = 'Technology That Won\'t Go Away'
            title_zh = '永不过时的科技'
        } else if (words.some(w => w.word.includes('AI') || w.definition.includes('人工智能'))) {
            title = 'Artificial Intelligence & Innovation'
            title_zh = '人工智能与创新'
        } else {
            title = 'Modern Technology Trends'
            title_zh = '现代科技趋势'
        }
    } else if (topics.includes('health') || topics.includes('wellness')) {
        title = 'Health & Wellness'
        title_zh = '健康与养生'
    } else if (topics.includes('engineering')) {
        if (words.some(w => w.definition.includes('建筑') || w.definition.includes('工程'))) {
            title = 'Engineering & Construction'
            title_zh = '工程与建筑'
        } else {
            title = 'Engineering Innovation'
            title_zh = '工程创新'
        }
    } else if (topics.includes('food')) {
        title = 'Food & Culinary Arts'
        title_zh = '美食与烹饪艺术'
    } else if (topics.includes('travel')) {
        title = 'Travel & Exploration'
        title_zh = '旅行与探索'
    } else if (topics.includes('culture')) {
        title = 'Culture & Traditions'
        title_zh = '文化与传统'
    } else {
        // Fallback: use first few key words
        const topWord = words[0]?.word || videoId
        title = `Learning About ${topWord.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}`
        title_zh = `学习${words[0]?.definition.split('；')[0].split('，')[0] || '新词汇'}`
    }

    return { title, title_zh }
}

async function processVocabFile(filePath: string) {
    console.log(`Processing: ${filePath}`)

    const content = fs.readFileSync(filePath, 'utf-8')
    const data: VocabFile = JSON.parse(content)

    // Skip if already has title
    if (data.title && data.title_zh) {
        console.log(`  ✓ Already has title: ${data.title}`)
        return
    }

    // Generate titles
    const { title, title_zh } = generateTitle(data.videoId, data.words)

    // Add titles to data
    data.title = title
    data.title_zh = title_zh

    // Write back to file
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))

    console.log(`  ✓ Generated: ${title}`)
    console.log(`  ✓ 中文: ${title_zh}`)
}

async function main() {
    const videosDir = path.join(__dirname, '../public/videos')
    const categories = fs.readdirSync(videosDir).filter(item => {
        const itemPath = path.join(videosDir, item)
        return fs.statSync(itemPath).isDirectory()
    })

    console.log('🎬 Starting title generation for all videos...\n')

    let processedCount = 0

    for (const category of categories) {
        const categoryPath = path.join(videosDir, category)
        const files = fs.readdirSync(categoryPath)

        const vocabFiles = files.filter(f => f.endsWith('.vocab.json'))

        for (const file of vocabFiles) {
            const filePath = path.join(categoryPath, file)
            await processVocabFile(filePath)
            processedCount++
        }
    }

    console.log(`\n✅ Complete! Processed ${processedCount} videos.`)
}

main().catch(console.error)
