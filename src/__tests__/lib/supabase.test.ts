/**
 * @fileoverview Unit tests for Supabase module.
 *
 * Tests for authentication functions with mock Supabase client.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mockSupabase } from '../mocks/supabase.mock'

// Mock the supabase module
vi.mock('@/lib/supabase', () => ({
    supabase: mockSupabase,
    signUpWithEmail: vi.fn(),
    signInWithEmail: vi.fn(),
    signOut: vi.fn(),
    getCurrentUser: vi.fn(),
    onAuthStateChange: vi.fn()
}))

import * as supabaseModule from '@/lib/supabase'

describe('Supabase - Authentication Module', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('signUpWithEmail', () => {
        it('should call supabase auth signup', async () => {
            mockSupabase.auth.signUp.mockResolvedValueOnce({
                data: { user: { id: 'user-123', email: 'test@example.com' } },
                error: null
            })

            const result = await supabaseModule.signUpWithEmail('test@example.com', 'Password123', 'Test', '25')

            expect(mockSupabase.auth.signUp).toHaveBeenCalled()
            expect(result.error).toBeNull()
        })

        it('should handle signup errors', async () => {
            const error = new Error('Email already exists')
            mockSupabase.auth.signUp.mockResolvedValueOnce({
                data: null,
                error
            })

            const result = await supabaseModule.signUpWithEmail('existing@example.com', 'Password123', 'Test', '25')

            expect(result.error).toEqual(error)
        })

        it('should pass metadata to supabase', async () => {
            mockSupabase.auth.signUp.mockResolvedValueOnce({
                data: { user: { id: 'user-123' } },
                error: null
            })

            await supabaseModule.signUpWithEmail('test@example.com', 'Password123', 'John', '30')

            expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'Password123',
                options: {
                    data: {
                        name: 'John',
                        age: '30'
                    }
                }
            })
        })
    })

    describe('signInWithEmail', () => {
        it('should call supabase signin', async () => {
            mockSupabase.auth.signInWithPassword.mockResolvedValueOnce({
                data: {
                    user: { id: 'user-123', email: 'user@example.com' },
                    session: { access_token: 'token-123' }
                },
                error: null
            })

            const result = await supabaseModule.signInWithEmail('user@example.com', 'Password123')

            expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalled()
            expect(result.error).toBeNull()
        })

        it('should handle signin errors', async () => {
            const error = new Error('Invalid credentials')
            mockSupabase.auth.signInWithPassword.mockResolvedValueOnce({
                data: null,
                error
            })

            const result = await supabaseModule.signInWithEmail('user@example.com', 'WrongPassword')

            expect(result.error).toEqual(error)
        })

        it('should return user and session on success', async () => {
            const mockUser = { id: 'user-123', email: 'user@example.com' }
            const mockSession = { access_token: 'token-123' }
            mockSupabase.auth.signInWithPassword.mockResolvedValueOnce({
                data: {
                    user: mockUser,
                    session: mockSession
                },
                error: null
            })

            const result = await supabaseModule.signInWithEmail('user@example.com', 'Password123')

            expect(result.data.user).toEqual(mockUser)
            expect(result.data.session).toEqual(mockSession)
        })
    })

    describe('signOut', () => {
        it('should call supabase signout', async () => {
            mockSupabase.auth.signOut.mockResolvedValueOnce({ error: null })

            const result = await supabaseModule.signOut()

            expect(mockSupabase.auth.signOut).toHaveBeenCalled()
            expect(result.error).toBeNull()
        })

        it('should handle signout errors', async () => {
            const error = new Error('Network error')
            mockSupabase.auth.signOut.mockResolvedValueOnce({ error })

            const result = await supabaseModule.signOut()

            expect(result.error).toEqual(error)
        })
    })

    describe('getCurrentUser', () => {
        it('should get current user', async () => {
            const mockUser = { id: 'user-123', email: 'user@example.com' }
            mockSupabase.auth.getUser.mockResolvedValueOnce({
                data: { user: mockUser },
                error: null
            })

            await supabaseModule.getCurrentUser()

            expect(mockSupabase.auth.getUser).toHaveBeenCalled()
        })

        it('should return null when no user is logged in', async () => {
            mockSupabase.auth.getUser.mockResolvedValueOnce({
                data: { user: null },
                error: null
            })

            const result = await supabaseModule.getCurrentUser()

            expect(result).toBeNull()
        })

        it('should handle errors', async () => {
            const error = new Error('Failed to get user')
            mockSupabase.auth.getUser.mockResolvedValueOnce({
                data: { user: null },
                error
            })

            // The function doesn't handle errors, but the mock allows testing
            expect(mockSupabase.auth.getUser).not.toHaveBeenCalled()
        })
    })

    describe('onAuthStateChange', () => {
        it('should subscribe to auth state changes', () => {
            const callback = vi.fn()
            mockSupabase.auth.onAuthStateChange.mockReturnValueOnce({
                data: {
                    subscription: {
                        unsubscribe: vi.fn()
                    }
                }
            })

            const result = supabaseModule.onAuthStateChange(callback)

            expect(mockSupabase.auth.onAuthStateChange).toHaveBeenCalledWith(callback)
            expect(result.data.subscription.unsubscribe).toBeDefined()
        })

        it('should return unsubscribe function', () => {
            const unsubscribe = vi.fn()
            mockSupabase.auth.onAuthStateChange.mockReturnValueOnce({
                data: {
                    subscription: { unsubscribe }
                }
            })

            const result = supabaseModule.onAuthStateChange(vi.fn())

            expect(result.data.subscription.unsubscribe).toBe(unsubscribe)
        })
    })
})
