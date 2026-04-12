"use client"

import { I18nProvider } from "@/contexts/i18n-context"
import { AuthProvider } from "@/contexts/auth-context"
import { ThemeProvider } from "@/contexts/theme-context"
import { Toaster } from "@/components/ui/toast"

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <ThemeProvider>
                <I18nProvider>
                    {children}
                    <Toaster />
                </I18nProvider>
            </ThemeProvider>
        </AuthProvider>
    )
}

