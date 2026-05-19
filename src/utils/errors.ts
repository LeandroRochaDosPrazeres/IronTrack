/**
 * @fileoverview Custom error classes for type-safe error handling.
 *
 * Defines custom error classes for different failure scenarios, each extending Error
 * and providing structured context information for logging and debugging.
 *
 * Usage:
 * ```
 * try {
 *   const result = await db.programs.get(id)
 *   if (!result) {
 *     throw new DatabaseError('Program not found', { programId: id })
 *   }
 * } catch (error) {
 *   errorLogger.log(error, 'Loading program failed')
 * }
 * ```
 */

/**
 * ValidationError - Thrown when input validation fails.
 *
 * Used when user provides invalid data (wrong format, missing fields, etc).
 * Usually user-facing, so the message should be displayed in the UI.
 *
 * @example
 * throw new ValidationError('Email format is invalid', { email: userInput })
 */
export class ValidationError extends Error {
    /**
     * @param {string} message - User-facing error message
     * @param {unknown} context - Additional data for debugging
     * @param {Error} [cause] - The underlying error that caused this
     */
    constructor(message: string, public context?: unknown, public cause?: Error) {
        super(message)
        this.name = 'ValidationError'
        Object.setPrototypeOf(this, ValidationError.prototype)
    }
}

/**
 * SyncError - Thrown when a cloud sync operation fails.
 *
 * Used for Supabase operations that fail (network errors, auth issues, etc).
 * Should trigger automatic retry logic and user notification.
 *
 * @example
 * throw new SyncError('Failed to sync programs', { operation: 'upload', status: 500 })
 */
export class SyncError extends Error {
    /**
     * @param {string} message - Error message describing what operation failed
     * @param {unknown} context - Operation details (operation name, status, data, etc)
     * @param {Error} [cause] - The underlying error from Supabase
     */
    constructor(message: string, public context?: unknown, public cause?: Error) {
        super(message)
        this.name = 'SyncError'
        Object.setPrototypeOf(this, SyncError.prototype)
    }
}

/**
 * DatabaseError - Thrown when a local database operation fails.
 *
 * Used for IndexedDB/Dexie operations that fail (constraints, logic errors, etc).
 * Usually indicates data corruption or internal app bug.
 *
 * @example
 * throw new DatabaseError('Failed to create program', { userId, programName })
 */
export class DatabaseError extends Error {
    /**
     * @param {string} message - Error message describing what operation failed
     * @param {unknown} context - Operation details (table, action, data affected)
     * @param {Error} [cause] - The underlying database error
     */
    constructor(message: string, public context?: unknown, public cause?: Error) {
        super(message)
        this.name = 'DatabaseError'
        Object.setPrototypeOf(this, DatabaseError.prototype)
    }
}

/**
 * ErrorLogger - Utility for consistent error logging with context.
 *
 * Logs errors to the console with full context information for debugging.
 * In production, errors could be sent to a remote error tracking service.
 *
 * @example
 * errorLogger.log(new ValidationError('Invalid email'), 'Sign up failed')
 */
export const errorLogger = {
    /**
     * Log an error with context and optional action description.
     *
     * @param {Error | unknown} error - The error to log
     * @param {string} [action] - What action was being performed when error occurred
     *
     * @example
     * errorLogger.log(error, 'Creating new program')
     */
    log: (error: Error | unknown, action?: string): void => {
        // Ensure we're working with an Error object
        const err = error instanceof Error ? error : new Error(String(error))

        // Build a detailed log message
        const message = action ? `${action}: ${err.message}` : err.message

        // Log with color in development
        const logData = {
            name: (err as any).name || 'Error',
            message: err.message,
            action,
            context: (err as any).context,
            cause: (err as any).cause
        }

        // Log to console with structured data
        console.error(`[${new Date().toISOString()}] ${message}`, logData)

        // Stack trace for debugging
        if (err.stack) {
            console.error(err.stack)
        }
    }
}
