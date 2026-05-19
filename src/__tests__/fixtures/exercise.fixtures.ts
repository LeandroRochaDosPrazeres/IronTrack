/**
 * @fileoverview Mock exercise data fixtures for testing.
 *
 * Provides 10+ mock exercises covering different muscle groups and equipment types.
 */

import type { Exercise } from '@/types'

/**
 * Barbell Bench Press - chest exercise.
 */
export const mockBarbellBenchPress: Exercise = {
    id: 'exercise-bb-bench',
    user_id: null,
    name: 'Barbell Bench Press',
    muscle_groups: ['chest', 'triceps'],
    equipment: 'Barbell',
    movement_pattern: 'Horizontal Push',
    image_url: null,
    instructions: 'Lie on flat bench, lower bar to chest, press up',
    is_custom: false
}

/**
 * Barbell Squat - leg exercise.
 */
export const mockBarbellSquat: Exercise = {
    id: 'exercise-bb-squat',
    user_id: null,
    name: 'Barbell Squat',
    muscle_groups: ['quads', 'glutes'],
    equipment: 'Barbell',
    movement_pattern: 'Vertical Push',
    image_url: null,
    instructions: 'Place bar on shoulders, descend by bending knees, stand up',
    is_custom: false
}

/**
 * Deadlift - back and leg compound exercise.
 */
export const mockDeadlift: Exercise = {
    id: 'exercise-deadlift',
    user_id: null,
    name: 'Deadlift',
    muscle_groups: ['back', 'glutes', 'hamstrings'],
    equipment: 'Barbell',
    movement_pattern: 'Vertical Pull',
    image_url: null,
    instructions: 'Position bar over midfoot, lift with straight back',
    is_custom: false
}

/**
 * Pull-ups - back and arms exercise.
 */
export const mockPullUps: Exercise = {
    id: 'exercise-pullups',
    user_id: null,
    name: 'Pull-ups',
    muscle_groups: ['back', 'biceps'],
    equipment: 'Bodyweight',
    movement_pattern: 'Vertical Pull',
    image_url: null,
    instructions: 'Hang from bar, pull body up until chin passes bar',
    is_custom: false
}

/**
 * Dumbbell Curl - arms exercise.
 */
export const mockDumbbellCurl: Exercise = {
    id: 'exercise-db-curl',
    user_id: null,
    name: 'Dumbbell Curl',
    muscle_groups: ['biceps'],
    equipment: 'Dumbbell',
    movement_pattern: 'Horizontal Pull',
    image_url: null,
    instructions: 'Hold dumbbells at sides, curl up by bending elbows',
    is_custom: false
}

/**
 * Overhead Press - shoulders and chest exercise.
 */
export const mockOverheadPress: Exercise = {
    id: 'exercise-oh-press',
    user_id: null,
    name: 'Overhead Press',
    muscle_groups: ['shoulders', 'triceps', 'chest'],
    equipment: 'Barbell',
    movement_pattern: 'Vertical Push',
    image_url: null,
    instructions: 'Press bar from shoulders overhead until arms extend',
    is_custom: false
}

/**
 * Barbell Row - back exercise.
 */
export const mockBarbellRow: Exercise = {
    id: 'exercise-bb-row',
    user_id: null,
    name: 'Barbell Row',
    muscle_groups: ['back', 'biceps'],
    equipment: 'Barbell',
    movement_pattern: 'Horizontal Pull',
    image_url: null,
    instructions: 'Hinge forward, pull bar to chest',
    is_custom: false
}

/**
 * Leg Press - leg exercise.
 */
export const mockLegPress: Exercise = {
    id: 'exercise-leg-press',
    user_id: null,
    name: 'Leg Press',
    muscle_groups: ['quads', 'glutes'],
    equipment: 'Machine',
    movement_pattern: 'Vertical Push',
    image_url: null,
    instructions: 'Sit in machine, push platform away',
    is_custom: false
}

/**
 * Tricep Dips - arms and chest exercise.
 */
export const mockTricepDips: Exercise = {
    id: 'exercise-tricep-dips',
    user_id: null,
    name: 'Tricep Dips',
    muscle_groups: ['triceps', 'chest'],
    equipment: 'Bodyweight',
    movement_pattern: 'Vertical Push',
    image_url: null,
    instructions: 'Lower body between bars, press back up',
    is_custom: false
}

/**
 * Leg Curl - hamstring exercise.
 */
export const mockLegCurl: Exercise = {
    id: 'exercise-leg-curl',
    user_id: null,
    name: 'Leg Curl',
    muscle_groups: ['hamstrings'],
    equipment: 'Machine',
    movement_pattern: 'Vertical Pull',
    image_url: null,
    instructions: 'Lying on machine, curl legs up',
    is_custom: false
}

/**
 * Lateral Raise - shoulders exercise.
 */
export const mockLateralRaise: Exercise = {
    id: 'exercise-lateral-raise',
    user_id: null,
    name: 'Lateral Raise',
    muscle_groups: ['shoulders'],
    equipment: 'Dumbbell',
    movement_pattern: 'Horizontal Push',
    image_url: null,
    instructions: 'Raise arms out to sides up to shoulder height',
    is_custom: false
}

/**
 * All mock exercises for convenience.
 */
export const allMockExercises = [
    mockBarbellBenchPress,
    mockBarbellSquat,
    mockDeadlift,
    mockPullUps,
    mockDumbbellCurl,
    mockOverheadPress,
    mockBarbellRow,
    mockLegPress,
    mockTricepDips,
    mockLegCurl,
    mockLateralRaise
]

/**
 * Create a mock exercise with custom overrides.
 *
 * @param {Partial<Exercise>} overrides - Properties to override
 * @returns {Exercise} Mock exercise object
 *
 * @example
 * const exercise = createMockExercise({ 
 *   name: 'Custom Exercise',
 *   muscle_groups: ['Chest', 'Back']
 * })
 */
export const createMockExercise = (overrides?: Partial<Exercise>): Exercise => {
    return {
        id: `exercise-custom-${Math.random()}`,
        user_id: 'user-123',
        name: 'Custom Exercise',
        muscle_groups: ['chest'],
        equipment: 'Dumbbell',
        movement_pattern: 'Horizontal Push',
        image_url: null,
        instructions: 'Do the exercise',
        is_custom: true,
        ...overrides
    }
}

/**
 * Get mock exercises by muscle group.
 *
 * @param {string[]} muscleGroups - Muscle groups to filter by
 * @returns {Exercise[]} Exercises containing any of the muscle groups
 */
export const getMockExercisesByMuscleGroup = (muscleGroups: string[]): Exercise[] => {
    return allMockExercises.filter(ex =>
        muscleGroups.some(mg => ex.muscle_groups.includes(mg))
    )
}

/**
 * Get mock exercises by equipment.
 *
 * @param {string} equipment - Equipment to filter by
 * @returns {Exercise[]} Exercises with the specified equipment
 */
export const getMockExercisesByEquipment = (equipment: string): Exercise[] => {
    return allMockExercises.filter(ex => ex.equipment === equipment)
}
