/**
 * @fileoverview Mock Dexie database for testing.
 *
 * Provides a complete mock of the IndexedDB database for unit tests.
 * All methods return vi.fn() so tests can assert on call counts and arguments.
 */

import { vi } from 'vitest'

/**
 * Create a mock Dexie table with CRUD operations.
 */
const createMockTable = () => ({
    add: vi.fn().mockResolvedValue(undefined),
    bulkAdd: vi.fn().mockResolvedValue(undefined),
    get: vi.fn().mockResolvedValue(undefined),
    toArray: vi.fn().mockResolvedValue([]),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
    bulkDelete: vi.fn().mockResolvedValue(undefined),
    where: vi.fn().mockReturnValue({
        equals: vi.fn().mockReturnValue({
            toArray: vi.fn().mockResolvedValue([]),
            delete: vi.fn().mockResolvedValue(undefined),
            reverse: vi.fn().mockReturnValue({
                limit: vi.fn().mockReturnValue({
                    toArray: vi.fn().mockResolvedValue([])
                })
            })
        })
    }),
    orderBy: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([])
    }),
    sortBy: vi.fn().mockResolvedValue([]),
    count: vi.fn().mockResolvedValue(0)
})

/**
 * Create a mock IronTrackDB instance.
 */
export const createMockDB = () => ({
    programs: createMockTable(),
    workoutTemplates: createMockTable(),
    exercises: createMockTable(),
    templateExercises: createMockTable(),
    workoutSessions: createMockTable(),
    setLogs: createMockTable(),
    bodyMeasurements: createMockTable(),
    biofeedbackLogs: createMockTable(),
    pendingSync: createMockTable(),
    addPendingSync: vi.fn().mockResolvedValue(undefined),
    getPendingSync: vi.fn().mockResolvedValue([]),
    clearPendingSync: vi.fn().mockResolvedValue(undefined)
})

export const mockDB = createMockDB()
