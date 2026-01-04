'use client'

import { useEffect, useRef, RefObject } from 'react'

export interface SwipeDirection {
    horizontal: 'left' | 'right' | null
    vertical: 'up' | 'down' | null
}

export interface GestureHandlers {
    onLongPress?: (position: { x: number; y: number }, target: EventTarget | null) => void
    onSwipe?: (direction: SwipeDirection, distance: { x: number; y: number }) => void
    onTap?: (position: { x: number; y: number }, target: EventTarget | null) => void
    longPressDelay?: number
    swipeThreshold?: number
    enabled?: boolean
}

interface TouchPosition {
    x: number
    y: number
    time: number
}

export function useGesture<T extends HTMLElement = HTMLElement>(
    ref: RefObject<T | null>,
    handlers: GestureHandlers
) {
    const {
        onLongPress,
        onSwipe,
        onTap,
        longPressDelay = 500,
        swipeThreshold = 50,
        enabled = true
    } = handlers

    const touchStart = useRef<TouchPosition | null>(null)
    const longPressTimer = useRef<NodeJS.Timeout | null>(null)
    const hasMoved = useRef(false)
    const longPressTriggered = useRef(false)

    useEffect(() => {
        const element = ref.current
        if (!element || !enabled) return

        const handleTouchStart = (e: TouchEvent) => {
            const touch = e.touches[0]
            if (!touch) return

            touchStart.current = {
                x: touch.clientX,
                y: touch.clientY,
                time: Date.now()
            }
            hasMoved.current = false
            longPressTriggered.current = false

            // Set up long press detection
            if (onLongPress) {
                longPressTimer.current = setTimeout(() => {
                    if (!hasMoved.current && touchStart.current) {
                        longPressTriggered.current = true
                        onLongPress(
                            { x: touchStart.current.x, y: touchStart.current.y },
                            e.target
                        )
                    }
                }, longPressDelay)
            }
        }

        const handleTouchMove = (e: TouchEvent) => {
            if (!touchStart.current) return

            const touch = e.touches[0]
            if (!touch) return

            const deltaX = Math.abs(touch.clientX - touchStart.current.x)
            const deltaY = Math.abs(touch.clientY - touchStart.current.y)

            // If moved more than 10px, cancel long press
            if (deltaX > 10 || deltaY > 10) {
                hasMoved.current = true
                if (longPressTimer.current) {
                    clearTimeout(longPressTimer.current)
                    longPressTimer.current = null
                }
            }
        }

        const handleTouchEnd = (e: TouchEvent) => {
            // Clear long press timer
            if (longPressTimer.current) {
                clearTimeout(longPressTimer.current)
                longPressTimer.current = null
            }

            if (!touchStart.current) return

            const touch = e.changedTouches[0]
            if (!touch) return

            const deltaX = touch.clientX - touchStart.current.x
            const deltaY = touch.clientY - touchStart.current.y
            const deltaTime = Date.now() - touchStart.current.time

            // Check for swipe gesture (fast movement)
            if (hasMoved.current && deltaTime < 300 && onSwipe) {
                const absX = Math.abs(deltaX)
                const absY = Math.abs(deltaY)

                const direction: SwipeDirection = {
                    horizontal: absX > swipeThreshold ? (deltaX > 0 ? 'right' : 'left') : null,
                    vertical: absY > swipeThreshold ? (deltaY > 0 ? 'down' : 'up') : null
                }

                if (direction.horizontal || direction.vertical) {
                    onSwipe(direction, { x: deltaX, y: deltaY })
                }
            }
            // Check for tap (quick touch without movement)
            else if (!hasMoved.current && !longPressTriggered.current && deltaTime < 200 && onTap) {
                onTap(
                    { x: touch.clientX, y: touch.clientY },
                    e.target
                )
            }

            touchStart.current = null
        }

        const handleTouchCancel = () => {
            if (longPressTimer.current) {
                clearTimeout(longPressTimer.current)
                longPressTimer.current = null
            }
            touchStart.current = null
            hasMoved.current = false
            longPressTriggered.current = false
        }

        // Add event listeners
        element.addEventListener('touchstart', handleTouchStart, { passive: true })
        element.addEventListener('touchmove', handleTouchMove, { passive: true })
        element.addEventListener('touchend', handleTouchEnd, { passive: true })
        element.addEventListener('touchcancel', handleTouchCancel, { passive: true })

        // Cleanup
        return () => {
            element.removeEventListener('touchstart', handleTouchStart)
            element.removeEventListener('touchmove', handleTouchMove)
            element.removeEventListener('touchend', handleTouchEnd)
            element.removeEventListener('touchcancel', handleTouchCancel)

            if (longPressTimer.current) {
                clearTimeout(longPressTimer.current)
            }
        }
    }, [ref, onLongPress, onSwipe, onTap, longPressDelay, swipeThreshold, enabled])
}
