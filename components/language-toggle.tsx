"use client"

import { Languages } from "lucide-react"
import { useI18n } from "@/contexts/i18n-context"

export function LanguageToggle() {
    const { locale, setLocale } = useI18n()

    const toggleLanguage = () => {
        setLocale(locale === "en" ? "zh" : "en")
    }

    return (
        <button
            onClick={toggleLanguage}
            className="rounded-md p-2 transition-colors hover:bg-secondary"
            aria-label="Toggle language"
            title={locale === "en" ? "切换到中文" : "Switch to English"}
        >
            <div className="flex items-center gap-1.5">
                <Languages className="h-5 w-5" />
                <span className="text-sm font-medium">{locale === "en" ? "中" : "EN"}</span>
            </div>
        </button>
    )
}
