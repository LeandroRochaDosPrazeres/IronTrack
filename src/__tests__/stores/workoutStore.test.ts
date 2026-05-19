/**
 * @fileoverview Unit tests for workout store.
 *
 * Tests for program and template management.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useWorkoutStore } from '@/stores/workoutStore'
import {
    createMockProgram,
    createMockWorkoutTemplate,
    createMockTemplateExercise
} from '../fixtures/workout.fixtures'
import { mockDB } from '../mocks/db.mock'

vi.mock('@/lib/db', () => ({
    db: mockDB,
    generateId: () => `id-${Math.random()}`
}))

describe('useWorkoutStore - Workout Store', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        const store = useWorkoutStore.getState()
        store.programs = []
        store.templates = []
        store.templateExercises = []
        store.activeProgram = null
        store.activeTemplate = null
    })

    describe('loadPrograms', () => {
        it('should load programs for user', async () => {
            const mockPrograms = [
                createMockProgram({ id: 'p1' }),
                createMockProgram({ id: 'p2' })
            ]
            mockDB.programs.where.mockReturnValueOnce({
                equals: vi.fn().mockResolvedValueOnce(mockPrograms as any)
            })

            const { result } = renderHook(() => useWorkoutStore())

            await act(async () => {
                await result.current.loadPrograms('user-123')
            })

            expect(result.current.programs.length).toBe(2)
        })

        it('should set loading state', async () => {
            mockDB.programs.where.mockReturnValueOnce({
                equals: vi.fn().mockResolvedValueOnce([])
            })

            const { result } = renderHook(() => useWorkoutStore())

            act(() => {
                result.current.loadPrograms('user-123')
            })

            expect(result.current.isLoading).toBe(true)
        })
    })

    describe('createProgram', () => {
        it('should create a new program', async () => {
            mockDB.programs.add.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()

            const program = await store.createProgram('user-123', 'New Program', 'Description')

            expect(program.name).toBe('New Program')
            expect(program.user_id).toBe('user-123')
            expect(mockDB.programs.add).toHaveBeenCalled()
            expect(mockDB.addPendingSync).toHaveBeenCalled()
        })

        it('should add program to store', async () => {
            mockDB.programs.add.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()

            await store.createProgram('user-123', 'Test Program')

            expect(store.programs.length).toBe(1)
        })
    })

    describe('updateProgram', () => {
        it('should update program properties', async () => {
            mockDB.programs.update.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()
            const program = createMockProgram({ id: 'p1' })
            store.programs = [program]

            await store.updateProgram('p1', { name: 'Updated Name' })

            expect(store.programs[0].name).toBe('Updated Name')
        })
    })

    describe('deleteProgram', () => {
        it('should delete program and related templates', async () => {
            mockDB.programs.delete.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)
            mockDB.workoutTemplates.where.mockReturnValueOnce({
                equals: vi.fn().mockResolvedValueOnce([])
            })

            const store = useWorkoutStore.getState()
            const program = createMockProgram({ id: 'p1' })
            store.programs = [program]

            await store.deleteProgram('p1')

            expect(store.programs.length).toBe(0)
            expect(mockDB.programs.delete).toHaveBeenCalled()
        })
    })

    describe('loadTemplates', () => {
        it('should load templates for program', async () => {
            const templates = [
                createMockWorkoutTemplate({ id: 't1', program_id: 'p1' }),
                createMockWorkoutTemplate({ id: 't2', program_id: 'p1' })
            ]
            mockDB.workoutTemplates.where.mockReturnValueOnce({
                equals: vi.fn().mockReturnValueOnce({
                    sortBy: vi.fn().mockResolvedValueOnce(templates as any)
                })
            })

            const store = useWorkoutStore.getState()

            await store.loadTemplates('p1')

            expect(store.templates.length).toBe(2)
        })
    })

    describe('createTemplate', () => {
        it('should create template with order index', async () => {
            mockDB.workoutTemplates.add.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()
            store.templates = [createMockWorkoutTemplate({ order_index: 0 })]

            const template = await store.createTemplate('p1', 'New Template')

            expect(template.name).toBe('New Template')
            expect(template.order_index).toBe(1) // Should be after existing template
        })
    })

    describe('reorderTemplates', () => {
        it('should update order_index for all templates', async () => {
            mockDB.workoutTemplates.update.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()
            const templates = [
                createMockWorkoutTemplate({ id: 't1', order_index: 0 }),
                createMockWorkoutTemplate({ id: 't2', order_index: 1 }),
                createMockWorkoutTemplate({ id: 't3', order_index: 2 })
            ]

            await store.reorderTemplates([templates[2], templates[1], templates[0]])

            expect(store.templates[0].order_index).toBe(0)
            expect(store.templates[1].order_index).toBe(1)
            expect(store.templates[2].order_index).toBe(2)
        })
    })

    describe('addExerciseToTemplate', () => {
        it('should add exercise with default config', async () => {
            mockDB.templateExercises.add.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()

            const templateEx = await store.addExerciseToTemplate('t1', 'ex1')

            expect(templateEx.exercise_id).toBe('ex1')
            expect(templateEx.rest_seconds).toBe(90)
            expect(templateEx.target_sets).toBe(3)
        })

        it('should add exercise with custom config', async () => {
            mockDB.templateExercises.add.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()

            const templateEx = await store.addExerciseToTemplate('t1', 'ex1', {
                rest_seconds: 120,
                target_sets: 4
            })

            expect(templateEx.rest_seconds).toBe(120)
            expect(templateEx.target_sets).toBe(4)
        })
    })

    describe('removeExerciseFromTemplate', () => {
        it('should remove exercise from template', async () => {
            mockDB.templateExercises.delete.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()
            const templateEx = createMockTemplateExercise({ id: 'tex1' })
            store.templateExercises = [templateEx]

            await store.removeExerciseFromTemplate('tex1')

            expect(store.templateExercises.length).toBe(0)
        })
    })

    describe('reorderTemplateExercises', () => {
        it('should update order_index for all exercises', async () => {
            mockDB.templateExercises.update.mockResolvedValueOnce(undefined)

            const store = useWorkoutStore.getState()
            const exercises = [
                createMockTemplateExercise({ id: 'tex1', order_index: 0 }),
                createMockTemplateExercise({ id: 'tex2', order_index: 1 })
            ]

            await store.reorderTemplateExercises([exercises[1], exercises[0]])

            expect(store.templateExercises[0].order_index).toBe(0)
            expect(store.templateExercises[1].order_index).toBe(1)
        })
    })

    describe('setActiveProgram', () => {
        it('should set active program', () => {
            const store = useWorkoutStore.getState()
            const program = createMockProgram({ id: 'p1' })

            act(() => {
                store.setActiveProgram(program)
            })

            expect(store.activeProgram).toEqual(program)
        })
    })

    describe('setActiveTemplate', () => {
        it('should set active template', () => {
            const store = useWorkoutStore.getState()
            const template = createMockWorkoutTemplate({ id: 't1' })

            act(() => {
                store.setActiveTemplate(template)
            })

            expect(store.activeTemplate).toEqual(template)
        })
    })
})
