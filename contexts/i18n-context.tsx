"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import en from "@/locales/en.json"
import zh from "@/locales/zh.json"

type Locale = "en" | "zh"
type Messages = typeof en

const translations: Record<Locale, Messages> = { en, zh }

interface I18nContextType {
    locale: Locale
    setLocale: (locale: Locale) => void
    t: (key: string, params?: Record<string, string>) => string
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

export function I18nProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>("en")

    useEffect(() => {
        const saved = localStorage.getItem("locale") as Locale | null
        if (saved && (saved === "en" || saved === "zh")) {
            setLocaleState(saved)
        }
    }, [])

    const setLocale = (newLocale: Locale) => {
        setLocaleState(newLocale)
        localStorage.setItem("locale", newLocale)
    }

    const t = (key: string, params?: Record<string, string>): string => {
        const keys = key.split(".")
        let value: any = translations[locale]

        for (const k of keys) {
            value = value?.[k]
        }

        if (typeof value !== "string") return key

        // Replace {{param}} with actual values
        if (params) {
            return Object.entries(params).reduce(
                (str, [key, val]) => str.replace(`{{${key}}}`, val),
                value
            )
        }

        return value
    }

    return (
        <I18nContext.Provider value={{ locale, setLocale, t }}>
            {children}
        </I18nContext.Provider>
    )
}

export function useI18n() {
    const context = useContext(I18nContext)
    if (!context) {
        throw new Error("useI18n must be used within I18nProvider")
    }
    return context
}
