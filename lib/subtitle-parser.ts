import type { SubtitleEntry } from '@/types/video'

/**
 * Parse TTML (Timed Text Markup Language) subtitle files
 * Supports standard TTML/DFXP format commonly used by streaming platforms
 */
export function parseTTML(content: string): SubtitleEntry[] {
    const entries: SubtitleEntry[] = []

    // Parse XML
    const parser = new DOMParser()
    const doc = parser.parseFromString(content, 'text/xml')

    // Check for parse errors
    const parseError = doc.querySelector('parsererror')
    if (parseError) {
        console.error('TTML parse error:', parseError.textContent)
        return []
    }

    // Find all <p> elements (each is a subtitle entry)
    const paragraphs = doc.querySelectorAll('p')

    paragraphs.forEach((p, index) => {
        const begin = p.getAttribute('begin')
        const end = p.getAttribute('end')

        // Manual child node iteration for robust XML handling
        let fullText = ''
        p.childNodes.forEach(node => {
            if (node.nodeType === 3) { // Text node
                fullText += node.textContent
            } else if (node.nodeName.toLowerCase() === 'br') {
                fullText += ' '
            }
        })

        const text = fullText.trim()

        if (begin && end && text) {
            entries.push({
                index: index + 1,
                startTime: parseTimeExpression(begin),
                endTime: parseTimeExpression(end),
                text: cleanText(text)
            })
        }
    })

    return entries.sort((a, b) => a.startTime - b.startTime)
}

/**
 * Parse TTML time expression to seconds
 * Supports formats: HH:MM:SS.mmm, HH:MM:SS:frames, offset time
 */
function parseTimeExpression(timeStr: string): number {
    // Handle offset time (e.g., "3.45s", "2500ms")
    if (timeStr.endsWith('s')) {
        return parseFloat(timeStr.replace('s', ''))
    }
    if (timeStr.endsWith('ms')) {
        return parseFloat(timeStr.replace('ms', '')) / 1000
    }

    // Handle HH:MM:SS.mmm or HH:MM:SS:frames
    const parts = timeStr.split(':')

    if (parts.length === 3) {
        const hours = parseInt(parts[0])
        const minutes = parseInt(parts[1])

        // Handle frames or milliseconds in last part
        const lastPart = parts[2]
        let seconds = 0

        if (lastPart.includes('.')) {
            // Format: SS.mmm
            seconds = parseFloat(lastPart)
        } else {
            // Format: SS:frames (assuming 30fps)
            const [secs, frames] = lastPart.split(':').map(Number)
            seconds = secs + (frames || 0) / 30
        }

        return hours * 3600 + minutes * 60 + seconds
    }

    return 0
}

/**
 * Clean subtitle text (remove extra whitespace, line breaks)
 */
function cleanText(text: string): string {
    return text
        .replace(/<br\s*\/?>/gi, ' ')  // Replace <br> and <br/> with space
        .replace(/\s+/g, ' ')  // Multiple spaces to single
        .replace(/\n/g, ' ')   // Line breaks to spaces
        .trim()
}

/**
 * Parse SRT format (fallback support)
 */
export function parseSRT(content: string): SubtitleEntry[] {
    const entries: SubtitleEntry[] = []
    const blocks = content.trim().split(/\n\n+/)

    blocks.forEach(block => {
        const lines = block.split('\n')
        if (lines.length < 3) return

        const index = parseInt(lines[0])
        const timeLine = lines[1]
        const text = lines.slice(2).join(' ').trim()

        // Parse time: 00:00:20,000 --> 00:00:24,400
        const timeMatch = timeLine.match(/(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})/)

        if (timeMatch) {
            const [_, h1, m1, s1, ms1, h2, m2, s2, ms2] = timeMatch
            const startTime = parseInt(h1) * 3600 + parseInt(m1) * 60 + parseInt(s1) + parseInt(ms1) / 1000
            const endTime = parseInt(h2) * 3600 + parseInt(m2) * 60 + parseInt(s2) + parseInt(ms2) / 1000

            entries.push({
                index,
                startTime,
                endTime,
                text: cleanText(text)
            })
        }
    })

    return entries
}

/**
 * Auto-detect and parse subtitle file
 */
export function parseSubtitles(content: string, filename: string): SubtitleEntry[] {
    const isXML = content.trim().startsWith('<')
    const isTTML = content.includes('<tt ') || content.includes('xmlns:ttml') || filename.endsWith('.ttml')

    if (isXML || isTTML) {
        return parseTTML(content)
    } else {
        return parseSRT(content)
    }
}

/**
 * Format seconds to MM:SS timestamp
 */
export function formatTimestamp(seconds: number): string {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
}

/**
 * Find subtitle entry at given time
 */
export function getSubtitleAtTime(subtitles: SubtitleEntry[], currentTime: number): SubtitleEntry | null {
    return subtitles.find(s => currentTime >= s.startTime && currentTime <= s.endTime) || null
}
