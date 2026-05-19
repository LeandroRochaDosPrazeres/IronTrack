# IronTrack Ultra - Maintenance Tasks

## Task Breakdown

### TASK-1: Environment Setup & Dependency Installation
**Type**: chore
**Dependencies**: None (first task)
**Estimated effort**: 30 minutes

**Description**:
Prepare the development environment, install testing dependencies (Vitest), and verify the baseline build/test setup works.

**Steps**:
1. Verify Node.js version and npm installation
2. Install Vitest and test utilities: `npm install --save-dev vitest @vitest/ui @testing-library/react @testing-library/user-event jsdom`
3. Create `vitest.config.ts` with React and jsdom configuration
4. Add test scripts to `package.json`:
   - `"test": "vitest"`
   - `"test:ui": "vitest --ui"`
   - `"test:coverage": "vitest --coverage"`
5. Create `__tests__/` directory structure mirroring `src/`
6. Run `npm run build` to verify baseline builds successfully
7. Verify TypeScript compilation has no errors: `npx tsc --noEmit`

**Acceptance Criteria**:
- Vitest runs successfully with `npm test`
- Test UI available at `npm run test:ui`
- No TypeScript errors in baseline
- Build completes without errors
- All dependencies in package.json

**Verification**:
```bash
npm install
npm run build
npm test -- --help  # Verify vitest works
npx tsc --noEmit    # No TS errors
```

---

### TASK-2: Documentation - Core Libraries (lib/) & Types
**Type**: docs
**Dependencies**: TASK-1
**Estimated effort**: 45 minutes

**Description**:
Add comprehensive JSDoc comments and inline documentation to core library files and type definitions.

**Steps**:

1. **Document `src/lib/db.ts`**:
   - Add module-level comment explaining offline-first architecture
   - Add JSDoc to `IronTrackDB` class constructor
   - Document all table definitions
   - Add JSDoc to `addPendingSync()`, `getPendingSync()`, `clearPendingSync()`
   - Document sync queue concept

2. **Document `src/lib/supabase.ts`**:
   - Add module-level comment for Supabase initialization
   - Document environment variable requirements
   - Add JSDoc to all exported functions: `signUpWithEmail`, `signInWithEmail`, `signOut`, `getCurrentUser`, `onAuthStateChange`
   - Explain auth persistence strategy
   - Document type inference from Database type

3. **Document `src/types/database.ts`**:
   - Add module header explaining Supabase schema
   - Light JSDoc on Database interface (complex type)
   - Document helper types: `SetType`, `MuscleGroup`, `MovementPattern`
   - Explain extended types with relations (e.g., `WorkoutSessionWithLogs`)
   - Clarify which types are database rows vs business models

4. **Document `src/types/index.ts`**:
   - Add comment explaining re-exports

**Acceptance Criteria**:
- All public functions have @param, @returns, @throws JSDoc
- Complex types have explanatory comments
- Module purposes clear from header comments
- No "undocumented" warnings from IDE

**Verification**:
- Run `npm run build` - no TS errors
- Check all files have JSDoc comments visible in IDE
- Test JSDoc rendering with intellisense

---

### TASK-3: Documentation - State Management (stores/)
**Type**: docs
**Dependencies**: TASK-1, TASK-2
**Estimated effort**: 60 minutes

**Description**:
Add comprehensive JSDoc comments to all Zustand stores explaining state structure, actions, and usage patterns.

**Steps**:

1. **Document `src/stores/index.ts`**:
   - Add comment explaining store exports and naming convention

2. **Document `src/stores/authStore.ts`**:
   - Add module header explaining authentication state management
   - JSDoc for `AuthState` interface with @property comments
   - JSDoc for each state action: `setUser`, `setLoading`, `logout`
   - Explain persistence strategy and localStorage key
   - Document Supabase user integration

3. **Document `src/stores/workoutStore.ts`**:
   - Add module header explaining 3-level hierarchy (Program > Template > Exercise)
   - JSDoc for `WorkoutState` interface
   - Document section comments for each action group:
     - Program CRUD operations
     - Template CRUD operations
     - Template Exercise CRUD operations
     - Reordering operations
   - Explain syncing mechanism for each operation
   - Document error handling

