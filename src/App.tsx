/**
 * @fileoverview Root application component and initialization.
 *
 * Handles:
 * - Route definition (training page as separate fullscreen, other pages in layout)
 * - Auth state initialization (check session on app load, listen for auth changes)
 * - Exercise library initialization (populate from default exercises if empty)
 *
 * The Training page uses a dedicated route without the tab bar for full-screen workout focus.
 * All other pages are wrapped in Layout which includes the bottom navigation.
 *
 * Auth Flow:
 * 1. On mount, check if there's an existing Supabase session in localStorage
 * 2. Set user in authStore if found
 * 3. Subscribe to onAuthStateChange to update UI when user signs in/out
 * 4. Subscription is cleaned up on unmount
 */

import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { Home, Workouts, ProgramDetail, Training, Analytics, Profile } from '@/pages'
import { useAuthStore, useExerciseStore } from '@/stores'
import { supabase } from '@/lib/supabase'
import { db } from '@/lib/db'
import { exerciseDatabase } from '@/data/exercises'

/**
 * App - Root React component.
 * Renders the entire application with routing and initialization logic.
 */
const App: React.FC = () => {
    // App Version 1.0.1 - Build Fixes Applied
    const { setUser, setLoading } = useAuthStore()
    const { loadExercises } = useExerciseStore()

    // Initialize auth listener - runs once on component mount
    useEffect(() => {
        // Check for existing session (user may have logged in previously)
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null)
        })

        // Subscribe to auth state changes - fired on sign-in, sign-out, token refresh
        // This keeps the UI in sync if user signs in/out in another tab
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        // Cleanup subscription on unmount to prevent memory leak
        return () => subscription.unsubscribe()
    }, [setUser, setLoading])

    // Initialize exercise database - runs once on component mount
    // Populates with default exercises if this is first app load
    useEffect(() => {
        const initExercises = async () => {
            // Check if exercises already exist in local database
            const count = await db.exercises.count()

            // If no exercises yet, populate with built-in exercise library
            if (count === 0) {
                const defaultExercises = exerciseDatabase.map((ex) => ({
                    ...ex,
                    id: crypto.randomUUID(),
                    user_id: null,
                    is_custom: false,
                    synced: true  // Built-in exercises are already "synced"
                }))

                await db.exercises.bulkAdd(defaultExercises)
            }

            // Load all exercises into the store for immediate UI access
            await loadExercises()
        }

        initExercises()
    }, [loadExercises])

    return (
        <ErrorBoundary>
            <BrowserRouter>
                <Routes>
                    {/* Training page is a dedicated fullscreen route without layout/tab bar */}
                    <Route path="/training" element={<Training />} />
                    
                    {/* All other pages use Layout which includes the bottom tab navigation */}
                    <Route
                        path="*"
                        element={
                            <Layout>
                                <Routes>
                                    <Route path="/" element={<Home />} />
                                    <Route path="/workouts" element={<Workouts />} />
                                    <Route path="/workouts/:programId" element={<ProgramDetail />} />
                                    <Route path="/analytics" element={<Analytics />} />
                                    <Route path="/profile" element={<Profile />} />
                                </Routes>
                            </Layout>
                        }
                    />
                </Routes>
            </BrowserRouter>
        </ErrorBoundary>
    )
}

export default App
