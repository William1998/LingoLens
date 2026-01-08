"use client"

import { useRef } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Header } from "@/components/header"
import { FavoritesPanel } from "@/components/favorites-panel"
import { getAllVideos } from "@/data/videos"

export default function FavoritesPage() {
    const router = useRouter()
    const videos = getAllVideos()
    const pendingTimestampRef = useRef<number | null>(null)

    const handleSeekToTimestamp = (time: number) => {
        // Capture timestamp in ref for next navigation
        pendingTimestampRef.current = time
    }

    const handlePlayVideo = (videoId: string) => {
        // Handle legacy favorites with file paths
        let cleanId = videoId

        if (videoId.includes('/')) {
            // Extract folder and number from path like "business/video-biz-001.mp4"
            const parts = videoId.split('/')
            const folder = parts[0]
            const file = parts.pop() || ''
            const match = file.match(/(\d+)/)

            if (folder && match) {
                cleanId = `${folder}-${match[0]}`
            } else {
                // Fallback: just remove extension
                cleanId = file.replace(/\.[^/.]+$/, '')
            }
        }

        // Build URL with timestamp if available
        const timestamp = pendingTimestampRef.current
        const url = timestamp !== null
            ? `/video/${cleanId}?t=${Math.floor(timestamp)}&from=favorites`
            : `/video/${cleanId}?from=favorites`

        router.push(url)

        // Clear the ref after navigation
        pendingTimestampRef.current = null
    }

    return (
        <div className="min-h-screen">
            <Header onHomeClick={() => router.push('/')} />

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

            {/* Favorites Panel */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="max-w-5xl mx-auto">
                    <FavoritesPanel
                        onPlayVideo={handlePlayVideo}
                        onSeekToTimestamp={handleSeekToTimestamp}
                    />
                </div>
            </div>
        </div>
    )
}
