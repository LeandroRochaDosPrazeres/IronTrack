/**
 * @fileoverview Mock Supabase client for testing.
 *
 * Provides a complete mock of the Supabase client for unit tests.
 * All methods return vi.fn() so tests can assert on call counts and arguments.
 */

import { vi } from 'vitest'

/**
 * Create a mock Supabase client with all auth and database methods.
 */
export const createMockSupabaseClient = () => ({
    auth: {
        signUp: vi.fn().mockResolvedValue({
            data: { user: { id: 'user-123', email: 'user@example.com' } },
            error: null
        }),
        signInWithPassword: vi.fn().mockResolvedValue({
            data: {
                user: { id: 'user-123', email: 'user@example.com' },
                session: { access_token: 'token-123', refresh_token: 'refresh-123' }
            },
            error: null
        }),
        signOut: vi.fn().mockResolvedValue({ error: null }),
        getSession: vi.fn().mockResolvedValue({
            data: { session: null },
            error: null
        }),
        getUser: vi.fn().mockResolvedValue({
            data: { user: null },
            error: null
        }),
        onAuthStateChange: vi.fn().mockReturnValue({
            data: {
                subscription: {
                    unsubscribe: vi.fn()
                }
            }
        })
    },
    from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ data: [], error: null }),
            toArray: vi.fn().mockResolvedValue([])
        }),
        insert: vi.fn().mockResolvedValue({ data: null, error: null }),
        update: vi.fn().mockResolvedValue({ data: null, error: null }),
        delete: vi.fn().mockResolvedValue({ data: null, error: null })
    })
})

export const mockSupabase = createMockSupabaseClient()
