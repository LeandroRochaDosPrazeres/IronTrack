/**
 * @fileoverview Authentication state management using Zustand.
 *
 * Manages the current user session and authentication state. Automatically
 * persists auth state to localStorage via persist middleware so users stay
 * logged in across browser sessions.
 *
 * State is updated by the App component based on Supabase auth state changes.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@supabase/supabase-js'

/**
 * AuthState - Complete authentication state interface.
 * Managed by useAuthStore and persisted to localStorage.
 *
 * @typedef {Object} AuthState
 * @property {User | null} user - Currently logged-in user object from Supabase, or null if not authenticated
 * @property {boolean} isLoading - Loading state (used during initial auth check)
 * @property {boolean} isAuthenticated - Convenience flag: true if user is not null
 * @property {Function} setUser - Action: Update the user and authentication flags
 * @property {Function} setLoading - Action: Set loading state
 * @property {Function} logout - Action: Clear user and mark as unauthenticated
 */
interface AuthState {
    /** Current authenticated user or null if not logged in */
    user: User | null

    /** True while checking auth status on app load */
    isLoading: boolean

    /** True if user is currently authenticated (matches !!user) */
    isAuthenticated: boolean

    /**
     * Set or clear the current user.
     * Also updates isAuthenticated flag and marks loading complete.
     * @param {User | null} user - User object from Supabase, or null to logout
     */
    setUser: (user: User | null) => void

    /**
     * Update loading state.
     * Set to false when auth check completes.
     * @param {boolean} loading - Whether auth is still being checked
     */
    setLoading: (loading: boolean) => void

    /**
     * Clear user session (logout locally, doesn't call Supabase).
     * Call supabase.auth.signOut() first to revoke the token server-side.
     */
    logout: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isLoading: true,
            isAuthenticated: false,
            setUser: (user) => set({
                user,
                isAuthenticated: !!user,
                isLoading: false
            }),
            setLoading: (isLoading) => set({ isLoading }),
            logout: () => set({
                user: null,
                isAuthenticated: false,
                isLoading: false
            })
        }),
        {
            name: 'irontrack-auth'
        }
    )
)
