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
            <div className="flex min-h-screen flex-col">
                <Header />

                {/* Back Button */}
                <div className="border-b border-border bg-background px-8 py-4">
                    <button
                        onClick={() => {
                            setSelectedVideo(null)
                            setCurrentVideoTime(0)
                        }}
                        className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        {locale === 'zh' ? '返回视频库' : 'Back to Library'}
                    </button>
                </div>

                {/* Two-column layout */}
                <div className="flex flex-1 gap-6 p-8 overflow-hidden">
                    {/* Left: Video Player (60%) - Natural size, no stretching */}
                    <div className="flex-[3] flex flex-col self-start">
                        <EnhancedVideoPlayer
                            videoUrl={`/videos/${selectedVideo.videoFile}`}
                            title={selectedVideo.title}
                            subtitles={subtitles}
                            onTimeUpdate={setCurrentVideoTime}
                        />
                    </div>

                    {/* Right: Content Panel (40%) - Full height, scrollable */}
                    <div className="flex-[2] flex flex-col h-full overflow-hidden">
                        <ContentPanel
                            videoFile={selectedVideo.videoFile}
                            currentTime={currentVideoTime}
                        />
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
