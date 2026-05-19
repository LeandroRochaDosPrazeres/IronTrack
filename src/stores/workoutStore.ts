/**
 * @fileoverview Workout state management - programs, templates, and exercises.
 *
 * Manages the 3-level hierarchy:
 * 1. Programs (e.g., "PPL", "Upper/Lower")
 * 2. Workout Templates (e.g., "Push Day", "Leg Day")
 * 3. Template Exercises (e.g., "Barbell Bench Press, 3x8")
 *
 * This store handles all CRUD operations and syncs changes to the local database
 * immediately, queuing them for Supabase sync. Uses Zustand for state management.
 *
 * Data Flow:
 *   UI Action -> Zustand state update -> IndexedDB write -> pendingSync queue -> Supabase
 */

import { create } from 'zustand'
import { db, generateId } from '@/lib/db'
import type { Program, WorkoutTemplate, TemplateExercise } from '@/types'

/**
 * WorkoutState - Complete state for program and template management.
 *
 * This state is NOT persisted (no persist middleware). It's repopulated from
 * IndexedDB when the app loads and when programs are loaded.
 *
 * @typedef {Object} WorkoutState
 */
interface WorkoutState {
    // Current selection state
    /** Currently selected program */
    activeProgram: Program | null
    /** Currently selected template */
    activeTemplate: WorkoutTemplate | null

    // Data lists
    /** All programs for the current user */
    programs: Program[]
    /** Templates for active program */
    templates: WorkoutTemplate[]
    /** Exercises for active template */
    templateExercises: TemplateExercise[]

    // UI state
    isLoading: boolean

    // Selection actions
    /**
     * Set the active program.
     * @param {Program | null} program
     */
    setActiveProgram: (program: Program | null) => void

    /**
     * Set the active template.
     * @param {WorkoutTemplate | null} template
     */
    setActiveTemplate: (template: WorkoutTemplate | null) => void

    // Program CRUD
    /**
     * Load all programs for a user from IndexedDB.
     * @param {string} userId - User ID to filter by
     */
    loadPrograms: (userId: string) => Promise<void>

    /**
     * Create a new program.
     * Writes to IndexedDB immediately and queues for Supabase sync.
     * @param {string} userId
     * @param {string} name - Program name
     * @param {string} [description] - Optional description
     * @returns {Promise<Program>} Created program
     */
    createProgram: (userId: string, name: string, description?: string) => Promise<Program>

    /**
     * Update program properties.
     * @param {string} id - Program ID
     * @param {Partial<Program>} data - Fields to update
     */
    updateProgram: (id: string, data: Partial<Program>) => Promise<void>

    /**
     * Delete a program and all its templates.
     * @param {string} id - Program ID
     */
    deleteProgram: (id: string) => Promise<void>

    /**
     * Activate a program (set is_active=true, deactivate others).
     * @param {string} id - Program ID to activate
     */
    setActiveProgramById: (id: string) => Promise<void>

    // Template CRUD
    /**
     * Load all templates for a program, sorted by order_index.
     * @param {string} programId
     */
    loadTemplates: (programId: string) => Promise<void>

    /**
     * Create a new workout template within a program.
     * @param {string} programId - Parent program ID
     * @param {string} name - Template name (e.g., "Push Day")
     * @returns {Promise<WorkoutTemplate>}
     */
    createTemplate: (programId: string, name: string) => Promise<WorkoutTemplate>

    /**
     * Update template properties.
     * @param {string} id
     * @param {Partial<WorkoutTemplate>} data
     */
    updateTemplate: (id: string, data: Partial<WorkoutTemplate>) => Promise<void>

    /**
     * Delete a template and all associated exercises.
     * @param {string} id
     */
    deleteTemplate: (id: string) => Promise<void>

    /**
     * Reorder templates and update their order_index values.
     * @param {WorkoutTemplate[]} templates - Templates in new order
     */
    reorderTemplates: (templates: WorkoutTemplate[]) => Promise<void>

