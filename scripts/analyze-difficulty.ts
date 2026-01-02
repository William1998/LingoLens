#!/usr/bin/env node

import * as fs from 'fs'
import * as path from 'path'
import chalk from 'chalk'
import { parseTTMLNode } from '../lib/subtitle-parser-node'
import { generateContent, parseJSONResponse, testConnection } from '../lib/gemini-client'

/**
 * Analyze video difficulty based on subtitle content
 * Returns: beginner | intermediate | advanced
 */

async function analyzeDifficulty(subtitleText: string): Promise<string> {
    const prompt = `
You are a language learning expert specializing in CEFR (Common European Framework of Reference) levels.

Analyze this English video transcript and determine the difficulty level for Chinese learners:

**Transcript:**
${subtitleText}

**Difficulty Levels:**
- **beginner** (A1-A2): Simple vocabulary, present tense, basic concepts, short sentences, everyday topics
- **intermediate** (B1-B2): Common vocabulary, varied tenses, moderate complexity, longer sentences, familiar topics
- **advanced** (C1-C2): Sophisticated vocabulary, complex grammar, abstract concepts, nuanced language, specialized topics

**Analysis Criteria:**
1. Vocabulary complexity (common vs. rare words)
2. Sentence structure (simple vs. complex)
3. Grammar patterns (basic vs. advanced)
4. Topic sophistication (everyday vs. specialized)
5. Language subtlety (literal vs. figurative)

Return ONLY a JSON object:
{
  "difficulty": "beginner" | "intermediate" | "advanced",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation",
  "cefrLevel": "A1" | "A2" | "B1" | "B2" | "C1" | "C2"
}
`.trim()

    try {
        const response = await generateContent(prompt)
        const result = parseJSONResponse(response) as any

        if (result && result.difficulty) {
            console.log(chalk.gray(`   AI Analysis: ${result.difficulty} (${result.cefrLevel}) - Confidence: ${(result.confidence * 100).toFixed(0)}%`))
            console.log(chalk.gray(`   Reasoning: ${result.reasoning}`))
            return result.difficulty
        }

        throw new Error('Invalid response format')
    } catch (error) {
        console.log(chalk.yellow(`   ⚠️  AI analysis failed, defaulting to intermediate`))
        return 'intermediate'
    }
}

/**
 * Extract difficulty from filename override
 * Examples: video-food-001-beginner.ttml → 'beginner'
 */
function extractDifficultyFromFilename(filename: string): string | null {
    const lower = filename.toLowerCase()
    if (lower.includes('-beginner')) return 'beginner'
    if (lower.includes('-intermediate')) return 'intermediate'
    if (lower.includes('-advanced')) return 'advanced'
    return null
}

/**
 * Get difficulty for a video file
 * Priority: filename override > AI analysis
 */
export async function getVideoDifficulty(
    subtitlePath: string,
    subtitleContent: string
): Promise<string> {
    // Check filename override first
    const filenameOverride = extractDifficultyFromFilename(subtitlePath)
    if (filenameOverride) {
        console.log(chalk.cyan(`   📌 Filename override: ${filenameOverride}`))
        return filenameOverride
    }

    // AI analysis
    console.log(chalk.gray(`   🤖 Analyzing difficulty with AI...`))
    const subtitles = parseTTMLNode(subtitleContent)
    const fullText = subtitles.map(s => s.text).join(' ')

    return await analyzeDifficulty(fullText)
}

// CLI usage
async function main() {
    const args = process.argv.slice(2)
    const subtitleFile = args[0]

    if (!subtitleFile) {
        console.log(chalk.red('Usage: tsx scripts/analyze-difficulty.ts <subtitle-file.ttml>'))
        process.exit(1)
    }

    console.log(chalk.bold.blue('\n🎓 Video Difficulty Analyzer\n'))

    // Test API connection
    console.log(chalk.gray('Testing Gemini API connection...'))
    const connected = await testConnection()
    if (!connected) {
        console.log(chalk.red('❌ API connection failed'))
        process.exit(1)
    }
    console.log(chalk.green('✅ API connection successful\n'))

    // Read subtitle file
    const content = fs.readFileSync(subtitleFile, 'utf-8')
    const difficulty = await getVideoDifficulty(subtitleFile, content)

    console.log(chalk.bold.green(`\n✅ Difficulty: ${difficulty}\n`))
}

// Run if called directly
if (require.main === module) {
    main().catch(error => {
        console.error(chalk.red('\n❌ Fatal error:'), error)
        process.exit(1)
    })
}