4. **Document `src/stores/exerciseStore.ts`**:
   - Add module header explaining exercise library and filtering
   - JSDoc for `ExerciseState` interface
   - Document filtering pipeline (search, muscle groups, equipment)
   - Explain custom exercise creation flow
   - Document similarity matching algorithm
   - JSDoc for helper methods: `getExerciseById`, `getSimilarExercises`

5. **Document `src/stores/trainingStore.ts`**:
   - Add module header explaining active session management
   - JSDoc for `ActiveSet` interface
   - JSDoc for `TrainingState` interface
   - Document session lifecycle: start -> exercise navigation -> set completion -> end
   - Explain set completion flow (haptic feedback, timer trigger)
   - Document auto-fill mechanism for previous workout data
   - Explain persistence strategy for recovery
   - Clarify rest timer state management
   - Document set modification operations

**Acceptance Criteria**:
- All store interfaces documented
- All actions have @param and @returns
- State properties have purpose comments
- Workflow explanations clear in module headers
- No TS errors

**Verification**:
```bash
npm run build
# Manually inspect IDE intellisense for store functions
```

---

### TASK-4: Documentation - Components & Pages
**Type**: docs
**Dependencies**: TASK-1, TASK-2, TASK-3
**Estimated effort**: 90 minutes

**Description**:
Add JSDoc comments and prop documentation to all React components and page components.

**Steps**:

1. **Document UI Components** (`src/components/ui/`):
   - `Button.tsx`: Document ButtonProps interface with variant/size options
   - `Card.tsx`: Document card structure and props
   - `Input.tsx`: Document input variants and accessibility
   - `Modal.tsx`: Document modal props and usage pattern
   - `Icons.tsx`: Document available icons and sizing
   - `index.ts`: Document exports

2. **Document Layout Components** (`src/components/layout/`):
   - `Layout.tsx`: Document page wrapper and safe area handling
   - `TabBar.tsx`: Document navigation tabs and active state
   - `index.ts`: Document exports

3. **Document Training Components** (`src/components/training/`):
   - `RestTimer.tsx`: 
     - Document timer visual feedback (circular progress)
     - Explain haptic vibration trigger
     - Document audio playback logic
     - Explain minimize/skip functionality
   - `PlateCalculator.tsx`: 
     - Document weight calculation algorithm
     - Explain available plate configurations
     - Document input validation
   - `FloatingTimer.tsx`:
     - Document floating bubble UI
     - Explain minimization behavior
   - `index.ts`: Document exports

4. **Document Analytics Components** (`src/components/analytics/`):
   - `MuscleHeatmap.tsx`:
     - Document heatmap visualization
     - Explain muscle group color coding
     - Document recovery calculation logic

5. **Document Pages** (`src/pages/`):
   - `Home.tsx`: Document dashboard, streaks, recent workouts
   - `Workouts.tsx`: Document program/template management interface
   - `ProgramDetail.tsx`: Document template editing interface
   - `Training.tsx`: Document active workout interface
   - `Analytics.tsx`: Document analytics dashboard
   - `Profile.tsx`: Document user profile page
   - `index.ts`: Document page exports

6. **Document App Router** (`src/App.tsx`):
   - Explain route structure
   - Document initialization flows (auth, exercises)
   - Document PWA setup

**Acceptance Criteria**:
- All component props interfaces documented
- All complex logic has inline comments
- No TypeScript errors
- IDE intellisense shows documentation

**Verification**:
```bash
npm run build
# Hover over component props in IDE - should show JSDoc
```

---

### TASK-5: Type Safety Improvements
**Type**: refactor
**Dependencies**: TASK-1, TASK-4
**Estimated effort**: 45 minutes

**Description**:
Remove `any` types, add explicit return types, and improve type safety throughout the codebase.

**Steps**:

1. **Fix `src/stores/trainingStore.ts`**:
   - Replace `any` in `addExerciseToWorkout` parameter
   - Create proper `Exercise` type for the parameter
   - Add explicit return types to all functions
   - Add JSDoc @param with proper types

2. **Fix all Component Props**:
   - Review all `.tsx` files
   - Ensure all component functions have return type `React.FC<PropsInterface>`
   - Remove implicit any in event handlers
   - Add explicit types to callback parameters

3. **Fix Utility Functions**:
   - Add explicit return types to all exported functions in `lib/`
   - Add explicit parameter types (no implicit any)
   - Add JSDoc @param and @returns with proper types

