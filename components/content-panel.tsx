'use client'

import { useState, useEffect } from 'react'
import { Book, FileText, Star } from 'lucide-react'
import { loadVocabularyForVideo } from '@/lib/vocabulary-loader'
import { loadTranscript } from '@/lib/transcript-loader'
import { TranscriptTab } from './transcript-tab'
import type { VocabularyWord, TranscriptEntry } from '@/types/video'
import { useI18n } from '@/contexts/i18n-context'

// Import the existing VocabularyPanel content as VocabularyTab
import { VocabularyPanelContent } from './vocabulary-panel'
import { FavoritesPanel } from './favorites-panel'

interface ContentPanelProps {
    videoFile?: string
    videoTitle?: string
    currentTime?: number
    onSentenceClick?: (sentenceIndex: number) => void
    onPlayVideo: (videoId: string) => void
}

type TabType = 'transcript' | 'vocabulary' | 'favorites'

export function ContentPanel({
    videoFile,
    videoTitle = '',
    currentTime,
    onSentenceClick,
    onPlayVideo
}: ContentPanelProps) {
    const { t } = useI18n()
    const [activeTab, setActiveTab] = useState<TabType>('transcript')
    const [vocabulary, setVocabulary] = useState<VocabularyWord[]>([])
    const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
    const [loading, setLoading] = useState(false)

    // Load both vocabulary and transcript when video changes
    useEffect(() => {
        async function loadData() {
            if (!videoFile) {
                setVocabulary([])
                setTranscript([])
                return
            }

            setLoading(true)

            try {
                // Load vocabulary
                const vocabData = await loadVocabularyForVideo(videoFile)
                setVocabulary(vocabData?.words || [])

                // Load transcript
                const transcriptData = await loadTranscript(videoFile)
                setTranscript(transcriptData?.entries || [])
            } catch (error) {
                console.error('Error loading content:', error)
            } finally {
                setLoading(false)
            }
        }

        loadData()
    }, [videoFile])

    const handleTimestampClick = (timeInSeconds: number) => {
        // Dispatch event to video player
        const event = new CustomEvent('seekToTime', {
            detail: { time: timeInSeconds }
        })
        window.dispatchEvent(event)
    }

    const handleVocabularyWordClick = (word: string) => {
        // Switch to vocabulary tab and scroll to word
        setActiveTab('vocabulary')

        // Wait for tab switch, then scroll to word
        setTimeout(() => {
            const element = document.getElementById(`vocab-${word}`)
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
        }, 100)
    }

    if (!videoFile && activeTab !== 'favorites') {
        return (
            <div className="flex flex-col h-full items-center justify-center text-center p-8">
                <div className="text-muted-foreground mb-4">
                    Select a video to view content
                </div>
                <button
                    onClick={() => setActiveTab('favorites')}
                    className="flex items-center gap-2 px-4 py-2 rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                >
                    <Star className="h-4 w-4" />
                    View Favorites
                </button>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            {/* Tab Headers */}
            <div className="flex border-b border-border bg-background">
                <button
                    onClick={() => setActiveTab('transcript')}
                    className={`
                        flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap
                        border-b-2 -mb-px
                        ${activeTab === 'transcript'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }
                    `}
                >
                    <FileText className="h-4 w-4" />
                    {t('tabs.transcript')}
                    {transcript.length > 0 && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                            {transcript.length}
                        </span>
                    )}
                </button>

                <button
                    onClick={() => setActiveTab('vocabulary')}
                    className={`
                        flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap
                        border-b-2 -mb-px
                        ${activeTab === 'vocabulary'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }
                    `}
                >
                    <Book className="h-4 w-4" />
                    {t('tabs.vocabulary')}
                    {vocabulary.length > 0 && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                            {vocabulary.length}
                        </span>
                    )}
                </button>

                <button
                    onClick={() => setActiveTab('favorites')}
                    className={`
                        flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap
                        border-b-2 -mb-px
                        ${activeTab === 'favorites'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }
                    `}
                >
                    <Star className="h-4 w-4" />
                    {t('tabs.favorites')}
                </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-sm text-muted-foreground">Loading...</div>
                    </div>
                ) : (
                    <>
                        {activeTab === 'transcript' && (
                            <TranscriptTab
                                transcript={transcript}
                                vocabulary={vocabulary}
                                currentTime={currentTime}
                                onTimestampClick={handleTimestampClick}
                                onVocabularyWordClick={handleVocabularyWordClick}
                                onSentenceClick={onSentenceClick}
                                videoId={videoFile || ''}
                                videoTitle={videoTitle}
                            />
                        )}

                        {activeTab === 'vocabulary' && (
                            <VocabularyPanelContent
                                vocabulary={vocabulary}
                                videoFile={videoFile || ''}
                                videoTitle={videoTitle}
                            />
                        )}

                        {activeTab === 'favorites' && (
                            <FavoritesPanel
                                onPlayVideo={onPlayVideo}
                                onSeekToTimestamp={handleTimestampClick}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
