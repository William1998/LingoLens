"use client"

import { I18nProvider } from "@/contexts/i18n-context"
import { AuthProvider } from "@/contexts/auth-context"
import { Toaster } from "@/components/ui/toast"

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <I18nProvider>
                {children}
                <Toaster />
            </I18nProvider>
        </AuthProvider>
    )
}