    // Template Exercises CRUD
    /**
     * Load all exercises for a template, sorted by order_index.
     * @param {string} templateId
     */
    loadTemplateExercises: (templateId: string) => Promise<void>

    /**
     * Add an exercise to a template with target reps/sets/rest.
     * @param {string} templateId
     * @param {string} exerciseId - Exercise to add
     * @param {Partial<TemplateExercise>} [config] - Optional: rest_seconds, target_sets, target_reps, set_type
     * @returns {Promise<TemplateExercise>}
     */
    addExerciseToTemplate: (templateId: string, exerciseId: string, config?: Partial<TemplateExercise>) => Promise<TemplateExercise>

    /**
     * Update exercise configuration within a template.
     * @param {string} id - TemplateExercise ID
     * @param {Partial<TemplateExercise>} data
     */
    updateTemplateExercise: (id: string, data: Partial<TemplateExercise>) => Promise<void>

    /**
     * Remove an exercise from a template.
     * @param {string} id - TemplateExercise ID
     */
    removeExerciseFromTemplate: (id: string) => Promise<void>

    /**
     * Reorder exercises and update their order_index values.
     * @param {TemplateExercise[]} exercises - Exercises in new order
     */
    reorderTemplateExercises: (exercises: TemplateExercise[]) => Promise<void>
}

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
    activeProgram: null,
    activeTemplate: null,
    programs: [],
    templates: [],
    templateExercises: [],
    isLoading: false,

    setActiveProgram: (program) => set({ activeProgram: program }),
    setActiveTemplate: (template) => set({ activeTemplate: template }),

    // Program CRUD
    loadPrograms: async (userId: string) => {
        set({ isLoading: true })
        try {
            const programs = await db.programs
                .where('user_id')
                .equals(userId)
                .toArray()
            set({ programs, isLoading: false })
        } catch (error) {
            console.error('Error loading programs:', error)
            set({ isLoading: false })
        }
    },

    createProgram: async (userId: string, name: string, description?: string) => {
        const program: Program = {
            id: generateId(),
            user_id: userId,
            name,
            description: description || null,
            is_active: false,
            created_at: new Date().toISOString()
        }

        await db.programs.add({ ...program, synced: false })
        await db.addPendingSync('programs', 'create', program)

        set((state) => ({ programs: [...state.programs, program] }))
        return program
    },

    updateProgram: async (id: string, data: Partial<Program>) => {
        await db.programs.update(id, { ...data, synced: false })
        await db.addPendingSync('programs', 'update', { id, ...data })

        set((state) => ({
            programs: state.programs.map((p) =>
                p.id === id ? { ...p, ...data } : p
            ),
            activeProgram: state.activeProgram?.id === id
                ? { ...state.activeProgram, ...data }
                : state.activeProgram
        }))
    },

    deleteProgram: async (id: string) => {
        await db.programs.delete(id)
        await db.addPendingSync('programs', 'delete', { id })

        // Also delete related templates
        const templates = await db.workoutTemplates
            .where('program_id')
            .equals(id)
            .toArray()

        for (const template of templates) {
            await db.workoutTemplates.delete(template.id)
        }

        set((state) => ({
            programs: state.programs.filter((p) => p.id !== id),
            activeProgram: state.activeProgram?.id === id ? null : state.activeProgram
        }))
    },

    setActiveProgramById: async (id: string) => {
        const { programs, activeProgram } = get()

        // Deactivate current active program
        if (activeProgram) {
            await db.programs.update(activeProgram.id, { is_active: false })
        }

        // Activate new program
        await db.programs.update(id, { is_active: true })

        const newActiveProgram = programs.find((p) => p.id === id)
        if (newActiveProgram) {
            set({
                programs: programs.map((p) => ({
                    ...p,
                    is_active: p.id === id
                })),
                activeProgram: { ...newActiveProgram, is_active: true }
            })
        }
    },

    // Template CRUD
    loadTemplates: async (programId: string) => {
        set({ isLoading: true })
        try {
            const templates = await db.workoutTemplates
                .where('program_id')
                .equals(programId)
                .sortBy('order_index')
            set({ templates, isLoading: false })
        } catch (error) {
            console.error('Error loading templates:', error)
            set({ isLoading: false })
        }
    },

    createTemplate: async (programId: string, name: string) => {
        const { templates } = get()
        const template: WorkoutTemplate = {
            id: generateId(),
            program_id: programId,
            name,
            day_of_week: null,
            order_index: templates.length,
            created_at: new Date().toISOString()
        }

        await db.workoutTemplates.add({ ...template, synced: false })
        await db.addPendingSync('workout_templates', 'create', template)

        set((state) => ({ templates: [...state.templates, template] }))
        return template
    },

    updateTemplate: async (id: string, data: Partial<WorkoutTemplate>) => {
        await db.workoutTemplates.update(id, { ...data, synced: false })
        await db.addPendingSync('workout_templates', 'update', { id, ...data })

        set((state) => ({
            templates: state.templates.map((t) =>
                t.id === id ? { ...t, ...data } : t
            ),
            activeTemplate: state.activeTemplate?.id === id
                ? { ...state.activeTemplate, ...data }
                : state.activeTemplate
        }))
    },

    deleteTemplate: async (id: string) => {
        await db.workoutTemplates.delete(id)
        await db.addPendingSync('workout_templates', 'delete', { id })

        // Also delete related exercises
        await db.templateExercises
            .where('template_id')
            .equals(id)
            .delete()

        set((state) => ({
            templates: state.templates.filter((t) => t.id !== id),
            activeTemplate: state.activeTemplate?.id === id ? null : state.activeTemplate
        }))
    },

    reorderTemplates: async (templates: WorkoutTemplate[]) => {
        const updates = templates.map((t, index) => ({
            ...t,
            order_index: index
        }))

        for (const template of updates) {
            await db.workoutTemplates.update(template.id, { order_index: template.order_index })
        }

        set({ templates: updates })
    },

    // Template Exercises CRUD
    loadTemplateExercises: async (templateId: string) => {
        try {
            const templateExercises = await db.templateExercises
                .where('template_id')
                .equals(templateId)
                .sortBy('order_index')
            set({ templateExercises })
        } catch (error) {
            console.error('Error loading template exercises:', error)
        }
    },

    addExerciseToTemplate: async (templateId: string, exerciseId: string, config?: Partial<TemplateExercise>) => {
        const { templateExercises } = get()
        const templateExercise: TemplateExercise = {
            id: generateId(),
            template_id: templateId,
            exercise_id: exerciseId,
            order_index: templateExercises.length,
            rest_seconds: config?.rest_seconds || 90,
            notes: config?.notes || null,
            target_sets: config?.target_sets || 3,
            target_reps: config?.target_reps || '8-12',
            set_type: config?.set_type || 'normal'
        }

        await db.templateExercises.add({ ...templateExercise, synced: false })
        await db.addPendingSync('template_exercises', 'create', templateExercise)

        set((state) => ({
            templateExercises: [...state.templateExercises, templateExercise]
        }))
        return templateExercise
    },

    updateTemplateExercise: async (id: string, data: Partial<TemplateExercise>) => {
        await db.templateExercises.update(id, { ...data, synced: false })
        await db.addPendingSync('template_exercises', 'update', { id, ...data })

        set((state) => ({
            templateExercises: state.templateExercises.map((te) =>
                te.id === id ? { ...te, ...data } : te
            )
        }))
    },

    removeExerciseFromTemplate: async (id: string) => {
        await db.templateExercises.delete(id)
        await db.addPendingSync('template_exercises', 'delete', { id })

        set((state) => ({
            templateExercises: state.templateExercises.filter((te) => te.id !== id)
        }))
    },

    reorderTemplateExercises: async (exercises: TemplateExercise[]) => {
        const updates = exercises.map((e, index) => ({
            ...e,
            order_index: index
        }))

        for (const exercise of updates) {
            await db.templateExercises.update(exercise.id, { order_index: exercise.order_index })
        }

        set({ templateExercises: updates })
    }
}))
