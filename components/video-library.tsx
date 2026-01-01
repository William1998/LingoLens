"use client"

import { useState } from "react"
import { VideoCard } from "./video-card"
import type { VideoMetadata, Category } from "@/types/video"
import { useI18n } from "@/contexts/i18n-context"

interface VideoLibraryProps {
    videos: VideoMetadata[]
    selectedCategory: Category | 'all'
    onVideoSelect: (video: VideoMetadata) => void
}

export function VideoLibrary({ videos, selectedCategory, onVideoSelect }: VideoLibraryProps) {
    const { t } = useI18n()

    // Filter videos by category
    const filteredVideos = selectedCategory === 'all'
        ? videos
        : videos.filter(v => v.category === selectedCategory)

    if (filteredVideos.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="text-6xl mb-4 opacity-30">📹</div>
                <p className="text-lg text-muted-foreground">
                    {t('videoLibrary.noVideos') || 'No videos in this category'}
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-6 p-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredVideos.map((video) => (
                <VideoCard
                    key={video.id}
                    video={video}
                    onClick={() => onVideoSelect(video)}
                />
            ))}
        </div>
    )
}
