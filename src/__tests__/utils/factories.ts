/**
 * @fileoverview Data factory functions for creating test objects.
 *
 * Provides convenient factory functions for building complex test data.
 * Useful when you need to create many test objects with specific configurations.
 *
 * Usage:
 * ```
 * const workouts = programFactory.build.multiple(5)
 * const customProgram = programFactory.build.one({ name: 'Custom' })
 * ```
 */

import type { Program, WorkoutTemplate, Exercise, TemplateExercise, WorkoutSession, SetLog } from '@/types'

/**
 * Factory for creating Program objects.
 */
export const programFactory = {
    /**
     * Build one or more program objects.
     *
     * @param {Partial<Program>} [overrides] - Properties to override in all objects
     * @returns {Program} A single program
     */
    buildOne: (overrides?: Partial<Program>): Program => ({
        id: `program-${Math.random()}`,
        user_id: 'user-123',
        name: 'Test Program',
        description: null,
        is_active: false,
        created_at: new Date().toISOString(),
        ...overrides
    }),

    /**
     * Build multiple program objects.
     *
     * @param {number} count - How many to create
     * @param {Partial<Program>} [overrides] - Properties to override
     * @returns {Program[]} Array of programs
     */
    buildMultiple: (count: number, overrides?: Partial<Program>): Program[] =>
        Array.from({ length: count }, (_, i) =>
            programFactory.buildOne({ ...overrides, name: `Program ${i + 1}` })
        )
}

/**
 * Factory for creating WorkoutTemplate objects.
 */
export const workoutTemplateFactory = {
    buildOne: (overrides?: Partial<WorkoutTemplate>): WorkoutTemplate => ({
        id: `template-${Math.random()}`,
        program_id: 'program-123',
        name: 'Workout Template',
        day_of_week: null,
        order_index: 0,
        created_at: new Date().toISOString(),
        ...overrides
    }),

    buildMultiple: (count: number, overrides?: Partial<WorkoutTemplate>): WorkoutTemplate[] =>
        Array.from({ length: count }, (_, i) =>
            workoutTemplateFactory.buildOne({ ...overrides, name: `Template ${i}`, order_index: i })
        )
}

/**
 * Factory for creating Exercise objects.
 */
export const exerciseFactory = {
    buildOne: (overrides?: Partial<Exercise>): Exercise => ({
        id: `exercise-${Math.random()}`,
        user_id: null,
        name: 'Test Exercise',
        muscle_groups: ['Chest'],
        equipment: 'Barbell',
        movement_pattern: 'Push',
        image_url: null,
        instructions: 'Do the exercise',
        is_custom: false,
        ...overrides
    }),

    buildMultiple: (count: number, overrides?: Partial<Exercise>): Exercise[] =>
        Array.from({ length: count }, (_, i) =>
            exerciseFactory.buildOne({ ...overrides, name: `Exercise ${i}` })
        )
}

/**
 * Factory for creating TemplateExercise objects.
 */
export const templateExerciseFactory = {
    buildOne: (overrides?: Partial<TemplateExercise>): TemplateExercise => ({
        id: `template-ex-${Math.random()}`,
        template_id: 'template-123',
        exercise_id: 'exercise-123',
        order_index: 0,
        rest_seconds: 90,
        notes: null,
        target_sets: 3,
        target_reps: '8-12',
        set_type: 'normal',
        ...overrides
    }),

    buildMultiple: (count: number, overrides?: Partial<TemplateExercise>): TemplateExercise[] =>
        Array.from({ length: count }, (_, i) =>
            templateExerciseFactory.buildOne({ ...overrides, order_index: i })
        )
}

/**
 * Factory for creating WorkoutSession objects.
 */
export const workoutSessionFactory = {
    buildOne: (overrides?: Partial<WorkoutSession>): WorkoutSession => ({
        id: `session-${Math.random()}`,
        user_id: 'user-123',
        template_id: 'template-123',
        started_at: new Date().toISOString(),
        finished_at: null,
        notes: null,
        energy_level: null,
        total_volume: null,
        ...overrides
    }),

    buildMultiple: (count: number, overrides?: Partial<WorkoutSession>): WorkoutSession[] =>
        Array.from({ length: count }, () =>
            workoutSessionFactory.buildOne({ ...overrides })
        )
}

/**
 * Factory for creating SetLog objects.
 */
export const setLogFactory = {
    buildOne: (overrides?: Partial<SetLog>): SetLog => ({
        id: `set-log-${Math.random()}`,
        session_id: 'session-123',
        exercise_id: 'exercise-123',
        set_number: 1,
        weight: 100,
        reps: 8,
        rpe: 7,
        rir: 2,
        set_type: 'normal',
        completed_at: new Date().toISOString(),
        ...overrides
    }),

    buildMultiple: (count: number, overrides?: Partial<SetLog>): SetLog[] =>
        Array.from({ length: count }, (_, i) =>
            setLogFactory.buildOne({ ...overrides, set_number: i + 1 })
        )
}
