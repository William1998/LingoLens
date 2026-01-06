"use client"

import { useState } from "react"
import { Filter } from "lucide-react"

export type DifficultyFilter = 'all' | 'beginner' | 'intermediate' | 'advanced'
export type WatchedFilter = 'all' | 'watched' | 'unwatched'
export type LengthFilter = 'all' | 'short' | 'medium' | 'long' | 'verylong'

interface AdvancedFiltersProps {
    difficulty: DifficultyFilter
    watched: WatchedFilter
    length: LengthFilter
    onDifficultyChange: (value: DifficultyFilter) => void
    onWatchedChange: (value: WatchedFilter) => void
    onLengthChange: (value: LengthFilter) => void
}

export function AdvancedFilters({
    difficulty,
    watched,
    length,
    onDifficultyChange,
    onWatchedChange,
    onLengthChange
}: AdvancedFiltersProps) {
    const [isOpen, setIsOpen] = useState(false)

    const activeFiltersCount = [
        difficulty !== 'all',
        watched !== 'all',
        length !== 'all'
    ].filter(Boolean).length

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-background hover:bg-muted transition-colors"
            >
                <Filter className="h-4 w-4" />
                <span className="text-sm font-medium">Filters</span>
                {activeFiltersCount > 0 && (
                    <span className="ml-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                        {activeFiltersCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute top-full right-0 mt-2 w-80 rounded-lg border border-border bg-background shadow-lg z-20 p-4 space-y-4">
                        {/* Difficulty Filter */}
                        <div>
                            <label className="text-sm font-semibold mb-2 block">Difficulty</label>
                            <div className="grid grid-cols-2 gap-2">
                                {(['all', 'beginner', 'intermediate', 'advanced'] as DifficultyFilter[]).map(level => (
                                    <button
                                        key={level}
                                        onClick={() => onDifficultyChange(level)}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${difficulty === level
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted hover:bg-muted/80'
                                            }`}
                                    >
                                        {level === 'all' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Watched Status Filter */}
                        <div>
                            <label className="text-sm font-semibold mb-2 block">Status</label>
                            <div className="grid grid-cols-3 gap-2">
                                {(['all', 'watched', 'unwatched'] as WatchedFilter[]).map(status => (
                                    <button
                                        key={status}
                                        onClick={() => onWatchedChange(status)}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${watched === status
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted hover:bg-muted/80'
                                            }`}
                                    >
                                        {status === 'all' ? 'All' : status === 'watched' ? 'Watched' : 'New'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Length Filter */}
                        <div>
                            <label className="text-sm font-semibold mb-2 block">Length</label>
                            <div className="space-y-2">
                                {[
                                    { value: 'all' as LengthFilter, label: 'All Lengths' },
                                    { value: 'short' as LengthFilter, label: '< 10 mins' },
                                    { value: 'medium' as LengthFilter, label: '10-20 mins' },
                                    { value: 'long' as LengthFilter, label: '20-30 mins' },
                                    { value: 'verylong' as LengthFilter, label: '> 30 mins' },
                                ].map(option => (
                                    <button
                                        key={option.value}
                                        onClick={() => onLengthChange(option.value)}
                                        className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${length === option.value
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted hover:bg-muted/80'
                                            }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Reset Button */}
                        {activeFiltersCount > 0 && (
                            <button
                                onClick={() => {
                                    onDifficultyChange('all')
                                    onWatchedChange('all')
                                    onLengthChange('all')
                                }}
                                className="w-full px-3 py-2 rounded-lg text-sm font-medium bg-muted hover:bg-muted/80 transition-colors"
                            >
                                Reset All Filters
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}
