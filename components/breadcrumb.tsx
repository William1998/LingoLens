"use client"

import { Home, ChevronRight } from "lucide-react"

interface BreadcrumbProps {
    items: { label: string, onClick?: () => void }[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
    return (
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            {items.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                    {index > 0 && <ChevronRight className="h-4 w-4" />}
                    {item.onClick ? (
                        <button
                            onClick={item.onClick}
                            className="hover:text-foreground transition-colors"
                        >
                            {index === 0 && <Home className="h-4 w-4 inline mr-1" />}
                            {item.label}
                        </button>
                    ) : (
                        <span className="text-foreground font-medium">
                            {item.label}
                        </span>
                    )}
                </div>
            ))}
        </nav>
    )
}
