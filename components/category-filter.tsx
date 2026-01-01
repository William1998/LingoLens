"use client"

import { CATEGORIES } from "@/data/categories"
import { useI18n } from "@/contexts/i18n-context"
import type { Category } from "@/types/video"

interface CategoryFilterProps {
    selectedCategory: Category | 'all'
    onCategoryChange: (category: Category | 'all') => void
}

export function CategoryFilter({ selectedCategory, onCategoryChange }: CategoryFilterProps) {
    const { locale } = useI18n()

    return (
        <div className="border-b border-border bg-background">
            <div className="flex gap-2 overflow-x-auto px-8 py-4 scrollbar-hide">
                {/* All Categories */}
                <button
                    onClick={() => onCategoryChange('all')}
                    className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all ${selectedCategory === 'all'
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'bg-muted text-muted-foreground hover:bg-secondary'
                        }`}
                >
                    <span>🌐</span>
                    <span>{locale === 'zh' ? '全部' : 'All'}</span>
                </button>

                {/* Category Chips */}
                {CATEGORIES.map((category) => (
                    <button
                        key={category.id}
                        onClick={() => onCategoryChange(category.id)}
                        className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all ${selectedCategory === category.id
                                ? 'shadow-sm'
                                : 'bg-muted text-muted-foreground hover:bg-secondary'
                            }`}
                        style={{
                            backgroundColor: selectedCategory === category.id ? category.color : undefined,
                            color: selectedCategory === category.id ? 'white' : undefined
                        }}
                    >
                        <span>{category.emoji}</span>
                        <span>{locale === 'zh' ? category.nameZh : category.nameEn}</span>
                    </button>
                ))}
            </div>
        </div>
    )
}
