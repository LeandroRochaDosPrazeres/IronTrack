/**
 * @fileoverview Custom React Testing Library utilities.
 *
 * Provides a custom render function that automatically wraps components with
 * necessary providers (Zustand stores, etc.) for testing.
 *
 * Usage:
 * ```
 * import { render } from '@/__tests__/utils/test-utils'
 *
 * test('component renders', () => {
 *   const { getByText } = render(<MyComponent />)
 *   expect(getByText('Hello')).toBeInTheDocument()
 * })
 * ```
 */

import React, { ReactElement } from 'react'
import { render as rtlRender, RenderOptions } from '@testing-library/react'

/**
 * Custom render function with providers wrapper.
 *
 * Wraps the component with any necessary providers before rendering.
 * This ensures components have access to all required context and stores.
 *
 * @param {ReactElement} ui - Component to render
 * @param {RenderOptions} options - React Testing Library render options
 * @returns Render result from React Testing Library
 *
 * @example
 * const { getByText } = render(<MyComponent />)
 */
export function render(
    ui: ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>
) {
    // Wrapper component that provides stores and context
    const Wrapper = ({ children }: { children: React.ReactNode }) => (
        <>
            {/* Add any providers needed for tests here */}
            {children}
        </>
    )

    return rtlRender(ui, { wrapper: Wrapper, ...options })
}

// Re-export everything from React Testing Library
export * from '@testing-library/react'
