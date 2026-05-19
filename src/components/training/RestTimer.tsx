/**
 * @fileoverview Rest timer component with visual countdown and audio/haptic feedback.
 *
 * Displays a fullscreen circular progress timer that counts down the rest period
 * between sets. Includes:
 * - Animated SVG circle showing progress visually
 * - Haptic vibration patterns on timer completion
 * - Audio beep when timer finishes
 * - Skip and minimize buttons
 *
 * This component appears fullscreen when a set is completed and stays until
 * the timer expires or the user skips/minimizes.
 */

import React, { useState, useEffect, useCallback } from 'react'
import { useTrainingStore } from '@/stores'
import { Button, XIcon } from '../ui'

/**
 * RestTimerProps - Props for RestTimer component.
 * @typedef {Object} RestTimerProps
 * @property {Function} onClose - Callback when user closes timer (skip or minimize)
 */
interface RestTimerProps {
    onClose: () => void
}

/**
 * RestTimer - Fullscreen rest timer component for between-set breaks.
 *
 * Features:
 * - Real-time countdown with 100ms update rate
 * - SVG circular progress bar (fills as timer counts down)
 * - Haptic feedback: vibration pattern [200, 100, 200, 100, 200] on completion
 * - Audio: 880Hz sine wave beep (0.5s fade) on completion
 * - Minimize button: minimizes to floating button instead of closing
 * - Skip button: stops timer and closes immediately
 */
export const RestTimer: React.FC<RestTimerProps> = ({ onClose }) => {
    const {
        restTimerSeconds,
        restTimerStarted,
        restTimerActive,
        stopRestTimer,
        setTimerMinimized
    } = useTrainingStore()

    const [timeLeft, setTimeLeft] = useState(restTimerSeconds)

    // Timer countdown logic - runs every 100ms to update display
    useEffect(() => {
        if (!restTimerActive || !restTimerStarted) return

        const interval = setInterval(() => {
            // Calculate elapsed time since timer start
            const elapsed = Math.floor((Date.now() - restTimerStarted) / 1000)
            const remaining = Math.max(0, restTimerSeconds - elapsed)
            setTimeLeft(remaining)

            // When timer reaches 0, trigger completion notifications
            if (remaining <= 0) {
                // Haptic feedback: pattern means user feels multiple pulses
                if ('vibrate' in navigator) {
                    navigator.vibrate([200, 100, 200, 100, 200])
                }

                // Audio feedback: generate a beep using Web Audio API
                // This creates a pleasant notification sound even if device is silenced
                try {
                    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
                    const oscillator = audioContext.createOscillator()
                    const gainNode = audioContext.createGain()
                    oscillator.connect(gainNode)
                    gainNode.connect(audioContext.destination)
                    oscillator.frequency.value = 880  // A5 note
                    oscillator.type = 'sine'
                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
                    // Exponential fade out to avoid click
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
                    oscillator.start(audioContext.currentTime)
                    oscillator.stop(audioContext.currentTime + 0.5)
                } catch (e) {
                    console.log('Audio not supported')
                }

                // Stop timer and close component
                stopRestTimer()
                onClose()
            }
        }, 100)  // Update every 100ms for smooth animation

        return () => clearInterval(interval)
    }, [restTimerActive, restTimerStarted, restTimerSeconds, stopRestTimer, onClose])

    /**
     * Format seconds into MM:SS display format.
     * E.g., 125 becomes "2:05"
     */
    const formatTime = useCallback((seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }, [])

    const handleMinimize = () => {
        setTimerMinimized(true)
        onClose()
    }

    const handleSkip = () => {
        stopRestTimer()
        onClose()
    }

    // Calculate progress for SVG circle (0-100%)
    // Circle fills as timer counts down from initial time to 0
    const progress = ((restTimerSeconds - timeLeft) / restTimerSeconds) * 100

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--color-bg-primary)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--spacing-lg)'
        }}>
            <button
                onClick={handleMinimize}
                style={{
                    position: 'absolute',
                    top: 'calc(var(--safe-area-top) + 16px)',
                    right: '16px',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--color-text-secondary)'
                }}
            >
                <XIcon size={24} />
            </button>

            <h2 style={{
                fontSize: 'var(--font-size-xl)',
                color: 'var(--color-text-secondary)',
                marginBottom: 'var(--spacing-lg)'
            }}>
                Tempo de Descanso
            </h2>

            <div style={{
                position: 'relative',
                width: '250px',
                height: '250px',
                marginBottom: 'var(--spacing-xl)'
            }}>
                <svg width="250" height="250" style={{ transform: 'rotate(-90deg)' }}>
                    <circle
                        cx="125"
                        cy="125"
                        r="110"
                        fill="none"
                        stroke="var(--color-bg-tertiary)"
                        strokeWidth="12"
                    />
                    <circle
                        cx="125"
                        cy="125"
                        r="110"
                        fill="none"
                        stroke="var(--color-accent)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 110}`}
                        strokeDashoffset={`${2 * Math.PI * 110 * (1 - progress / 100)}`}
                        style={{ transition: 'stroke-dashoffset 0.1s linear' }}
                    />
                </svg>
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <span className="timer-value" style={{ fontSize: '64px' }}>
                        {formatTime(timeLeft)}
                    </span>
                </div>
            </div>

            <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                <Button variant="secondary" onClick={handleSkip}>
                    Pular
                </Button>
                <Button variant="primary" onClick={onClose}>
                    Continuar Treino
                </Button>
            </div>
        </div>
    )
}
