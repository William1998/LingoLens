"use client"

import { useState, useMemo } from "react"
import { Play, Trash2, Clock, Book, Search, X } from "lucide-react"
import { useFavorites, FavoriteItem } from "@/hooks/use-favorites"
import { useI18n } from "@/contexts/i18n-context"
import { toast } from "@/hooks/use-toast"
import { formatTimestamp } from "@/lib/subtitle-parser"
import { FlashcardViewer } from "./flashcard-viewer"
import { Brain } from "lucide-react"

interface FavoritesPanelProps {
    onPlayVideo: (videoId: string) => void
    onSeekToTimestamp: (time: number) => void
    currentVideoId?: string
    currentVideoFile?: string
}

export function FavoritesPanel({ onPlayVideo, onSeekToTimestamp, currentVideoId, currentVideoFile }: FavoritesPanelProps) {
    const { t } = useI18n()
    const { favorites, toggleFavorite, updateFavoriteMetadata } = useFavorites()
    const [activeTab, setActiveTab] = useState<'videos' | 'sentences' | 'words'>('videos')
    const [searchQuery, setSearchQuery] = useState('')
    const [sourceVideoFilter, setSourceVideoFilter] = useState<string>('all')
    const [showFlashcards, setShowFlashcards] = useState(false)

    // Get unique source videos from favorites
    const sourceVideos = useMemo(() => {
        const videos = new Set<string>()
            ;[...favorites.sentences, ...favorites.words].forEach(item => {
                if (item.metadata?.videoTitle) {
                    videos.add(item.metadata.videoTitle)
                }
            })
        return Array.from(videos).sort()
    }, [favorites])

    // Filter favorites based on search and source video
    const filteredFavorites = useMemo(() => {
        const currentItems = favorites[activeTab]

        return currentItems.filter(item => {
            // Search filter
            const searchLower = searchQuery.toLowerCase()
            const matchesSearch = !searchQuery ||
                item.id.toLowerCase().includes(searchLower) ||
                item.metadata?.text?.toLowerCase().includes(searchLower) ||
                item.metadata?.title?.toLowerCase().includes(searchLower) ||
                item.metadata?.definition?.toLowerCase().includes(searchLower)

            // Source video filter (only for sentences and words)
            const matchesSource = sourceVideoFilter === 'all' ||
                activeTab === 'videos' ||
                item.metadata?.videoTitle === sourceVideoFilter

            return matchesSearch && matchesSource
        })
    }, [favorites, activeTab, searchQuery, sourceVideoFilter])

    const hasFavorites =
        favorites.videos.length > 0 ||
        favorites.sentences.length > 0 ||
        favorites.words.length > 0

    if (showFlashcards) {
        return <FlashcardViewer cards={favorites.words} onClose={() => setShowFlashcards(false)} />
    }

    if (!hasFavorites) {
        return (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center text-muted-foreground">
                <div className="rounded-full bg-muted p-4 mb-4">
                    <Book className="h-8 w-8 opacity-50" />
                </div>
                <h3 className="text-lg font-medium mb-2">No favorites yet</h3>
                <p className="text-sm max-w-xs">
                    Star videos, sentences, or vocabulary words to save them here for quick access.
                </p>
            </div>
        )
    }

    const VideoItem = ({ item }: { item: FavoriteItem }) => (
        <div className="group flex items-start justify-between rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/50">
            <div className="flex-1 min-w-0 mr-3">
                <h4 className="font-medium truncate pr-2" title={item.metadata?.title}>
                    {item.metadata?.title || item.id}
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                    Added {new Date(item.timestamp).toLocaleDateString()}
                </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
                <button
                    onClick={() => onPlayVideo(item.id)}
                    className="p-2 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                    title="Play Video"
                >
                    <Play className="h-4 w-4" />
                </button>
                <button
                    onClick={() => toggleFavorite('video', item.id)}
                    className="p-2 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title="Remove from favorites"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
        </div>
    )

    const SentenceItem = ({ item }: { item: FavoriteItem }) => (
        <div className="group rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/50">
            {item.metadata?.videoTitle && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2 pb-2 border-b border-border/50">
                    <Play className="h-3 w-3" />
                    <span className="truncate">{item.metadata.videoTitle}</span>
                </div>
            )}
            <div className="mb-2">
                <p className="text-sm font-medium leading-relaxed">"{item.metadata?.text}"</p>
                {item.metadata?.translation && (
                    <p className="text-xs text-muted-foreground mt-1">{item.metadata.translation}</p>
                )}
            </div>

            <div className="flex items-center justify-between mt-3">
                <button
                    onClick={() => {
                        const timestamp = item.metadata?.timestamp

                        // Validate timestamp is a valid finite number
                        if (typeof timestamp === 'number' && isFinite(timestamp)) {
                            // Check if we need to switch videos
                            // We match against both ID (new style) and File Path (old style favorites)
                            const targetId = item.metadata?.videoId
                            const isSameVideo = targetId === currentVideoId || targetId === currentVideoFile

                            if (targetId && !isSameVideo) {
                                // IMPORTANT: Capture timestamp BEFORE navigating
                                onSeekToTimestamp(timestamp)

                                // Small delay to ensure ref is populated before navigation
                                setTimeout(() => {
                                    // If targetId looks like a file path, clean it up for navigation
                                    const cleanId = targetId.includes('/') ? targetId.split('/').pop()?.replace(/\.[^/.]+$/, '') || targetId : targetId
                                    onPlayVideo(cleanId)
                                }, 50)
                            } else {
                                onSeekToTimestamp(timestamp)
                            }
                        } else {
                            toast({
                                title: "Error",
                                description: "Invalid timestamp for this sentence"
                            })
                        }
                    }}
                    className="flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                >
                    <Clock className="h-3 w-3" />
                    Jump to {formatTimestamp(item.metadata?.timestamp || 0)}
                </button>

                <button
                    onClick={() => toggleFavorite('sentence', item.id)}
                    className="p-1.5 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title="Remove from favorites"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                </button>
            </div>
        </div>
    )

    const WordItem = ({ item }: { item: FavoriteItem }) => {
        // Helper to get color for CEFR level
        const getLevelColor = (level: string) => {
            if (level?.startsWith('A')) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
            if (level?.startsWith('B')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
            return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
        }

        const familiarityLevel = item.metadata?.familiarityLevel

        return (
            <div className="group rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/50">
                {item.metadata?.videoTitle && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2 pb-2 border-b border-border/50">
                        <Play className="h-3 w-3" />
                        <span className="truncate">{item.metadata.videoTitle}</span>
                    </div>
                )}
                <div className="flex justify-between items-start">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-lg">{item.id}</h4>
                            {item.metadata?.cefrLevel && (
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${getLevelColor(item.metadata.cefrLevel)}`}>
                                    {item.metadata.cefrLevel}
                                </span>
                            )}
                        </div>
                        {item.metadata?.phonetic && (
                            <span className="text-xs text-muted-foreground block mb-2">{item.metadata.phonetic}</span>
                        )}
                    </div>
                    <button
                        onClick={() => toggleFavorite('word', item.id)}
                        className="p-1.5 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Remove from favorites"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
                {item.metadata?.definition && (
                    <p className="text-sm mt-2 text-foreground/90">{item.metadata.definition}</p>
                )}

                {/* Familiarity Rating Buttons */}
                <div className="flex gap-2 mt-3 pt-3 border-t border-border/50">
                    <button
                        onClick={() => {
                            updateFavoriteMetadata('word', item.id, { familiarityLevel: 'remembered' })
                            toast({
                                title: "Marked as Remembered",
                                description: `"${item.id}" - Great job! Keep it up.`
                            })
                        }}
                        className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${familiarityLevel === 'remembered'
                            ? 'bg-green-200 text-green-800 ring-2 ring-green-500 dark:bg-green-800 dark:text-green-100 dark:ring-green-400'
                            : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/50'
                            }`}
                    >
                        记住了
                    </button>
                    <button
                        onClick={() => {
                            updateFavoriteMetadata('word', item.id, { familiarityLevel: 'unsure' })
                            toast({
                                title: "Marked as Unsure",
                                description: `"${item.id}" - Keep practicing!`
                            })
                        }}
                        className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${familiarityLevel === 'unsure'
                            ? 'bg-yellow-200 text-yellow-800 ring-2 ring-yellow-500 dark:bg-yellow-800 dark:text-yellow-100 dark:ring-yellow-400'
                            : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:hover:bg-yellow-900/50'
                            }`}
                    >
                        不确定
                    </button>
                    <button
                        onClick={() => {
                            updateFavoriteMetadata('word', item.id, { familiarityLevel: 'forgotten' })
                            toast({
                                title: "Marked as Forgotten",
                                description: `"${item.id}" - Review recommended.`
                            })
                        }}
                        className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${familiarityLevel === 'forgotten'
                            ? 'bg-red-200 text-red-800 ring-2 ring-red-500 dark:bg-red-800 dark:text-red-100 dark:ring-red-400'
                            : 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50'
                            }`}
                    >
                        忘记了
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex h-full flex-col rounded-lg border border-border bg-background">
            <div className="border-b border-border px-4 py-3">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="font-serif text-xl font-semibold">{t("favorites.title")}</h2>
                    {favorites.words.length > 0 && (
                        <button
                            onClick={() => setShowFlashcards(true)}
                            className="flex items-center gap-1.5 text-xs font-semibold bg-primary text-primary-foreground px-3 py-1.5 rounded-full hover:bg-primary/90 transition-all shadow-sm active:scale-95"
                        >
                            <Brain className="w-3.5 h-3.5" />
                            {t('favorites.studyMode')}
                        </button>
                    )}
                </div>

                <div className="flex space-x-1 rounded-lg bg-muted p-1">
                    {(['videos', 'sentences', 'words'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`
                                flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all
                                ${activeTab === tab
                                    ? 'bg-background text-foreground shadow-sm'
                                    : 'text-muted-foreground hover:bg-background/50 hover:text-foreground'
                                }
                            `}
                        >
                            {t(`favorites.tabs.${tab}`)}
                            <span className="ml-2 text-xs opacity-70">
                                {favorites[tab].length}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Search and Filters */}
            <div className="border-b border-border px-4 py-3 space-y-3">
                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder={t(`favorites.search.${activeTab}`)}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-10 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Source Video Filter (for sentences and words) */}
                {(activeTab === 'sentences' || activeTab === 'words') && sourceVideos.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        <button
                            onClick={() => setSourceVideoFilter('all')}
                            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${sourceVideoFilter === 'all'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                }`}
                        >
                            {t('favorites.filters.allVideos')}
                        </button>
                        {sourceVideos.map(video => (
                            <button
                                key={video}
                                onClick={() => setSourceVideoFilter(video)}
                                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${sourceVideoFilter === video
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                    }`}
                            >
                                {video}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <div className="space-y-3">
                    {activeTab === 'videos' && filteredFavorites.map(item => (
                        <VideoItem key={item.id} item={item} />
                    ))}
                    {activeTab === 'sentences' && filteredFavorites.map(item => (
                        <SentenceItem key={item.id} item={item} />
                    ))}
                    {activeTab === 'words' && filteredFavorites.map(item => (
                        <WordItem key={item.id} item={item} />
                    ))}

                    {filteredFavorites.length === 0 && favorites[activeTab].length > 0 && (
                        <div className="text-center py-10 text-muted-foreground text-sm italic">
                            No {activeTab} match your filters.
                        </div>
                    )}

                    {favorites[activeTab].length === 0 && (
                        <div className="text-center py-10 text-muted-foreground text-sm italic">
                            No favorite {activeTab} yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
