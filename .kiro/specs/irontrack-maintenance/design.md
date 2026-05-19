# IronTrack Ultra - Design & Implementation Plan

## Architecture Overview

### Project Structure
```
src/
├── lib/              # Backend integration & database
│   ├── db.ts         # Dexie.js database initialization and sync queue
│   └── supabase.ts   # Supabase auth and client initialization
├── types/            # TypeScript type definitions
│   ├── database.ts   # Supabase schema and derived types
│   └── index.ts      # Type exports
├── stores/           # Zustand state management
│   ├── index.ts      # Store exports
│   ├── authStore.ts  # User authentication state
│   ├── workoutStore.ts # Programs, templates, exercise management
│   ├── exerciseStore.ts # Exercise library and filtering
│   └── trainingStore.ts # Active workout session management
├── components/       # React components organized by domain
│   ├── ui/           # Reusable UI components (Button, Card, Input, Modal, Icons)
│   ├── layout/       # Page layout (Layout, TabBar, Navigation)
│   ├── training/     # Training-specific (RestTimer, PlateCalculator, FloatingTimer)
│   └── analytics/    # Analytics visualization (MuscleHeatmap)
├── pages/            # Page components
│   ├── Home.tsx      # Dashboard with streak and recent workouts
│   ├── Workouts.tsx  # Program and template management
│   ├── ProgramDetail.tsx # Program detail view
│   ├── Training.tsx   # Active workout interface
│   ├── Analytics.tsx  # Analytics and heatmap
│   ├── Profile.tsx    # User profile and settings
│   └── index.ts      # Page exports
├── data/             # Static data
│   └── exercises.ts  # Exercise database (500+ exercises)
├── App.tsx           # Main app router and initialization
├── main.tsx          # React entry point
├── index.css         # Tailwind and global styles
└── vite-env.d.ts     # Vite environment types
```

### Data Flow Architecture
```
User Interaction
    ↓
React Components (pages, components)
    ↓
Zustand Stores (authStore, workoutStore, etc.)
    ↓
Database Layer (Dexie.js for local + sync queue)
    ↓
Supabase (PostgreSQL when online)
    ↓
Service Worker (PWA offline support)
```

### Key Architectural Decisions
1. **Offline-First**: All data persists locally in IndexedDB first
2. **Sync Queue**: Pending operations stored and synced when online
3. **Persistent Stores**: Zustand stores save to localStorage
4. **Type-Safe**: Strict TypeScript with full Supabase type inference
5. **Component Composition**: Small, focused components with clear props

## Data Model

### Core Tables (Supabase)
1. **profiles**: User profile information
2. **programs**: Workout programs (e.g., "Push/Pull/Legs")
3. **workout_templates**: Templates within a program (e.g., "Push Day A")
4. **exercises**: Exercise library (500+ built-in + user custom)
5. **template_exercises**: Link exercises to templates with configuration
6. **workout_sessions**: Individual workout sessions (started_at, finished_at)
7. **set_logs**: Individual set records (weight, reps, RPE, RIR)
8. **body_measurements**: Body tracking (weight, measurements)
9. **biofeedback_logs**: Recovery tracking (sleep, stress, energy)
10. **achievements**: User badges and milestones

### Key Types
- `SetType`: 'normal' | 'warmup' | 'dropset' | 'restpause' | 'cluster'
- `MuscleGroup`: 15 major muscle groups (chest, back, shoulders, etc.)
- `MovementPattern`: 10 fundamental patterns (horizontal_push, squat, etc.)

## Implementation Strategy

### Phase 1: Documentation & Analysis
**Deliverables:**
- Comprehensive architecture documentation
- Module dependency map
- Current code quality assessment

**Approach:**
- Read all source files and create architecture guide
- Document all exported functions and their purposes
- Map inter-module dependencies

### Phase 2: Code Documentation
**Deliverables:**
- JSDoc comments for all modules
- Inline comments for complex logic
- Updated README.md

