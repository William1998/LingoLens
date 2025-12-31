import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";

// Note: Google Fonts are currently used via CSS import but may be blocked in mainland China
// For production use in China, consider self-hosting fonts - see CHINA_ACCESSIBILITY.md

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
            <body className="font-sans antialiased">
                {children}
                <Toaster />
            </body>
        </html>
    );
}
