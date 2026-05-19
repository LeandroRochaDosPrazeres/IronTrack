/**
 * @fileoverview Offline-first database module using Dexie.js and IndexedDB.
 *
 * This module implements the core persistence layer for IronTrack, using an offline-first architecture.
 * All data is stored locally in IndexedDB via Dexie.js, with pending operations tracked in the
 * `pendingSync` table for cloud synchronization when connection is restored.
 *
 * Key Concepts:
 * - All tables include a `synced` flag to track which records have been synced to Supabase
 * - The `pendingSync` table maintains a queue of create/update/delete operations
 * - Data flows: Local Write -> Pending Queue -> Cloud Sync -> Mark Synced
 *
 * Architecture:
 *   User Action -> IndexedDB (immediate local change) -> pendingSync queue -> Supabase (async)
 *
 * This ensures the app remains responsive even with poor connectivity.
 */

import Dexie, { Table } from 'dexie'
import type {
    Program,
    WorkoutTemplate,
    Exercise,
    TemplateExercise,
    WorkoutSession,
    SetLog,
    BodyMeasurement,
    BiofeedbackLog
} from '@/types'

/**
 * IronTrackDB - Local IndexedDB database wrapper for offline-first data persistence.
 *
 * Uses Dexie.js to manage IndexedDB with a schema that supports:
 * - 8 primary data tables (programs, workoutTemplates, exercises, etc.)
 * - 1 sync queue table for tracking pending operations
 * - Full-text search indexes on exercise names and muscle groups
 * - Composite indexes for efficient queries by user, date, and status
 *
 * All tables are automatically persisted across browser sessions and app reloads.
 * The `synced` flag on each record indicates whether it has been sent to Supabase.
 */
class IronTrackDB extends Dexie {
    /**
     * Programs table - stores training programs and their metadata.
     * @property {string} id - UUID primary key
     * @property {boolean} synced - whether this record has been synced to Supabase
     */
    programs!: Table<Program & { synced?: boolean }>

    /**
     * Workout templates table - workout plans (e.g., "Leg Day", "Push Day").
     * @property {string} id - UUID primary key
     * @property {string} program_id - foreign key to programs
     * @property {boolean} synced - whether this record has been synced
     */
    workoutTemplates!: Table<WorkoutTemplate & { synced?: boolean }>

    /**
     * Exercises table - exercise library (built-in and custom exercises).
     * Supports full-text search on name and muscle_groups.
     * @property {string} id - UUID primary key
     * @property {boolean} synced - whether this record has been synced
     */
    exercises!: Table<Exercise & { synced?: boolean }>

    /**
     * Template exercises table - joins exercises to templates with configuration.
     * @property {string} id - UUID primary key
     * @property {string} template_id - foreign key to workoutTemplates
     * @property {boolean} synced - whether this record has been synced
     */
    templateExercises!: Table<TemplateExercise & { synced?: boolean }>

    /**
     * Workout sessions table - completed or in-progress workout instances.
     * @property {string} id - UUID primary key
     * @property {boolean} synced - whether this record has been synced
     */
    workoutSessions!: Table<WorkoutSession & { synced?: boolean }>

    /**
     * Set logs table - individual set records (weight, reps, RPE, RIR) for each completed set.
     * @property {string} id - UUID primary key
     * @property {boolean} synced - whether this record has been synced
     */
    setLogs!: Table<SetLog & { synced?: boolean }>

    /**
     * Body measurements table - weight, body fat %, and circumference tracking.
     * @property {string} id - UUID primary key
     * @property {boolean} synced - whether this record has been synced
     */
    bodyMeasurements!: Table<BodyMeasurement & { synced?: boolean }>

    /**
     * Biofeedback logs table - sleep quality, stress, energy level tracking.
     * @property {string} id - UUID primary key
     * @property {boolean} synced - whether this record has been synced
     */
    biofeedbackLogs!: Table<BiofeedbackLog & { synced?: boolean }>

