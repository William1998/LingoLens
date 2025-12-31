"use client"

import { Play } from "lucide-react"
import { useI18n } from "@/contexts/i18n-context"

export function VideoPlayer() {
    const { t } = useI18n()

    return (
        <div className="flex h-full flex-col rounded-lg border border-border bg-muted">
            {/* Video Display Area */}
            <div className="relative flex flex-1 items-center justify-center bg-gradient-to-br from-muted to-secondary/30">
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 backdrop-blur-sm">
                        <Play className="h-10 w-10 text-primary" />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">
                        {t("videoPlayer.placeholder")}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground/70">
                        {t("videoPlayer.formats")}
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
                </div>
            </div>
        </div>
    )
}
