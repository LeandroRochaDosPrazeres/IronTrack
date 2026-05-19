/**
 * @fileoverview Complete database schema types for IronTrack.
 *
 * This file defines the Supabase Database type which is used by the Supabase client
 * for type-safe database operations. It includes all tables, their row/insert/update
 * types, and helper types for common queries.
 *
 * Type Structure:
 * - Tables: Database.public.Tables.[tableName].Row
 * - Insert: Database.public.Tables.[tableName].Insert (for creating new records)
 * - Update: Database.public.Tables.[tableName].Update (for updating records)
 * - Helper Types: Profile, Program, Exercise, etc. (shortcuts to Row types)
 * - Extended Types: Joins and relations for complex queries
 *
 * Enums:
 * - SetType: 'normal', 'warmup', 'dropset', 'restpause', 'cluster'
 * - MuscleGroup: Primary and secondary muscle groups
 * - MovementPattern: Functional movement classifications
 */

// Database Types for Supabase
export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    name: string | null
                    avatar_url: string | null
                    created_at: string
                }
                Insert: {
                    id: string
                    name?: string | null
                    avatar_url?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    name?: string | null
                    avatar_url?: string | null
                    created_at?: string
                }
            }
            programs: {
                Row: {
                    id: string
                    user_id: string
                    name: string
                    description: string | null
                    is_active: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    name: string
                    description?: string | null
                    is_active?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    name?: string
                    description?: string | null
                    is_active?: boolean
                    created_at?: string
                }
            }
            workout_templates: {
                Row: {
                    id: string
                    program_id: string
                    name: string
                    day_of_week: number | null
                    order_index: number | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    program_id: string
                    name: string
                    day_of_week?: number | null
                    order_index?: number | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    program_id?: string
                    name?: string
                    day_of_week?: number | null
                    order_index?: number | null
                    created_at?: string
                }
            }
            exercises: {
                Row: {
                    id: string
                    user_id: string | null
                    name: string
                    muscle_groups: string[]
                    equipment: string | null
                    movement_pattern: string | null
                    image_url: string | null
                    instructions: string | null
                    is_custom: boolean
                }
                Insert: {
                    id?: string
                    user_id?: string | null
                    name: string
                    muscle_groups?: string[]
                    equipment?: string | null
                    movement_pattern?: string | null
                    image_url?: string | null
                    instructions?: string | null
                    is_custom?: boolean
                }
                Update: {
                    id?: string
                    user_id?: string | null
                    name?: string
                    muscle_groups?: string[]
                    equipment?: string | null
                    movement_pattern?: string | null
                    image_url?: string | null
                    instructions?: string | null
                    is_custom?: boolean
                }
            }
            template_exercises: {
                Row: {
                    id: string
                    template_id: string
                    exercise_id: string
                    order_index: number | null
                    rest_seconds: number
                    notes: string | null
                    target_sets: number
                    target_reps: string
                    set_type: string
                }
                Insert: {
                    id?: string
                    template_id: string
                    exercise_id: string
                    order_index?: number | null
                    rest_seconds?: number
                    notes?: string | null
                    target_sets?: number
                    target_reps?: string
                    set_type?: string
                }
                Update: {
                    id?: string
                    template_id?: string
                    exercise_id?: string
                    order_index?: number | null
                    rest_seconds?: number
                    notes?: string | null
                    target_sets?: number
                    target_reps?: string
                    set_type?: string
                }
            }
            workout_sessions: {
                Row: {
                    id: string
                    user_id: string
                    template_id: string | null
                    started_at: string
                    finished_at: string | null
                    notes: string | null
                    energy_level: number | null
                    total_volume: number | null
                }
                Insert: {
                    id?: string
                    user_id: string
                    template_id?: string | null
                    started_at?: string
                    finished_at?: string | null
                    notes?: string | null
                    energy_level?: number | null
                    total_volume?: number | null
                }
                Update: {
                    id?: string
                    user_id?: string
                    template_id?: string | null
                    started_at?: string
                    finished_at?: string | null
                    notes?: string | null
                    energy_level?: number | null
                    total_volume?: number | null
                }
            }
            set_logs: {
                Row: {
                    id: string
                    session_id: string
                    exercise_id: string
                    set_number: number
                    weight: number | null
                    reps: number | null
                    rpe: number | null
                    rir: number | null
                    set_type: string | null
                    completed_at: string
                }
                Insert: {
                    id?: string
                    session_id: string
                    exercise_id: string
                    set_number: number
                    weight?: number | null
                    reps?: number | null
                    rpe?: number | null
                    rir?: number | null
                    set_type?: string | null
                    completed_at?: string
                }
                Update: {
                    id?: string
                    session_id?: string
                    exercise_id?: string
                    set_number?: number
                    weight?: number | null
                    reps?: number | null
                    rpe?: number | null
                    rir?: number | null
                    set_type?: string | null
                    completed_at?: string
                }
            }
            body_measurements: {
                Row: {
                    id: string
                    user_id: string
                    date: string
                    weight: number | null
                    body_fat: number | null
                    chest: number | null
                    waist: number | null
                    hips: number | null
                    arm_left: number | null
                    arm_right: number | null
                    thigh_left: number | null
                    thigh_right: number | null
                }
                Insert: {
                    id?: string
                    user_id: string
                    date?: string
                    weight?: number | null
                    body_fat?: number | null
                    chest?: number | null
                    waist?: number | null
                    hips?: number | null
                    arm_left?: number | null
                    arm_right?: number | null
                    thigh_left?: number | null
                    thigh_right?: number | null
                }
                Update: {
                    id?: string
                    user_id?: string
                    date?: string
                    weight?: number | null
                    body_fat?: number | null
                    chest?: number | null
                    waist?: number | null
                    hips?: number | null
                    arm_left?: number | null
                    arm_right?: number | null
                    thigh_left?: number | null
                    thigh_right?: number | null
                }
            }
            biofeedback_logs: {
                Row: {
                    id: string
                    user_id: string
                    date: string
                    sleep_quality: number | null
                    stress_level: number | null
                    energy_level: number | null
                    notes: string | null
                }
                Insert: {
                    id?: string
                    user_id: string
                    date?: string
                    sleep_quality?: number | null
                    stress_level?: number | null
                    energy_level?: number | null
                    notes?: string | null
                }
                Update: {
                    id?: string
                    user_id?: string
                    date?: string
                    sleep_quality?: number | null
                    stress_level?: number | null
                    energy_level?: number | null
                    notes?: string | null
                }
            }
            achievements: {
                Row: {
                    id: string
                    user_id: string
                    badge_type: string
                    unlocked_at: string
                    data: Record<string, unknown> | null
                }
                Insert: {
                    id?: string
                    user_id: string
                    badge_type: string
                    unlocked_at?: string
                    data?: Record<string, unknown> | null
                }
                Update: {
                    id?: string
                    user_id?: string
                    badge_type?: string
                    unlocked_at?: string
                    data?: Record<string, unknown> | null
                }
            }
        }
    }
}

