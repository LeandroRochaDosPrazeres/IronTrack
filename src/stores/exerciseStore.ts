/**
 * @fileoverview Exercise library state management.
 *
 * Manages the global exercise library (built-in and custom exercises) and filtering.
 *
 * Filtering Pipeline:
 * 1. Search query: by name or muscle group (case-insensitive substring match)
 * 2. Muscle group filter: exercises containing any of the selected muscle groups
 * 3. Equipment filter: exact match on equipment
 *
 * The similarExercises helper finds exercises with the same movement pattern
 * or muscle groups, useful for showing related exercises during workouts.
 */

import { create } from 'zustand'
import { db } from '@/lib/db'
import type { Exercise, MuscleGroup } from '@/types'

/**
 * ExerciseState - Exercise library and filtering state.
 *
 * @typedef {Object} ExerciseState
 * @property {Exercise[]} exercises - All exercises (built-in + custom)
 * @property {Exercise[]} filteredExercises - Current filtered results
 * @property {string} searchQuery - Current search text
 * @property {MuscleGroup[]} selectedMuscleGroups - Active muscle group filters
 * @property {string | null} selectedEquipment - Active equipment filter
 * @property {boolean} isLoading - Loading state
 */
interface ExerciseState {
    /**
     * All exercises from the database.
     * Includes both built-in exercises and custom user-created exercises.
     */
    exercises: Exercise[]

    /**
     * Currently filtered exercises based on search and filters.
     * Updated automatically when search query or filters change.
     */
    filteredExercises: Exercise[]

    /**
     * Current search query string.
     * Matched against exercise name and muscle groups (case-insensitive).
     */
    searchQuery: string

    /**
     * Active muscle group filters.
     * Shows exercises where any of the selected groups are present.
     */
    selectedMuscleGroups: MuscleGroup[]

    /**
     * Active equipment filter.
     * Exact match on equipment field (e.g., "barbell", "dumbbell").
     */
    selectedEquipment: string | null

    isLoading: boolean

    // Actions
    /**
     * Load all exercises from IndexedDB into memory.
     * Called on app startup and when exercise library changes.
     */
    loadExercises: () => Promise<void>

    /**
     * Set search query and apply filters.
     * Automatically triggers refiltering.
     * @param {string} query - Search text
     */
    setSearchQuery: (query: string) => void

    /**
     * Set active muscle group filters.
     * Automatically triggers refiltering.
     * @param {MuscleGroup[]} groups
     */
    setSelectedMuscleGroups: (groups: MuscleGroup[]) => void

    /**
     * Set active equipment filter.
     * Automatically triggers refiltering.
     * @param {string | null} equipment
     */
    setSelectedEquipment: (equipment: string | null) => void

    /**
     * Apply all active filters to exercises list.
     * Called automatically after any filter changes.
     */
    filterExercises: () => void

    // CRUD
    /**
     * Create a custom exercise for a user.
     * Marks as custom and queues for Supabase sync.
     * @param {string} userId
     * @param {Partial<Exercise>} data - Exercise properties
     * @returns {Promise<Exercise>} Created exercise
     */
    createCustomExercise: (userId: string, data: Partial<Exercise>) => Promise<Exercise>

    /**
     * Update exercise properties (name, muscle groups, etc.).
     * Only custom exercises should be updated; built-ins are read-only.
     * @param {string} id
     * @param {Partial<Exercise>} data
     */
    updateExercise: (id: string, data: Partial<Exercise>) => Promise<void>

    /**
     * Delete a custom exercise.
     * @param {string} id
     */
    deleteExercise: (id: string) => Promise<void>

    // Helpers
    /**
     * Get a single exercise by ID.
     * @param {string} id
     * @returns {Exercise | undefined}
     */
    getExerciseById: (id: string) => Exercise | undefined

    /**
     * Find similar exercises based on movement pattern or muscle groups.
     * Useful for showing alternative exercises or related lifts.
     * Returns up to 5 similar exercises (excluding the query exercise).
     * @param {string} exerciseId
     * @returns {Exercise[]} Similar exercises
     */
    getSimilarExercises: (exerciseId: string) => Exercise[]
}