**Files to document (in order):**
1. `src/lib/db.ts` - Database initialization and sync
2. `src/lib/supabase.ts` - Auth and client setup
3. `src/types/database.ts` - Type definitions (light comments only)
4. `src/stores/index.ts` - Store exports
5. `src/stores/authStore.ts` - Authentication state
6. `src/stores/workoutStore.ts` - Workout management
7. `src/stores/exerciseStore.ts` - Exercise management
8. `src/stores/trainingStore.ts` - Active session management
9. `src/components/**/*.tsx` - All components
10. `src/pages/**/*.tsx` - All pages

### Phase 3: Type Safety Improvements
**Target Issues:**
- Remove all `any` types
- Add explicit return types to all functions
- Add JSDoc @param and @returns
- Add stricter prop interfaces

**Files to improve:**
- `src/stores/trainingStore.ts` (addExerciseToWorkout has `any`)
- All component files (ensure strict prop validation)
- All utility functions in lib/

### Phase 4: Error Handling
**Improvements:**
- Add error boundaries for React components
- Improve error messages in store operations
- Add validation for user inputs
- Create error handling utilities

### Phase 5: Test Infrastructure
**Setup:**
1. Install Vitest and supporting libraries
2. Create test configuration
3. Create test utilities and fixtures
4. Add test scripts to package.json

**Test Coverage:**
- All store operations
- Key utility functions
- Complex component logic
- Data transformation functions

### Phase 6: Unit Tests
**Coverage by module:**
1. `__tests__/lib/db.test.ts` - Database operations
2. `__tests__/lib/supabase.test.ts` - Auth functions
3. `__tests__/stores/authStore.test.ts` - Auth state
4. `__tests__/stores/workoutStore.test.ts` - Workout CRUD
5. `__tests__/stores/exerciseStore.test.ts` - Exercise filtering
6. `__tests__/stores/trainingStore.test.ts` - Session management
7. `__tests__/components/**/*.test.tsx` - Components
8. `__tests__/utils/**/*.test.ts` - Utilities

## Quality Metrics

### Code Quality
- TypeScript strict mode: ✅ No errors
- ESLint: ✅ No warnings
- Test coverage: ✅ 85%+ for core modules
- Documentation: ✅ 100% of public APIs

### Testing
- Unit tests: All core modules
- Integration tests: Store interactions
- Component tests: User interactions
- Snapshot tests: UI consistency

## Standards & Conventions

### Naming Conventions
- **Components**: PascalCase (e.g., `RestTimer`, `PlateCalculator`)
- **Utilities**: camelCase (e.g., `generateId`, `formatTime`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `DEFAULT_REST_SECONDS`)
- **Types**: PascalCase (e.g., `WorkoutSession`, `SetLog`)

### File Organization
- Each component gets its own file
- Hooks and utilities grouped by domain
- Tests colocated in `__tests__/` directory matching src structure
- Types in dedicated `src/types/` directory

### Documentation Standards
- **Modules**: Header comment explaining purpose
- **Exports**: JSDoc @deprecated, @internal, @see tags
- **Functions**: @param, @returns, @throws
- **Complex logic**: Inline comments explaining why, not what
- **Components**: Props interface with JSDoc comments

### Error Handling Standards
- All async operations wrapped in try-catch
- Errors logged with context
- User-facing errors with clear messages
- Validation before operations

## Migration Path

### Branch Strategy
- Base: `main`
- Working: `improve/docs-tests-refactor`
- No breaking changes or feature additions
- All changes backward compatible

### Testing Strategy
1. **During development**: Run tests after each feature
2. **Before PR**: Full test suite passes, 85%+ coverage
3. **PR review**: Semantic review of changes
4. **Post-merge**: Monitor for any issues

### Rollback Plan
- All changes are non-breaking
- Documentation-only changes have zero risk
- Tests are additive (don't remove functionality)
- Worst case: Revert entire branch cleanly
