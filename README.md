# IronTrack Ultra - Progressive Web App for Workout Tracking

**IronTrack Ultra** is a high-performance strength training tracking application built as a Progressive Web App (PWA). It features offline-first architecture, real-time workout sessions with smart timers, and comprehensive analytics powered by a modern tech stack.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Getting Started](#getting-started)
5. [Development Workflow](#development-workflow)
6. [Database Schema](#database-schema)
7. [Authentication](#authentication)
8. [Offline-First Architecture](#offline-first-architecture)
9. [PWA Setup](#pwa-setup)
10. [Common Tasks](#common-tasks)
11. [Testing](#testing)
12. [Contributing](#contributing)
13. [Deployment](#deployment)
14. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

### High-Level Data Flow

```
┌─────────────────┐
│  React Component│
└────────┬────────┘
         │
         ↓
┌─────────────────────────────┐
│  Zustand Store              │
│  (useWorkoutStore, etc.)    │
└────────┬────────┬───────────┘
         │        │
    ┌────↓┐   ┌───↓──────┐
    │ UI  │   │ Business │
    │     │   │ Logic    │
    └─────┘   └───┬──────┘
               ┌──↓──────────────┐
               │ IndexedDB (Local)│  ◄─── Always writable
               │ (Dexie.js)       │
               └──┬──────────────┘
                  │
         ┌────────↓────────┐
         │ Pending Sync    │
         │ Queue           │
         └────────┬────────┘
                  │
         ┌────────↓────────────┐
         │ Supabase Backend    │  ◄─── Async sync
         │ (PostgreSQL + Auth) │
         └─────────────────────┘
```

### Key Architectural Principles

**Offline-First**: All data is written to local IndexedDB first, making the app responsive even without network. Syncing to Supabase happens asynchronously in the background.

**3-Level Hierarchy**: Workouts are organized as Programs > Templates > Exercises. This structure allows flexible training plans while maintaining clarity.

**State Persistence**: Zustand stores use the persist middleware to automatically save state to localStorage. Sessions survive browser reloads.

**Type Safety**: Full TypeScript with strict mode. Database types are generated from Supabase schema, ensuring runtime data safety.

---

## Tech Stack

### Frontend Frameworks
- **React 18**: Component-based UI with hooks
- **TypeScript**: Type-safe code with strict compiler options
- **Vite**: Lightning-fast dev server and build tool

### State Management
- **Zustand**: Lightweight, simple store management with built-in persistence middleware

### Local Storage
- **Dexie.js**: IndexedDB wrapper for offline-first data persistence
- **IndexedDB**: Browser-native database for offline data storage

### Backend & Authentication
- **Supabase**: PostgreSQL + Auth + Real-time API
- **@supabase/supabase-js**: Official TypeScript client with type safety

### UI & Styling
- **CSS Grid/Flexbox**: Responsive layouts without framework bloat
- **CSS Variables**: Theme-based colors for easy customization

### Analytics & Visualization
- **Recharts**: React charting library for muscle heat maps and volume trends

### Testing & Build
- **Vitest**: Fast unit test runner compatible with React Testing Library
- **Testing Library**: Accessible component testing
- **Vite PWA Plugin**: Service worker generation and asset caching

---

## Project Structure

```
src/
├── lib/
│   ├── db.ts              # Dexie database setup and pending sync queue
│   └── supabase.ts        # Supabase client initialization and auth helpers
│
├── types/
│   ├── database.ts        # Complete Supabase schema types (auto-generated)
│   └── index.ts           # Re-exports for convenient importing
│
├── stores/
│   ├── authStore.ts       # User authentication state
│   ├── workoutStore.ts    # Programs, templates, and workout CRUD
│   ├── exerciseStore.ts   # Exercise library with filtering
│   ├── trainingStore.ts   # Active workout session state
│   └── index.ts           # Store exports
│
├── components/
│   ├── layout/
│   │   ├── Layout.tsx     # Main app wrapper with tab bar
│   │   ├── TabBar.tsx     # Bottom navigation
│   │   └── index.ts
│   │
│   ├── training/
│   │   ├── RestTimer.tsx       # Between-set rest timer
│   │   ├── PlateCalculator.tsx # Barbell plate loading calculator
│   │   ├── FloatingTimer.tsx   # Minimized timer button
│   │   └── index.ts
│   │
│   ├── ui/                # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Icons.tsx      # SVG icon components
│   │   └── index.ts
│   │
│   └── analytics/
│       ├── MuscleHeatmap.tsx
│       └── ...
│
├── pages/
│   ├── Home.tsx           # Dashboard/home page
│   ├── Workouts.tsx       # Programs and templates list
│   ├── ProgramDetail.tsx  # Edit program and templates
│   ├── Training.tsx       # Active workout UI (fullscreen)
│   ├── Analytics.tsx      # Charts and stats
│   ├── Profile.tsx        # User profile and settings
│   └── index.ts
│
├── data/
│   └── exercises.ts       # Built-in exercise library
│
├── __tests__/             # Test files (mirrors src structure)
│   ├── components/
│   ├── stores/
│   ├── lib/
│   └── utils/
│
├── App.tsx                # Root component and routing
├── main.tsx               # React DOM render entry point
└── index.css              # Global styles and CSS variables
```

---

## Getting Started

### Prerequisites
- Node.js 16+ and npm
- Git
- A Supabase account (for backend, optional for local dev)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/irontrack.git
   cd irontrack
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anonymous-key
   ```
   
   Get these from your Supabase project settings (Settings > API).
   
   **Note**: These are public keys and safe to commit. Never put the service role key here.

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   
   Open http://localhost:5173 in your browser.

### Optional: Supabase Setup

To enable cloud sync and authentication:

1. Create a free Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL migrations (see Supabase schema in `DEPLOY.md`)
3. Copy API keys to `.env`
4. Users can now sign up and sync workouts to the cloud

---

## Development Workflow

### Running the Development Server

```bash
npm run dev
```

Vite will start a dev server on `http://localhost:5173` with hot module replacement. Changes to React components are reflected instantly.

### Building for Production

```bash
npm run build
```

This runs TypeScript type checking (`tsc`), then builds with Vite:
- Bundles and minifies code
- Generates source maps for debugging
- Creates a service worker for offline PWA support
- Output goes to `dist/` directory

**Before deploying**, always run build and test locally to catch any issues.

### Type Checking

```bash
npx tsc --noEmit
```

Checks TypeScript without emitting files. Run this before committing to catch type errors.

### Running Tests

```bash
npm test                 # Run all tests once
npm test -- --watch     # Run tests in watch mode
npm test:ui             # Run tests with interactive UI
npm test:coverage       # Generate coverage report
```

---

## Database Schema

### Tables Overview

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| **profiles** | User profile data | id, name, avatar_url |
| **programs** | Training programs (PPL, Upper/Lower, etc.) | id, user_id, name, is_active |
| **workout_templates** | Workout plans (Push Day, Leg Day, etc.) | id, program_id, name, day_of_week |
| **exercises** | Exercise library (built-in + custom) | id, user_id, name, muscle_groups, equipment |
| **template_exercises** | Exercises in a template with config | id, template_id, exercise_id, target_sets, target_reps |
| **workout_sessions** | Completed or active workouts | id, user_id, started_at, finished_at, total_volume |
| **set_logs** | Individual set records (weight, reps, RPE) | id, session_id, exercise_id, weight, reps, rpe |
| **body_measurements** | Weight, body fat, circumferences | id, user_id, date, weight, chest, waist, etc. |
| **biofeedback_logs** | Sleep, stress, energy tracking | id, user_id, date, sleep_quality, stress_level |
| **achievements** | Badges and milestones | id, user_id, badge_type, unlocked_at |

### Type Definitions

All types are defined in `src/types/database.ts` with full JSDoc documentation. Key types:

- `Program`, `WorkoutTemplate`, `Exercise`: Main entities
- `TemplateExercise`: Links exercises to templates with configuration
- `WorkoutSession`, `SetLog`: Workout execution and logging
- `SetType`, `MuscleGroup`, `MovementPattern`: Enums for classification

---

## Authentication

### Sign Up Flow

```typescript
import { signUpWithEmail } from '@/lib/supabase'

const { data, error } = await signUpWithEmail(
  'user@example.com',
  'password123',
  'John Doe',
  '28'
)

if (error) {
  console.error('Signup failed:', error.message)
} else {
  // User created, check email for confirmation link
}
```

### Sign In Flow

```typescript
import { signInWithEmail, getCurrentUser } from '@/lib/supabase'

const { data, error } = await signInWithEmail('user@example.com', 'password123')

if (data.session) {
  // User authenticated, session stored in localStorage
  const user = await getCurrentUser() // Verify session
}
```

### Listening for Auth Changes

```typescript
import { onAuthStateChange } from '@/lib/supabase'

const unsubscribe = onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN') {
    console.log('User signed in:', session?.user.email)
  } else if (event === 'SIGNED_OUT') {
    console.log('User signed out')
  }
})

// Later, stop listening:
unsubscribe()
```

### Session Persistence

Sessions are automatically persisted to localStorage via Supabase's `persistSession` option. Users remain logged in after browser reloads until they explicitly sign out or the refresh token expires (default: 1 week).

---

## Offline-First Architecture

### How It Works

1. **User Action** (e.g., "Complete Set"):
   - Data is written to IndexedDB immediately (synchronous)
   - Zustand state is updated for instant UI feedback
   - A pending sync operation is queued

2. **Pending Sync Queue**:
   - Each operation (create/update/delete) is recorded with a timestamp
   - Queue is persisted in IndexedDB and survives app restarts
   - Operations are processed in order (FIFO) to maintain consistency

3. **Cloud Synchronization** (when connected):
   - Syncing service reads pending queue
   - Sends each operation to Supabase
   - Marks synced records with `synced: true` flag
   - Clears completed operations from pending queue

4. **Conflict Resolution**:
   - Last-write-wins: If device goes offline for hours, cloud data may be newer
   - Set `synced: false` on all records to force a full re-sync on reconnection
   - Or implement server-side conflict resolution (not yet implemented)

### Example: Creating a Workout

```typescript
import { useWorkoutStore } from '@/stores'

const { createProgram } = useWorkoutStore()

// This immediately:
// 1. Inserts to IndexedDB
// 2. Queues for Supabase sync
// 3. Updates Zustand state
const program = await createProgram(userId, 'PPL', 'Push Pull Legs')

// UI updates immediately, even if offline
// When connection returns, sync happens automatically
```

### Syncing Strategy (Future Implementation)

The sync queue is ready for a background sync service:

```typescript
// Pseudo-code for sync service
async function syncPendingChanges() {
  const pending = await db.getPendingSync()
  
  for (const op of pending) {
    try {
      // Send to Supabase (create, update, or delete)
      await syncToSupabase(op)
      // Remove from queue after success
      await db.clearPendingSync([op.id])
    } catch (error) {
      // Retry logic here
      console.error('Sync failed:', error)
      break  // Stop processing to maintain order
    }
  }
}

// Run periodically or on connection restore
navigator.onLine ? syncPendingChanges() : null
```

---

## PWA Setup

### Installation on iOS

1. Open the app in **Safari** (not Chrome)
2. Tap the **Share** button (square with arrow)
3. Select **"Add to Home Screen"**
4. Choose a name and tap **"Add"**
5. App appears as an icon on home screen and launches fullscreen

### Installation on Android

1. Open the app in **Chrome** (or Firefox)
2. Tap the **3-dot menu** (top right)
3. Select **"Install app"** (or **"Add to Home Screen"**)
4. Confirm the prompt
5. App appears as an icon on home screen

### What PWA Enables

- **Offline Support**: Service worker caches app shell and assets
- **App-Like Feel**: Launches fullscreen without browser chrome
- **Installation**: One-click install to home screen
- **Push Notifications**: (future feature)
- **Background Sync**: (future feature for auto-sync)

### Service Worker

Generated automatically by Vite PWA plugin during build. Configured in `vite.config.ts`:

```typescript
PWA({
  strategies: 'injectManifest',  // Custom service worker
  workbox: {
    runtimeCaching: [
      // Cache API responses for offline support
      {
        urlPattern: /^https:\/\/.*\.supabase\.co/,
        handler: 'NetworkFirst',  // Try network, fall back to cache
        options: { cacheName: 'supabase-cache' }
      }
    ]
  }
})
```

---

## Common Tasks

### Creating a New Store

Zustand stores follow a pattern:

```typescript
// src/stores/myStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * MyState - State interface with full JSDoc.
 * @property {string} name - Description of property
 */
interface MyState {
  data: any[]
  setData: (data: any[]) => void
}

/**
 * useMyStore - Example store with persistence.
 * Persisted to localStorage under 'my-store' key.
 */
export const useMyStore = create<MyState>()(
  persist(
    (set, get) => ({
      data: [],
      setData: (newData) => set({ data: newData })
    }),
    { name: 'my-store' }
  )
)
```

Then export from `src/stores/index.ts`:

```typescript
export { useMyStore } from './myStore'
```

### Adding a New Page

1. Create component in `src/pages/MyPage.tsx`:

```typescript
/**
 * MyPage - Page description.
 */
export const MyPage: React.FC = () => {
  return (
    <div className="page">
      <h1>My Page</h1>
    </div>
  )
}
```

2. Export from `src/pages/index.ts`:

```typescript
export { MyPage } from './MyPage'
```

3. Add route in `src/App.tsx`:

```typescript
<Route path="/mypage" element={<MyPage />} />
```

### Adding a New Component

1. Create component with JSDoc and proper props interface:

```typescript
/**
 * MyComponent - Component description and usage examples.
 * 
 * @example
 * <MyComponent title="Test" onClick={() => console.log('clicked')} />
 */
interface MyComponentProps {
  /** Component title */
  title: string
  /** Click handler */
  onClick: () => void
}

export const MyComponent: React.FC<MyComponentProps> = ({ title, onClick }) => {
  return <button onClick={onClick}>{title}</button>
}
```

2. Export from component folder's `index.ts` if creating a new category.

### Writing a Test

Vitest test structure:

```typescript
// src/__tests__/stores/myStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useMyStore } from '@/stores/myStore'

describe('useMyStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    const store = useMyStore.getState()
    store.reset?.()
  })

  it('should set data', () => {
    const store = useMyStore.getState()
    const testData = [{ id: 1, name: 'Test' }]
    
    store.setData(testData)
    
    expect(store.data).toEqual(testData)
  })
})
```

Run with:

```bash
npm test -- myStore.test.ts
```

---

## Testing

### Test Structure

Tests mirror the `src/` directory structure:

```
src/__tests__/
├── components/  # Component tests
├── stores/      # Store tests
├── lib/         # Utility and lib tests
├── pages/       # Page tests
└── utils/       # Helper function tests
```

### Running Tests

```bash
npm test                          # Run all tests once
npm test -- --watch              # Re-run on file changes
npm test:ui                       # Interactive UI
npm test:coverage                 # Generate coverage report
npm test -- src/__tests__/stores  # Run specific folder
npm test -- myStore.test.ts       # Run specific file
```

### Test Coverage Goals

- **Core Modules**: 85%+ (stores, lib, utilities)
- **Components**: 70%+ (focused on logic, not snapshots)
- **Pages**: 50%+ (integration tests, not unit tests)

Check coverage:

```bash
npm test:coverage
```

Coverage reports are generated in `coverage/` directory.

### Testing Best Practices

- **Arrange-Act-Assert**: Clear test structure
- **Mock External Services**: Don't test Supabase in unit tests
- **Use Test Fixtures**: Create reusable test data
- **Test Behavior**: Not implementation details

---

## Contributing

### Code Standards

1. **TypeScript**: All code must be valid TypeScript with strict mode
2. **JSDoc**: All public functions and exports must have JSDoc comments
3. **Naming**: Use clear, descriptive names (no abbreviations except well-known ones)
4. **Formatting**: Use Prettier (auto-format on save if configured)

### Pull Request Process

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make changes following code standards
3. Write/update tests for new functionality
4. Run `npm run build` and `npm test` to verify no regressions
5. Commit with descriptive messages: `feat: add new workout timer`
6. Push and create a pull request
7. Ensure all CI checks pass before merging

### Commit Message Format

Follow conventional commits:

- `feat: add new feature`
- `fix: fix a bug`
- `refactor: restructure code`
- `docs: documentation only`
- `test: add or update tests`
- `chore: dependency updates, tooling`

---

## Deployment

### Deploy to Vercel (Recommended)

**Option 1: GitHub Integration (Recommended)**

1. Push code to GitHub repository
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project" and import your GitHub repo
4. Set environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click "Deploy"
6. Every `git push` to main triggers auto-deployment

**Option 2: Vercel CLI**

```bash
npx vercel
```

Follow prompts to link project and deploy.

### Environment Variables

In Vercel dashboard:

1. Go to project settings
2. Navigate to "Environment Variables"
3. Add:
   ```
   VITE_SUPABASE_URL = your-url
   VITE_SUPABASE_ANON_KEY = your-key
   ```

### Deployment Checklist

- [ ] Run `npm run build` locally - no errors
- [ ] Run `npm test` - all tests pass
- [ ] Run `npx tsc --noEmit` - no type errors
- [ ] `.env` configured with Supabase keys
- [ ] Supabase database migrations applied
- [ ] PWA manifest configured correctly
- [ ] Service worker caching strategy tested

---

## Troubleshooting

### "npm run build" Fails

**Problem**: `tsc` reports type errors

**Solution**: 
```bash
npx tsc --noEmit
```
Review and fix errors before rebuilding.

**Problem**: Module not found

**Solution**: Check import paths and make sure files exist. Vite uses exact case sensitivity on Linux.

### Tests Fail with "fetch is not defined"

**Problem**: Tests try to use `fetch` which isn't available in jsdom

**Solution**: Mock fetch in test setup:

```typescript
// src/__tests__/setup.ts
global.fetch = vi.fn()
```

### Service Worker Not Updating

**Problem**: Old code still running after deploy

**Solution**: 
1. Clear browser cache (DevTools > Application > Clear site data)
2. Uninstall app from home screen and reinstall
3. Check DevTools > Application > Service Workers for active worker

### IndexedDB Not Persisting

**Problem**: Local data lost after browser restart

**Solution**:
1. Check if private/incognito mode (IndexedDB disabled)
2. Check browser storage quota: DevTools > Application > Storage
3. Verify Dexie initialization in app startup

### Supabase Auth Not Working

**Problem**: Login fails or session not persisted

**Solution**:
1. Verify `.env` has correct `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
2. Check Supabase dashboard > Authentication > Users
3. Ensure email confirmations are enabled/disabled per your setup
4. Check browser console for specific auth errors

### Offline Mode Not Working

**Problem**: App requires network even with pending sync

**Solution**:
1. Verify Service Worker is registered: DevTools > Application > Service Workers
2. Check that assets are cached: DevTools > Application > Cache Storage
3. Verify IndexedDB has data: DevTools > Application > IndexedDB
4. Try clearing all storage and restarting app

---

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Zustand Store Documentation](https://github.com/pmndrs/zustand)
- [Dexie.js Guide](https://dexie.org/docs)
- [Vite Guide](https://vitejs.dev/guide/)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Last Updated**: 2024

**Version**: 1.1.0
