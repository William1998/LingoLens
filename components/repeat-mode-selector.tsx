'use client'

import { Repeat } from 'lucide-react'
import type { RepeatMode } from '@/hooks/use-repeat-mode'

interface RepeatModeSelectorProps {
    repeatMode: RepeatMode
    onRepeatModeChange: (mode: RepeatMode) => void
    className?: string
}

const REPEAT_OPTIONS = [
    { value: 'none' as RepeatMode, label: 'Single Play', icon: '▶️', description: 'Play once' },
    { value: 'video' as RepeatMode, label: 'Video Loop', icon: '🔁', description: 'Repeat video' },
    { value: 'sentence' as RepeatMode, label: 'Sentence Loop', icon: '🔂', description: 'Repeat sentence' },
] as const

export function RepeatModeSelector({
    repeatMode,
    onRepeatModeChange,
    className = ''
}: RepeatModeSelectorProps) {
    const currentOption = REPEAT_OPTIONS.find(opt => opt.value === repeatMode) || REPEAT_OPTIONS[0]

    return (
        <div className={`relative group ${className}`}>
            {/* Trigger Button */}
            <button
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
                title={currentOption.description}
            >
                <Repeat className={repeatMode !== 'none' ? 'text-primary' : ''} size={20} />
                <span className="text-sm hidden sm:inline">{currentOption.label}</span>
            </button>

            {/* Dropdown Menu */}
            <div className="
        absolute right-0 mt-2 w-56 bg-popover border rounded-lg shadow-lg
        opacity-0 invisible group-hover:opacity-100 group-hover:visible
        transition-all duration-200 z-50
      ">
                <div className="p-2 space-y-1">
                    {REPEAT_OPTIONS.map((option) => (
                        <button
                            key={option.value}
                            onClick={() => onRepeatModeChange(option.value)}
                            className={`
                w-full flex items-center gap-3 px-3 py-2 rounded-md
                transition-colors text-left
                ${repeatMode === option.value
                                    ? 'bg-primary text-primary-foreground'
                                    : 'hover:bg-accent'
                                }
              `}
                        >
                            <span className="text-xl">{option.icon}</span>
                            <div className="flex-1">
                                <div className="font-medium text-sm">{option.label}</div>
                                <div className={`text-xs ${repeatMode === option.value ? 'opacity-90' : 'text-muted-foreground'
                                    }`}>
                                    {option.description}
                                </div>
                            </div>
                            {repeatMode === option.value && (
                                <span className="text-sm">✓</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}