export const useExerciseStore = create<ExerciseState>((set, get) => ({
    exercises: [],
    filteredExercises: [],
    searchQuery: '',
    selectedMuscleGroups: [],
    selectedEquipment: null,
    isLoading: false,

    loadExercises: async () => {
        set({ isLoading: true })
        try {
            const exercises = await db.exercises.toArray()
            set({ exercises, filteredExercises: exercises, isLoading: false })
        } catch (error) {
            console.error('Error loading exercises:', error)
            set({ isLoading: false })
        }
    },

    setSearchQuery: (query: string) => {
        set({ searchQuery: query })
        get().filterExercises()
    },

    setSelectedMuscleGroups: (groups: MuscleGroup[]) => {
        set({ selectedMuscleGroups: groups })
        get().filterExercises()
    },

    setSelectedEquipment: (equipment: string | null) => {
        set({ selectedEquipment: equipment })
        get().filterExercises()
    },

    filterExercises: () => {
        const { exercises, searchQuery, selectedMuscleGroups, selectedEquipment } = get()

        let filtered = exercises

        // Search query filter - case-insensitive substring match on name or muscle groups
        if (searchQuery) {
            const query = searchQuery.toLowerCase()
            filtered = filtered.filter((e) =>
                e.name.toLowerCase().includes(query) ||
                e.muscle_groups.some((mg) => mg.toLowerCase().includes(query))
            )
        }

        // Muscle group filter - include exercises that have ANY of the selected muscle groups
        // This is an OR operation: "chest OR back" shows both
        if (selectedMuscleGroups.length > 0) {
            filtered = filtered.filter((e) =>
                selectedMuscleGroups.some((mg) => e.muscle_groups.includes(mg))
            )
        }

        // Equipment filter - exact match (e.g., only "barbell", not "barbell + dumbbells")
        if (selectedEquipment) {
            filtered = filtered.filter((e) => e.equipment === selectedEquipment)
        }

        set({ filteredExercises: filtered })
    },

    createCustomExercise: async (userId: string, data: Partial<Exercise>) => {
        const exercise: Exercise = {
            id: crypto.randomUUID(),
            user_id: userId,
            name: data.name || 'Custom Exercise',
            muscle_groups: data.muscle_groups || [],
            equipment: data.equipment || null,
            movement_pattern: data.movement_pattern || null,
            image_url: data.image_url || null,
            instructions: data.instructions || null,
            is_custom: true
        }

        await db.exercises.add({ ...exercise, synced: false })
        await db.addPendingSync('exercises', 'create', exercise)

        set((state) => ({
            exercises: [...state.exercises, exercise],
            filteredExercises: [...state.filteredExercises, exercise]
        }))

        return exercise
    },

    updateExercise: async (id: string, data: Partial<Exercise>) => {
        await db.exercises.update(id, { ...data, synced: false })
        await db.addPendingSync('exercises', 'update', { id, ...data })

        set((state) => ({
            exercises: state.exercises.map((e) =>
                e.id === id ? { ...e, ...data } : e
            ),
            filteredExercises: state.filteredExercises.map((e) =>
                e.id === id ? { ...e, ...data } : e
            )
        }))
    },

    deleteExercise: async (id: string) => {
        await db.exercises.delete(id)
        await db.addPendingSync('exercises', 'delete', { id })

        set((state) => ({
            exercises: state.exercises.filter((e) => e.id !== id),
            filteredExercises: state.filteredExercises.filter((e) => e.id !== id)
        }))
    },

    getExerciseById: (id: string) => {
        return get().exercises.find((e) => e.id === id)
    },

    getSimilarExercises: (exerciseId: string) => {
        const { exercises } = get()
        const exercise = exercises.find((e) => e.id === exerciseId)

        if (!exercise) return []

        // Find exercises with same movement pattern or muscle groups
        return exercises.filter((e) => {
            if (e.id === exerciseId) return false

            // Same movement pattern
            if (e.movement_pattern && e.movement_pattern === exercise.movement_pattern) {
                return true
            }

            // Same primary muscle group
            if (e.muscle_groups.some((mg) => exercise.muscle_groups.includes(mg))) {
                return true
            }

            return false
        }).slice(0, 5)
    }
}))
