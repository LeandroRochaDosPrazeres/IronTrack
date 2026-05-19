# IronTrack Ultra - Maintenance & Improvement Requirements

## Project Overview
**IronTrack Ultra** is a Progressive Web App (PWA) for advanced fitness tracking built with:
- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **State Management**: Zustand with persistence
- **Database**: Dexie.js (IndexedDB) for offline-first + Supabase (PostgreSQL) backend
- **Build**: Vite with PWA plugin
- **Visualization**: Recharts for analytics

## Current State Analysis

### Strengths
- Well-structured architecture with clear separation of concerns (stores, pages, components, lib)
- Comprehensive database schema supporting: Programs, Templates, Exercises, WorkoutSessions, Analytics
- Offline-first implementation with syncing capabilities
- PWA setup with proper manifest and service workers
- TypeScript strict mode enabled with excellent type coverage

### Identified Issues

#### 1. Documentation Gaps
- README.md exists but is outdated and lacks internal architecture details
- No inline documentation/JSDoc comments in key modules
- Missing architecture guide for contributors
- No API documentation for stores and utilities
- No setup instructions for new developers

#### 2. Code Quality Issues
- Inconsistent error handling across store operations
- Missing type safety in some places (e.g., any types in trainingStore)
- No validation layer for user inputs
- Limited comments explaining complex business logic (timers, sync, plate calculator)
- Unused parameters in several functions

#### 3. Testing Gaps
- **CRITICAL**: Zero unit tests for any module
- No test fixtures or test utilities
- No test configuration (vitest/jest not installed)
- No integration tests for offline-sync workflow
- No E2E test setup

#### 4. Error Handling
- Minimal error boundaries in React components
- Silent failures in async operations (catch logs only)
- No user-facing error messages for sync failures
- No recovery mechanisms for failed operations

#### 5. Code Organization
- Exercise database (500+ items) needs organization improvements
- Store naming inconsistencies
- No clear patterns for async state management
- Component prop interfaces could be more detailed

## Objectives (Priority Order)

### Phase 1: Analysis & Documentation
1. **Map all files and modules** with dependency graph
2. **Update README.md** with complete architecture, setup, and contribution guide
3. **Add comprehensive JSDoc/comments** to key modules:
   - All store files (authStore, workoutStore, exerciseStore, trainingStore)
   - All lib files (db.ts, supabase.ts)
   - All component files missing documentation
   - All page files

### Phase 2: Code Improvements (No Logic Changes)
1. **Improve type safety**:
   - Remove `any` types and replace with proper interfaces
   - Add stricter union types where needed
   - Add JSDoc @param and @returns types

2. **Enhance error handling**:
   - Add try-catch with proper error logging
   - Add error boundary components
   - Add validation utilities

3. **Code quality**:
   - Fix ESLint issues (unused parameters)
   - Consistent naming conventions
   - Add helper constants for magic numbers/strings
   - Improve readability through better variable names

### Phase 3: Testing Infrastructure & Tests
1. **Setup testing framework** (Vitest recommended for Vite projects)
2. **Create test utilities and fixtures**
3. **Write unit tests** for all modules:
   - Stores (authStore, workoutStore, exerciseStore, trainingStore)
   - Utilities (db.ts, supabase.ts)
   - Components (RestTimer, PlateCalculator, etc.)
   - Data transformations

4. **Test coverage targets**:
   - Stores: 90%+ coverage
   - Utilities: 95%+ coverage
   - Complex components: 80%+ coverage

## Scope Constraints
- **DO NOT** modify business logic or features
- **DO NOT** change database schema or types (except adding JSDoc)
- **DO NOT** modify styling or UI behavior
- **ONLY** improve: documentation, type safety, error handling, test coverage
- Maintain backward compatibility with existing functionality

## Success Criteria
1. ✅ Comprehensive README covering architecture, setup, development workflow
2. ✅ All key modules have JSDoc comments with @param, @returns, clear explanations
3. ✅ Zero TypeScript type errors with `strict: true`
4. ✅ 85%+ test coverage for core modules
5. ✅ All tests pass without warnings
6. ✅ Code follows consistent patterns and conventions
7. ✅ Clear error messages for user-facing failures
8. ✅ Contribution guide with setup instructions

## Deliverables
1. Updated README.md with architecture section
2. JSDoc comments throughout codebase
3. Vitest configuration and test files
4. Test utilities and fixtures
5. Error handling improvements
6. Type improvements (removing any types)
7. Comprehensive PR with detailed change report
