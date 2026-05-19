/**
 * @fileoverview Active workout session state management.
 *
 * Manages the currently active workout session: exercise navigation, set tracking,
 * rest timers, and auto-fill from previous workout data.
 *
 * Session Lifecycle:
 * 1. startWorkout() - Initialize session with template and exercises
 * 2. updateSet() - Edit set weight, reps, RPE, RIR as user enters data
 * 3. completeSet() - Mark set done, trigger rest timer and haptics
 * 4. Navigation - Move between exercises with next/previousExercise()
 * 5. endWorkout() - Save all set logs and mark session finished
 * 6. cancelWorkout() - Discard session without saving
 *
 * This store uses persist middleware to save session state to localStorage,
 * so workouts survive page reloads. Session state is cleared after endWorkout().
 *
 * Auto-Fill Feature:
 * When a session starts, loadPreviousWorkoutData() fetches the user's last 10 set
 * logs for each exercise. Users can then call autoFillSet() to pre-populate
 * weight and reps from their previous workout.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { db, generateId } from '@/lib/db'
import type { WorkoutSession, SetLog, TemplateExercise, Exercise } from '@/types'

/**
 * ActiveSet - A single set being tracked during a workout.
 * User enters weight, reps, RPE (Rate of Perceived Exertion), and RIR (Reps In Reserve).
 *
 * @typedef {Object} ActiveSet
 * @property {string} exerciseId - Which exercise this set is for
 * @property {number} setNumber - Set 1, 2, 3, etc.
 * @property {number | null} weight - Weight lifted (kg)
 * @property {number | null} reps - Reps completed
 * @property {number | null} rpe - Rate of Perceived Exertion (1-10, where 10 is max effort)
 * @property {number | null} rir - Reps In Reserve (reps left in tank)
 * @property {string} setType - Type: 'normal', 'warmup', 'dropset', etc.
 * @property {boolean} completed - Whether this set has been marked done
 */
interface ActiveSet {
    exerciseId: string
    setNumber: number
    weight: number | null
    reps: number | null
    rpe: number | null
    rir: number | null
    setType: string
    completed: boolean
}

/**
 * TrainingState - Complete state for an active workout session.
 * This is persisted to localStorage so the session survives page reloads.
 *
 * @typedef {Object} TrainingState
 */
interface TrainingState {
    // Session tracking
    /**
     * The current workout session object.
     * Null if no workout is active.
     */
    activeSession: WorkoutSession | null

    /**
     * True if a workout is currently in progress.
     * Determines if training page is shown and if layout shows timer.
     */
    isWorkoutActive: boolean

    // Exercise and set management
    /**
     * Index of the currently displayed exercise (0-based).
     * Users navigate with next/previousExercise().
     */
    currentExerciseIndex: number

    /**
     * All exercises in the current workout (from template).
     * Ordered by order_index from the template.
     */
    exercises: TemplateExercise[]

    /**
     * Map of exerciseId to array of ActiveSet objects.
     * E.g., sets['exercise-123'] = [set1, set2, set3]
     */
    sets: Record<string, ActiveSet[]>

    // Rest timer state
    /**
     * True if a rest timer is currently running.
     */
    restTimerActive: boolean

    /**
     * Total duration of the current rest timer in seconds.
     */
    restTimerSeconds: number

    /**
     * Timestamp when the rest timer started (for calculating elapsed time).
     * Used to compute remaining time: (now - restTimerStarted) / 1000.
     */
    restTimerStarted: number | null

    /**
     * True if the rest timer is minimized (floating button instead of fullscreen).
     */
    isTimerMinimized: boolean

    // Previous workout data for auto-fill
    /**
     * Cache of previous set logs indexed by exerciseId.
     * Populated by loadPreviousWorkoutData(), used by autoFillSet().
     */
    previousWorkoutData: Record<string, SetLog[]>

    // Session lifecycle actions
    /**
     * Start a new workout with a template.
     * Initializes the session, creates empty sets for each exercise,
     * and loads previous workout data for auto-fill.
     *
     * @param {string} userId - User starting the workout
     * @param {string} templateId - Template to use (can be skipped for free-form workouts)
     * @param {TemplateExercise[]} exercises - Exercises to perform
     */
    startWorkout: (userId: string, templateId: string, exercises: TemplateExercise[]) => Promise<void>

