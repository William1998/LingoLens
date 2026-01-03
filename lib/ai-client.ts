/**
 * Unified AI Client - OpenAI (Primary) + Gemini (Fallback)
 * 
 * Uses OpenAI gpt-5-nano as primary provider
 * Falls back to Gemini if OpenAI fails or quota exceeded
 */

import dotenv from 'dotenv'
import * as path from 'path'

// Load environment variables
dotenv.config({ path: path.join(process.cwd(), '.env.local') })
dotenv.config()

import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'

// Environment variables
const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const GEMINI_API_KEY = process.env.GEMINI_API_KEY

// Initialize clients
let openaiClient: OpenAI | null = null
let geminiClient: GoogleGenerativeAI | null = null

if (OPENAI_API_KEY) {
    openaiClient = new OpenAI({
        apiKey: OPENAI_API_KEY
    })
}

if (GEMINI_API_KEY) {
    geminiClient = new GoogleGenerativeAI(GEMINI_API_KEY)
}

/**
 * Generate content using OpenAI (primary) or Gemini (fallback)
 */
export async function generateContent(prompt: string): Promise<string> {
    // Try OpenAI first
    if (openaiClient) {
        try {
            const response = await openaiClient.chat.completions.create({
                model: 'gpt-5-nano',
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_completion_tokens: 1000
            })

            const content = response.choices[0]?.message?.content
            if (content) {
                return content
            }
        } catch (error: any) {
            console.warn('⚠️ OpenAI failed, trying Gemini fallback...', error.message)
        }
    }

    // Fallback to Gemini
    if (geminiClient) {
        try {
            // Try primary model first
            const model = geminiClient.getGenerativeModel({
                model: 'gemini-2.5-flash'
            })

            const result = await model.generateContent(prompt)
            const response = result.response
            return response.text()
        } catch (primaryError: any) {
            // Try fallback model
            try {
                const fallbackModel = geminiClient.getGenerativeModel({
                    model: 'gemini-1.5-flash'
                })

                const result = await fallbackModel.generateContent(prompt)
                const response = result.response
                return response.text()
            } catch (fallbackError: any) {
                throw new Error(`Both OpenAI and Gemini failed. OpenAI: Not available or quota exceeded, Gemini: ${fallbackError.message}`)
            }
        }
    }

    throw new Error('No AI providers configured. Set OPENAI_API_KEY or GEMINI_API_KEY')
}

/**
 * Parse JSON response from AI (handles markdown code blocks)
 */
export function parseJSONResponse(text: string): any {
    // Remove markdown code block if present
    let cleaned = text.trim()

    // Remove ```json and ``` markers
    cleaned = cleaned.replace(/^```json\s*\n?/i, '')
    cleaned = cleaned.replace(/^```\s*\n?/, '')
    cleaned = cleaned.replace(/\n?```\s*$/, '')
    cleaned = cleaned.trim()

    try {
        return JSON.parse(cleaned)
    } catch (error) {
        // If parsing fails, try to extract JSON from text
        const jsonMatch = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }
        throw new Error(`Failed to parse JSON: ${cleaned.substring(0, 100)}...`)
    }
}

/**
 * Test AI connection
 */
export async function testConnection(): Promise<boolean> {
    try {
        const response = await generateContent('Say "OK" if you can read this.')
        return response.length > 0
    } catch (error) {
        console.error('AI connection test failed:', error)
        return false
    }
}

/**
 * Get active provider name (for logging)
 */
export function getActiveProvider(): string {
    if (openaiClient) return 'OpenAI (gpt-5-nano)'
    if (geminiClient) return 'Gemini (fallback)'
    return 'None'
}
