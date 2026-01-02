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

        // Process each <p> element
        for (const p of paragraphs) {
            const begin = p['@_begin'] || p['@_b']
            const end = p['@_end'] || p['@_e']

            if (!begin || !end) continue

            // Extract text content, handling <br> tags and mixed content
            let text = ''

            // Check if paragraph has mixed content (text and br tags)
            if (Array.isArray(p['#text'])) {
                // Mixed content: ['text', {br}, 'more text']
                text = p['#text'].map((item: any) => {
                    if (typeof item === 'string') return item
                    if (item === null || item === undefined) return ''
                    // br tag or other element - treat as space
                    return ' '
                }).join('')
            } else if (typeof p['#text'] === 'string') {
                text = p['#text']
            } else if (p.span) {
                // Handle nested span elements
                const spans = Array.isArray(p.span) ? p.span : [p.span]
                text = spans.map((span: any) => {
                    if (typeof span === 'string') return span
                    if (span['#text']) return span['#text']
                    return ''
                }).join(' ')
            } else if (p.br) {
                // Just a br tag - treat as space
                text = ' '
            }

            // Clean up text: replace <br> with space, collapse multiple spaces
            text = text
                .replace(/<br\s*\/?>/gi, ' ')  // Replace any remaining br tags
                .replace(/\s+/g, ' ')           // Collapse multiple spaces
                .trim()

            if (!text) continue;

            entries.push({
                index: entries.length + 1, // Use current length for index
                startTime: parseTimeExpression(begin),
                endTime: parseTimeExpression(end),
                text: cleanText(text),
            })
        }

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
