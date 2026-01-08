"use client"

import { useEffect, useState } from "react"
import { Clock, Book, Star } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useI18n } from "@/contexts/i18n-context"
import { useFavorites } from "@/hooks/use-favorites"
import { loadVocabularyForVideo } from "@/lib/vocabulary-loader"
import type { VocabularyWord, VocabularyData } from "@/types/video"

type VocabularyCardProps = {
    word: VocabularyWord
    videoFile: string
    videoTitle: string
}

function VocabularyCard({ word, videoFile, videoTitle }: VocabularyCardProps) {
    const { t } = useI18n()
    const { toggleFavorite, isFavorite } = useFavorites()
    const [isExpanded, setIsExpanded] = useState(false)
    const [currentTimestampIndex, setCurrentTimestampIndex] = useState(0)

    // Helper to get color for CEFR level
    const getLevelColor = (level: string) => {
        if (level.startsWith('A')) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
        if (level.startsWith('B')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
    }

    // Get current timestamp to display
    const getCurrentTimestamp = () => {
        if (word.allTimestamps && word.allTimestamps.length > 0) {
            return word.allTimestamps[currentTimestampIndex]
        }
        return {
            timestamp: word.timestamp,
            timeInSeconds: word.timeInSeconds,
            sentenceContext: word.sentenceContext
        }
    }

    const currentOccurrence = getCurrentTimestamp()
    const totalOccurrences = word.allTimestamps ? word.allTimestamps.length : 1

    const handleTimestampClick = (e: React.MouseEvent) => {
        e.stopPropagation()

        // Jump to current timestamp
        const event = new CustomEvent('seekToTime', {
            detail: { time: currentOccurrence.timeInSeconds }
        })
        window.dispatchEvent(event)

        // Cycle to next timestamp for next click
        if (totalOccurrences > 1) {
            setCurrentTimestampIndex((prev) => (prev + 1) % totalOccurrences)
        }

        toast({
            title: t("toast.jumpingTo"),
            description: totalOccurrences > 1
                ? `${currentOccurrence.timestamp} (${currentTimestampIndex + 1}/${totalOccurrences})`
                : currentOccurrence.timestamp,
        })
    }

    const handleCardClick = () => {
        // Toggle expansion but don't cycle timestamp
        setIsExpanded(!isExpanded)
    }

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        toggleFavorite('word', word.word, {
            definition: word.definition,
            phonetic: word.phonetic,
            cefrLevel: word.cefrLevel,
            videoId: videoFile,
            videoTitle: videoTitle
        })
    }

    return (
        <div
            className="group cursor-pointer rounded-lg border border-border bg-background p-4 transition-all hover:border-primary/30 hover:shadow-md"
            onClick={handleCardClick}
        >
            <div className="mb-2 flex items-start justify-between gap-3">
                <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                                {word.word}
                            </h3>
                            <button
                                onClick={handleFavoriteClick}
                                className={`p-1 rounded-full hover:bg-muted transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 ${isFavorite('word', word.word) ? 'opacity-100' : ''
                                    }`}
                                title={isFavorite('word', word.word) ? "Remove from favorites" : "Save to unique vocabulary"}
                            >
                                <Star
                                    className={`w-4 h-4 ${isFavorite('word', word.word)
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-muted-foreground"
                                        }`}
                                />
                            </button>
                        </div>

                        {word.partOfSpeech && (
                            <span className="text-xs italic text-muted-foreground">{word.partOfSpeech}</span>
                        )}
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${getLevelColor(word.cefrLevel)}`}>
                            {word.cefrLevel}
                        </span>
                        {totalOccurrences > 1 && (
                            <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                {totalOccurrences}x
                            </span>
                        )}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        {word.phonetic}
                    </p>
                </div>
                <button
                    onClick={handleTimestampClick}
                    className="flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1.5 text-xs font-medium transition-all hover:bg-primary hover:text-primary-foreground shrink-0"
                    title={totalOccurrences > 1 ? `Click to cycle through ${totalOccurrences} occurrences` : 'Jump to timestamp'}
                >
                    <Clock className="h-3.5 w-3.5" />
                    <span>{currentOccurrence.timestamp}</span>
                    {totalOccurrences > 1 && (
                        <span className="text-[10px] opacity-70">
                            {currentTimestampIndex + 1}/{totalOccurrences}
                        </span>
                    )}
                </button>
            </div>

            <p className="text-sm font-medium text-foreground/90">
                {word.definition}
            </p>

            {/* Context Section */}
            {isExpanded && (
                <div className="mt-3">
                    <div className="rounded-md bg-muted/50 p-3 text-sm">
                        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                            <Book className="h-3 w-3" />
                            {t("vocabulary.context")}
                            {totalOccurrences > 1 && (
                                <span className="text-[10px] font-normal opacity-70">
                                    (showing {currentTimestampIndex + 1}/{totalOccurrences})
                                </span>
                            )}
                        </div>
                        <p className="italic text-foreground/80 leading-relaxed">
                            "{highlightWord(currentOccurrence.sentenceContext, word.word)}"
                        </p>
                        {word.englishDefinition && (
                            <div className="mt-2 border-t border-border/50 pt-2">
                                <p className="text-xs text-muted-foreground">{word.englishDefinition}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {!isExpanded && (
                <div className="mt-2 flex justify-center">
                    <div className="h-1 w-8 rounded-full bg-border/40 group-hover:bg-primary/20"></div>
                </div>
            )}
        </div>
    )

    // Helper function to highlight the word in context
    function highlightWord(context: string, wordToHighlight: string): React.ReactNode {
        const regex = new RegExp(`(\\b${wordToHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b)`, 'gi')
        const parts = context.split(regex)

        return parts.map((part, index) => {
            if (regex.test(part)) {
                return (
                    <span key={index} className="bg-yellow-200 dark:bg-yellow-700/50 px-0.5 rounded">
                        {part}
                    </span>
                )
            }
            return part
        })
    }
}

interface VocabularyPanelProps {
    videoFile: string
    videoTitle: string
}

interface VocabularyPanelContentProps {
    vocabulary: VocabularyWord[]
    videoFile: string
    videoTitle: string
}

// Export content component for use in ContentPanel
export function VocabularyPanelContent({ vocabulary, videoFile, videoTitle }: VocabularyPanelContentProps) {
    const { t } = useI18n()

    if (vocabulary.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="text-muted-foreground text-sm mb-4">
                    {t('vocabulary.noVocabulary')}
                </div>
                <div className="text-xs text-muted-foreground">
                    Run: npm run extract-vocab -- --videos={videoFile.replace(/.*\/(video-[^/]+)\.mp4$/, '$1')}
                </div>
            </div>
        )
    }

    return (
        <div className="grid gap-3 p-4">
            {vocabulary.map(word => (
                <VocabularyCard
                    key={word.word}
                    word={word}
                    videoFile={videoFile}
                    videoTitle={videoTitle}
                />
            ))}
        </div>
    )
}

export function VocabularyPanel({ videoFile, videoTitle }: VocabularyPanelProps) {
    const { t } = useI18n()
    const [vocabData, setVocabData] = useState<VocabularyData | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)

    useEffect(() => {
        if (!videoFile) return

        async function fetchVocab() {
            if (!videoFile) return // Type guard

            setLoading(true)
            setError(false)
            try {
                const data = await loadVocabularyForVideo(videoFile)
                if (data) {
                    setVocabData(data)
                } else {
                    setError(true)
                }
            } catch (err) {
                console.error(err)
                setError(true)
            } finally {
                setLoading(false)
            }
        }

        fetchVocab()
    }, [videoFile])

    if (!videoFile) {
        return (
            <div className="flex h-full flex-col items-center justify-center rounded-lg border border-border bg-background p-6 text-center text-muted-foreground">
                <p>Select a video to see vocabulary</p>
            </div>
        )
    }

    return (
        <div className="flex h-full flex-col rounded-lg border border-border bg-background">
            <div className="border-b border-border px-6 py-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="font-serif text-2xl font-semibold text-foreground">
                            {t("vocabulary.title")}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t("vocabulary.subtitle")}
                        </p>
                    </div>
                    {vocabData && (
                        <div className="flex flex-col items-end">
                            <span className="text-xs font-medium text-muted-foreground">
                                {vocabData.difficulty} Level
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {vocabData.words.length} Words
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto p-6">
                {loading && (
                    <div className="py-10 text-center text-sm text-muted-foreground animate-pulse">
                        Loading vocabulary...
                    </div>
                )}

                {!loading && error && (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <p className="text-sm text-muted-foreground mb-3">No vocabulary extracted yet.</p>
                        <button className="text-xs text-primary underline hover:text-primary/80">
                            Generate with AI
                        </button>
                    </div>
                )}

                {!loading && vocabData && vocabData.words.map((word, index) => (
                    <VocabularyCard
                        key={index}
                        word={word}
                        videoFile={videoFile}
                        videoTitle={videoTitle}
                    />
                ))}
            </div>
        </div>
    )
}
