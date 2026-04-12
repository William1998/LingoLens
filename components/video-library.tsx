"use client"

import { useMemo, useEffect, useState } from "react"
import Link from "next/link"
import { Clock } from "lucide-react"
import { VideoCard } from "./video-card"
import type { VideoMetadata, Category } from "@/types/video"
import type { DifficultyFilter, WatchedFilter, LengthFilter } from "./advanced-filters"

interface VideoLibraryProps {
    videos: VideoMetadata[]
    selectedCategories: (Category | 'all')[]
    searchQuery: string
    difficulty: DifficultyFilter
    watched: WatchedFilter
    length: LengthFilter
    interestedCategories?: string[] // User's preferred topics from onboarding
    onVideoSelect?: (video: VideoMetadata) => void // Optional for backward compatibility
}

export function VideoLibrary({
    videos,
    selectedCategories,
    searchQuery,
    difficulty,
    watched,
    length,
    interestedCategories = [],
    onVideoSelect
}: VideoLibraryProps) {
    const [watchedVideos, setWatchedVideos] = useState<Set<string>>(new Set())

    // Load watched videos from localStorage
    useEffect(() => {
        const stored = localStorage.getItem('lingoLens_watchedVideos')
        if (stored) {
            setWatchedVideos(new Set(JSON.parse(stored)))
        }
    }, [])

    // Filter videos by all criteria
    const filteredVideos = useMemo(() => {
        const filtered = videos.filter(video => {
            // Category filter
            const matchesCategory = selectedCategories.includes('all') || selectedCategories.includes(video.category)

            // Search filter
            const matchesSearch = !searchQuery ||
                video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                video.category.toLowerCase().includes(searchQuery.toLowerCase())

            // Difficulty filter
            const matchesDifficulty = difficulty === 'all' || video.difficulty === difficulty

            // Watched status filter
            const isWatched = watchedVideos.has(video.id)
            const matchesWatched = watched === 'all' ||
                (watched === 'watched' && isWatched) ||
                (watched === 'unwatched' && !isWatched)

            // Length filter (in seconds)
            const durationMins = video.duration / 60
            const matchesLength = length === 'all' ||
                (length === 'short' && durationMins < 10) ||
                (length === 'medium' && durationMins >= 10 && durationMins < 20) ||
                (length === 'long' && durationMins >= 20 && durationMins < 30) ||
                (length === 'verylong' && durationMins >= 30)

            return matchesCategory && matchesSearch && matchesDifficulty && matchesWatched && matchesLength
        })

        // Prioritize user's interested categories (sort to top)
        if (interestedCategories.length > 0) {
            filtered.sort((a, b) => {
                const aInterested = interestedCategories.includes(a.category) ? 0 : 1
                const bInterested = interestedCategories.includes(b.category) ? 0 : 1
                return aInterested - bInterested
            })
        }

        return filtered
    }, [videos, selectedCategories, searchQuery, difficulty, watched, length, watchedVideos, interestedCategories])

    return (
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Result count */}
            {(searchQuery || difficulty !== 'all' || watched !== 'all' || length !== 'all') && (
                <p className="mb-4 text-sm text-muted-foreground">
                    Found {filteredVideos.length} video{filteredVideos.length !== 1 ? 's' : ''}
                </p>
            )}

            {/* Video Grid */}
            {filteredVideos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="rounded-full bg-muted p-6 mb-4">
                        <Clock className="h-12 w-12 text-muted-foreground opacity-50" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No videos found</h3>
                    <p className="text-muted-foreground max-w-md">
                        {searchQuery
                            ? `No videos match "${searchQuery}". Try a different search term.`
                            : "No videos match your selected filters. Try adjusting your criteria."
                        }
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {filteredVideos.map((video) => (
                        <Link
                            key={video.id}
                            href={`/video/${video.id}`}
                            onClick={(e) => {
                                // Mark as watched in localStorage
                                const watchedVideos = JSON.parse(localStorage.getItem('lingoLens_watchedVideos') || '[]')
                                if (!watchedVideos.includes(video.id)) {
                                    watchedVideos.push(video.id)
                                    localStorage.setItem('lingoLens_watchedVideos', JSON.stringify(watchedVideos))
                                }
                                // Call optional callback for backward compatibility
                                onVideoSelect?.(video)
                            }}
                        >
                            <VideoCard
                                video={video}
                                onClick={undefined}
                            />
                        </Link>
                    ))}
                </div>
            )}
        </main>
    )
}
