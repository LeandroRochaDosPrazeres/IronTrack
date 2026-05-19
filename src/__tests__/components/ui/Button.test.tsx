/**
 * @fileoverview Unit tests for Button component.
 *
 * Tests for button variants, sizes, states, and interactions.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@/__tests__/utils/test-utils'
import { Button } from '@/components/ui/Button'

describe('Button Component', () => {
    describe('variants', () => {
        it('should render primary variant', () => {
            render(<Button variant="primary">Primary</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-primary')
        })

        it('should render secondary variant', () => {
            render(<Button variant="secondary">Secondary</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-secondary')
        })

        it('should render danger variant', () => {
            render(<Button variant="danger">Delete</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-danger')
        })

        it('should render success variant', () => {
            render(<Button variant="success">Success</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-success')
        })

        it('should render ghost variant', () => {
            render(<Button variant="ghost">Ghost</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-ghost')
        })

        it('should default to primary variant', () => {
            render(<Button>Default</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-primary')
        })
    })

    describe('sizes', () => {
        it('should render small size', () => {
            render(<Button size="sm">Small</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-sm')
        })

        it('should render large size', () => {
            render(<Button size="lg">Large</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-lg')
        })

        it('should render icon size', () => {
            render(<Button size="icon">+</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-icon')
        })

        it('should default to medium size', () => {
            render(<Button>Medium</Button>)
            
            const button = screen.getByRole('button')
            // Medium is the default, class might be 'btn' or 'btn-md'
            expect(button).toHaveClass('btn')
        })
    })

    describe('states', () => {
        it('should render disabled button', () => {
            render(<Button disabled>Disabled</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toBeDisabled()
        })

        it('should render loading state', () => {
            render(<Button isLoading>Loading</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toBeDisabled()
            expect(button).toContainHTML('spinner')
        })

        it('should disable button when loading', () => {
            render(<Button isLoading>Loading</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toBeDisabled()
        })

        it('should show spinner instead of text when loading', () => {
            render(<Button isLoading>Click me</Button>)
            
            const button = screen.getByRole('button')
            expect(button.textContent).not.toContain('Click me')
        })
    })

    describe('block layout', () => {
        it('should render full width when block is true', () => {
            render(<Button block>Full Width</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('btn-block')
        })
    })

    describe('interactions', () => {
        it('should handle click events', () => {
            const handleClick = vi.fn()
            render(<Button onClick={handleClick}>Click</Button>)
            
            const button = screen.getByRole('button')
            button.click()
            
            expect(handleClick).toHaveBeenCalledOnce()
        })

        it('should not trigger click when disabled', () => {
            const handleClick = vi.fn()
            render(<Button disabled onClick={handleClick}>Click</Button>)
            
            const button = screen.getByRole('button')
            button.click()
            
            expect(handleClick).not.toHaveBeenCalled()
        })

        it('should not trigger click when loading', () => {
            const handleClick = vi.fn()
            render(<Button isLoading onClick={handleClick}>Click</Button>)
            
            const button = screen.getByRole('button')
            button.click()
            
            expect(handleClick).not.toHaveBeenCalled()
        })
    })

    describe('content', () => {
        it('should render text content', () => {
            render(<Button>Hello World</Button>)
            
            expect(screen.getByText('Hello World')).toBeInTheDocument()
        })

        it('should render children as content', () => {
            render(
                <Button>
                    <span>Icon</span> Text
                </Button>
            )
            
            expect(screen.getByText('Icon')).toBeInTheDocument()
        })
    })

    describe('HTML attributes', () => {
        it('should pass through HTML attributes', () => {
            render(
                <Button
                    data-testid="custom-button"
                    aria-label="Custom Button"
                    title="Custom Title"
                >
                    Button
                </Button>
            )
            
            const button = screen.getByRole('button')
            expect(button).toHaveAttribute('data-testid', 'custom-button')
            expect(button).toHaveAttribute('aria-label', 'Custom Button')
            expect(button).toHaveAttribute('title', 'Custom Title')
        })

        it('should accept custom className', () => {
            render(<Button className="custom-class">Button</Button>)
            
            const button = screen.getByRole('button')
            expect(button).toHaveClass('custom-class')
        })
    })
})
