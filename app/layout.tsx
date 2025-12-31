import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import { I18nProvider } from "@/contexts/i18n-context";

export const metadata: Metadata = {
    title: "LingoLens - AI-Powered Language Learning",
    description: "Master languages through intelligent video analysis and vocabulary insights",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="font-sans antialiased" suppressHydrationWarning>
                <I18nProvider>
                    {children}
                    <Toaster />
                </I18nProvider>
            </body>
        </html>
    );
}
