/**
 * @fileoverview Mock workout data fixtures for testing.
 *
 * Provides reusable test data for workout-related tests.
 */

import type { Program, WorkoutTemplate, TemplateExercise, WorkoutSession, SetLog } from '@/types'

/**
 * Sample program for testing.
 */
export const mockProgram: Program = {
    id: 'program-123',
    user_id: 'user-123',
    name: 'Push/Pull/Legs',
    description: 'Classic 3-day split',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z'
}

/**
 * Create a mock program with custom overrides.
 */
export const createMockProgram = (overrides?: Partial<Program>): Program => ({
    ...mockProgram,
    ...overrides
})

/**
 * Sample workout template for testing.
 */
export const mockWorkoutTemplate: WorkoutTemplate = {
    id: 'template-123',
    program_id: 'program-123',
    name: 'Push Day',
    day_of_week: 0,
    order_index: 0,
    created_at: '2024-01-01T00:00:00Z'
}

/**
 * Create a mock workout template with custom overrides.
 */
export const createMockWorkoutTemplate = (overrides?: Partial<WorkoutTemplate>): WorkoutTemplate => ({
    ...mockWorkoutTemplate,
    ...overrides
})

/**
 * Sample template exercise for testing.
 */
export const mockTemplateExercise: TemplateExercise = {
    id: 'template-ex-123',
    template_id: 'template-123',
    exercise_id: 'exercise-123',
    order_index: 0,
    rest_seconds: 90,
    notes: null,
    target_sets: 3,
    target_reps: '8-12',
    set_type: 'normal'
}

/**
 * Create a mock template exercise with custom overrides.
 */
export const createMockTemplateExercise = (overrides?: Partial<TemplateExercise>): TemplateExercise => ({
    ...mockTemplateExercise,
    ...overrides
})

/**
 * Sample workout session for testing.
 */
export const mockWorkoutSession: WorkoutSession = {
    id: 'session-123',
    user_id: 'user-123',
    template_id: 'template-123',
    started_at: '2024-01-01T10:00:00Z',
    finished_at: '2024-01-01T10:45:00Z',
    notes: null,
    energy_level: null,
    total_volume: 5000
}

/**
 * Create a mock workout session with custom overrides.
 */
export const createMockWorkoutSession = (overrides?: Partial<WorkoutSession>): WorkoutSession => ({
    ...mockWorkoutSession,
    ...overrides
})

/**
 * Sample set log for testing.
 */
export const mockSetLog: SetLog = {
    id: 'set-log-123',
    session_id: 'session-123',
    exercise_id: 'exercise-123',
    set_number: 1,
    weight: 100,
    reps: 8,
    rpe: 8,
    rir: 2,
    set_type: 'normal',
    completed_at: '2024-01-01T10:05:00Z'
}

/**
 * Create a mock set log with custom overrides.
 */
export const createMockSetLog = (overrides?: Partial<SetLog>): SetLog => ({
    ...mockSetLog,
    ...overrides
})
