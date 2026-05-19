/**
 * @fileoverview Unit tests for database module.
 *
 * Tests for Dexie database initialization and sync queue operations.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { db, generateId } from '@/lib/db'

describe('db - Database Module', () => {
    beforeEach(async () => {
        // Clear all tables before each test
        await Promise.all([
            db.programs.clear?.(),
            db.workoutTemplates.clear?.(),
            db.exercises.clear?.(),
            db.templateExercises.clear?.(),
            db.workoutSessions.clear?.(),
            db.setLogs.clear?.(),
            db.bodyMeasurements.clear?.(),
            db.biofeedbackLogs.clear?.(),
            db.pendingSync.clear?.()
        ])
    })

    afterEach(async () => {
        // Cleanup after each test
        await Promise.all([
            db.programs.clear?.(),
            db.workoutTemplates.clear?.(),
            db.exercises.clear?.(),
            db.templateExercises.clear?.(),
            db.workoutSessions.clear?.(),
            db.setLogs.clear?.(),
            db.bodyMeasurements.clear?.(),
            db.biofeedbackLogs.clear?.(),
            db.pendingSync.clear?.()
        ])
    })

    describe('generateId', () => {
        it('should generate a UUID', () => {
            const id = generateId()
            expect(typeof id).toBe('string')
            expect(id.length).toBe(36) // UUID v4 format
        })

        it('should generate unique IDs', () => {
            const id1 = generateId()
            const id2 = generateId()
            expect(id1).not.toBe(id2)
        })

        it('should generate UUIDs in valid format', () => {
            const id = generateId()
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            expect(uuidRegex.test(id)).toBe(true)
        })
    })

    describe('addPendingSync', () => {
        it('should add a pending sync operation', async () => {
            const testData = { id: 'test-123', name: 'Test' }
            
            await db.addPendingSync('programs', 'create', testData)
            
            const pending = await db.getPendingSync()
            expect(pending.length).toBe(1)
            expect(pending[0].table).toBe('programs')
            expect(pending[0].action).toBe('create')
            expect(pending[0].data).toEqual(testData)
        })

        it('should timestamp pending operations', async () => {
            const before = Date.now()
            
            await db.addPendingSync('programs', 'create', {})
            
            const pending = await db.getPendingSync()
            const after = Date.now()
            
            expect(pending[0].createdAt).toBeGreaterThanOrEqual(before)
            expect(pending[0].createdAt).toBeLessThanOrEqual(after)
        })

        it('should support create, update, delete actions', async () => {
            await db.addPendingSync('programs', 'create', {})
            await db.addPendingSync('programs', 'update', {})
            await db.addPendingSync('programs', 'delete', {})
            
            const pending = await db.getPendingSync()
            
            expect(pending.map(p => p.action)).toEqual(['create', 'update', 'delete'])
        })
    })

    describe('getPendingSync', () => {
        it('should retrieve pending sync operations', async () => {
            await db.addPendingSync('programs', 'create', {})
            await db.addPendingSync('exercises', 'update', {})
            
            const pending = await db.getPendingSync()
            
            expect(pending.length).toBe(2)
        })

        it('should return empty array when no pending operations', async () => {
            const pending = await db.getPendingSync()
            
            expect(pending).toEqual([])
        })

        it('should return operations in creation order', async () => {
            await db.addPendingSync('programs', 'create', { order: 1 })
            await new Promise(resolve => setTimeout(resolve, 10)) // Small delay
            await db.addPendingSync('programs', 'create', { order: 2 })
            
            const pending = await db.getPendingSync()
            
            expect((pending[0].data as any).order).toBe(1)
            expect((pending[1].data as any).order).toBe(2)
        })
    })

    describe('clearPendingSync', () => {
        it('should remove pending sync operations', async () => {
            await db.addPendingSync('programs', 'create', {})
            await db.addPendingSync('exercises', 'update', {})
            
            const pending = await db.getPendingSync()
            const firstId = pending[0].id
            
            await db.clearPendingSync([firstId])
            
            const remaining = await db.getPendingSync()
            expect(remaining.length).toBe(1)
        })

        it('should handle removing multiple operations', async () => {
            await db.addPendingSync('programs', 'create', {})
            await db.addPendingSync('programs', 'create', {})
            await db.addPendingSync('programs', 'create', {})
            
            const pending = await db.getPendingSync()
            const idsToRemove = pending.slice(0, 2).map(p => p.id)
            
            await db.clearPendingSync(idsToRemove)
            
            const remaining = await db.getPendingSync()
            expect(remaining.length).toBe(1)
        })

        it('should handle clearing when no operations exist', async () => {
            // Should not throw
            await expect(db.clearPendingSync(['non-existent'])).resolves.not.toThrow()
        })
    })
})
