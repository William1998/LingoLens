import { Header } from "@/components/header";
import { VideoPlayer } from "@/components/video-player";
import { VocabularyPanel } from "@/components/vocabulary-panel";

export default function Home() {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />

            <main className="flex-1 bg-background p-8">
                <div className="mx-auto h-full max-w-[1600px]">
                    <div className="grid h-[calc(100vh-140px)] gap-6 lg:grid-cols-[60%_40%]">
                        {/* Left Column - Video Player (60%) */}
                        <div className="min-h-[500px]">
                            <VideoPlayer />
                        </div>

                        {/* Right Column - Vocabulary Panel (40%) */}
                        <div className="min-h-[500px]">
                            <VocabularyPanel />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
