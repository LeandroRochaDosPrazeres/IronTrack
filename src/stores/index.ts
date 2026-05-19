/**
 * @fileoverview Central export point for all Zustand stores.
 *
 * Exports all global state management stores used throughout the app:
 * - useAuthStore: Authentication and user session state
 * - useWorkoutStore: Workout programs, templates, and CRUD operations
 * - useExerciseStore: Exercise library, filtering, and custom exercises
 * - useTrainingStore: Active workout session state and set tracking
 */
export { useAuthStore } from './authStore'
export { useWorkoutStore } from './workoutStore'
export { useExerciseStore } from './exerciseStore'
export { useTrainingStore } from './trainingStore'
