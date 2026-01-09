"use client"

import { Clock } from "lucide-react"
import type { VideoMetadata } from "@/types/video"
import { getCategoryInfo } from "@/data/categories"
import { useI18n } from "@/contexts/i18n-context"

interface VideoCardProps {
    video: VideoMetadata
    onClick?: () => void // Optional to support Link wrapper
}

export function VideoCard({ video, onClick }: VideoCardProps) {
    const { locale } = useI18n()
    const categoryInfo = getCategoryInfo(video.category)

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const difficultyLabels = {
        beginner: locale === 'zh' ? '初级' : 'Beginner',
        intermediate: locale === 'zh' ? '中级' : 'Intermediate',
        advanced: locale === 'zh' ? '高级' : 'Advanced'
    }

    return (
        <div
            onClick={onClick}
            className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-background transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer"
        >
            {/* Thumbnail */}
            <div
                className="relative aspect-video w-full overflow-hidden"
                style={!video.thumbnailUrl ? {
                    background: `linear-gradient(135deg, ${categoryInfo.color}20 0%, ${categoryInfo.color}10 100%)`
                } : undefined}
            >
                {video.thumbnailUrl ? (
                    <>
                        {/* Actual thumbnail image */}
                        <img
                            src={video.thumbnailUrl}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {/* Overlay gradient for better badge visibility */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    </>
                ) : (
                    /* Fallback emoji placeholder */
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-6xl opacity-30">{categoryInfo.emoji}</span>
                    </div>
                )}

                {/* Duration Badge */}
                <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded bg-black/70 px-2 py-1 text-xs text-white">
                    <Clock className="h-3 w-3" />
                    <span>{formatDuration(video.duration)}</span>
                </div>
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col p-4">
                <h3 className="mb-2 font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                    {locale === 'zh' && video.title_zh ? video.title_zh : video.title}
                </h3>

                {(video.description || video.description_zh) && (
                    <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
                        {locale === 'zh' && video.description_zh ? video.description_zh : video.description}
                    </p>
                )}

                {/* Tags */}
                <div className="mt-auto flex items-center gap-2">
                    <span
                        className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                        style={{ backgroundColor: categoryInfo.color }}
                    >
                        {locale === 'zh' ? categoryInfo.nameZh : categoryInfo.nameEn}
                    </span>

                    <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        {difficultyLabels[video.difficulty]}
                    </span>
                </div>
            </div>
        </div>
    )
}
