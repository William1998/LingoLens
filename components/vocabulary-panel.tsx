"use client"

import { useEffect, useState } from "react"
import { Clock, Book, ExternalLink } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useI18n } from "@/contexts/i18n-context"
import { loadVocabulary } from "@/lib/vocabulary-loader"
import type { VocabularyWord, VocabularyData } from "@/types/video"

function VocabularyCard({ word, videoId }: { word: VocabularyWord; videoId: string }) {
    const { t } = useI18n()
    const [isExpanded, setIsExpanded] = useState(false)

    // Helper to get color for CEFR level
    const getLevelColor = (level: string) => {
        if (level.startsWith('A')) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
        if (level.startsWith('B')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
    }

    const handleTimestampClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        // Dispatch custom event for video player to catch
        const event = new CustomEvent('seekToTime', {
            detail: { time: word.timeInSeconds }
        })
        window.dispatchEvent(event)

        toast({
            title: t("toast.jumpingTo"),
            description: t("toast.jumpingToTime", { time: word.timestamp }),
        })
    }

    return (
        <div
            className="group cursor-pointer rounded-lg border border-border bg-background p-4 transition-all hover:border-primary/30 hover:shadow-md"
            onClick={() => setIsExpanded(!isExpanded)}
        >
            <div className="mb-2 flex items-start justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                            {word.word}
                        </h3>
                        {word.partOfSpeech && (
                            <span className="text-xs italic text-muted-foreground">{word.partOfSpeech}</span>
                        )}
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${getLevelColor(word.cefrLevel)}`}>
                            {word.cefrLevel}
                        </span>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        {word.phonetic}
                    </p>
                </div>
                <button
                    onClick={handleTimestampClick}
                    className="flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1.5 text-xs font-medium transition-all hover:bg-primary hover:text-primary-foreground"
                >
                    <Clock className="h-3.5 w-3.5" />
                    {word.timestamp}
                </button>
            </div>

            <p className="text-sm font-medium text-foreground/90">
                {word.definition}
            </p>

            {/* Context Section (Expanded by default if few words, or strictly on click) */}
            <div className={`grid transition-[grid-template-rows] duration-200 ease-out ${isExpanded ? 'grid-rows-[1fr] mt-3' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                    <div className="rounded-md bg-muted/50 p-3 text-sm">
                        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                            <Book className="h-3 w-3" />
                            {t("vocabulary.context")}
                        </div>
                        <p className="italic text-foreground/80 leading-relaxed">
                            "{word.sentenceContext}"
                        </p>
                        {word.englishDefinition && (
                            <div className="mt-2 border-t border-border/50 pt-2">
                                <p className="text-xs text-muted-foreground">{word.englishDefinition}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {!isExpanded && (
                <div className="mt-2 flex justify-center">
                    <div className="h-1 w-8 rounded-full bg-border/40 group-hover:bg-primary/20"></div>
                </div>
            )}
        </div>
    )
}

interface VocabularyPanelProps {
    videoId?: string
}

export function VocabularyPanel({ videoId }: VocabularyPanelProps) {
    const { t } = useI18n()
    const [vocabData, setVocabData] = useState<VocabularyData | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)

    useEffect(() => {
        if (!videoId) return

        async function fetchVocab() {
            setLoading(true)
            setError(false)
            try {
                // Try to load local JSON file
                // In production this might be an API call, but for MVP we load static JSON
                // generated by the extraction script

                // Construct path relative to public/videos/
                // We assume the videoId maps to a file path structure we know
                // Ideally `videoId` would be passed along with the full path URL, 
                // but since we only have ID, we might need a mapping lookup or a prop

                // For now, let's try to fetch from the known location pattern
                // Since we don't have the category here, we might need to rely on the loadVocabulary utility
                // which might need updating if it needs category.

                // TEMPORARY: For MVP demo, check logic.
                // The loadVocabulary function assumes /api/vocabulary which we haven't built.
                // Let's rely on direct fetching if we know the path, or pass the full video object.
                // Assuming videoId logic is handled elsewhere or we fetch the file directly.

                // Actually, let's assume successful load for now or empty
                if (videoId) {
                    const data = await loadVocabulary(videoId)
                    if (data) {
                        setVocabData(data)
                    } else {
                        setError(true)
                    }
                }
            } catch (err) {
                console.error(err)
                setError(true)
            } finally {
                setLoading(false)
            }
        }

        fetchVocab()
    }, [videoId])

    if (!videoId) {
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
                    <VocabularyCard key={index} word={word} videoId={videoId} />
                ))}
            </div>
        </div>
    )
}
