"use client"

import { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, RotateCcw, Check, Trophy, Clock, X } from "lucide-react"
import type { FavoriteItem } from "@/hooks/use-favorites"
import { useFlashcards, ReviewQuality } from "@/hooks/use-flashcards"
import { useUserProgress } from "@/hooks/use-user-progress"

interface FlashcardViewerProps {
    cards: FavoriteItem[]
    onClose: () => void
}

export function FlashcardViewer({ cards, onClose }: FlashcardViewerProps) {
    const { getDueCards, reviewCard, getUpcomingCount, getCard } = useFlashcards()
    const { awardXP } = useUserProgress()

    const [studyAllMode, setStudyAllMode] = useState(false)

    // Filter for due cards
    const dueWordIds = useMemo(() => getDueCards(cards.map(c => c.id)), [cards, getDueCards])

    // Sort cards so due ones are first, preserve order otherwise? 
    // Actually, we only want to study DUE cards here usually, or new cards.
    // Let's filter the main cards list to just those that are due.
    const sessionCards = useMemo(() => {
        if (studyAllMode) {
            return cards // Study all cards regardless of due date  
        }
        return cards.filter(c => dueWordIds.includes(c.id))
    }, [cards, dueWordIds, studyAllMode])

    const [currentIndex, setCurrentIndex] = useState(0)
    const [isFlipped, setIsFlipped] = useState(false)
    const [isSessionComplete, setIsSessionComplete] = useState(false)
    const [sessionStats, setSessionStats] = useState({
        reviewed: 0,
        xpEarned: 0,
        correct: 0
    })
    const [startTime, setStartTime] = useState(Date.now())

    // Current card
    const currentCard = sessionCards[currentIndex]

    // Get next review dates for cards not due
    const nextReviewDates = useMemo(() => {
        return cards
            .map(card => ({
                word: card.id,
                data: getCard(card.id)
            }))
            .filter(item => item.data && !dueWordIds.includes(item.word))
            .sort((a, b) => (a.data!.nextReview || '').localeCompare(b.data!.nextReview || ''))
    }, [cards, dueWordIds, getCard])

    // If no cards or invalid index, show empty state
    if (!currentCard || sessionCards.length === 0) {
        const hasScheduledCards = nextReviewDates.length > 0

        return (
            <div className="flex flex-col items-center justify-center p-8 text-center h-full min-h-[400px]">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                    <Check className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground mb-4 max-w-xs">
                    {hasScheduledCards
                        ? "Your cards are scheduled for future review."
                        : "You have no cards due for review right now."}
                </p>

                {hasScheduledCards && (
                    <>
                        <div className="text-xs text-muted-foreground mb-4 bg-muted/30 px-4 py-2 rounded-lg max-w-xs">
                            <div className="font-semibold mb-1">Next reviews:</div>
                            {nextReviewDates.slice(0, 3).map((item, idx) => (
                                <div key={idx} className="text-left">
                                    <span className="font-mono">{item.word}</span>: {new Date(item.data!.nextReview).toLocaleDateString()}
                                </div>
                            ))}
                            {nextReviewDates.length > 3 && (
                                <div className="opacity-70 mt-1">+{nextReviewDates.length - 3} more...</div>
                            )}
                        </div>

                        <button
                            onClick={() => {
                                setStudyAllMode(true)
                            }}
                            className="px-6 py-2 mb-3 bg-muted text-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors"
                        >
                            Study All Anyway ({cards.length} cards)
                        </button>
                    </>
                )}

                <button
                    onClick={onClose}
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                    Back to Favorites
                </button>
            </div>
        )
    }

    // Handle card flip
    const handleFlip = () => setIsFlipped(!isFlipped)

    // Handle rating
    const handleRate = (quality: ReviewQuality) => {
        if (!currentCard) return

        const timeSpent = (Date.now() - startTime) / 1000
        reviewCard(currentCard.id, quality, timeSpent)

        // Award XP logic
        let xp = 0
        if (quality >= 3) {
            // Award XP for successful recall
            const result = awardXP({ type: 'flashcard', amount: 5, description: 'Flashcard review' })
            xp = 5
        } else {
            // Small XP for effort even if failed
            const result = awardXP({ type: 'flashcard', amount: 1, description: 'Flashcard attempt' })
            xp = 1
        }

        setSessionStats(prev => ({
            reviewed: prev.reviewed + 1,
            xpEarned: prev.xpEarned + xp,
            correct: quality >= 3 ? prev.correct + 1 : prev.correct
        }))

        // Move to next card
        if (currentIndex < sessionCards.length - 1) {
            setIsFlipped(false)
            setCurrentIndex(prev => prev + 1)
            setStartTime(Date.now())
        } else {
            setIsSessionComplete(true)
        }
    }

    if (isSessionComplete) {
        return (
            <div className="flex flex-col items-center justify-center p-8 text-center h-full min-h-[400px]">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-yellow-100 dark:bg-yellow-900/30 p-4 rounded-full mb-6"
                >
                    <Trophy className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
                </motion.div>
                <h3 className="text-2xl font-bold mb-2">Session Complete!</h3>
                <p className="text-muted-foreground mb-8">You've reviewed your due cards for now.</p>

                <div className="grid grid-cols-2 gap-4 w-full max-w-xs mb-8">
                    <div className="bg-muted/50 p-4 rounded-xl flex flex-col items-center">
                        <span className="text-2xl font-bold text-primary">{sessionStats.reviewed}</span>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Cards</span>
                    </div>
                    <div className="bg-muted/50 p-4 rounded-xl flex flex-col items-center">
                        <span className="text-2xl font-bold text-yellow-500">+{sessionStats.xpEarned}</span>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">XP Earned</span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
                    >
                        Done
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full max-w-md mx-auto relative px-4 py-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={onClose}
                    className="p-2 -ml-2 text-muted-foreground hover:bg-muted rounded-full transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="text-sm font-medium text-muted-foreground">
                    {currentIndex + 1} / {sessionCards.length}
                </div>
                <div className="w-8" /> {/* Spacer */}
            </div>

            {/* Card Area */}
            <div className="flex-1 perspective-1000 relative">
                <motion.div
                    className="relative w-full h-[400px] cursor-pointer preserve-3d"
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.4 }}
                    onClick={handleFlip}
                    style={{ transformStyle: 'preserve-3d' }}
                >
                    {/* Front */}
                    <div
                        className="absolute inset-0 w-full h-full bg-background border border-border rounded-2xl shadow-sm p-8 flex flex-col items-center justify-center backface-hidden"
                        style={{ backfaceVisibility: 'hidden' }}
                    >
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-8">
                            {currentCard.metadata?.cefrLevel || 'VOCAB'}
                        </span>
                        <h2 className="text-4xl font-bold text-center mb-4 text-foreground break-words max-w-full">
                            {currentCard.id}
                        </h2>
                        {currentCard.metadata?.phonetic && (
                            <p className="text-xl text-muted-foreground bg-muted/30 px-3 py-1 rounded-full">
                                {currentCard.metadata.phonetic}
                            </p>
                        )}
                        <div className="absolute bottom-8 text-xs text-muted-foreground animate-pulse">
                            Tap to flip
                        </div>
                    </div>

                    {/* Back */}
                    <div
                        className="absolute inset-0 w-full h-full bg-background border border-border rounded-2xl shadow-sm p-8 flex flex-col items-center justify-center backface-hidden"
                        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    >
                        <h3 className="text-xl font-medium text-center mb-6 text-foreground/90">
                            {currentCard.metadata?.definition || 'No definition available'}
                        </h3>

                        {currentCard.metadata?.videoTitle && (
                            <div className="bg-muted/50 p-4 rounded-xl w-full">
                                <span className="text-xs text-muted-foreground block mb-2 font-medium uppercase">
                                    Source
                                </span>
                                <div className="text-sm italic text-foreground/80 line-clamp-3">
                                    "{currentCard.metadata?.videoTitle}"
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Controls */}
            <div className="mt-8 h-20">
                {!isFlipped ? (
                    <div className="flex justify-center">
                        <button
                            onClick={handleFlip}
                            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold shadow-sm hover:translate-y-[-2px] transition-all active:scale-[0.98]"
                        >
                            Show Answer
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-4 gap-3">
                        <RatingButton
                            label="Again"
                            subLabel="< 1m"
                            color="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 hover:bg-red-200"
                            onClick={() => handleRate(0)}
                        />
                        <RatingButton
                            label="Hard"
                            subLabel="2d"
                            color="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 hover:bg-orange-200"
                            onClick={() => handleRate(1)}
                        />
                        <RatingButton
                            label="Good"
                            subLabel="3d"
                            color="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-200"
                            onClick={() => handleRate(3)}
                        />
                        <RatingButton
                            label="Easy"
                            subLabel="4d"
                            color="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 hover:bg-green-200"
                            onClick={() => handleRate(5)}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}

function RatingButton({ label, subLabel, color, onClick }: { label: string, subLabel: string, color: string, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center py-2.5 rounded-xl transition-all hover:scale-105 active:scale-95 ${color}`}
        >
            <span className="font-bold text-sm">{label}</span>
            <span className="text-[10px] opacity-70 mt-0.5">{subLabel}</span>
        </button>
    )
}