// Helper types
/**
 * Profile row type - user profile information from the Supabase profiles table.
 * Represents a user's public profile data.
 * @typedef {Object} Profile
 * @property {string} id - User ID (matches auth.users.id)
 * @property {string | null} name - User's display name
 * @property {string | null} avatar_url - URL to user's avatar image
 * @property {string} created_at - ISO timestamp of account creation
 */
export type Profile = Database['public']['Tables']['profiles']['Row']

/**
 * Program row type - training program metadata.
 * A program is a container for one or more workout templates.
 * @typedef {Object} Program
 * @property {string} id - UUID
 * @property {string} user_id - FK to profiles
 * @property {string} name - Program name (e.g., "Push/Pull/Legs")
 * @property {string | null} description - Optional program description
 * @property {boolean} is_active - Whether this program is currently active
 * @property {string} created_at - ISO timestamp
 */
export type Program = Database['public']['Tables']['programs']['Row']

/**
 * WorkoutTemplate row type - workout plan template within a program.
 * E.g., "Leg Day A", "Chest & Triceps" - templates are reusable plans.
 * @typedef {Object} WorkoutTemplate
 * @property {string} id - UUID
 * @property {string} program_id - FK to programs
 * @property {string} name - Template name
 * @property {number | null} day_of_week - 0-6 (Monday=0, Sunday=6) if this is a specific day
 * @property {number | null} order_index - Position in program (for ordering)
 * @property {string} created_at - ISO timestamp
 */