4. **Verify TypeScript Strict Mode**:
   - Run `npx tsc --noEmit`
   - Ensure no errors or warnings
   - Check tsconfig.json has `strict: true`

**Acceptance Criteria**:
- Zero TypeScript errors with `--strict` flag
- All public functions have explicit types
- No `any` types except where genuinely unavoidable
- `npx tsc --noEmit` passes without warnings

**Verification**:
```bash
npx tsc --noEmit
npm run build
```

---

### TASK-6: Error Handling & Validation
**Type**: refactor
**Dependencies**: TASK-1, TASK-5
**Estimated effort**: 60 minutes

**Description**:
Improve error handling in stores and add validation utilities. Do NOT change business logic, only add safety.

**Steps**:

1. **Create `src/utils/validation.ts`**:
   - Add validation utilities: `validateEmail`, `validatePassword`, `validateNumber`
   - Add type guards for key types
   - Add error codes and messages

2. **Create `src/utils/errors.ts`**:
   - Define custom error classes: `ValidationError`, `SyncError`, `DatabaseError`
   - Add error context logging utility
   - Add error recovery suggestions

3. **Enhance Error Handling in Stores**:
   - Add try-catch with proper error logging in all async operations
   - Add validation before store operations
   - Add meaningful error messages
   - Document error scenarios in JSDoc

4. **Create React Error Boundary** (`src/components/ErrorBoundary.tsx`):
   - Catch React component errors
   - Display user-friendly error message
   - Add recovery button
   - Log errors for debugging

5. **Update App.tsx**:
   - Wrap app with ErrorBoundary
   - Add error logging on initialization

**Acceptance Criteria**:
- All store operations have error handling
- Validation utilities exist and are used
- Error messages are user-friendly
- ErrorBoundary catches component errors
- No unhandled promise rejections

**Verification**:
- Test with intentionally invalid inputs
- Check console for proper error logging
- Verify error messages display

---

### TASK-7: Test Configuration & Utilities
**Type**: chore
**Dependencies**: TASK-1
**Estimated effort**: 45 minutes

**Description**:
Create Vitest configuration, test utilities, fixtures, and mock factories.

**Steps**:

1. **Create `vitest.config.ts`**:
   - Configure jsdom environment
   - Set up React plugin
   - Configure test match patterns
   - Set up coverage configuration
   - Add alias resolution matching vite.config.ts

2. **Create `__tests__/setup.ts`**:
   - Setup test environment
   - Configure global test utilities
   - Add custom matchers if needed

3. **Create `__tests__/mocks/`** directory with:
   - `supabase.mock.ts` - Mock Supabase client
   - `db.mock.ts` - Mock Dexie database
   - `handlers.ts` - MSW handlers if needed

4. **Create `__tests__/fixtures/`** directory with:
   - `auth.fixtures.ts` - Mock user data
   - `workout.fixtures.ts` - Mock programs, templates, sessions
   - `exercise.fixtures.ts` - Mock exercises
   - `training.fixtures.ts` - Mock active session data

5. **Create `__tests__/utils/`** directory with:
   - `test-utils.tsx` - React Testing Library utils with store provider
   - `factories.ts` - Data factories for creating test objects
   - `matchers.ts` - Custom test matchers

**Acceptance Criteria**:
- Vitest configuration complete
- Mocks provide proper isolation
- Fixtures cover all data types
- Test utilities simplify test writing
- Setup runs without errors

**Verification**:
```bash
npm test -- --run  # Should complete successfully
npm run test:coverage  # Should generate coverage report
```

---

### TASK-8: Unit Tests - Libraries (lib/)
**Type**: test
**Dependencies**: TASK-7
**Estimated effort**: 45 minutes

**Description**:
Write unit tests for database and Supabase utilities.

**Steps**:

1. **Create `__tests__/lib/db.test.ts`**:
   - Test database initialization
   - Test `addPendingSync` operation
   - Test `getPendingSync` retrieval
   - Test `clearPendingSync` deletion
   - Test table creation
   - Test UUID generation

2. **Create `__tests__/lib/supabase.test.ts`**:
   - Test client initialization with environment variables
   - Test `signUpWithEmail` (success and error cases)
   - Test `signInWithEmail` (success and error cases)
   - Test `signOut` (success and error cases)
   - Test `getCurrentUser` edge cases
   - Test auth state change listener

