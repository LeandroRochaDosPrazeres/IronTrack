/**
 * @fileoverview Unit tests for exercise store.
 *
 * Tests for exercise library and filtering functionality.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useExerciseStore } from '@/stores/exerciseStore'
import {
    allMockExercises,
    mockBarbellBenchPress,
    mockBarbellSquat
} from '../fixtures/exercise.fixtures'
import { mockDB } from '../mocks/db.mock'

// Mock the database
vi.mock('@/lib/db', () => ({
    db: mockDB,
    generateId: () => `id-${Math.random()}`
}))

describe('useExerciseStore - Exercise Store', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        const store = useExerciseStore.getState()
        store.exercises = []
        store.filteredExercises = []
        store.searchQuery = ''
        store.selectedMuscleGroups = []
        store.selectedEquipment = null
    })

    describe('loadExercises', () => {
        it('should load exercises from database', async () => {
            mockDB.exercises.toArray.mockResolvedValueOnce(allMockExercises as any)
            
            const { result } = renderHook(() => useExerciseStore())
            
            await act(async () => {
                await result.current.loadExercises()
            })
            
            expect(result.current.exercises.length).toBe(11)
            expect(result.current.filteredExercises.length).toBe(11)
        })

        it('should set loading state', async () => {
            mockDB.exercises.toArray.mockResolvedValueOnce([] as any)
            
            const { result } = renderHook(() => useExerciseStore())
            
            act(() => {
                result.current.loadExercises()
            })
            
            expect(result.current.isLoading).toBe(true)
        })

        it('should handle load errors', async () => {
            mockDB.exercises.toArray.mockRejectedValueOnce(new Error('DB error'))
            
            const { result } = renderHook(() => useExerciseStore())
            
            await act(async () => {
                await result.current.loadExercises()
            })
            
            expect(result.current.isLoading).toBe(false)
        })
    })

    describe('search filtering', () => {
        beforeEach(() => {
            const store = useExerciseStore.getState()
            act(() => {
                store.exercises = allMockExercises
                store.filteredExercises = allMockExercises
            })
        })

        it('should filter by exercise name', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSearchQuery('bench')
            })
            
            expect(store.filteredExercises).toContainEqual(mockBarbellBenchPress)
            expect(store.filteredExercises.length).toBeLessThan(allMockExercises.length)
        })

        it('should be case-insensitive', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSearchQuery('BENCH')
            })
            
            expect(store.filteredExercises).toContainEqual(mockBarbellBenchPress)
        })

        it('should filter by muscle group search', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSearchQuery('chest')
            })
            
            // Should find exercises with chest in muscle_groups
            const hasChest = store.filteredExercises.some(e =>
                e.muscle_groups.includes('Chest')
            )
            expect(hasChest).toBe(true)
        })

        it('should clear search', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSearchQuery('bench')
                store.setSearchQuery('')
            })
            
            expect(store.filteredExercises.length).toBe(allMockExercises.length)
        })
    })

    describe('muscle group filtering', () => {
        beforeEach(() => {
            const store = useExerciseStore.getState()
            act(() => {
                store.exercises = allMockExercises
                store.filteredExercises = allMockExercises
            })
        })

        it('should filter by single muscle group', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSelectedMuscleGroups(['chest'])
            })
            
            const hasChest = store.filteredExercises.every(e =>
                e.muscle_groups.includes('chest')
            )
            expect(hasChest).toBe(true)
        })

        it('should filter by multiple muscle groups (OR logic)', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSelectedMuscleGroups(['chest', 'quads'])
            })
            
            const filtered = store.filteredExercises
            const hasCorrectGroups = filtered.every(e =>
                e.muscle_groups.some(mg => ['chest', 'quads'].includes(mg))
            )
            expect(hasCorrectGroups).toBe(true)
        })

        it('should clear muscle group filter', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSelectedMuscleGroups(['chest'])
                store.setSelectedMuscleGroups([])
            })
            
            expect(store.filteredExercises.length).toBe(allMockExercises.length)
        })
    })

    describe('equipment filtering', () => {
        beforeEach(() => {
            const store = useExerciseStore.getState()
            act(() => {
                store.exercises = allMockExercises
                store.filteredExercises = allMockExercises
            })
        })

        it('should filter by equipment', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSelectedEquipment('Barbell')
            })
            
            const hasAllBarbell = store.filteredExercises.every(e =>
                e.equipment === 'Barbell'
            )
            expect(hasAllBarbell).toBe(true)
        })

        it('should clear equipment filter', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSelectedEquipment('Barbell')
                store.setSelectedEquipment(null)
            })
            
            expect(store.filteredExercises.length).toBe(allMockExercises.length)
        })
    })

    describe('combined filtering', () => {
        beforeEach(() => {
            const store = useExerciseStore.getState()
            act(() => {
                store.exercises = allMockExercises
                store.filteredExercises = allMockExercises
            })
        })

        it('should apply search + muscle group filter', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSearchQuery('press')
                store.setSelectedMuscleGroups(['shoulders'])
            })
            
            expect(store.filteredExercises.length).toBeGreaterThan(0)
            store.filteredExercises.forEach(e => {
                expect(e.muscle_groups).toContain('shoulders')
            })
        })

        it('should apply search + equipment filter', () => {
            const store = useExerciseStore.getState()
            
            act(() => {
                store.setSearchQuery('bench')
                store.setSelectedEquipment('Barbell')
            })
            
            expect(store.filteredExercises).toContainEqual(mockBarbellBenchPress)
        })
    })

    describe('getExerciseById', () => {
        beforeEach(() => {
            const store = useExerciseStore.getState()
            act(() => {
                store.exercises = allMockExercises
            })
        })

        it('should find exercise by id', () => {
            const store = useExerciseStore.getState()
            
            const found = store.getExerciseById(mockBarbellBenchPress.id)
            
            expect(found).toEqual(mockBarbellBenchPress)
        })

        it('should return undefined for non-existent id', () => {
            const store = useExerciseStore.getState()
            
            const found = store.getExerciseById('non-existent')
            
            expect(found).toBeUndefined()
        })
    })

    describe('getSimilarExercises', () => {
        beforeEach(() => {
            const store = useExerciseStore.getState()
            act(() => {
                store.exercises = allMockExercises
            })
        })

        it('should find exercises with same movement pattern', () => {
            const store = useExerciseStore.getState()
            
            const similar = store.getSimilarExercises(mockBarbellBenchPress.id)
            
            expect(similar.length).toBeGreaterThan(0)
            expect(similar).not.toContainEqual(mockBarbellBenchPress)
        })

        it('should find exercises with same muscle group', () => {
            const store = useExerciseStore.getState()
            
            const similar = store.getSimilarExercises(mockBarbellSquat.id)
            
            // Should find other leg exercises
            const hasLegExercises = similar.some(e =>
                e.muscle_groups.some(mg => ['Quads', 'Glutes', 'Hamstrings'].includes(mg))
            )
            expect(hasLegExercises).toBe(true)
        })

        it('should limit similar exercises to 5', () => {
            const store = useExerciseStore.getState()
            
            const similar = store.getSimilarExercises(mockBarbellBenchPress.id)
            
            expect(similar.length).toBeLessThanOrEqual(5)
        })

        it('should exclude the queried exercise', () => {
            const store = useExerciseStore.getState()
            
            const similar = store.getSimilarExercises(mockBarbellBenchPress.id)
            
            expect(similar).not.toContainEqual(mockBarbellBenchPress)
        })
    })

    describe('createCustomExercise', () => {
        it('should create and add exercise to store', async () => {
            mockDB.exercises.add.mockResolvedValueOnce(undefined)
            mockDB.addPendingSync.mockResolvedValueOnce(undefined)
            
            const store = useExerciseStore.getState()
            act(() => {
                store.exercises = []
                store.filteredExercises = []
            })
            
            const newExercise = await store.createCustomExercise('user-123', {
                name: 'Custom Push-up',
                muscle_groups: ['Chest']
            })
            
            expect(newExercise.name).toBe('Custom Push-up')
            expect(newExercise.is_custom).toBe(true)
        })
    })
})