    /**
     * Pending sync queue - tracks all create/update/delete operations awaiting cloud sync.
     * Entries are created on every write and cleared after successful Supabase sync.
     * @property {string} id - UUID for this pending operation
     * @property {string} table - which table this operation affects
     * @property {'create' | 'update' | 'delete'} action - operation type
     * @property {unknown} data - the record data being synced
     * @property {number} createdAt - timestamp when this operation was queued (for ordering)
     */
    pendingSync!: Table<{ id: string; table: string; action: 'create' | 'update' | 'delete'; data: unknown; createdAt: number }>

    constructor() {
        super('irontrack')

        this.version(1).stores({
            programs: 'id, user_id, name, is_active, created_at, synced',
            workoutTemplates: 'id, program_id, name, order_index, synced',
            exercises: 'id, user_id, name, *muscle_groups, equipment, is_custom, synced',
            templateExercises: 'id, template_id, exercise_id, order_index, synced',
            workoutSessions: 'id, user_id, template_id, started_at, finished_at, synced',
            setLogs: 'id, session_id, exercise_id, set_number, completed_at, synced',
            bodyMeasurements: 'id, user_id, date, synced',
            biofeedbackLogs: 'id, user_id, date, synced',
            pendingSync: 'id, table, action, createdAt'
        })
    }

    /**
     * Queue a new sync operation in the pending sync table.
     *
     * Every write operation (create, update, delete) should call this to ensure
     * the change is eventually synced to Supabase when connection is available.
     * The operation is timestamped so it can be processed in order.
     *
     * @param {string} table - table name being modified (e.g., 'programs', 'setLogs')
     * @param {'create' | 'update' | 'delete'} action - type of operation
     * @param {unknown} data - the record or partial record being synced
     *
     * @example
     * // After creating a workout, queue it for sync
     * await db.programs.add(newProgram)
     * await db.addPendingSync('programs', 'create', newProgram)
     */
    async addPendingSync(table: string, action: 'create' | 'update' | 'delete', data: unknown): Promise<void> {
        await this.pendingSync.add({
            id: crypto.randomUUID(),
            table,
            action,
            data,
            createdAt: Date.now()
        })
    }

    /**
     * Retrieve all pending sync operations in chronological order.
     *
     * Used by the sync service to get the queue of operations that need to be sent
     * to Supabase. Operations are ordered by creation time to maintain data consistency.
     *
     * @returns {Promise<Array>} array of pending sync records in order of creation
     *
     * @example
     * const pending = await db.getPendingSync()
     * for (const op of pending) {
     *   await syncToSupabase(op)
     * }
     */
    async getPendingSync(): Promise<Array<{ id: string; table: string; action: 'create' | 'update' | 'delete'; data: unknown; createdAt: number }>> {
        return this.pendingSync.orderBy('createdAt').toArray()
    }

    /**
     * Remove successfully synced operations from the pending queue.
     *
     * Called after operations have been confirmed sent to Supabase to prevent
     * duplicate syncs. This keeps the pendingSync table lean.
     *
     * @param {string[]} ids - UUIDs of pending sync records to remove
     *
     * @example
     * // After syncing to Supabase succeeds
     * await db.clearPendingSync(['uuid-1', 'uuid-2'])
     */
    async clearPendingSync(ids: string[]): Promise<void> {
        await this.pendingSync.bulkDelete(ids)
    }
}

export const db = new IronTrackDB()

/**
 * Generate a UUID v4 for record IDs.
 *
 * Uses the browser's native crypto.randomUUID() for collision-resistant IDs.
 * All records in IronTrack use this format for primary keys.
 *
 * @returns {string} a new UUID v4 string
 *
 * @example
 * const newId = generateId() // "550e8400-e29b-41d4-a716-446655440000"
 */
export const generateId = (): string => crypto.randomUUID()
