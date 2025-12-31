"use client"

import { Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"
import { useI18n } from "@/contexts/i18n-context"

export function Header() {
    const { t } = useI18n()

    return (
        <header className="border-b border-border bg-background px-8 py-6">
            <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
                    {t("header.title")}
                </h1>
                <div className="flex items-center gap-3">
                    <LanguageToggle />
                    <ThemeToggle />
                    <Button
                        variant="default"
                        size="default"
                        className="group relative overflow-hidden"
                    >
                        <Upload className="mr-2 h-4 w-4 transition-transform group-hover:scale-110" />
                        {t("header.uploadButton")}
                    </Button>
                </div>
            </div>
        </header>
    )
}
