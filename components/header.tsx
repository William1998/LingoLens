"use client"

import { Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export function Header() {
    return (
        <header className="border-b border-border bg-background px-8 py-6">
            <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
                    LingoLens
                </h1>
                <div className="flex items-center gap-3">
                    <ThemeToggle />
                    <Button
                        variant="default"
                        size="default"
                        className="group relative overflow-hidden"
                    >
                        <Upload className="mr-2 h-4 w-4 transition-transform group-hover:scale-110" />
                        Upload Video
                    </Button>
                </div>
            </div>
        </header>
    )
}