export type WorkoutTemplate = Database['public']['Tables']['workout_templates']['Row']

/**
 * Exercise row type - exercise definition from the exercise library.
 * Each exercise has metadata about muscle groups and equipment.
 * @typedef {Object} Exercise
 * @property {string} id - UUID
 * @property {string | null} user_id - FK to profiles (null = built-in exercise, user_id = custom)
 * @property {string} name - Exercise name (e.g., "Barbell Bench Press")
 * @property {string[]} muscle_groups - Array of primary/secondary muscle groups hit
 * @property {string | null} equipment - Equipment needed (e.g., "barbell", "dumbbell")
 * @property {string | null} movement_pattern - Functional pattern (e.g., "horizontal_push")
 * @property {string | null} image_url - URL to demo image
 * @property {string | null} instructions - Cue/form instructions
 * @property {boolean} is_custom - Whether this is a user-created exercise
 */
export type Exercise = Database['public']['Tables']['exercises']['Row']

/**
 * TemplateExercise row type - exercise slot within a workout template.
 * Links an exercise to a template with target reps, sets, rest time, etc.
 * @typedef {Object} TemplateExercise
 * @property {string} id - UUID
 * @property {string} template_id - FK to workout_templates
 * @property {string} exercise_id - FK to exercises
 * @property {number | null} order_index - Position in template
 * @property {number} rest_seconds - Rest time between sets (default 90)
 * @property {string | null} notes - Special notes for this exercise
 * @property {number} target_sets - Number of sets planned (default 3)
 * @property {string} target_reps - Rep range (e.g., "8-12", "5", "3x5")
 * @property {string} set_type - Type of set (normal, warmup, dropset, etc.)
 */
export type TemplateExercise = Database['public']['Tables']['template_exercises']['Row']

/**
 * WorkoutSession row type - single completed (or in-progress) workout.
 * Records when a user performed a workout and its metadata.
 * @typedef {Object} WorkoutSession
 * @property {string} id - UUID
 * @property {string} user_id - FK to profiles
 * @property {string | null} template_id - FK to workout_templates (null if freeform)
 * @property {string} started_at - ISO timestamp when workout began
 * @property {string | null} finished_at - ISO timestamp when completed (null if ongoing)
 * @property {string | null} notes - User's post-workout notes
 * @property {number | null} energy_level - Subjective energy 1-10
 * @property {number | null} total_volume - Total weight * reps for entire session
 */
export type WorkoutSession = Database['public']['Tables']['workout_sessions']['Row']

/**
 * SetLog row type - individual set record within a workout session.
 * Stores the actual weight, reps, and perceived exertion data.
 * @typedef {Object} SetLog
 * @property {string} id - UUID
 * @property {string} session_id - FK to workout_sessions
 * @property {string} exercise_id - FK to exercises
 * @property {number} set_number - Which set this was (1, 2, 3, etc.)
 * @property {number | null} weight - Weight lifted in kg
 * @property {number | null} reps - Reps completed
 * @property {number | null} rpe - Rate of Perceived Exertion (1-10)
 * @property {number | null} rir - Reps In Reserve (how many reps left in tank)
 * @property {string | null} set_type - Type of set executed
 * @property {string} completed_at - ISO timestamp when set was logged
 */
export type SetLog = Database['public']['Tables']['set_logs']['Row']

/**
 * BodyMeasurement row type - body composition and circumference tracking.
 * Used for analytics and progress tracking over time.
 * @typedef {Object} BodyMeasurement
 * @property {string} id - UUID
 * @property {string} user_id - FK to profiles
 * @property {string} date - ISO date (YYYY-MM-DD format for consistency)
 * @property {number | null} weight - Body weight in kg
 * @property {number | null} body_fat - Body fat percentage
 * @property {number | null} chest - Chest circumference in cm
 * @property {number | null} waist - Waist circumference in cm
 * @property {number | null} hips - Hip circumference in cm
 * @property {number | null} arm_left - Left arm circumference in cm
 * @property {number | null} arm_right - Right arm circumference in cm
 * @property {number | null} thigh_left - Left thigh circumference in cm
 * @property {number | null} thigh_right - Right thigh circumference in cm
 */
