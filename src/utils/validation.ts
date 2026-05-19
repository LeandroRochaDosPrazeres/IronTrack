/**
 * @fileoverview Validation utilities for common input types.
 *
 * Provides validation functions that return structured results with error messages.
 * All validators follow the same pattern: { valid: boolean; error?: string }
 *
 * Usage:
 * ```
 * const result = validateEmail('user@example.com')
 * if (!result.valid) {
 *   showError(result.error)
 * }
 * ```
 */

/**
 * Validation result object.
 * @typedef {Object} ValidationResult
 * @property {boolean} valid - Whether the input passed validation
 * @property {string} [error] - Error message if validation failed
 */
interface ValidationResult {
    valid: boolean
    error?: string
}

/**
 * Validate an email address format.
 *
 * Uses RFC 5322 simplified regex pattern. Accepts most common email formats
 * but is not 100% RFC compliant (for that, ask the server to send a confirmation email).
 *
 * @param {string} email - Email address to validate
 * @returns {ValidationResult} { valid: true } or { valid: false, error: "..." }
 *
 * @example
 * validateEmail('user@example.com')  // { valid: true }
 * validateEmail('invalid-email')      // { valid: false, error: "Invalid email format" }
 */
export const validateEmail = (email: string): ValidationResult => {
    if (!email || email.trim() === '') {
        return { valid: false, error: 'Email is required' }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
        return { valid: false, error: 'Invalid email format' }
    }

    if (email.length > 254) {
        return { valid: false, error: 'Email is too long' }
    }

    return { valid: true }
}

/**
 * Validate a password meets security requirements.
 *
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one digit
 *
 * @param {string} password - Password to validate
 * @returns {ValidationResult} { valid: true } or { valid: false, error: "..." }
 *
 * @example
 * validatePassword('SecurePass123')   // { valid: true }
 * validatePassword('weak')             // { valid: false, error: "Password must be at least 8 characters" }
 */
export const validatePassword = (password: string): ValidationResult => {
    if (!password) {
        return { valid: false, error: 'Password is required' }
    }

    if (password.length < 8) {
        return { valid: false, error: 'Password must be at least 8 characters' }
    }

    if (!/[A-Z]/.test(password)) {
        return { valid: false, error: 'Password must contain at least one uppercase letter' }
    }

    if (!/[a-z]/.test(password)) {
        return { valid: false, error: 'Password must contain at least one lowercase letter' }
    }

    if (!/\d/.test(password)) {
        return { valid: false, error: 'Password must contain at least one digit' }
    }

    return { valid: true }
}

/**
 * Validate a value is a valid positive number.
 *
 * Accepts:
 * - Numbers (integers and decimals)
 * - String representations of numbers
 *
 * Rejects:
 * - Non-numeric strings
 * - NaN
 * - Infinity
 * - Negative numbers or zero
 *
 * @param {unknown} value - Value to validate
 * @returns {ValidationResult} { valid: true } or { valid: false, error: "..." }
 *
 * @example
 * validateNumber(10)           // { valid: true }
 * validateNumber('10.5')       // { valid: true }
 * validateNumber('abc')        // { valid: false, error: "Must be a valid number" }
 * validateNumber(-5)           // { valid: false, error: "Must be a positive number" }
 */
export const validateNumber = (value: unknown): ValidationResult => {
    if (value === null || value === undefined) {
        return { valid: false, error: 'Number is required' }
    }

    const num = typeof value === 'string' ? parseFloat(value) : Number(value)

    if (isNaN(num)) {
        return { valid: false, error: 'Must be a valid number' }
    }

    if (!isFinite(num)) {
        return { valid: false, error: 'Must be a finite number' }
    }

    if (num <= 0) {
        return { valid: false, error: 'Must be a positive number' }
    }

    return { valid: true }
}
