'use client'

import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { LevelBadge } from './level-badge'
import { LEVEL_CONFIG } from '@/lib/level-config'

interface LevelUpModalProps {
    newLevel: number
    oldLevel: number
    onClose: () => void
}

export function LevelUpModal({ newLevel, oldLevel, onClose }: LevelUpModalProps) {
    const [isVisible, setIsVisible] = useState(false)
    const levelConfig = LEVEL_CONFIG.find(l => l.level === newLevel)

    useEffect(() => {
        // Show modal with animation
        setIsVisible(true)

        // Trigger confetti
        const duration = 3000
        const end = Date.now() + duration

        const frame = () => {
            confetti({
                particleCount: 2,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444']
            })
            confetti({
                particleCount: 2,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444']
            })

            if (Date.now() < end) {
                requestAnimationFrame(frame)
            }
        }
        frame()

        // Auto-close after 5 seconds
        const timeout = setTimeout(() => {
            handleClose()
        }, 5000)

        return () => clearTimeout(timeout)
    }, [])

    const handleClose = () => {
        setIsVisible(false)
        setTimeout(() => onClose(), 300)
    }

    if (!levelConfig) return null

    return (
        <div
            className={`
                fixed inset-0 z-50 flex items-center justify-center p-4
                bg-black/60 backdrop-blur-sm
                transition-opacity duration-300
                ${isVisible ? 'opacity-100' : 'opacity-0'}
            `}
            onClick={handleClose}
        >
            <div
                className={`
                    bg-background border border-border rounded-2xl p-8
                    max-w-md w-full
                    transform transition-all duration-500
                    ${isVisible ? 'scale-100' : 'scale-75'}
                    shadow-2xl
                `}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Congratulations header */}
                <div className="text-center mb-6">
                    <div className="text-sm text-muted-foreground mb-2
">🎉 Level Up! 🎉</div>
                    <h2 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                        Level {newLevel}
                    </h2>
                </div>

                {/* Level badge */}
                <div className="flex justify-center mb-6">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full animate-pulse" />
                        <LevelBadge xp={levelConfig.xpRequired} size="lg" showTitle={false} />
                    </div>
                </div>

                {/* Level title */}
                <div className="text-center mb-8">
                    <h3 className="text-2xl font-semibold mb-2">{levelConfig.title}</h3>
                    <p className="text-muted-foreground">
                        You've reached a new milestone in your language learning journey!
                    </p>
                </div>

                {/* Continue button */}
                <button
                    onClick={handleClose}
                    className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-colors"
                >
                    Continue Learning
                </button>
            </div>
        </div>
    )
}
