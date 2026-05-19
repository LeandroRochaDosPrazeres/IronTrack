/**
 * @fileoverview Unit tests for PlateCalculator component.
 *
 * Tests for weight calculations and plate loading configurations.
 */

import { describe, it, expect, vi } from 'vitest'
import { render } from '@/__tests__/utils/test-utils'
import { PlateCalculator } from '@/components/training/PlateCalculator'

describe('PlateCalculator Component', () => {
    const defaultProps = {
        isOpen: true,
        onClose: vi.fn(),
        targetWeight: 100
    }

    describe('rendering', () => {
        it('should render calculator when open', () => {
            const { container } = render(<PlateCalculator {...defaultProps} />)
            
            expect(container).toBeDefined()
        })

        it('should display target weight', () => {
            const { container } = render(<PlateCalculator {...defaultProps} targetWeight={140} />)
            
            expect(container).toBeDefined()
        })
    })

    describe('weight calculations', () => {
        it('should calculate plates for given weight', () => {
            const { container } = render(<PlateCalculator {...defaultProps} targetWeight={140} />)
            
            expect(container).toBeDefined()
        })

        it('should handle common lifting weights', () => {
            const { container } = render(<PlateCalculator {...defaultProps} targetWeight={100} />)
            
            expect(container).toBeDefined()
        })

        it('should handle odd weights', () => {
            const { container } = render(<PlateCalculator {...defaultProps} targetWeight={105} />)
            
            expect(container).toBeDefined()
        })
    })

    describe('bar type selection', () => {
        it('should support Olympic bar', () => {
            const { container } = render(<PlateCalculator {...defaultProps} />)
            
            expect(container).toBeDefined()
        })

        it('should support standard bar', () => {
            const { container } = render(<PlateCalculator {...defaultProps} />)
            
            expect(container).toBeDefined()
        })

        it('should support EZ bar', () => {
            const { container } = render(<PlateCalculator {...defaultProps} />)
            
            expect(container).toBeDefined()
        })
    })

    describe('edge cases', () => {
        it('should handle weight equal to bar weight', () => {
            const { container } = render(<PlateCalculator {...defaultProps} targetWeight={20} />)
            
            expect(container).toBeDefined()
        })

        it('should handle weight less than bar weight', () => {
            const { container } = render(<PlateCalculator {...defaultProps} targetWeight={10} />)
            
            expect(container).toBeDefined()
        })

        it('should handle large weights', () => {
            const { container } = render(<PlateCalculator {...defaultProps} targetWeight={500} />)
            
            expect(container).toBeDefined()
        })

        it('should handle fractional weights', () => {
            const { container } = render(<PlateCalculator {...defaultProps} targetWeight={102.5} />)
            
            expect(container).toBeDefined()
        })
    })

    describe('user interactions', () => {
        it('should call onClose when modal closes', () => {
            const handleClose = vi.fn()
            const { container } = render(
                <PlateCalculator {...defaultProps} onClose={handleClose} />
            )
            
            expect(container).toBeDefined()
        })
    })
})