**Acceptance Criteria**:
- All functions have passing tests
- Tests cover happy path and error cases
- Mocks properly isolate dependencies
- 90%+ coverage for both files

**Verification**:
```bash
npm test -- __tests__/lib/
npm run test:coverage -- __tests__/lib/
```

---

### TASK-9: Unit Tests - Stores (stores/)
**Type**: test
**Dependencies**: TASK-7, TASK-8
**Estimated effort**: 120 minutes

**Description**:
Write comprehensive unit tests for all Zustand stores.

**Steps**:

1. **Create `__tests__/stores/authStore.test.ts`**:
   - Test `setUser` updates state correctly
   - Test `setLoading` updates loading state
   - Test `logout` clears auth state
   - Test persistence to localStorage
   - Test initial state loading

2. **Create `__tests__/stores/workoutStore.test.ts`**:
   - Test `createProgram` with sync queue
   - Test `loadPrograms` from database
   - Test `updateProgram` updates state and syncing
   - Test `deleteProgram` cascades to templates
   - Test `createTemplate` with ordering
   - Test `addExerciseToTemplate` with defaults
   - Test `reorderTemplates` maintains consistency
   - Test template exercise CRUD operations

3. **Create `__tests__/stores/exerciseStore.test.ts`**:
   - Test `loadExercises` populates store
   - Test search filtering by name
   - Test muscle group filtering
   - Test equipment filtering
   - Test combined filters
   - Test `createCustomExercise`
   - Test `getSimilarExercises` matching logic
   - Test `getExerciseById` lookup

4. **Create `__tests__/stores/trainingStore.test.ts`**:
   - Test `startWorkout` initializes session
   - Test `setCurrentExerciseIndex` navigation
   - Test `updateSet` updates set data
   - Test `completeSet` marks set complete and triggers timer
   - Test `endWorkout` calculates total volume
   - Test `addExerciseToWorkout` adds on-the-fly
   - Test rest timer logic
   - Test auto-fill from previous workout
   - Test session persistence

**Acceptance Criteria**:
- All store functions have tests
- Tests cover state changes
- Tests verify side effects (DB ops, syncing)
- 90%+ coverage for all stores
- No flaky tests

**Verification**:
```bash
npm test -- __tests__/stores/
npm run test:coverage -- __tests__/stores/  # Should be 90%+
```

---

### TASK-10: Unit Tests - Components
**Type**: test
**Dependencies**: TASK-7, TASK-8, TASK-9
**Estimated effort**: 90 minutes

**Description**:
Write unit tests for key React components focusing on user interactions and state management.

**Steps**:

1. **Create `__tests__/components/training/RestTimer.test.tsx`**:
   - Test timer initialization with duration
   - Test timer countdown
   - Test haptic vibration on completion
   - Test audio playback completion
   - Test skip functionality
   - Test minimize functionality
   - Test display formatting

2. **Create `__tests__/components/training/PlateCalculator.test.tsx`**:
   - Test plate weight calculations
   - Test symmetrical plate loading
   - Test edge cases (odd weights, max weight)
   - Test input validation
   - Test display formatting

3. **Create `__tests__/components/ui/Button.test.tsx`**:
   - Test variant rendering
   - Test size variants
   - Test loading state
   - Test disabled state
   - Test click handler

4. **Create `__tests__/components/ui/Modal.test.tsx`**:
   - Test modal visibility
   - Test close functionality
   - Test backdrop click handling

5. **Create `__tests__/components/analytics/MuscleHeatmap.test.tsx`**:
   - Test heatmap renders for all muscle groups
   - Test color intensity based on fatigue
   - Test legend display

**Acceptance Criteria**:
- All component interactions tested
- User events trigger correct handlers
- State changes reflect in UI
- 80%+ coverage for tested components
- Tests don't mock all dependencies (use real logic where sensible)

**Verification**:
```bash
npm test -- __tests__/components/
npm run test:coverage -- __tests__/components/
```

---

### TASK-11: Update README.md
**Type**: docs
**Dependencies**: TASK-2, TASK-3, TASK-4
**Estimated effort**: 60 minutes

**Description**:
Completely rewrite README.md with comprehensive architecture, setup, and development guide.

**Steps**:

1. **Keep existing sections** (if valuable):
   - Overview and differentials
   - Detailed features
   - User guide

