"use client"

import { Play, Pause, Volume2, Maximize } from "lucide-react"

export function VideoPlayer() {
    return (
        <div className="flex h-full flex-col rounded-lg border border-border bg-muted">
            {/* Video Display Area */}
            <div className="relative flex flex-1 items-center justify-center bg-gradient-to-br from-muted to-secondary/30">
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 backdrop-blur-sm">
                        <Play className="h-10 w-10 text-primary" />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">
                        Upload a video to begin
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground/70">
                        Supported formats: MP4, WebM, MOV
                    </p>
                </div>
            </div>

            {/* Video Controls */}
            <div className="border-t border-border bg-background p-4">
                <div className="flex items-center gap-4">
                    <button className="rounded-md p-2 transition-colors hover:bg-muted">
                        <Play className="h-5 w-5" />
                    </button>

                    {/* Progress Bar */}
                    <div className="flex-1">
                        <div className="relative h-1.5 rounded-full bg-muted">
                            <div className="absolute h-full w-0 rounded-full bg-primary transition-all" />
                        </div>
                        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                            <span>0:00</span>
                            <span>0:00</span>
                        </div>
                    </div>

                    <button className="rounded-md p-2 transition-colors hover:bg-muted">
                        <Volume2 className="h-5 w-5" />
                    </button>
                    <button className="rounded-md p-2 transition-colors hover:bg-muted">
                        <Maximize className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    )
}