    /**
     * Finish the current workout.
     * Calculates total volume (sum of weight * reps for completed sets),
     * saves all set logs to IndexedDB, and clears session state.
     * Sets are queued for Supabase sync.
     */
    endWorkout: () => Promise<void>

    /**
     * Abandon the current workout without saving.
     * Discards session and all set data. Called if user cancels mid-workout.
     */
    cancelWorkout: () => void

    // Exercise navigation
    /**
     * Jump to a specific exercise index.
     * @param {number} index - 0-based exercise index
     */
    setCurrentExerciseIndex: (index: number) => void

    /**
     * Move to the next exercise (if not already at last).
     */
    nextExercise: () => void

    /**
     * Move to the previous exercise (if not already at first).
     */
    previousExercise: () => void

    // Set management
    /**
     * Update a single set's properties (weight, reps, RPE, RIR).
     * @param {string} exerciseId
     * @param {number} setIndex - Index within that exercise's sets
     * @param {Partial<ActiveSet>} data - Properties to update
     */
    updateSet: (exerciseId: string, setIndex: number, data: Partial<ActiveSet>) => void

    /**
     * Mark a set as complete.
     * Triggers haptic feedback, auto-starts rest timer for the exercise's rest_seconds.
     * Set must have weight and reps filled in.
     * @param {string} exerciseId
     * @param {number} setIndex
     */
    completeSet: (exerciseId: string, setIndex: number) => Promise<void>

    /**
     * Add a new empty set to an exercise (beyond target_sets).
     * Useful for adding extra sets mid-workout.
     * @param {string} exerciseId
     */
    addSet: (exerciseId: string) => void

    /**
     * Remove a set from an exercise (only if more than 1 set).
     * Automatically renumbers remaining sets.
     * @param {string} exerciseId
     * @param {number} setIndex
     */
    removeSet: (exerciseId: string, setIndex: number) => void

    // Add exercise on the fly
    /**
     * Add an unplanned exercise to the current workout.
     * Creates a TemplateExercise and initializes 3 sets with standard configuration.
     * @param {Exercise} exercise - Exercise object to add
     */
    addExerciseToWorkout: (exercise: Exercise) => void

    // Rest timer control
    /**
     * Start a rest timer.
     * @param {number} seconds - Rest duration in seconds
     */
    startRestTimer: (seconds: number) => void

    /**
     * Stop the rest timer.
     */
    stopRestTimer: () => void

    /**
     * Minimize/restore the rest timer.
     * @param {boolean} minimized - True to show floating button, false for fullscreen
     */
    setTimerMinimized: (minimized: boolean) => void

    // Auto-fill
    /**
     * Load previous workout data for all exercises in this session.
     * Queries the last 10 set logs for each exercise.
     * @param {string} userId
     * @param {string[]} exerciseIds - Exercises in current session
     */
    loadPreviousWorkoutData: (userId: string, exerciseIds: string[]) => Promise<void>

    /**
     * Auto-fill a set with weight and reps from previous workout.
     * Looks up the Nth previous set for this exercise and copies weight/reps.
     * @param {string} exerciseId
     * @param {number} setIndex - Which set to fill (1st, 2nd, etc.)
     */
    autoFillSet: (exerciseId: string, setIndex: number) => void
}

