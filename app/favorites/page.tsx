"use client"

import { useRef } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Header } from "@/components/header"
import { FavoritesPanel } from "@/components/favorites-panel"
import { getAllVideos } from "@/data/videos"
import { useI18n } from "@/contexts/i18n-context"

export default function FavoritesPage() {
    const { t } = useI18n()
    const router = useRouter()
    const videos = getAllVideos()
    const pendingTimestampRef = useRef<number | null>(null)

    const handleSeekToTimestamp = (time: number) => {
        // Capture timestamp in ref for next navigation
        pendingTimestampRef.current = time
    }

    const handlePlayVideo = (videoId: string) => {
        // Handle different formats:
        // 1. Already clean ID: "business-001", "video-engineering-006"
        // 2. File path: "business/video-biz-001.mp4"
        // 3. File path: "engineering/video-engineering-006.mp4"

        let cleanId = videoId

        // If it contains a slash, it's a file path that needs cleaning
        if (videoId.includes('/')) {
            // Extract the filename without extension
            const parts = videoId.split('/')
            const filename = parts[parts.length - 1].replace(/\.[^/.]+$/, '') // Remove extension

            // Check if filename already starts with "video-"
            if (filename.startsWith('video-')) {
                // Use filename as-is (e.g., "video-engineering-006")
                cleanId = filename
            } else {
                // Legacy format: extract number and combine with folder
                // e.g., "video-biz-001" from folder "business" → "business-001"
                const folder = parts[0]
                const numberMatch = filename.match(/(\d+)/)

                if (numberMatch) {
                    cleanId = `${folder}-${numberMatch[0]}`
                } else {
                    cleanId = filename
                }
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
                    <span>{t('navigation.backToLibrary')}</span>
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
