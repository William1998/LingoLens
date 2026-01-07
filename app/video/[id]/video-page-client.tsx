"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Star } from "lucide-react"
import { Header } from "@/components/header"
import { EnhancedVideoPlayer } from "@/components/enhanced-video-player"
import { ContentPanel } from "@/components/content-panel"
import { LevelUpModal } from "@/components/level-up-modal"
import { parseSubtitles } from "@/lib/subtitle-parser"
import type { SubtitleEntry, VideoMetadata } from "@/types/video"
import { useRepeatMode } from "@/hooks/use-repeat-mode"
import { useFavorites } from "@/hooks/use-favorites"
import { useUserProgress } from "@/hooks/use-user-progress"

interface VideoPageClientProps {
    video: VideoMetadata | undefined
    videoId: string
    startTime: number
    highlightSentence: number | null
}

export function VideoPageClient({
    video,
    videoId,
    startTime,
    highlightSentence
}: VideoPageClientProps) {
    const router = useRouter()
    const { addWatchTime, completeVideo } = useUserProgress()

    const [subtitles, setSubtitles] = useState<SubtitleEntry[]>([])
    const [isLoadingSubtitles, setIsLoadingSubtitles] = useState(false)
    const [currentVideoTime, setCurrentVideoTime] = useState(0)
    const [levelUpInfo, setLevelUpInfo] = useState<{ newLevel: number, oldLevel: number } | null>(null)

    // Watch time tracking
    const lastTimeUpdate = useRef<number>(0)

    // Redirect if no video
    if (!video) {
        router.replace('/')
        return null
    }

    // Repeat mode hook
    const {
        repeatMode,
        currentSentenceIndex,
        isVideoLoop,
        isSentenceLoop,
        setRepeatMode,
        setCurrentSentenceIndex
    } = useRepeatMode(video.videoFile)

    // Favorites hook
    const { toggleFavorite, isFavorite } = useFavorites()

    // If sentence parameter is provided, activate sentence loop mode
    useEffect(() => {
        if (highlightSentence !== null) {
            setCurrentSentenceIndex(highlightSentence)
            setRepeatMode('sentence')
        }
    }, [highlightSentence, setCurrentSentenceIndex, setRepeatMode])

    // Load subtitles when video is loaded
    useEffect(() => {
        if (!video) {
            setSubtitles([])
            return
        }

        const loadSubtitles = async () => {
            setIsLoadingSubtitles(true)
            try {
                const response = await fetch(`/videos/${video.subtitleFile}`)
                const content = await response.text()
                const parsed = parseSubtitles(content, video.subtitleFile)
                setSubtitles(parsed)
            } catch (error) {
                console.error('Failed to load subtitles:', error)
                setSubtitles([])
            } finally {
                setIsLoadingSubtitles(false)
            }
        }

        loadSubtitles()
    }, [video])

    // Check for pending timestamp from global favorites (via sessionStorage)
    useEffect(() => {
        const pendingSeek = sessionStorage.getItem('lingolens-pending-seek')
        if (pendingSeek && video) {
            const time = parseFloat(pendingSeek)
            if (!isNaN(time)) {
                // Trigger seek via custom event (player is listening)
                window.dispatchEvent(new CustomEvent('seekToTime', { detail: { time } }))
            }
            // Clear it so it doesn't trigger again
            sessionStorage.removeItem('lingolens-pending-seek')
        }
    }, [video])

    // Handle sentence click - activate sentence loop mode
    const handleSentenceClick = (sentenceIndex: number) => {
        setCurrentSentenceIndex(sentenceIndex)
        setRepeatMode('sentence')

        // Update URL with sentence parameter
        router.replace(`/video/${videoId}?sentence=${sentenceIndex}`, { scroll: false })
    }

    // Handle video time updates - track actual watch time
    const handleTimeUpdate = (time: number) => {
        setCurrentVideoTime(time)

        // Track actual watch time when video is playing
        if (lastTimeUpdate.current > 0) {
            const timeDiff = time - lastTimeUpdate.current
            // Only count if diff is reasonable (between 0.1 and 2 seconds)
            if (timeDiff > 0.1 && timeDiff < 2) {
                const minutesWatched = timeDiff / 60
                const result = addWatchTime(minutesWatched)

                // Show level-up modal if leveled up
                if (result && result.leveledUp) {
                    setLevelUpInfo({
                        newLevel: result.newLevel,
                        oldLevel: result.oldLevel
                    })
                }
            }
        }

        lastTimeUpdate.current = time

        // Mark video as complete if >90% watched
        if (video && time > 0) {
            const videoDuration = video.duration * 60 // Convert to seconds
            if (time / videoDuration > 0.9) {
                const result = completeVideo(video.videoFile)
                if (result && result.leveledUp) {
                    setLevelUpInfo({
                        newLevel: result.newLevel,
                        oldLevel: result.oldLevel
                    })
                }
            }
        }
    }

    return (
        <div className="min-h-screen">
            <Header />

            {/* Back button */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <button
                    onClick={() => router.push('/')}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors min-h-[44px]"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to Library</span>
                </button>
            </div>

            {/* Responsive video player layout */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="
                    grid grid-cols-1 
                    lg:grid-cols-[60%_40%] 
                    xl:grid-cols-[55%_45%]
                    gap-4 lg:gap-6
                    h-auto lg:h-[calc(100vh-12rem)]
                    2xl:max-w-[1800px] 2xl:mx-auto
                ">
                    {/* Video Player */}
                    <div className="
                        flex items-start flex-col gap-4
                        sticky top-0 z-10 lg:static
                        bg-background lg:bg-transparent
                        pb-4 lg:pb-0
                    ">
                        {/* Video Title & Favorite */}
                        <div className="flex items-center justify-between w-full mb-2">
                            <h1 className="text-xl font-bold line-clamp-2">{video.title}</h1>
                            <button
                                onClick={() => toggleFavorite('video', video.videoFile, { title: video.title })}
                                className="p-2 rounded-full hover:bg-muted transition-colors"
                                title={isFavorite('video', video.videoFile) ? "Remove from favorites" : "Add to favorites"}
                            >
                                <Star
                                    className={`w-6 h-6 ${isFavorite('video', video.videoFile)
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-muted-foreground"
                                        }`}
                                />
                            </button>
                        </div>
                        <EnhancedVideoPlayer
                            videoUrl={`/videos/${video.videoFile}`}
                            title={video.title}
                            subtitles={subtitles}
                            onTimeUpdate={handleTimeUpdate}
                            videoId={video.videoFile}
                            repeatMode={repeatMode}
                            currentSentenceIndex={currentSentenceIndex}
                            isVideoLoop={isVideoLoop}
                            isSentenceLoop={isSentenceLoop}
                            onRepeatModeChange={setRepeatMode}
                            startTime={startTime}
                        />
                    </div>

                    {/* Content Panel */}
                    <div className="
                        overflow-y-auto
                        max-h-[calc(100vh-25rem)] lg:max-h-full
                    ">
                        <ContentPanel
                            videoFile={video.videoFile}
                            videoTitle={video.title}
                            videoId={videoId}
                            currentTime={currentVideoTime}
                            onSentenceClick={handleSentenceClick}
                            onPlayVideo={(newVideoId) => {
                                router.push(`/video/${newVideoId}`)
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Level Up Modal */}
            {levelUpInfo && (
                <LevelUpModal
                    newLevel={levelUpInfo.newLevel}
                    oldLevel={levelUpInfo.oldLevel}
                    onClose={() => setLevelUpInfo(null)}
                />
            )}
        </div>
    )
}