export const useTrainingStore = create<TrainingState>()(
    persist(
        (set, get) => ({
            activeSession: null,
            isWorkoutActive: false,
            currentExerciseIndex: 0,
            exercises: [],
            sets: {},
            restTimerActive: false,
            restTimerSeconds: 0,
            restTimerStarted: null,
            isTimerMinimized: false,
            previousWorkoutData: {},

            startWorkout: async (userId: string, templateId: string, exercises: TemplateExercise[]) => {
                const session: WorkoutSession = {
                    id: generateId(),
                    user_id: userId,
                    template_id: templateId,
                    started_at: new Date().toISOString(),
                    finished_at: null,
                    notes: null,
                    energy_level: null,
                    total_volume: null
                }

                await db.workoutSessions.add({ ...session, synced: false })

                // Initialize sets for each exercise
                const initialSets: Record<string, ActiveSet[]> = {}
                exercises.forEach((ex) => {
                    initialSets[ex.exercise_id] = Array.from({ length: ex.target_sets }, (_, i) => ({
                        exerciseId: ex.exercise_id,
                        setNumber: i + 1,
                        weight: null,
                        reps: null,
                        rpe: null,
                        rir: null,
                        setType: ex.set_type,
                        completed: false
                    }))
                })

                set({
                    activeSession: session,
                    isWorkoutActive: true,
                    currentExerciseIndex: 0,
                    exercises,
                    sets: initialSets
                })

                // Load previous workout data for auto-fill
                await get().loadPreviousWorkoutData(
                    userId,
                    exercises.map((e) => e.exercise_id)
                )
            },

            endWorkout: async () => {
                const { activeSession, sets } = get()
                if (!activeSession) return

                // Calculate total volume and build set logs from completed sets
                // Volume = sum of (weight * reps) across all completed sets
                // This is used for analytics and trend tracking
                let totalVolume = 0
                const setLogs: SetLog[] = []

                Object.entries(sets).forEach(([exerciseId, exerciseSets]) => {
                    // Only include sets marked as completed
                    exerciseSets.filter(s => s.completed).forEach((s) => {
                        const volume = (s.weight || 0) * (s.reps || 0)
                        totalVolume += volume

                        // Create a SetLog record for the database
                        // This becomes the permanent record for this set
                        setLogs.push({
                            id: generateId(),
                            session_id: activeSession.id,
                            exercise_id: exerciseId,
                            set_number: s.setNumber,
                            weight: s.weight,
                            reps: s.reps,
                            rpe: s.rpe,
                            rir: s.rir,
                            set_type: s.setType,
                            completed_at: new Date().toISOString()
                        })
                    })
                })

                // Bulk save all set logs to IndexedDB with synced=false flag
                // They will be queued for Supabase sync automatically
                await db.setLogs.bulkAdd(setLogs.map(log => ({ ...log, synced: false })))

                // Update the session with completion time and total volume
                const finishedSession = {
                    ...activeSession,
                    finished_at: new Date().toISOString(),
                    total_volume: totalVolume
                }
                await db.workoutSessions.update(activeSession.id, finishedSession)

                // Queue the session update for cloud sync
                await db.addPendingSync('workout_sessions', 'update', finishedSession)

                // Clear all session state
                set({
                    activeSession: null,
                    isWorkoutActive: false,
                    currentExerciseIndex: 0,
                    exercises: [],
                    sets: {},
                    restTimerActive: false,
                    restTimerSeconds: 0,
                    restTimerStarted: null
                })
            },

            cancelWorkout: () => {
                const { activeSession } = get()
                if (activeSession) {
                    db.workoutSessions.delete(activeSession.id)
                }

                set({
                    activeSession: null,
                    isWorkoutActive: false,
                    currentExerciseIndex: 0,
                    exercises: [],
                    sets: {},
                    restTimerActive: false,
                    restTimerSeconds: 0,
                    restTimerStarted: null
                })
            },

            setCurrentExerciseIndex: (index: number) => {
                set({ currentExerciseIndex: index })
            },

            nextExercise: () => {
                const { currentExerciseIndex, exercises } = get()
                if (currentExerciseIndex < exercises.length - 1) {
                    set({ currentExerciseIndex: currentExerciseIndex + 1 })
                }
            },

            previousExercise: () => {
                const { currentExerciseIndex } = get()
                if (currentExerciseIndex > 0) {
                    set({ currentExerciseIndex: currentExerciseIndex - 1 })
                }
            },

            updateSet: (exerciseId: string, setIndex: number, data: Partial<ActiveSet>) => {
                set((state) => ({
                    sets: {
                        ...state.sets,
                        [exerciseId]: state.sets[exerciseId].map((s, i) =>
                            i === setIndex ? { ...s, ...data } : s
                        )
                    }
                }))
            },

            completeSet: async (exerciseId: string, setIndex: number) => {
                const { exercises } = get()
                const exercise = exercises.find((e) => e.exercise_id === exerciseId)

                // Mark set as completed in state
                set((state) => ({
                    sets: {
                        ...state.sets,
                        [exerciseId]: state.sets[exerciseId].map((s, i) =>
                            i === setIndex ? { ...s, completed: true } : s
                        )
                    }
                }))

                // Trigger haptic feedback if device supports it (important for phone feel)
                if ('vibrate' in navigator) {
                    navigator.vibrate(50)
                }

                // Auto-start rest timer for this exercise's configured rest time
                // Users can skip early or minimize the timer
                if (exercise) {
                    get().startRestTimer(exercise.rest_seconds)
                }
            },

            addSet: (exerciseId: string) => {
                set((state) => {
                    const currentSets = state.sets[exerciseId] || []
                    const newSet: ActiveSet = {
                        exerciseId,
                        setNumber: currentSets.length + 1,
                        weight: null,
                        reps: null,
                        rpe: null,
                        rir: null,
                        setType: 'normal',
                        completed: false
                    }
                    return {
                        sets: {
                            ...state.sets,
                            [exerciseId]: [...currentSets, newSet]
                        }
                    }
                })
            },

            removeSet: (exerciseId: string, setIndex: number) => {
                set((state) => ({
                    sets: {
                        ...state.sets,
                        [exerciseId]: state.sets[exerciseId]
                            .filter((_, i) => i !== setIndex)
                            .map((s, i) => ({ ...s, setNumber: i + 1 }))
                    }
                }))
            },

            addExerciseToWorkout: (exercise: Exercise) => {
                const { exercises } = get()

                // If already added, just switch to it?
                // Or allow duplicates? For simplicity, avoid duplicates for now or logic gets complex
                const existingIndex = exercises.findIndex(e => e.exercise_id === exercise.id)
                if (existingIndex >= 0) {
                    set({ currentExerciseIndex: existingIndex })
                    return
                }

                const newTemplateExercise: TemplateExercise = {
                    id: generateId(),
                    template_id: 'quick-start', // Dummy
                    exercise_id: exercise.id,
                    order_index: exercises.length,
                    rest_seconds: 90,
                    notes: null,
                    target_sets: 3,
                    target_reps: '10',
                    set_type: 'normal'
                }

                const initialSets: ActiveSet[] = Array.from({ length: 3 }, (_, i) => ({
                    exerciseId: exercise.id,
                    setNumber: i + 1,
                    weight: null,
                    reps: null,
                    rpe: null,
                    rir: null,
                    setType: 'normal',
                    completed: false
                }))

                set((state) => ({
                    exercises: [...state.exercises, newTemplateExercise],
                    sets: {
                        ...state.sets,
                        [exercise.id]: initialSets
                    },
                    currentExerciseIndex: state.exercises.length // Switch to newly added
                }))
            },

            startRestTimer: (seconds: number) => {
                set({
                    restTimerActive: true,
                    restTimerSeconds: seconds,
                    restTimerStarted: Date.now()
                })
            },

            stopRestTimer: () => {
                set({
                    restTimerActive: false,
                    restTimerSeconds: 0,
                    restTimerStarted: null
                })
            },

            setTimerMinimized: (minimized: boolean) => {
                set({ isTimerMinimized: minimized })
            },

            loadPreviousWorkoutData: async (_userId: string, exerciseIds: string[]) => {
                const previousData: Record<string, SetLog[]> = {}

                for (const exerciseId of exerciseIds) {
                    const logs = await db.setLogs
                        .where('exercise_id')
                        .equals(exerciseId)
                        .reverse()
                        .limit(10)
                        .toArray()

                    if (logs.length > 0) {
                        previousData[exerciseId] = logs
                    }
                }

                set({ previousWorkoutData: previousData })
            },

            autoFillSet: (exerciseId: string, setIndex: number) => {
                const { previousWorkoutData } = get()
                const previousSets = previousWorkoutData[exerciseId]

                if (previousSets && previousSets[setIndex]) {
                    const prev = previousSets[setIndex]
                    get().updateSet(exerciseId, setIndex, {
                        weight: prev.weight,
                        reps: prev.reps
                    })
                }
            }
        }),
        {
            name: 'irontrack-training',
            partialize: (state) => ({
                activeSession: state.activeSession,
                isWorkoutActive: state.isWorkoutActive,
                currentExerciseIndex: state.currentExerciseIndex,
                exercises: state.exercises,
                sets: state.sets
            })
        }
    )
)
