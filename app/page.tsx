"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Star } from "lucide-react"
import { Header } from "@/components/header"
import { CategoryDropdown } from "@/components/category-dropdown"
import { Breadcrumb } from "@/components/breadcrumb"
import { AdvancedFilters, type DifficultyFilter, type WatchedFilter, type LengthFilter } from "@/components/advanced-filters"
import { VideoLibrary } from "@/components/video-library"
import { EnhancedVideoPlayer } from "@/components/enhanced-video-player"
import { ContentPanel } from "@/components/content-panel"
import { FavoritesPanel } from "@/components/favorites-panel"
import { getAllVideos } from "@/data/videos"
import { parseSubtitles } from "@/lib/subtitle-parser"
import type { Category, VideoMetadata, SubtitleEntry } from "@/types/video"
import { useI18n } from "@/contexts/i18n-context"
import { useRepeatMode } from "@/hooks/use-repeat-mode"
import { useFavorites } from "@/hooks/use-favorites"

export default function Home() {
    const { t, locale } = useI18n()
    const [selectedCategories, setSelectedCategories] = useState<(Category | 'all')[]>(['all'])
    const [searchQuery, setSearchQuery] = useState('')
    const [difficulty, setDifficulty] = useState<DifficultyFilter>('all')
    const [watched, setWatched] = useState<WatchedFilter>('all')
    const [length, setLength] = useState<LengthFilter>('all')
    const [selectedVideo, setSelectedVideo] = useState<VideoMetadata | null>(null)
    const [subtitles, setSubtitles] = useState<SubtitleEntry[]>([])
    const [isLoadingSubtitles, setIsLoadingSubtitles] = useState(false)
    const [currentVideoTime, setCurrentVideoTime] = useState(0)

    const videos = getAllVideos()

    // Simple video tracking: mark as watched when opened
    const handleVideoSelect = (video: VideoMetadata) => {
        // Mark video as watched
        const watched = JSON.parse(localStorage.getItem('lingoLens_watchedVideos') || '[]')
        if (!watched.includes(video.id)) {
            watched.push(video.id)
            localStorage.setItem('lingoLens_watchedVideos', JSON.stringify(watched))
        }

        // Update daily minutes (simple estimate: 5 minutes per video opened)
        const today = new Date().toDateString()
        const stored = localStorage.getItem('lingoLens_dailyMinutes')
        let dailyData = stored ? JSON.parse(stored) : { date: today, minutes: 0 }

        if (dailyData.date !== today) {
            dailyData = { date: today, minutes: 0 }
        }

        dailyData.minutes += 5 // Add 5 minutes per video
        localStorage.setItem('lingoLens_dailyMinutes', JSON.stringify(dailyData))

        // Trigger header refresh by dispatching custom event
        window.dispatchEvent(new Event('storage'))

        setSelectedVideo(video)
    }


    // Repeat mode hook - using video file as ID
    const {
        repeatMode,
        currentSentenceIndex,
        isVideoLoop,
        isSentenceLoop,
        setRepeatMode,
        setCurrentSentenceIndex
    } = useRepeatMode(selectedVideo?.videoFile || '')

    // Favorites hook
    const { toggleFavorite, isFavorite } = useFavorites()

    // Load subtitles when video is selected
    useEffect(() => {
        if (!selectedVideo) {
            setSubtitles([])
            return
        }

        const loadSubtitles = async () => {
            setIsLoadingSubtitles(true)
            try {
                const response = await fetch(`/videos/${selectedVideo.subtitleFile}`)
                const content = await response.text()
                const parsed = parseSubtitles(content, selectedVideo.subtitleFile)
                setSubtitles(parsed)
            } catch (error) {
                console.error('Failed to load subtitles:', error)
                setSubtitles([])
            } finally {
                setIsLoadingSubtitles(false)
            }
        }

        loadSubtitles()
    }, [selectedVideo])

    // Handle sentence click - activate sentence loop mode
    const handleSentenceClick = (sentenceIndex: number) => {
        setCurrentSentenceIndex(sentenceIndex)
        setRepeatMode('sentence')
    }

    // Video player view
    if (selectedVideo) {
        return (
            <div className="min-h-screen">
                <Header />

                {/* Back button */}
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <button
                        onClick={() => setSelectedVideo(null)}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors min-h-[44px]"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>{t('navigation.backToLibrary')}</span>
                    </button>
                </div>

                {/* Responsive video player layout */}
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Two-column layout - Video on left, Content on right */}
                    {/* Mobile: stack vertically | Tablet: 60/40 | Desktop: 55/45 | Ultra-wide: centered with max-width */}
                    <div className="
                        grid grid-cols-1 
                        lg:grid-cols-[60%_40%] 
                        xl:grid-cols-[55%_45%]
                        gap-4 lg:gap-6
                        h-auto lg:h-[calc(100vh-12rem)]
                        2xl:max-w-[1800px] 2xl:mx-auto
                    ">
                        {/* Video Player - Sticky on mobile, fixed on desktop */}
                        <div className="
                            flex items-start flex-col gap-4
                            sticky top-0 z-10 lg:static
                            bg-background lg:bg-transparent
                            pb-4 lg:pb-0
                        ">
                            {/* Video Title & Favorite */}
                            <div className="flex items-center justify-between w-full mb-2">
                                <h1 className="text-xl font-bold line-clamp-2">{selectedVideo.title}</h1>
                                <button
                                    onClick={() => toggleFavorite('video', selectedVideo.videoFile, { title: selectedVideo.title })}
                                    className="p-2 rounded-full hover:bg-muted transition-colors"
                                    title={isFavorite('video', selectedVideo.videoFile) ? "Remove from favorites" : "Add to favorites"}
                                >
                                    <Star
                                        className={`w-6 h-6 ${isFavorite('video', selectedVideo.videoFile)
                                            ? "fill-yellow-400 text-yellow-400"
                                            : "text-muted-foreground"
                                            }`}
                                    />
                                </button>
                            </div>
                            <EnhancedVideoPlayer
                                videoUrl={`/videos/${selectedVideo.videoFile}`}
                                title={selectedVideo.title}
                                subtitles={subtitles}
                                onTimeUpdate={setCurrentVideoTime}
                                videoId={selectedVideo.videoFile}
                                repeatMode={repeatMode}
                                currentSentenceIndex={currentSentenceIndex}
                                isVideoLoop={isVideoLoop}
                                isSentenceLoop={isSentenceLoop}
                                onRepeatModeChange={setRepeatMode}
                            />
                        </div>

                        {/* Content Panel - Scrollable on desktop, natural scroll on mobile */}
                        <div className="
                            overflow-y-auto
                            max-h-[calc(100vh-25rem)] lg:max-h-full
                        ">
                            <ContentPanel
                                videoFile={selectedVideo.videoFile}
                                videoTitle={selectedVideo.title}
                                currentTime={currentVideoTime}
                                onSentenceClick={handleSentenceClick}
                                onPlayVideo={(videoId) => {
                                    const video = videos.find(v => v.videoFile === videoId)
                                    if (video) handleVideoSelect(video)
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // Library view
    return (
        <div className="flex min-h-screen flex-col">
            <Header
                showSearch
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onFavoritesClick={() => setSelectedVideo({
                    videoFile: '',
                    title: '',
                    subtitleFile: '',
                    category: 'business',
                    duration: 0
                } as any)}
            />

            {/* Breadcrumb and Filter Row */}
            <div className="border-b border-border bg-background px-8 py-4">
                <div className="flex items-center justify-between">
                    <Breadcrumb items={[{ label: 'Library' }]} />
                    <div className="flex items-center gap-3">
                        <CategoryDropdown
                            selectedCategories={selectedCategories}
                            onCategoryChange={setSelectedCategories}
                        />
                        <AdvancedFilters
                            difficulty={difficulty}
                            watched={watched}
                            length={length}
                            onDifficultyChange={setDifficulty}
                            onWatchedChange={setWatched}
                            onLengthChange={setLength}
                        />
                    </div>
                </div>
            </div>

            <VideoLibrary
                videos={videos}
                selectedCategories={selectedCategories}
                searchQuery={searchQuery}
                difficulty={difficulty}
                watched={watched}
                length={length}
                onVideoSelect={handleVideoSelect}
            />
        </div>
    )
}
