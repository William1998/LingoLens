'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Play } from 'lucide-react'
import type { VocabularyWord, TranscriptEntry } from '@/types/video'
import { useI18n } from '@/contexts/i18n-context'
import { useGesture } from '@/hooks/use-gesture'
import { VocabWordButton } from './vocab-word-button'

interface TranscriptTabProps {
    transcript: TranscriptEntry[]
    vocabulary: VocabularyWord[]
    currentTime?: number
    onTimestampClick: (timeInSeconds: number) => void
    onVocabularyWordClick: (word: string) => void
}

function TranscriptTabComponent({
    transcript,
    vocabulary,
    currentTime = 0,
    onTimestampClick,
    onVocabularyWordClick
}: TranscriptTabProps) {
    const { t } = useI18n()
    const [currentIndex, setCurrentIndex] = useState(0)
    const [longPressWord, setLongPressWord] = useState<VocabularyWord | null>(null)
    const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null)
    const tooltipTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    // Auto-scroll to current sentence based on video time
    useEffect(() => {
        if (!currentTime) return

        // Find the transcript entry matching current video time
        const activeIndex = transcript.findIndex((entry, idx) => {
            const nextEntry = transcript[idx + 1]
            return entry.timeInSeconds <= currentTime &&
                (!nextEntry || currentTime < nextEntry.timeInSeconds)
        })

        if (activeIndex !== -1 && activeIndex !== currentIndex) {
            setCurrentIndex(activeIndex)

            // Scroll to active entry
            const element = document.getElementById(`transcript-${activeIndex}`)
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
        }
    }, [currentTime, transcript, currentIndex])

    // Highlight vocabulary words in text
    function highlightVocabulary(text: string, vocabWords: string[]): React.ReactNode {
        if (!vocabWords || vocabWords.length === 0) return text

        // Build regex for all vocabulary words
        const wordsPattern = vocabWords
            .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('|')

        const regex = new RegExp(`\\b(${wordsPattern})\\b`, 'gi')
        const parts = text.split(regex)

        return parts.map((part, index) => {
            // Check if this part is a vocabulary word
            const isVocabWord = vocabWords.some(
                word => word.toLowerCase() === part.toLowerCase()
            )

            if (isVocabWord) {
                const vocabData = vocabulary.find(
                    v => v.word.toLowerCase() === part.toLowerCase()
                )

                return (
                    <VocabWordButton
                        key={index}
                        word={part}
                        vocabData={vocabData}
                        onVocabularyWordClick={onVocabularyWordClick}
                        onLongPress={(word, pos) => {
                            setLongPressWord(word)
                            setTooltipPosition(pos)
                            // Auto-dismiss after 5 seconds
                            if (tooltipTimeoutRef.current) {
                                clearTimeout(tooltipTimeoutRef.current)
                            }
                            tooltipTimeoutRef.current = setTimeout(() => {
                                setLongPressWord(null)
                                setTooltipPosition(null)
                            }, 5000)
                        }}
                    />
                )
            }

            return part
        })
    }

    if (transcript.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="text-muted-foreground text-sm mb-4">
                    {t('transcript.noTranscript')}
                </div>
                <div className="text-xs text-muted-foreground">
                    Run: npm run generate-translations
                </div>
            </div>
        )
    }

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (tooltipTimeoutRef.current) {
                clearTimeout(tooltipTimeoutRef.current)
            }
        }
    }, [])

    // Close tooltip on scroll
    useEffect(() => {
        const handleScroll = () => {
            setLongPressWord(null)
            setTooltipPosition(null)
        }

        window.addEventListener('scroll', handleScroll, true)
        return () => window.removeEventListener('scroll', handleScroll, true)
    }, [])

    return (
        <div className="space-y-2 p-4 relative">
            {transcript.map((entry, index) => {
                const isActive = index === currentIndex
                const highlightedText = highlightVocabulary(
                    entry.english,
                    entry.vocabularyWords || []
                )

                return (
                    <div
                        key={entry.index}
                        id={`transcript-${index}`}
                        onClick={() => onTimestampClick(entry.timeInSeconds)}
                        className={`
                            group cursor-pointer rounded-lg border p-3 transition-all
                            ${isActive
                                ? 'border-primary bg-yellow-50 dark:bg-yellow-900/20 shadow-md'
                                : 'border-border bg-background hover:border-primary/50 hover:shadow-sm'
                            }
                        `}
                    >
                        {/* Timestamp */}
                        <div className="flex items-center gap-2 mb-2">
                            <button className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
                                <Play className="h-3 w-3" />
                                {entry.timestamp}
                            </button>
                            {entry.vocabularyWords && entry.vocabularyWords.length > 0 && (
                                <span className="text-xs px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                                    {entry.vocabularyWords.length} {entry.vocabularyWords.length === 1 ? 'word' : 'words'}
                                </span>
                            )}
                        </div>

                        {/* English text with highlighted vocabulary */}
                        <p className="text-sm mb-2 leading-relaxed">
                            {highlightedText}
                        </p>

                        {/* Chinese translation */}
                        <p className="text-sm text-muted-foreground">
                            {entry.chinese}
                        </p>
                    </div>
                )
            })}

            {/* Long-press Vocabulary Tooltip */}
            {longPressWord && tooltipPosition && (
                <div
                    className="fixed z-50 pointer-events-none"
                    style={{
                        left: `${tooltipPosition.x}px`,
                        top: `${tooltipPosition.y}px`,
                        transform: 'translate(-50%, -100%)'
                    }}
                >
                    <div className="bg-background border-2 border-primary rounded-lg shadow-xl p-4 mb-2 max-w-xs animate-in fade-in zoom-in duration-200">
                        <div className="text-lg font-bold mb-1">{longPressWord.word}</div>
                        {longPressWord.phonetic && (
                            <div className="text-sm text-muted-foreground mb-2">{longPressWord.phonetic}</div>
                        )}
                        <div className="text-sm mb-2">{longPressWord.definition}</div>
                        {longPressWord.partOfSpeech && (
                            <div className="text-xs text-muted-foreground italic">{longPressWord.partOfSpeech}</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

// Memoize component to prevent unnecessary re-renders
export const TranscriptTab = React.memo(TranscriptTabComponent)
