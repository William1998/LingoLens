"use client"

import { useState } from "react"
import { ChevronDown, X } from "lucide-react"
import type { Category } from "@/types/video"
import { useI18n } from "@/contexts/i18n-context"

interface CategoryDropdownProps {
    selectedCategories: (Category | 'all')[]
    onCategoryChange: (selected: (Category | 'all')[]) => void
}


export function CategoryDropdown({ selectedCategories, onCategoryChange }: CategoryDropdownProps) {
    const { t } = useI18n()
    const [isOpen, setIsOpen] = useState(false)

    const categories: { value: Category | 'all', label: string, emoji: string }[] = [
        { value: 'all', label: t('videoLibrary.categories.all'), emoji: '🌐' },
        { value: 'technology', label: t('videoLibrary.categories.technology'), emoji: '💻' },
        { value: 'business', label: t('videoLibrary.categories.business'), emoji: '💼' },
        { value: 'culture', label: t('videoLibrary.categories.culture'), emoji: '🎭' },
        { value: 'food', label: t('videoLibrary.categories.food'), emoji: '🍜' },
        { value: 'education', label: t('videoLibrary.categories.education'), emoji: '📚' },
        { value: 'travel', label: t('videoLibrary.categories.travel'), emoji: '✈️' },
        { value: 'art', label: t('videoLibrary.categories.art'), emoji: '🎨' },
        { value: 'wellness', label: t('videoLibrary.categories.wellness'), emoji: '🧘' },
        { value: 'engineering', label: t('videoLibrary.categories.engineering'), emoji: '⚙️' },
    ]

    const toggleCategory = (category: Category | 'all') => {
        if (category === 'all') {
            onCategoryChange(['all'])
        } else {
            const newSelection = selectedCategories.includes('all')
                ? [category]
                : selectedCategories.includes(category)
                    ? selectedCategories.filter(c => c !== category)
                    : [...selectedCategories.filter(c => c !== 'all'), category]

            onCategoryChange(newSelection.length === 0 ? ['all'] : newSelection)
        }
    }

    const selectedLabels = selectedCategories.includes('all')
        ? t('videoLibrary.allCategories')
        : selectedCategories.map(c => categories.find(cat => cat.value === c)?.label).join(', ')

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-background hover:bg-muted transition-colors min-w-[200px]"
            >
                <span className="flex-1 text-left text-sm font-medium truncate">
                    {selectedLabels}
                </span>
                <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute top-full left-0 mt-2 w-64 rounded-lg border border-border bg-background shadow-lg z-20 max-h-96 overflow-y-auto">
                        {categories.map(category => (
                            <button
                                key={category.value}
                                onClick={() => toggleCategory(category.value)}
                                className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors text-left ${selectedCategories.includes(category.value) ? 'bg-primary/10' : ''
                                    }`}
                            >
                                <span className="text-lg">{category.emoji}</span>
                                <span className="flex-1 text-sm font-medium">{category.label}</span>
                                {selectedCategories.includes(category.value) && category.value !== 'all' && (
                                    <span className="h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                                        <span className="text-[10px] text-primary-foreground">✓</span>
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}
