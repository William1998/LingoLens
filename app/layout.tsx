import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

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
            <head>
                {/* Synchronous theme init — runs before React hydration to prevent flash */}
                <script dangerouslySetInnerHTML={{
                    __html: `(function(){try{var t=localStorage.getItem('lingolens_theme')||'light';var h=document.documentElement;h.classList.remove('dark','theme-jade','theme-amber','theme-ruby','theme-sapphire');if(t==='dark')h.classList.add('dark');else if(t!=='light')h.classList.add('theme-'+t);}catch(e){}})();`
                }} />
            </head>
            <body className="font-sans antialiased" suppressHydrationWarning>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