export type BodyMeasurement = Database['public']['Tables']['body_measurements']['Row']

/**
 * BiofeedbackLog row type - subjective health and recovery tracking.
 * Sleep, stress, and energy logs used to correlate with training performance.
 * @typedef {Object} BiofeedbackLog
 * @property {string} id - UUID
 * @property {string} user_id - FK to profiles
 * @property {string} date - ISO date
 * @property {number | null} sleep_quality - Sleep quality rating 1-10
 * @property {number | null} stress_level - Stress level 1-10 (1=none, 10=max)
 * @property {number | null} energy_level - Energy level 1-10
 * @property {string | null} notes - Free-form notes about the day
 */
export type BiofeedbackLog = Database['public']['Tables']['biofeedback_logs']['Row']

/**
 * Achievement row type - badges and milestones unlocked.
 * Gamification of training progress.
 * @typedef {Object} Achievement
 * @property {string} id - UUID
 * @property {string} user_id - FK to profiles
 * @property {string} badge_type - Badge identifier (e.g., 'first_workout', '100_total_volume')
 * @property {string} unlocked_at - ISO timestamp when achieved
 * @property {Record<string, unknown> | null} data - Badge-specific metadata (JSON)
 */
export type Achievement = Database['public']['Tables']['achievements']['Row']

// Extended types with relations
/**
 * TemplateExerciseWithDetails - template exercise joined with full exercise data.
 * Used when you need the exercise name, muscle groups, etc. for a template exercise.
 * @typedef {TemplateExercise & {exercise: Exercise}}
 */
export interface TemplateExerciseWithDetails extends TemplateExercise {
    exercise: Exercise
}

/**
 * WorkoutTemplateWithExercises - workout template with all exercises and details.
 * Complete view of a template for UI rendering (e.g., workout detail page).
 * @typedef {WorkoutTemplate & {exercises: TemplateExerciseWithDetails[]}}
 */
export interface WorkoutTemplateWithExercises extends WorkoutTemplate {
    exercises: TemplateExerciseWithDetails[]
}

/**
 * ProgramWithTemplates - program with all templates and exercises.
 * Complete hierarchical view of a training program.
 * @typedef {Program & {templates: WorkoutTemplateWithExercises[]}}
 */
export interface ProgramWithTemplates extends Program {
    templates: WorkoutTemplateWithExercises[]
}

/**
 * WorkoutSessionWithLogs - workout session with all completed sets.
 * Used for post-workout summary and analytics.
 * @typedef {WorkoutSession & {set_logs: SetLog[], template?: WorkoutTemplate}}
 */
export interface WorkoutSessionWithLogs extends WorkoutSession {
    set_logs: SetLog[]
    template?: WorkoutTemplate
}

// Set types
/**
 * SetType - Classification of set execution style.
 * - 'normal': Standard set to target reps
 * - 'warmup': Light warm-up set
 * - 'dropset': Drop set (reduce weight after failure)
 * - 'restpause': Rest-pause set (mini-rest, then continue)
 * - 'cluster': Cluster set (multiple mini-rests during set)
 */
export type SetType = 'normal' | 'warmup' | 'dropset' | 'restpause' | 'cluster'

// Muscle groups
/**
 * MuscleGroup - Anatomical muscle classification.
 * Used for exercise tagging and analytics (e.g., muscle heat map).
 * Ordered roughly: upper body, core, lower body.
 */
export type MuscleGroup =
    | 'chest'
    | 'back'
    | 'shoulders'
    | 'biceps'
    | 'triceps'
    | 'forearms'
    | 'abs'
    | 'obliques'
    | 'quads'
    | 'hamstrings'
    | 'glutes'
    | 'calves'
    | 'traps'
    | 'lats'
    | 'lower_back'

// Movement patterns
/**
 * MovementPattern - Functional movement classification.
 * Based on movement plane and function for program structure.
 */
export type MovementPattern =
    | 'horizontal_push'
    | 'horizontal_pull'
    | 'vertical_push'
    | 'vertical_pull'
    | 'squat'
    | 'hinge'
    | 'lunge'
    | 'carry'
    | 'rotation'
    | 'isolation'
