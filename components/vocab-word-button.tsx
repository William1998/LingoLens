import { useRef } from 'react'
import type { VocabularyWord } from '@/types/video'
import { useGesture } from '@/hooks/use-gesture'

interface VocabWordButtonProps {
    word: string
    vocabData?: VocabularyWord
    onVocabularyWordClick: (word: string) => void
    onLongPress: (word: VocabularyWord, position: { x: number; y: number }) => void
}

export function VocabWordButton({
    word,
    vocabData,
    onVocabularyWordClick,
    onLongPress
}: VocabWordButtonProps) {
    const buttonRef = useRef<HTMLButtonElement>(null)

    // Set up gesture detection
    useGesture(buttonRef, {
        onLongPress: (position, target) => {
            if (vocabData) {
                onLongPress(vocabData, position)
            }
        },
        onTap: (position, target) => {
            onVocabularyWordClick(word.toLowerCase())
        },
        longPressDelay: 500
    })

    return (
        <button
            ref={buttonRef}
            onClick={(e) => {
                e.stopPropagation()
            }}
            style={{ touchAction: 'auto', userSelect: 'none', WebkitUserSelect: 'none' }}
            className="relative z-10 bg-yellow-200 dark:bg-yellow-700/50 px-0.5 rounded hover:bg-yellow-300 dark:hover:bg-yellow-600/60 transition-colors cursor-pointer"
        >
            {word}
        </button>
    )
}
