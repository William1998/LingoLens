import { useState, useRef, useEffect } from "react"
import { Play, Pause, Volume2, VolumeX, Maximize, Settings, ChevronLeft, ChevronRight } from "lucide-react"
import type { SubtitleEntry } from "@/types/video"
import { formatTimestamp } from "@/lib/subtitle-parser"
import { SubtitleSettingsPanel } from "@/components/subtitle-settings-panel"
import { useSubtitleSettings } from "@/hooks/use-subtitle-settings"
import { useGesture } from "@/hooks/use-gesture"

import { RepeatModeSelector } from "@/components/repeat-mode-selector"

import { RepeatMode } from "@/hooks/use-repeat-mode"

interface EnhancedVideoPlayerProps {
    videoUrl: string
    title: string
    subtitles?: SubtitleEntry[]
    onTimeUpdate?: (currentTime: number) => void
    videoId: string // For repeat mode persistence
    // Repeat mode props passed from parent
    repeatMode: RepeatMode
    currentSentenceIndex: number | null
    isVideoLoop: boolean
    isSentenceLoop: boolean
    onRepeatModeChange: (mode: RepeatMode) => void
    startTime?: number // Optional start time in seconds from URL query param
}

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.5]

export function EnhancedVideoPlayer({
    videoUrl,
    title,
    subtitles = [],
    onTimeUpdate,
    videoId,
    repeatMode,
    currentSentenceIndex,
    isVideoLoop,
    isSentenceLoop,
    onRepeatModeChange,
    startTime = 0
}: EnhancedVideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [isMuted, setIsMuted] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [playbackSpeed, setPlaybackSpeed] = useState(1)
    const [showSpeedMenu, setShowSpeedMenu] = useState(false)
    const [showSettings, setShowSettings] = useState(false)
    const [currentSubtitle, setCurrentSubtitle] = useState<SubtitleEntry | null>(null)
    const [swipeFeedback, setSwipeFeedback] = useState<{ direction: 'left' | 'right'; amount: number } | null>(null)

    const videoContainerRef = useRef<HTMLDivElement>(null)

    // Subtitle settings
    const { settings: subtitleSettings } = useSubtitleSettings()

    // Force subtitle re-render when settings change
    useEffect(() => {
        // This effect ensures the subtitle display updates when settings change
        if (currentSubtitle) {
            setCurrentSubtitle({ ...currentSubtitle })
        }
    }, [subtitleSettings.fontSize, subtitleSettings.fontFamily, subtitleSettings.position])

    // Play/Pause toggle
    const togglePlay = () => {
        if (!videoRef.current) return

        if (isPlaying) {
            videoRef.current.pause()
        } else {
            videoRef.current.play()
        }
        setIsPlaying(!isPlaying)
    }

    // Mute/Unmute toggle
    const toggleMute = () => {
        if (!videoRef.current) return
        videoRef.current.muted = !isMuted
        setIsMuted(!isMuted)
    }

    // Seek to position
    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!videoRef.current) return

        const rect = e.currentTarget.getBoundingClientRect()
        const pos = (e.clientX - rect.left) / rect.width
        videoRef.current.currentTime = pos * duration
    }

    // Change playback speed
    const changeSpeed = (speed: number) => {
        if (!videoRef.current) return
        videoRef.current.playbackRate = speed
        setPlaybackSpeed(speed)
        setShowSpeedMenu(false)

        // Save preference to localStorage
        localStorage.setItem('lingolens-playback-speed', speed.toString())
    }

    // Fullscreen toggle
    const toggleFullscreen = () => {
        if (!videoRef.current) return

        if (document.fullscreenElement) {
            document.exitFullscreen()
        } else {
            videoRef.current.requestFullscreen()
        }
    }

    // Seek video by delta seconds
    const seekByDelta = (deltaSeconds: number) => {
        if (!videoRef.current) return
        const newTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + deltaSeconds))
        videoRef.current.currentTime = newTime
    }

    // Swipe gesture handlers
    useGesture(videoContainerRef, {
        onSwipe: (direction, distance) => {
            // Only handle horizontal swipes
            if (direction.horizontal) {
                const seekAmount = direction.horizontal === 'right' ? 5 : -5
                seekByDelta(seekAmount)

                // Show visual feedback
                setSwipeFeedback({
                    direction: direction.horizontal,
                    amount: seekAmount
                })

                // Clear feedback after animation
                setTimeout(() => setSwipeFeedback(null), 800)
            }
        },
        swipeThreshold: 50
    })

    // Keyboard shortcuts for accessibility
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const video = videoRef.current
            if (!video) return

            // Prevent if user is typing in an input field
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return
            }

            switch (e.key.toLowerCase()) {
                case ' ': // Space - Play/Pause
                    e.preventDefault()
                    togglePlay()
                    break
                case 'arrowleft': // Left arrow - Rewind 5s
                    e.preventDefault()
                    seekByDelta(-5)
                    break
                case 'arrowright': // Right arrow - Forward 5s
                    e.preventDefault()
                    seekByDelta(5)
                    break
                case 'f': // F - Toggle fullscreen
                    e.preventDefault()
                    toggleFullscreen()
                    break
                case 'm': // M - Toggle mute
                    e.preventDefault()
                    video.muted = !video.muted
                    break
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isPlaying])

    // Listen for seek events from vocabulary panel
    useEffect(() => {
        const handleSeekToTime = (event: CustomEvent) => {
            const { time } = event.detail
            if (videoRef.current) {
                videoRef.current.currentTime = time
                videoRef.current.play()
            }
        }

        window.addEventListener('seekToTime', handleSeekToTime as EventListener)
        return () => {
            window.removeEventListener('seekToTime', handleSeekToTime as EventListener)
        }
    }, [])

    // Handle startTime from URL parameter  
    useEffect(() => {
        const video = videoRef.current
        if (!video || startTime <= 0) return

        const handleLoadedData = () => {
            video.currentTime = startTime
        }

        // If already loaded, seek immediately
        if (video.readyState >= 2) {
            video.currentTime = startTime
        } else {
            video.addEventListener('loadeddata', handleLoadedData)
        }

        return () => {
            video.removeEventListener('loadeddata', handleLoadedData)
        }
    }, [startTime])

    // Video event handlers
    useEffect(() => {
        const video = videoRef.current
        if (!video) return

        const handleLoadedMetadata = () => {
            setDuration(video.duration)

            // Restore playback speed from localStorage
            const savedSpeed = localStorage.getItem('lingolens-playback-speed')
            if (savedSpeed) {
                const speed = parseFloat(savedSpeed)
                if (PLAYBACK_SPEEDS.includes(speed)) {
                    video.playbackRate = speed
                    setPlaybackSpeed(speed)
                }
            }
        }

        const handleTimeUpdate = () => {
            setCurrentTime(video.currentTime)

            // Find current subtitle
            const subtitle = subtitles.find(
                s => video.currentTime >= s.startTime && video.currentTime <= s.endTime
            )
            setCurrentSubtitle(subtitle || null)

            // Notify parent component
            onTimeUpdate?.(video.currentTime)

            // Sentence loop: check if we've reached the end of current sentence
            if (isSentenceLoop && currentSentenceIndex !== null && subtitles[currentSentenceIndex]) {
                const currentSentence = subtitles[currentSentenceIndex]
                if (video.currentTime >= currentSentence.endTime) {
                    // Loop back to start of sentence
                    video.currentTime = currentSentence.startTime
                    video.play()
                }
            }
        }

        const handleEnded = () => {
            // Video loop: restart video
            if (isVideoLoop) {
                video.currentTime = 0
                video.play()
                setIsPlaying(true)
            } else {
                setIsPlaying(false)
            }
        }

        // Sync isPlaying state with actual video playback
        const handlePlay = () => {
            setIsPlaying(true)
        }

        const handlePause = () => {
            setIsPlaying(false)
        }

        video.addEventListener('loadedmetadata', handleLoadedMetadata)
        video.addEventListener('timeupdate', handleTimeUpdate)
        video.addEventListener('ended', handleEnded)
        video.addEventListener('play', handlePlay)
        video.addEventListener('pause', handlePause)

        return () => {
            video.removeEventListener('loadedmetadata', handleLoadedMetadata)
            video.removeEventListener('timeupdate', handleTimeUpdate)
            video.removeEventListener('ended', handleEnded)
            video.removeEventListener('play', handlePlay)
            video.removeEventListener('pause', handlePause)
        }
    }, [subtitles, onTimeUpdate, isVideoLoop, isSentenceLoop, currentSentenceIndex])

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0

    return (
        <div className="flex h-full flex-col rounded-lg border border-border bg-background overflow-hidden">
            {/* Video Container - Constrained aspect ratio with responsive max-height */}
            <div ref={videoContainerRef} className="relative bg-black aspect-video max-h-[70vh] xl:max-h-[65vh] 2xl:max-h-[800px]">
                <video
                    ref={videoRef}
                    src={videoUrl}
                    className="h-full w-full"
                    onClick={togglePlay}
                />

                {/* Subtitle Overlay */}
                {currentSubtitle && (
                    <div
                        className="absolute left-0 right-0 flex justify-center px-4"
                        style={{
                            [subtitleSettings.position === 'top' ? 'top' : subtitleSettings.position === 'bottom' ? 'bottom' : 'top']:
                                subtitleSettings.position === 'top' ? '4rem' :
                                    subtitleSettings.position === 'bottom' ? '4rem' :
                                        '50%',
                            transform: subtitleSettings.position === 'center' ? 'translateY(-50%)' : undefined
                        }}
                    >
                        <div className="rounded bg-black/80 px-4 py-2 text-center text-white shadow-lg">
                            <p
                                style={{
                                    fontSize: `${subtitleSettings.fontSize}px`,
                                    fontFamily: subtitleSettings.fontFamily === 'default' ? 'inherit' : subtitleSettings.fontFamily,
                                }}
                                className="leading-relaxed"
                            >
                                {currentSubtitle.text}
                            </p>
                        </div>
                    </div>
                )}

                {/* Swipe Feedback Overlay */}
                {swipeFeedback && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-fade-out">
                        <div className="flex items-center gap-2 bg-black/80 text-white px-6 py-4 rounded-lg shadow-xl">
                            {swipeFeedback.direction === 'right' ? (
                                <ChevronRight className="h-8 w-8" />
                            ) : (
                                <ChevronLeft className="h-8 w-8" />
                            )}
                            <span className="text-2xl font-bold">
                                {swipeFeedback.amount > 0 ? '+' : ''}{swipeFeedback.amount}s
                            </span>
                        </div>
                    </div>
                )}

                {/* Play button overlay (when paused) */}
                {!isPlaying && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <button
                            onClick={togglePlay}
                            className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/90 text-primary-foreground shadow-xl transition-transform hover:scale-110"
                        >
                            <Play className="h-10 w-10 ml-1" />
                        </button>
                    </div>
                )}
            </div>

            {/* Video Controls */}
            <div className="border-t border-border bg-background p-4">
                {/* Progress Bar */}
                <div
                    className="group relative mb-4 h-2 cursor-pointer rounded-full bg-muted"
                    onClick={handleSeek}
                >
                    <div
                        className="absolute h-full rounded-full bg-primary transition-all"
                        style={{ width: `${progress}%` }}
                    />
                    <div
                        className="absolute h-4 w-4 -mt-1 -ml-2 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-100"
                        style={{ left: `${progress}%` }}
                    />
                </div>

                <div className="flex items-center justify-between">
                    {/* Left controls */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={togglePlay}
                            className="rounded-md p-2 transition-colors hover:bg-muted"
                        >
                            {isPlaying ? (
                                <Pause className="h-5 w-5" />
                            ) : (
                                <Play className="h-5 w-5" />
                            )}
                        </button>

                        <button
                            onClick={toggleMute}
                            className="rounded-md p-2 transition-colors hover:bg-muted"
                        >
                            {isMuted ? (
                                <VolumeX className="h-5 w-5" />
                            ) : (
                                <Volume2 className="h-5 w-5" />
                            )}
                        </button>

                        <div className="text-sm text-muted-foreground">
                            <span>{formatTimestamp(currentTime)}</span>
                            <span className="mx-1">/</span>
                            <span>{formatTimestamp(duration)}</span>
                        </div>
                    </div>

                    {/* Right controls */}
                    <div className="flex items-center gap-2">
                        {/* Playback Speed */}
                        <div className="relative">
                            <button
                                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                                className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                            >
                                <Settings className="h-4 w-4" />
                                <span>{playbackSpeed}x</span>
                            </button>

                            {showSpeedMenu && (
                                <div className="absolute bottom-full right-0 mb-2 rounded-lg border border-border bg-background shadow-lg">
                                    {PLAYBACK_SPEEDS.map((speed) => (
                                        <button
                                            key={speed}
                                            onClick={() => changeSpeed(speed)}
                                            className={`block w-full px-4 py-2 text-left text-sm transition-colors hover:bg-muted first:rounded-t-lg last:rounded-b-lg ${speed === playbackSpeed ? 'bg-muted font-semibold' : ''
                                                }`}
                                        >
                                            {speed}x {speed === 0.5 && '(Slow)'}
                                            {speed === 1 && '(Normal)'}
                                            {speed === 2 && '(Fast)'}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Repeat Mode Control */}
                        <RepeatModeSelector
                            repeatMode={repeatMode}
                            onRepeatModeChange={onRepeatModeChange}
                        />

                        {/* Subtitle Settings Button */}
                        <button
                            onClick={() => setShowSettings(true)}
                            className="rounded-md p-2 transition-colors hover:bg-muted touch-target"
                            title="Subtitle Settings"
                        >
                            <Settings className="h-5 w-5" />
                        </button>

                        {/* Fullscreen */}
                        <button
                            onClick={toggleFullscreen}
                            className="rounded-md p-2 transition-colors hover:bg-muted"
                        >
                            <Maximize className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Subtitle Settings Panel */}
            <SubtitleSettingsPanel
                isOpen={showSettings}
                onClose={() => setShowSettings(false)}
            />
        </div>
    )
}
