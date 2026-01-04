"use client"

import { useState, useEffect } from "react"
import { ArrowLeft } from "lucide-react"
import { Header } from "@/components/header"
import { CategoryFilter } from "@/components/category-filter"
import { VideoLibrary } from "@/components/video-library"
import { EnhancedVideoPlayer } from "@/components/enhanced-video-player"
import { ContentPanel } from "@/components/content-panel"
import { getAllVideos } from "@/data/videos"
import { parseSubtitles } from "@/lib/subtitle-parser"
import type { Category, VideoMetadata, SubtitleEntry } from "@/types/video"
import { useI18n } from "@/contexts/i18n-context"

export default function Home() {
    const { t, locale } = useI18n()
    const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all')
    const [selectedVideo, setSelectedVideo] = useState<VideoMetadata | null>(null)
    const [subtitles, setSubtitles] = useState<SubtitleEntry[]>([])
    const [isLoadingSubtitles, setIsLoadingSubtitles] = useState(false)
    const [currentVideoTime, setCurrentVideoTime] = useState(0)

    const videos = getAllVideos()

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
                        <span>{t('backToLibrary')}</span>
                    </button>
                </div>

                {/* Responsive video player layout */}
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Mobile: Stack vertically | Desktop: Side by side */}
                    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                        {/* Video Player - Full width on mobile, 60% on desktop */}
                        <div className="w-full lg:w-3/5">
                            <EnhancedVideoPlayer
                                videoUrl={`/videos/${selectedVideo.videoFile}`}
                                title={selectedVideo.title}
                                subtitles={subtitles}
                                onTimeUpdate={setCurrentVideoTime}
                            />
                        </div>

                        {/* Content Panel - Full width on mobile, 40% on desktop */}
                        <div className="w-full lg:w-2/5">
                            <ContentPanel
                                videoFile={selectedVideo.videoFile}
                                currentTime={currentVideoTime}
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
            <Header />
            <CategoryFilter
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
            />
            <VideoLibrary
                videos={videos}
                selectedCategory={selectedCategory}
                onVideoSelect={setSelectedVideo}
            />
        </div>
    )
}
