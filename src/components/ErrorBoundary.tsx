/**
 * @fileoverview React Error Boundary component for catching render errors.
 *
 * Catches errors that occur during rendering and displays a user-friendly
 * error message with a recovery option. Automatically logs errors for debugging.
 *
 * Usage:
 * ```
 * <ErrorBoundary>
 *   <App />
 * </ErrorBoundary>
 * ```
 */

import React, { ReactNode } from 'react'
import { errorLogger } from '@/utils/errors'

interface Props {
    children: ReactNode
}

interface State {
    hasError: boolean
    error: Error | null
}

/**
 * ErrorBoundary - React Error Boundary that catches render errors.
 *
 * Catches errors thrown during rendering of child components and displays
 * a user-friendly error UI with a recovery button.
 *
 * Features:
 * - Catches render errors in child components
 * - Displays user-friendly error message
 * - Provides "Try Again" button to recover
 * - Logs full error details for debugging
 *
 * @example
 * export const App = () => (
 *   <ErrorBoundary>
 *     <BrowserRouter>
 *       <Routes>...</Routes>
 *     </BrowserRouter>
 *   </ErrorBoundary>
 * )
 */
export class ErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props)
        this.state = { hasError: false, error: null }
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error }
    }

    componentDidCatch(error: Error): void {
        // Log the error for debugging
        errorLogger.log(error, 'React component render error')
    }

    handleReset = (): void => {
        this.setState({ hasError: false, error: null })
    }

    render(): ReactNode {
        if (this.state.hasError) {
            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '100vh',
                        padding: '24px',
                        backgroundColor: 'var(--color-bg-primary)',
                        color: 'var(--color-text-primary)'
                    }}
                >
                    <div
                        style={{
                            textAlign: 'center',
                            maxWidth: '400px'
                        }}
                    >
                        <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>
                            Oops! Something went wrong
                        </h1>
                        <p
                            style={{
                                fontSize: '16px',
                                color: 'var(--color-text-secondary)',
                                marginBottom: '24px'
                            }}
                        >
                            We encountered an unexpected error. The issue has been logged for our team to investigate.
                        </p>
                        <details
                            style={{
                                textAlign: 'left',
                                marginBottom: '24px',
                                padding: '12px',
                                backgroundColor: 'var(--color-bg-tertiary)',
                                borderRadius: '8px',
                                fontSize: '12px',
                                color: 'var(--color-text-secondary)',
                                maxHeight: '150px',
                                overflow: 'auto'
                            }}
                        >
                            <summary style={{ cursor: 'pointer', marginBottom: '8px' }}>
                                Error details (for debugging)
                            </summary>
                            <code style={{ display: 'block', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                {this.state.error?.message}
                                {'\n\n'}
                                {this.state.error?.stack}
                            </code>
                        </details>
                        <button
                            onClick={this.handleReset}
                            style={{
                                padding: '12px 24px',
                                fontSize: '16px',
                                backgroundColor: 'var(--color-accent)',
                                color: 'var(--color-text-on-accent)',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer'
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            )
        }

        return this.props.children
    }
}
