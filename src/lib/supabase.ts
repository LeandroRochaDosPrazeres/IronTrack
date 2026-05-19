/**
 * @fileoverview Supabase initialization and authentication helpers.
 *
 * This module sets up the Supabase client with type-safe database types
 * and provides high-level authentication functions for sign-up, sign-in,
 * and session management.
 *
 * Environment Variables Required:
 * - VITE_SUPABASE_URL: Your Supabase project URL (https://[project].supabase.co)
 * - VITE_SUPABASE_ANON_KEY: Your public Supabase anon key for client-side auth
 *
 * The client is configured with:
 * - Session persistence (stored in localStorage)
 * - Auto token refresh on expiry
 * - URL-based session detection for OAuth flows
 */

import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'

/**
 * Type-safe Supabase client instance.
 * Use this to access the backend database and auth services.
 *
 * @example
 * const { data, error } = await supabase
 *   .from('programs')
 *   .select('*')
 *   .eq('user_id', userId)
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
    }
})

/**
 * Sign up a new user with email and password.
 *
 * Creates a new account and stores additional metadata (name, age) in the auth user object.
 * The user will receive a confirmation email (if email confirmation is enabled in Supabase).
 * After confirmation, they can sign in.
 *
 * @param {string} email - user's email address
 * @param {string} password - user's password (min 6 characters recommended)
 * @param {string} name - user's display name
 * @param {string} age - user's age as a string
 *
 * @returns {Promise<{data: any, error: any}>} Supabase auth response
 *   - data.user: Created user object with metadata
 *   - error: Error object if signup fails
 *
 * @example
 * const { data, error } = await signUpWithEmail(
 *   'user@example.com',
 *   'securepassword',
 *   'John',
 *   '25'
 * )
 * if (error) console.error('Signup failed:', error.message)
 */
export const signUpWithEmail = async (email: string, password: string, name: string, age: string): Promise<{ data: any; error: any }> => {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name,
                age
            }
        }
    })
    return { data, error }
}

/**
 * Sign in an existing user with email and password.
 *
 * Creates an authenticated session. The session is automatically stored in localStorage
 * and persisted across browser reloads. Subsequent requests will include the session token.
 *
 * @param {string} email - user's email address
 * @param {string} password - user's password
 *
 * @returns {Promise<{data: any, error: any}>} Supabase auth response
 *   - data.session: Auth session with access token and refresh token
 *   - data.user: Authenticated user object
 *   - error: Error object if signin fails (e.g., invalid credentials)
 *
 * @example
 * const { data, error } = await signInWithEmail('user@example.com', 'password')
 * if (data.session) {
 *   console.log('Logged in as:', data.user.email)
 * }
 */
export const signInWithEmail = async (email: string, password: string): Promise<{ data: any; error: any }> => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    })
    return { data, error }
}

/**
 * Sign out the current user and clear session.
 *
 * Revokes the access token on the server and clears the session from localStorage.
 * After this call, all subsequent API requests will fail with 401 Unauthorized.
 *
 * @returns {Promise<{error: any}>} Supabase error response (null if successful)
 *
 * @example
 * const { error } = await signOut()
 * if (!error) {
 *   // Redirect to login page
 *   navigate('/login')
 * }
 */
export const signOut = async (): Promise<{ error: any }> => {
    const { error } = await supabase.auth.signOut()
    return { error }
}

/**
 * Get the currently authenticated user, if any.
 *
 * This makes a server request to verify the stored session is still valid.
 * Returns null if no session exists or if the session has expired.
 *
 * Use this on app startup to restore the user session after a page reload.
 *
 * @returns {Promise<User | null>} Current user object or null if not authenticated
 *
 * @example
 * const user = await getCurrentUser()
 * if (user) {
 *   console.log('User:', user.email)
 * } else {
 *   console.log('Not logged in')
 * }
 */
export const getCurrentUser = async (): Promise<any | null> => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
}

/**
 * Listen for authentication state changes.
 *
 * Subscribes to auth events (sign-in, sign-out, token refresh).
 * The callback is fired immediately if a session exists, then on any state change.
 *
 * Use this in your app initialization to sync the UI with auth state.
 *
 * @param {Function} callback - Called with (event, session) on auth changes
 *   - event: 'SIGNED_IN', 'SIGNED_OUT', 'TOKEN_REFRESHED', 'USER_UPDATED'
 *   - session: Auth session object (null if signed out)
 *
 * @returns {Function} Unsubscribe function to remove the listener
 *
 * @example
 * const unsubscribe = onAuthStateChange((event, session) => {
 *   if (event === 'SIGNED_IN') {
 *     console.log('User signed in:', session?.user.email)
 *   } else if (event === 'SIGNED_OUT') {
 *     console.log('User signed out')
 *   }
 * })
 *
 * // Later, to stop listening:
 * unsubscribe()
 */
export const onAuthStateChange = (callback: (event: string, session: unknown) => void): { data: { subscription: { unsubscribe: () => void } } } => {
    return supabase.auth.onAuthStateChange(callback)
}
