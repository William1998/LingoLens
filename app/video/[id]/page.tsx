import { getVideoById } from "@/data/videos"
import { VideoPageClient } from "./video-page-client"

interface VideoPageProps {
    params: Promise<{
        id: string
    }>
    searchParams: Promise<{
        t?: string      // Timestamp in seconds
        sentence?: string // Sentence index
        from?: string   // Navigation source (favorites, library)
    }>
}

export default async function VideoPage({ params, searchParams }: VideoPageProps) {
    // Await the promises (Next.js 15+ requirement)
    const resolvedParams = await params
    const resolvedSearchParams = await searchParams

    // Get video from ID
    const video = getVideoById(resolvedParams.id)

    // Parse query params
    const startTime = resolvedSearchParams.t ? parseInt(resolvedSearchParams.t) : 0
    const highlightSentence = resolvedSearchParams.sentence ? parseInt(resolvedSearchParams.sentence) : null

    // Redirect to home if video not found
    if (!video) {
        return null
    }

    return <VideoPageClient
        video={video}
        videoId={resolvedParams.id}
        startTime={startTime}
        highlightSentence={highlightSentence}
        referrer={resolvedSearchParams.from}
    />
}
