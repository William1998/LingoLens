import { GoogleGenerativeAI } from '@google/generative-ai'

/**
 * Google AI (Gemini) Client for vocabulary extraction
 * Uses gemini-3-flash-preview with fallback to gemini-2.5-flash
 */

const API_KEY_VAR = 'GEMINI_API_KEY'

// Lazy initialization holder
let genAI: GoogleGenerativeAI | null = null

function getGenAIClient(): GoogleGenerativeAI {
    if (!genAI) {
        const apiKey = process.env[API_KEY_VAR] || ''
        if (!apiKey) {
            console.warn(`⚠️ Warning: ${API_KEY_VAR} not found in environment variables`)
        }
        genAI = new GoogleGenerativeAI(apiKey)
    }
    return genAI
}

// Model configuration
// NOTE: Using currently available models
// If the user-specified models become available, update these
const MODEL_PRIMARY = 'gemini-3-flash-preview' // Latest experimental flash model
const MODEL_FALLBACK = 'gemini-2.5-flash'     // Stable fallback

interface ExtractionOptions {
    temperature?: number
    maxOutputTokens?: number
}

/**
 * Initialize Gemini model with retry fallback
 */
function getModel(useFallback = false) {
    const client = getGenAIClient()
    const modelName = useFallback ? MODEL_FALLBACK : MODEL_PRIMARY

    return client.getGenerativeModel({
        model: modelName,
        generationConfig: {
            temperature: 0.3, // Lower temp for more consistent structured output
            maxOutputTokens: 8192, // Increased to prevent truncation
            responseMimeType: 'application/json',
        },
    })
}

/**
 * Generate content with automatic fallback
 */
export async function generateContent(
    prompt: string,
    options: ExtractionOptions = {}
): Promise<string> {
    try {
        // Try primary model first
        const model = getModel(false)
        const result = await model.generateContent(prompt)
        const response = result.response
        return response.text()
    } catch (primaryError: any) {
        console.warn(`⚠️ Primary model (${MODEL_PRIMARY}) failed, trying fallback...`)

        try {
            // Fallback to secondary model
            const model = getModel(true)
            const result = await model.generateContent(prompt)
            const response = result.response
            return response.text()
        } catch (fallbackError: any) {
            throw new Error(`Both models failed. Primary: ${primaryError.message}, Fallback: ${fallbackError.message}`)
        }
    }
}

/**
 * Parse JSON response from Gemini
 */
export function parseJSONResponse<T>(text: string): T {
    try {
        return JSON.parse(text)
    } catch (error) {
        // Strategy 1: Try to extract JSON from code blocks
        const jsonMatch = text.match(/```(?:json)?\n?([\s\S]*?)\n?```/)
        if (jsonMatch) {
            try {
                return JSON.parse(jsonMatch[1])
            } catch (e) {
                // iterate deeper
            }
        }

        // Strategy 2: Find the first '{' and the last '}'
        const firstOpen = text.indexOf('{')
        const lastClose = text.lastIndexOf('}')

        if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
            const potentialJson = text.substring(firstOpen, lastClose + 1)
            try {
                return JSON.parse(potentialJson)
            } catch (e: any) {
                console.error(`❌ Parse failed on potential subset: ${e.message}`)
            }
        }

        console.error('❌ JSON Parse Error. Raw response start:', text.slice(0, 200) + '...')
        throw new Error('Failed to parse JSON response from Gemini')
    }
}

/**
 * Test API connection
 */
export async function testConnection(): Promise<boolean> {
    try {
        const response = await generateContent('Say "hello" in JSON format: {"message": "hello"}')
        const parsed = parseJSONResponse<{ message: string }>(response)
        return parsed.message === 'hello'
    } catch (error) {
        console.error('API connection test failed:', error)
        return false
    }
}