2. **Add new sections**:
   - **Architecture**: System design, component structure, data flow diagram
   - **Tech Stack**: Detailed framework/library choices with versions
   - **Project Structure**: File organization with descriptions
   - **Getting Started**: Step-by-step setup for new developers
   - **Development Workflow**: How to run locally, hot reload, debugging
   - **Testing**: How to run tests, write new tests
   - **Database**: Schema overview, migration strategy
   - **Authentication**: How auth works, token handling
   - **Offline-First Architecture**: How sync works, conflict resolution
   - **PWA Setup**: Service worker configuration, installation
   - **Contributing**: Code standards, PR process, testing requirements
   - **Building & Deployment**: Build command, deployment to Vercel
   - **Troubleshooting**: Common issues and solutions

3. **Add architecture diagram** (ASCII or reference to Miro/Figma):
   - Show component hierarchy
   - Show store interactions
   - Show data flow

4. **Add code examples**:
   - How to create a store
   - How to add a page
   - How to write a component
   - How to write a test

**Acceptance Criteria**:
- README covers all major aspects
- New developers can set up from README alone
- Architecture is clear
- Examples are practical and working
- Links to further documentation

**Verification**:
- Fresh clone and follow README - should work
- Check all code examples are valid
- Verify all links work

---

### TASK-12: Integration & Final Verification
**Type**: chore
**Dependencies**: TASK-11
**Estimated effort**: 30 minutes

**Description**:
Run final verification that all tests pass, build succeeds, and code quality is maintained.

**Steps**:

1. **Run full test suite**:
   ```bash
   npm test -- --run
   npm run test:coverage
   ```

2. **Verify build**:
   ```bash
   npm run build
   ```

3. **Check TypeScript**:
   ```bash
   npx tsc --noEmit
   ```

4. **Verify code quality**:
   - Check for any remaining TODO comments
   - Verify JSDoc coverage
   - Check for unused imports

5. **Create summary report**:
   - Count files changed
   - List documentation improvements
   - Report test coverage metrics
   - Report build time

**Acceptance Criteria**:
- All tests pass
- Build succeeds
- No TypeScript errors
- 85%+ test coverage for core modules
- No console warnings

**Verification**:
```bash
npm run build
npm test -- --run
npm run test:coverage
```

---

## Task Dependencies Graph

```
TASK-1 (Setup)
  ├─> TASK-2 (Docs: lib)
  │     └─> TASK-3 (Docs: stores)
  │           └─> TASK-4 (Docs: components)
  │                 └─> TASK-5 (Types)
  │                       └─> TASK-6 (Error Handling)
  │                             └─> TASK-12 (Verification)
  ├─> TASK-7 (Test Utilities)
  │     └─> TASK-8 (Tests: lib)
  │           └─> TASK-9 (Tests: stores)
  │                 └─> TASK-10 (Tests: components)
  │                       └─> TASK-12 (Verification)
  └─> TASK-11 (Update README)
        └─> TASK-12 (Verification)
```

## Sequential Execution Order

For parallel execution where possible:

**Phase 1 - Setup & Docs:**
1. TASK-1 (Setup) - 30 min
2. TASK-2, TASK-7 parallel (Docs: lib, Test utils) - 45 min
3. TASK-3 (Docs: stores) - 60 min
4. TASK-4 (Docs: components) - 90 min

**Phase 2 - Code Quality:**
5. TASK-5 (Type safety) - 45 min
6. TASK-6 (Error handling) - 60 min

**Phase 3 - Testing:**
7. TASK-8 (Tests: lib) - 45 min
8. TASK-9 (Tests: stores) - 120 min
9. TASK-10 (Tests: components) - 90 min

**Phase 4 - Documentation:**
10. TASK-11 (Update README) - 60 min

**Phase 5 - Verification:**
11. TASK-12 (Final verification) - 30 min

**Total: ~675 minutes (11.25 hours) of focused work**

## Success Metrics

- ✅ All 12 tasks completed
- ✅ 85%+ test coverage for core modules
- ✅ Zero TypeScript errors in strict mode
- ✅ All tests pass
- ✅ Build succeeds with no warnings
- ✅ README comprehensive and up-to-date
- ✅ All public APIs documented with JSDoc
- ✅ Error handling consistent throughout
- ✅ Code follows established conventions
- ✅ PR ready for review with detailed description
