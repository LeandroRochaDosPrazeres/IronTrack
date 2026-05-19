/**
 * @fileoverview Mock training session data fixtures for testing.
 *
 * Provides reusable test data for training store tests.
 */

import type { WorkoutSession, TemplateExercise } from '@/types'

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
 * Sample active session for in-progress workout.
 */
export const mockActiveSession: WorkoutSession = {
    id: 'session-active-123',
    user_id: 'user-123',
    template_id: 'template-123',
    started_at: new Date(Date.now() - 600000).toISOString(), // 10 minutes ago
    finished_at: null,
    notes: null,
    energy_level: null,
    total_volume: null
}

/**
 * Sample active set for in-progress exercise.
 */
export const mockActiveSet: ActiveSet = {
    exerciseId: 'exercise-123',
    setNumber: 1,
    weight: 100,
    reps: 8,
    rpe: 7,
    rir: 2,
    setType: 'normal',
    completed: false
}

/**
 * Sample completed set.
 */
export const mockCompletedSet: ActiveSet = {
    exerciseId: 'exercise-123',
    setNumber: 1,
    weight: 100,
    reps: 8,
    rpe: 7,
    rir: 2,
    setType: 'normal',
    completed: true
}

/**
 * Sample template exercise for training.
 */
export const mockTemplateExerciseForTraining: TemplateExercise = {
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
 * Create a mock training state with multiple exercises.
 *
 * @param {number} exerciseCount - How many exercises to include
 * @returns {Object} Mock training state
 */
export const createMockTrainingState = (exerciseCount: number = 3) => {
    const exercises = Array.from({ length: exerciseCount }, (_, i) => ({
        id: `template-ex-${i}`,
        template_id: 'template-123',
        exercise_id: `exercise-${i}`,
        order_index: i,
        rest_seconds: 90,
        notes: null,
        target_sets: 3,
        target_reps: '8-12',
        set_type: 'normal'
    }))

    const sets: Record<string, ActiveSet[]> = {}
    exercises.forEach((ex) => {
        sets[ex.exercise_id] = [
            {
                exerciseId: ex.exercise_id,
                setNumber: 1,
                weight: null,
                reps: null,
                rpe: null,
                rir: null,
                setType: 'normal',
                completed: false
            },
            {
                exerciseId: ex.exercise_id,
                setNumber: 2,
                weight: null,
                reps: null,
                rpe: null,
                rir: null,
                setType: 'normal',
                completed: false
            },
            {
                exerciseId: ex.exercise_id,
                setNumber: 3,
                weight: null,
                reps: null,
                rpe: null,
                rir: null,
                setType: 'normal',
                completed: false
            }
        ]
    })

    return {
        activeSession: mockActiveSession,
        isWorkoutActive: true,
        currentExerciseIndex: 0,
        exercises,
        sets,
        restTimerActive: false,
        restTimerSeconds: 0,
        restTimerStarted: null,
        isTimerMinimized: false,
        previousWorkoutData: {}
    }
}

/**
 * Create a mock training state with some completed sets.
 */
export const createMockTrainingStateWithCompletedSets = () => {
    const state = createMockTrainingState(2)
    const exerciseId = state.exercises[0].exercise_id
    state.sets[exerciseId][0] = {
        ...state.sets[exerciseId][0],
        weight: 100,
        reps: 8,
        rpe: 7,
        rir: 2,
        completed: true
    }
    return state
}
