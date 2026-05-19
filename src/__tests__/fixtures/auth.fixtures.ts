/**
 * @fileoverview Mock auth data fixtures for testing.
 *
 * Provides reusable test data for auth-related tests.
 */

import type { User } from '@supabase/supabase-js'

/**
 * Sample user object for testing.
 */
export const mockUser: User = {
    id: 'user-123',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'user@example.com',
    user_metadata: {
        name: 'Test User',
        age: '25'
    },
    app_metadata: {},
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    confirmed_at: '2024-01-01T00:00:00Z'
}

/**
 * Create a mock user with custom overrides.
 *
 * @param {Partial<User>} overrides - Properties to override
 * @returns {User} Mock user object
 *
 * @example
 * const user = createMockUser({ email: 'custom@example.com' })
 */
export const createMockUser = (overrides?: Partial<User>): User => ({
    ...mockUser,
    ...overrides
})

/**
 * Create a mock user with a specific ID.
 *
 * @param {string} id - User ID to use
 * @returns {User} Mock user object with given ID
 */
export const mockUserWithId = (id: string): User => createMockUser({ id })
