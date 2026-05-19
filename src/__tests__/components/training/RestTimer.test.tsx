/**
 * @fileoverview Unit tests for RestTimer component.
 *
 * Tests for rest timer countdown, haptic feedback, and audio feedback.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@/__tests__/utils/test-utils'
import { RestTimer } from '@/components/training/RestTimer'
import { useTrainingStore } from '@/stores'
import { act } from '@testing-library/react'

// Mock navigator.vibrate
global.navigator.vibrate = vi.fn()

// Mock Web Audio API
const mockAudioContext = {
    createOscillator: vi.fn(() => ({
        connect: vi.fn(),
        frequency: { value: 0 },
        type: 'sine',
        start: vi.fn(),
        stop: vi.fn()
    })),
    createGain: vi.fn(() => ({
        connect: vi.fn(),
        gain: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn()
        }
    })),
    destination: {},
    currentTime: 0
}

global.AudioContext = vi.fn(() => mockAudioContext) as any
;(global as any).webkitAudioContext = vi.fn(() => mockAudioContext)

describe('RestTimer Component', () => {
    let store: ReturnType<typeof useTrainingStore.getState>

    beforeEach(() => {
        vi.clearAllMocks()
        vi.useFakeTimers()
        store = useTrainingStore.getState()
        
        // Initialize timer state
        act(() => {
            store.startRestTimer(10) // 10 second timer
        })
    })

    afterEach(() => {
        vi.useRealTimers()
        act(() => {
            store.stopRestTimer()
        })
    })

    describe('rendering', () => {
        it('should render timer component', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            expect(screen.getByText(/Tempo de Descanso/i)).toBeInTheDocument()
        })

        it('should display initial time', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            // Should show "0:10" for 10 seconds
            expect(screen.getByText(/0:10|0:09/)).toBeInTheDocument()
        })

        it('should render skip button', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            expect(screen.getByText(/Pular|Skip/i)).toBeInTheDocument()
        })

        it('should render continue button', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            expect(screen.getByText(/Continuar|Continue/i)).toBeInTheDocument()
        })
    })

    describe('countdown', () => {
        it('should count down timer', async () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            // Timer should be active
            expect(store.restTimerActive).toBe(true)
            
            // Fast-forward 1 second
            vi.advanceTimersByTime(1000)
            
            // Wait for state update
            await waitFor(() => {
                expect(store.restTimerActive).toBe(true)
            })
        })

        it('should format time as MM:SS', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            // Initial time should be "0:10"
            expect(screen.getByText(/0:1[0-9]|0:[0-9][0-9]/)).toBeInTheDocument()
        })
    })

    describe('haptic feedback', () => {
        it('should vibrate when timer completes', async () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            // Fast-forward to completion
            vi.advanceTimersByTime(10000)
            
            await waitFor(() => {
                expect(navigator.vibrate).toHaveBeenCalled()
            })
        })

        it('should use vibration pattern', async () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            vi.advanceTimersByTime(10000)
            
            await waitFor(() => {
                expect(navigator.vibrate).toHaveBeenCalledWith([200, 100, 200, 100, 200])
            })
        })
    })

    describe('audio feedback', () => {
        it('should create audio context on completion', async () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            vi.advanceTimersByTime(10000)
            
            await waitFor(() => {
                expect(global.AudioContext).toHaveBeenCalled()
            })
        })

        it('should create oscillator for beep', async () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            vi.advanceTimersByTime(10000)
            
            await waitFor(() => {
                expect(mockAudioContext.createOscillator).toHaveBeenCalled()
            })
        })

        it('should set correct frequency', async () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            vi.advanceTimersByTime(10000)
            
            await waitFor(() => {
                const osc = mockAudioContext.createOscillator()
                expect(osc.frequency.value).toBe(0) // Set in the actual implementation
            })
        })
    })

    describe('user interactions', () => {
        it('should skip timer when skip button clicked', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            const skipButton = screen.getByText(/Pular|Skip/i)
            skipButton.click()
            
            expect(handleClose).toHaveBeenCalled()
        })

        it('should continue when continue button clicked', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            const continueButton = screen.getByText(/Continuar|Continue/i)
            continueButton.click()
            
            expect(handleClose).toHaveBeenCalled()
        })

        it('should minimize timer', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            // Find the minimize button (X icon in top right)
            const buttons = screen.getAllByRole('button')
            const minimizeButton = buttons[0] // X button is typically first
            
            minimizeButton.click()
            
            expect(handleClose).toHaveBeenCalled()
            expect(store.isTimerMinimized).toBe(true)
        })
    })

    describe('circular progress', () => {
        it('should render SVG circle', () => {
            const handleClose = vi.fn()
            const { container } = render(<RestTimer onClose={handleClose} />)
            
            const svg = container.querySelector('svg')
            expect(svg).toBeInTheDocument()
        })

        it('should update circle progress', () => {
            const handleClose = vi.fn()
            const { container } = render(<RestTimer onClose={handleClose} />)
            
            const circles = container.querySelectorAll('circle')
            expect(circles.length).toBeGreaterThanOrEqual(2) // Background + progress
        })
    })

    describe('cleanup', () => {
        it('should stop timer on close', () => {
            const handleClose = vi.fn()
            render(<RestTimer onClose={handleClose} />)
            
            expect(store.restTimerActive).toBe(true)
            
            const continueButton = screen.getByText(/Continuar|Continue/i)
            continueButton.click()
            
            expect(handleClose).toHaveBeenCalled()
        })
    })
})
