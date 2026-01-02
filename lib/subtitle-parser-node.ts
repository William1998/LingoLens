import { XMLParser } from 'fast-xml-parser'
import type { SubtitleEntry } from '@/types/video'

/**
 * Node.js-compatible TTML parser for extraction scripts
 * Uses fast-xml-parser instead of DOMParser
 */

export function parseTTMLNode(content: string): SubtitleEntry[] {
    const entries: SubtitleEntry[] = []

    const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: '@_',
    })

    try {
        const result = parser.parse(content)

        // Navigate to paragraphs
        const tt = result.tt
        if (!tt) return []

        const body = tt.body
        if (!body) return []

        const div = body.div
        if (!div) return []

        const paragraphs = Array.isArray(div.p) ? div.p : [div.p]

        paragraphs.forEach((p: any, index: number) => {
            if (!p) return

            const begin = p['@_begin']
            const end = p['@_end']

            // Extract text content, handling <br> tags
            let text = ''
            if (typeof p === 'string') {
                text = p
            } else if (p['#text']) {
                text = p['#text']
            } else if (Array.isArray(p['#text'])) {
                text = p['#text'].join(' ')
            } else if (typeof p === 'object') {
                // Handle complex content with br tags
                text = extractTextFromNode(p)
            }

            text = text.trim()

            if (begin && end && text) {
                entries.push({
                    index: index + 1,
                    startTime: parseTimeExpression(begin),
                    endTime: parseTimeExpression(end),
                    text: cleanText(text),
                })
            }
        })

        return entries.sort((a, b) => a.startTime - b.startTime)
    } catch (error) {
        console.error('TTML parse error:', error)
        return []
    }
}

/**
 * Extract text from complex XML node structure
 */
function extractTextFromNode(node: any): string {
    if (typeof node === 'string') return node

    let text = ''

    if (node['#text']) {
        text += node['#text']
    }

    // Handle br tags
    if (node.br) {
        text += ' '
    }

    // Recursively process child nodes
    for (const key in node) {
        if (key !== '#text' && key !== '@_begin' && key !== '@_end' && key !== '@_style') {
            const child = node[key]
            if (typeof child === 'object') {
                text += ' ' + extractTextFromNode(child)
            } else if (typeof child === 'string') {
                text += ' ' + child
            }
        }
    }

    return text
}

/**
 * Parse TTML time expression to seconds
 */
function parseTimeExpression(timeStr: string): number {
    if (timeStr.endsWith('s')) {
        return parseFloat(timeStr.replace('s', ''))
    }
    if (timeStr.endsWith('ms')) {
        return parseFloat(timeStr.replace('ms', '')) / 1000
    }

    const parts = timeStr.split(':')

    if (parts.length === 3) {
        const hours = parseInt(parts[0])
        const minutes = parseInt(parts[1])
        const lastPart = parts[2]
        let seconds = 0

        if (lastPart.includes('.')) {
            seconds = parseFloat(lastPart)
        } else {
            const [secs, frames] = lastPart.split(':').map(Number)
            seconds = secs + (frames || 0) / 30
        }

        return hours * 3600 + minutes * 60 + seconds
    }

    return 0
}

/**
 * Clean subtitle text
 */
function cleanText(text: string): string {
    return text
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/\s+/g, ' ')
        .replace(/\n/g, ' ')
        .trim()
}
