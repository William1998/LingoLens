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
    description?: string
    description_zh?: string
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

function generateDescription(videoId: string, words: VocabWord[], title: string): { description: string, description_zh: string } {
    const topics = analyzeTopics(words)
    const keyWords = words.slice(0, 5).map(w => w.word).join(', ')

    // Generate descriptions based on title and content
    let description = ''
    let description_zh = ''

    if (title.includes('Work-Life Balance')) {
        description = 'Explore why work can make people unhappy and learn practical English phrases to describe stress, burnout, and boring jobs. The BBC Six Minute English discussion links fast-paced British work culture to mood at work and includes a quick quiz to help learners talk about jobs in English.'
        description_zh = '探索为什么工作会让人不快乐，学习描述压力、倦怠和无聊工作的实用英语短语。BBC六分钟英语讨论将快节奏的英国工作文化与工作情绪联系起来，并包含一个快速测验，帮助学习者用英语谈论工作。'
    } else if (title.includes('Avoiding Burnout')) {
        description = 'Learn key English vocabulary about workplace burnout and mental health. This video explains the warning signs of burnout and practical strategies for managing workplace stress while maintaining productivity.'
        description_zh = '学习关于职场倦怠和心理健康的关键英语词汇。本视频解释了倦怠的预警信号，以及在保持生产力的同时管理职场压力的实用策略。'
    } else if (title.includes('Technology That Won\'t Go Away')) {
        description = 'Discover technologies that refuse to become obsolete despite newer alternatives. Learn English vocabulary about innovation, legacy systems, and the surprising resilience of older technology in modern life.'
        description_zh = '发现那些尽管有更新的替代品却拒绝过时的技术。学习关于创新、遗留系统以及旧技术在现代生活中令人惊讶的韧性的英语词汇。'
    } else if (topics.includes('engineering')) {
        description = 'Learn about engineering marvels and construction techniques while building your English vocabulary. This video explains key concepts in civil engineering, architecture, and modern building technology.'
        description_zh = '了解工程奇迹和建筑技术，同时扩展您的英语词汇。本视频解释了土木工程、建筑和现代建筑技术的关键概念。'
    } else if (topics.includes('food')) {
        description = 'Explore culinary arts and food culture while learning essential English vocabulary for discussing cooking, ingredients, and dining. Perfect for language learners interested in gastronomy.'
        description_zh = '探索烹饪艺术和饮食文化，同时学习讨论烹饪、食材和用餐的基本英语词汇。非常适合对美食感兴趣的语言学习者。'
    } else if (topics.includes('health') || topics.includes('wellness')) {
        description = 'Understand important health and wellness concepts while expanding your English medical vocabulary. This video covers key terms related to physical and mental well-being.'
        description_zh = '了解重要的健康和养生概念，同时扩展您的英语医学词汇。本视频涵盖与身心健康相关的关键术语。'
    } else if (topics.includes('culture')) {
        description = 'Discover cultural traditions and heritage while learning English vocabulary for discussing customs, festivals, and social practices from around the world.'
        description_zh = '发现文化传统和遗产，同时学习讨论来自世界各地的习俗、节日和社会习俗的英语词汇。'
    } else if (topics.includes('travel')) {
        description = 'Learn travel and tourism vocabulary while exploring exciting destinations. This video helps you practice English expressions for discussing adventures, journeys, and exploration.'
        description_zh = '学习旅行和旅游词汇，同时探索令人兴奋的目的地。本视频帮助您练习讨论冒险、旅程和探索的英语表达。'
    } else {
        // Generic description based on key vocabulary
        const topWords = words.slice(0, 3).map(w => w.word).join(', ')
        description = `Learn essential English vocabulary including ${topWords}. This video provides practical examples and context to help you master these important words and phrases.`
        description_zh = `学习包括${words.slice(0, 3).map(w => w.definition.split('；')[0].split('，')[0]).join('、')}在内的基本英语词汇。本视频提供实用的例子和语境，帮助您掌握这些重要的单词和短语。`
    }

    return { description, description_zh }
}

async function processVocabFile(filePath: string) {
    console.log(`Processing: ${filePath}`)

    const content = fs.readFileSync(filePath, 'utf-8')
    const data: VocabFile = JSON.parse(content)

    // Skip if already has title and descriptions
    if (data.title && data.title_zh && data.description && data.description_zh) {
        console.log(`  ✓ Already has title and description: ${data.title}`)
        return
    }

    // Generate titles if needed
    if (!data.title || !data.title_zh) {
        const { title, title_zh } = generateTitle(data.videoId, data.words)
        data.title = title
        data.title_zh = title_zh
        console.log(`  ✓ Generated title: ${title}`)
        console.log(`  ✓ 中文标题: ${title_zh}`)
    }

    // Generate descriptions if needed
    if (!data.description || !data.description_zh) {
        const { description, description_zh } = generateDescription(data.videoId, data.words, data.title)
        data.description = description
        data.description_zh = description_zh
        console.log(`  ✓ Generated description`)
        console.log(`  ✓ 中文描述: ${description_zh.substring(0, 50)}...`)
    }

    // Write back to file
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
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
