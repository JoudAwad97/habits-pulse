# PULSE — Phase 1: Foundation

> **Goal**: Set up the complete project skeleton so that every future feature has a home. By the end of this phase, the app launches on both iOS and Android simulators with tab navigation, a working database, connected state stores, and all reusable UI primitives built and visually verified.
>
> **Duration estimate**: Week 1–2
> **Depends on**: Nothing (this is the starting phase)
> **Feeds into**: Phase 2 (Core Features)

---

## 1.1 — Project initialization

### What to do

Initialize a new Expo project with TypeScript, Expo Router, and the New Architecture enabled.

### Implementation steps

```bash
# Create project
npx create-expo-app@latest pulse --template tabs
cd pulse

# Install core dependencies
npx expo install expo-router expo-sqlite expo-haptics expo-notifications expo-font expo-splash-screen expo-constants expo-linking expo-status-bar react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-screens

# Install UI/styling
npm install nativewind tailwindcss@3.3.2
npx expo install react-native-svg

# Install state management
npm install zustand

# Install utilities
npm install uuid
npm install --save-dev @types/uuid

# Install testing
npm install --save-dev jest @testing-library/react-native @testing-library/jest-native
```

### Configuration files to create/update

**app.json** — Key fields:
```json
{
  "expo": {
    "name": "Pulse",
    "slug": "pulse-habit-tracker",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "pulse",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "splash": {
      "image": "./assets/images/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#6C5CE7"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.pulse.habittracker",
      "infoPlist": {
        "UIBackgroundModes": ["fetch", "remote-notification"]
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#6C5CE7"
      },
      "package": "com.pulse.habittracker",
      "permissions": ["RECEIVE_BOOT_COMPLETED", "VIBRATE", "SCHEDULE_EXACT_ALARM"]
    },
    "plugins": [
      "expo-router",
      "expo-sqlite",
      "expo-notifications",
      [
        "expo-splash-screen",
        { "backgroundColor": "#6C5CE7" }
      ]
    ]
  }
}
```

**tailwind.config.js**:
```javascript
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        pulse: {
          primary: '#6C5CE7',
          'primary-dark': '#4834D4',
          success: '#00C48C',
          warning: '#FFB020',
          danger: '#FF4757',
          surface: {
            light: '#F8F9FA',
            dark: '#1A1A1A',
          },
          text: {
            primary: { light: '#1A1A2E', dark: '#F5F5F5' },
            secondary: { light: '#6B7280', dark: '#9CA3AF' },
          },
          border: { light: '#E5E7EB', dark: '#2D2D2D' },
        },
        habit: {
          purple: '#6C5CE7',
          blue: '#0984E3',
          green: '#00C48C',
          amber: '#FFB020',
          coral: '#FF6B6B',
          pink: '#E84393',
          teal: '#00CEC9',
          gray: '#636E72',
        },
      },
    },
  },
  plugins: [],
};
```

**tsconfig.json** — Add path aliases:
```json
{
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@components/*": ["./src/components/*"],
      "@stores/*": ["./src/stores/*"],
      "@db/*": ["./src/db/*"],
      "@hooks/*": ["./src/hooks/*"],
      "@utils/*": ["./src/utils/*"],
      "@types/*": ["./src/types/*"]
    }
  },
  "extends": "expo/tsconfig.base"
}
```

### Acceptance criteria

- [ ] `npx expo start` launches without errors
- [ ] App opens on iOS simulator with default Expo tab layout
- [ ] App opens on Android emulator with default Expo tab layout
- [ ] TypeScript strict mode enabled, no type errors
- [ ] NativeWind classes render correctly (test with a `<Text className="text-red-500">Test</Text>`)
- [ ] Path aliases resolve correctly (import something from `@/utils/constants`)

### Test checklist

```
TEST 1.1.1: Fresh project starts
  → Run `npx expo start --ios` → app loads with no red screen errors
  → Run `npx expo start --android` → app loads with no red screen errors

TEST 1.1.2: NativeWind integration works
  → Add className="bg-pulse-primary" to a View
  → Verify purple (#6C5CE7) background renders on both platforms

TEST 1.1.3: TypeScript strict mode catches errors
  → Create a deliberate type error (e.g., const x: string = 5)
  → Verify the IDE and `npx tsc --noEmit` both flag the error

TEST 1.1.4: Path aliases work
  → Create src/utils/constants.ts with `export const APP_NAME = 'Pulse';`
  → Import as `import { APP_NAME } from '@/utils/constants'`
  → Verify no module resolution errors
```

---

## 1.2 — Project directory structure

### What to do

Create the full directory tree. Every folder and placeholder file so the architecture is visible from day one.

### Create these directories and files

```
pulse/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx           # Tab navigator config
│   │   ├── index.tsx             # Today view (home tab)
│   │   ├── calendar.tsx          # Calendar heatmap tab
│   │   └── stats.tsx             # Analytics tab
│   ├── habit/
│   │   ├── create.tsx            # Create new habit screen
│   │   └── [id].tsx              # Edit existing habit screen
│   ├── settings.tsx              # Settings screen
│   └── _layout.tsx               # Root layout (providers, splash)
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── IconPicker.tsx
│   │   │   ├── ColorPicker.tsx
│   │   │   ├── HapticPressable.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── habits/
│   │   │   ├── HabitCard.tsx
│   │   │   ├── HabitList.tsx
│   │   │   ├── StreakBadge.tsx
│   │   │   ├── CompletionRing.tsx
│   │   │   └── FrequencyPicker.tsx
│   │   ├── calendar/
│   │   │   ├── HeatmapGrid.tsx
│   │   │   └── MonthView.tsx
│   │   └── charts/
│   │       ├── WeeklyBar.tsx
│   │       └── TrendLine.tsx
│   ├── stores/
│   │   ├── habitStore.ts
│   │   ├── completionStore.ts
│   │   └── settingsStore.ts
│   ├── db/
│   │   ├── database.ts           # DB initialization + connection
│   │   ├── schema.ts             # Table creation SQL
│   │   ├── migrations.ts         # Schema versioning
│   │   └── queries.ts            # All typed query functions
│   ├── hooks/
│   │   ├── useHabits.ts
│   │   ├── useStreaks.ts
│   │   ├── useCompletions.ts
│   │   ├── useNotifications.ts
│   │   └── useDatabase.ts
│   ├── utils/
│   │   ├── streakCalculator.ts
│   │   ├── dateUtils.ts
│   │   ├── exportData.ts
│   │   ├── constants.ts
│   │   └── haptics.ts
│   └── types/
│       └── index.ts
├── assets/
│   ├── fonts/
│   └── images/
│       ├── icon.png              # App icon (1024x1024)
│       ├── adaptive-icon.png     # Android adaptive (1024x1024)
│       └── splash-icon.png       # Splash screen icon
└── __tests__/
    ├── utils/
    │   ├── streakCalculator.test.ts
    │   └── dateUtils.test.ts
    └── db/
        └── queries.test.ts
```

### Acceptance criteria

- [ ] All directories and placeholder files exist
- [ ] No import errors when opening the project in VS Code
- [ ] File tree matches the architecture diagram from the blueprint

### Test checklist

```
TEST 1.2.1: Every file is reachable
  → Run `find src -name "*.ts" -o -name "*.tsx" | wc -l`
  → Count matches expected number of files
  → Open each file in IDE — no red squiggles on imports
```

---

## 1.3 — TypeScript types

### What to do

Define all core types that will be used across the app. This is the source of truth.

### File: `src/types/index.ts`

```typescript
// ─── Habit ────────────────────────────────────────
export type HabitFrequency = 'daily' | 'specific_days' | 'times_per_week';

export type HabitColor =
  | '#6C5CE7'  // purple (default)
  | '#0984E3'  // blue
  | '#00C48C'  // green
  | '#FFB020'  // amber
  | '#FF6B6B'  // coral
  | '#E84393'  // pink
  | '#00CEC9'  // teal
  | '#636E72'; // gray

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: HabitColor;
  frequency: HabitFrequency;
  targetDays: number[] | null;      // [1,3,5] = Mon/Wed/Fri. null = every day
  targetCount: number;              // For 'times_per_week': e.g., 3
  sortOrder: number;
  isArchived: boolean;
  createdAt: string;                // ISO 8601
  updatedAt: string;                // ISO 8601
}

export type CreateHabitInput = Omit<Habit, 'id' | 'sortOrder' | 'isArchived' | 'createdAt' | 'updatedAt'>;
export type UpdateHabitInput = Partial<Omit<Habit, 'id' | 'createdAt'>> & { id: string };

// ─── Completion ───────────────────────────────────
export type CompletionStatus = 'done' | 'skipped';

export interface Completion {
  id: string;
  habitId: string;
  completedAt: string;              // YYYY-MM-DD (date only, no time)
  status: CompletionStatus;
  note: string | null;              // v1.1 feature, nullable for now
  createdAt: string;                // ISO 8601
}

export type CreateCompletionInput = {
  habitId: string;
  completedAt: string;
  status: CompletionStatus;
};

// ─── Streak ───────────────────────────────────────
export interface StreakInfo {
  current: number;
  longest: number;
  isCompletedToday: boolean;
  lastCompletedDate: string | null;
}

// ─── Stats ────────────────────────────────────────
export interface WeeklyStats {
  totalDue: number;
  totalCompleted: number;
  completionRate: number;           // 0.0 to 1.0
  bestDay: string;                  // Day name: 'Monday'
  worstDay: string;                 // Day name: 'Wednesday'
  dailyBreakdown: {
    day: string;
    due: number;
    completed: number;
  }[];
}

export interface HabitWithStreak extends Habit {
  streak: StreakInfo;
  isDueToday: boolean;
  isCompletedToday: boolean;
}

// ─── Settings ─────────────────────────────────────
export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppSettings {
  theme: ThemeMode;
  hapticFeedback: boolean;
  defaultReminderTime: string;      // HH:MM format
  weekStartsOn: 0 | 1;             // 0 = Sunday, 1 = Monday
  showCompletedHabits: boolean;     // Whether to dim completed habits in today view
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  hapticFeedback: true,
  defaultReminderTime: '09:00',
  weekStartsOn: 1,
  showCompletedHabits: true,
};

// ─── Navigation ───────────────────────────────────
export type RootTabParamList = {
  index: undefined;
  calendar: undefined;
  stats: undefined;
};
```

### Acceptance criteria

- [ ] All types compile with no errors under `strict: true`
- [ ] Every type has JSDoc comments or is self-documenting via names
- [ ] `CreateHabitInput` correctly omits auto-generated fields
- [ ] `DEFAULT_SETTINGS` satisfies the `AppSettings` interface

### Test checklist

```
TEST 1.3.1: Types compile
  → Run `npx tsc --noEmit`
  → Zero errors

TEST 1.3.2: Omit types work correctly
  → In a test file, attempt `const input: CreateHabitInput = { id: '123', ... }`
  → Verify TypeScript error: 'id' does not exist on type CreateHabitInput
```

---

## 1.4 — Database layer

### What to do

Set up SQLite using expo-sqlite. Create tables, write a migration system, and implement all typed query functions.

### File: `src/db/database.ts`

```typescript
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'pulse.db';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  return db;
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.closeAsync();
    db = null;
  }
}
```

### File: `src/db/schema.ts`

```typescript
export const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS habits (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    emoji         TEXT NOT NULL DEFAULT '⭐',
    color         TEXT NOT NULL DEFAULT '#6C5CE7',
    frequency     TEXT NOT NULL DEFAULT 'daily',
    target_days   TEXT,
    target_count  INTEGER NOT NULL DEFAULT 1,
    sort_order    INTEGER NOT NULL DEFAULT 0,
    is_archived   INTEGER NOT NULL DEFAULT 0,
    created_at    TEXT NOT NULL,
    updated_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS completions (
    id            TEXT PRIMARY KEY,
    habit_id      TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    completed_at  TEXT NOT NULL,
    status        TEXT NOT NULL DEFAULT 'done',
    note          TEXT,
    created_at    TEXT NOT NULL,
    UNIQUE(habit_id, completed_at)
  );

  CREATE INDEX IF NOT EXISTS idx_completions_habit_date
    ON completions(habit_id, completed_at);

  CREATE INDEX IF NOT EXISTS idx_completions_date
    ON completions(completed_at);

  CREATE INDEX IF NOT EXISTS idx_habits_archived
    ON habits(is_archived);

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY
  );
`;

export const CURRENT_SCHEMA_VERSION = 1;
```

### File: `src/db/migrations.ts`

```typescript
import type { SQLiteDatabase } from 'expo-sqlite';
import { CREATE_TABLES_SQL, CURRENT_SCHEMA_VERSION } from './schema';

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  // Get current version
  await db.execAsync(
    'CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY);'
  );
  const result = await db.getFirstAsync<{ version: number }>(
    'SELECT version FROM schema_version ORDER BY version DESC LIMIT 1'
  );
  const currentVersion = result?.version ?? 0;

  if (currentVersion === 0) {
    // Fresh install: create all tables
    await db.execAsync(CREATE_TABLES_SQL);
    await db.runAsync(
      'INSERT INTO schema_version (version) VALUES (?)',
      CURRENT_SCHEMA_VERSION
    );
    return;
  }

  // Future migrations go here:
  // if (currentVersion < 2) { await migrateV1toV2(db); }
  // if (currentVersion < 3) { await migrateV2toV3(db); }
}
```

### File: `src/db/queries.ts`

Implement every CRUD operation as a typed async function. This is the ONLY file that writes raw SQL — everything else calls these functions.

```typescript
import { getDatabase } from './database';
import { v4 as uuid } from 'uuid';
import type {
  Habit, CreateHabitInput, UpdateHabitInput,
  Completion, CreateCompletionInput, CompletionStatus
} from '@/types';

// ─── Habit queries ────────────────────────────────

export async function getAllHabits(includeArchived = false): Promise<Habit[]> {
  const db = await getDatabase();
  const query = includeArchived
    ? 'SELECT * FROM habits ORDER BY sort_order ASC'
    : 'SELECT * FROM habits WHERE is_archived = 0 ORDER BY sort_order ASC';
  const rows = await db.getAllAsync<any>(query);
  return rows.map(mapRowToHabit);
}

export async function getHabitById(id: string): Promise<Habit | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>(
    'SELECT * FROM habits WHERE id = ?', id
  );
  return row ? mapRowToHabit(row) : null;
}

export async function createHabit(input: CreateHabitInput): Promise<Habit> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const id = uuid();

  // Get next sort order
  const maxOrder = await db.getFirstAsync<{ max_order: number | null }>(
    'SELECT MAX(sort_order) as max_order FROM habits'
  );
  const sortOrder = (maxOrder?.max_order ?? -1) + 1;

  await db.runAsync(
    `INSERT INTO habits (id, name, emoji, color, frequency, target_days, target_count, sort_order, is_archived, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    id, input.name, input.emoji, input.color, input.frequency,
    input.targetDays ? JSON.stringify(input.targetDays) : null,
    input.targetCount, sortOrder, now, now
  );

  return (await getHabitById(id))!;
}

export async function updateHabit(input: UpdateHabitInput): Promise<Habit> {
  const db = await getDatabase();
  const existing = await getHabitById(input.id);
  if (!existing) throw new Error(`Habit ${input.id} not found`);

  const updated = {
    ...existing,
    ...input,
    updatedAt: new Date().toISOString(),
  };

  await db.runAsync(
    `UPDATE habits SET name=?, emoji=?, color=?, frequency=?, target_days=?,
     target_count=?, sort_order=?, is_archived=?, updated_at=? WHERE id=?`,
    updated.name, updated.emoji, updated.color, updated.frequency,
    updated.targetDays ? JSON.stringify(updated.targetDays) : null,
    updated.targetCount, updated.sortOrder, updated.isArchived ? 1 : 0,
    updated.updatedAt, updated.id
  );

  return (await getHabitById(input.id))!;
}

export async function deleteHabit(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM habits WHERE id = ?', id);
}

export async function reorderHabits(orderedIds: string[]): Promise<void> {
  const db = await getDatabase();
  for (let i = 0; i < orderedIds.length; i++) {
    await db.runAsync(
      'UPDATE habits SET sort_order = ?, updated_at = ? WHERE id = ?',
      i, new Date().toISOString(), orderedIds[i]
    );
  }
}

// ─── Completion queries ───────────────────────────

export async function getCompletionsForDate(date: string): Promise<Completion[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM completions WHERE completed_at = ?', date
  );
  return rows.map(mapRowToCompletion);
}

export async function getCompletionsForHabit(
  habitId: string,
  startDate: string,
  endDate: string
): Promise<Completion[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM completions
     WHERE habit_id = ? AND completed_at >= ? AND completed_at <= ?
     ORDER BY completed_at DESC`,
    habitId, startDate, endDate
  );
  return rows.map(mapRowToCompletion);
}

export async function getCompletionsForHabitAll(habitId: string): Promise<Completion[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM completions WHERE habit_id = ? ORDER BY completed_at DESC',
    habitId
  );
  return rows.map(mapRowToCompletion);
}

export async function toggleCompletion(
  habitId: string,
  date: string,
  status: CompletionStatus = 'done'
): Promise<{ action: 'created' | 'deleted'; completion?: Completion }> {
  const db = await getDatabase();

  // Check if already exists
  const existing = await db.getFirstAsync<any>(
    'SELECT * FROM completions WHERE habit_id = ? AND completed_at = ?',
    habitId, date
  );

  if (existing) {
    // Remove completion (un-check)
    await db.runAsync('DELETE FROM completions WHERE id = ?', existing.id);
    return { action: 'deleted' };
  } else {
    // Create completion (check)
    const id = uuid();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO completions (id, habit_id, completed_at, status, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      id, habitId, date, status, now
    );
    const completion = await db.getFirstAsync<any>(
      'SELECT * FROM completions WHERE id = ?', id
    );
    return { action: 'created', completion: mapRowToCompletion(completion!) };
  }
}

export async function skipHabit(habitId: string, date: string): Promise<Completion> {
  const db = await getDatabase();
  const id = uuid();
  const now = new Date().toISOString();

  // Upsert: replace if exists, insert if not
  await db.runAsync(
    `INSERT OR REPLACE INTO completions (id, habit_id, completed_at, status, created_at)
     VALUES (?, ?, ?, 'skipped', ?)`,
    id, habitId, date, now
  );

  const row = await db.getFirstAsync<any>(
    'SELECT * FROM completions WHERE habit_id = ? AND completed_at = ?',
    habitId, date
  );
  return mapRowToCompletion(row!);
}

// ─── Settings queries ─────────────────────────────

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?', key
  );
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    key, value
  );
}

// ─── Row mappers ──────────────────────────────────

function mapRowToHabit(row: any): Habit {
  return {
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    color: row.color,
    frequency: row.frequency,
    targetDays: row.target_days ? JSON.parse(row.target_days) : null,
    targetCount: row.target_count,
    sortOrder: row.sort_order,
    isArchived: row.is_archived === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRowToCompletion(row: any): Completion {
  return {
    id: row.id,
    habitId: row.habit_id,
    completedAt: row.completed_at,
    status: row.status,
    note: row.note,
    createdAt: row.created_at,
  };
}
```

### Acceptance criteria

- [ ] Database file is created on first app launch at the correct location
- [ ] `PRAGMA foreign_keys = ON` is verified active
- [ ] All three tables (habits, completions, settings) are created
- [ ] Indexes are created on completions table
- [ ] schema_version table tracks version correctly
- [ ] `createHabit()` returns a complete Habit object with generated id
- [ ] `toggleCompletion()` creates on first call, deletes on second call for same habit+date
- [ ] `deleteHabit()` cascades to delete all completions for that habit
- [ ] `reorderHabits()` updates sort_order for all provided habit IDs
- [ ] `getCompletionsForHabit()` respects date range boundaries (inclusive)
- [ ] All row mapper functions correctly transform snake_case DB columns to camelCase TS fields
- [ ] `target_days` is stored as JSON string and parsed back to number array

### Test checklist

```
TEST 1.4.1: Database initializes on fresh install
  → Clear app data → launch app
  → Verify database file exists
  → Verify all 4 tables exist (habits, completions, settings, schema_version)
  → Verify schema_version = 1

TEST 1.4.2: Create a habit
  → Call createHabit({ name: 'Meditate', emoji: '🧘', color: '#6C5CE7', frequency: 'daily', targetDays: null, targetCount: 1 })
  → Returned habit has a valid UUID id
  → Returned habit has sortOrder = 0 (first habit)
  → Returned habit has isArchived = false
  → Returned habit has createdAt and updatedAt as valid ISO strings

TEST 1.4.3: Create second habit gets correct sort order
  → Create another habit
  → Returned habit has sortOrder = 1

TEST 1.4.4: Update a habit
  → Create a habit → updateHabit({ id: habit.id, name: 'New Name' })
  → Returned habit has name = 'New Name'
  → updatedAt has changed from createdAt

TEST 1.4.5: Delete a habit cascades
  → Create a habit → toggle completion for today → delete the habit
  → getAllHabits() does not include the deleted habit
  → getCompletionsForDate(today) does not include any completions for deleted habit

TEST 1.4.6: Toggle completion (create)
  → Create a habit → toggleCompletion(habit.id, '2026-03-20')
  → Returns { action: 'created', completion: { ... } }
  → getCompletionsForDate('2026-03-20') includes the new completion

TEST 1.4.7: Toggle completion (delete = un-check)
  → toggleCompletion(habit.id, '2026-03-20') again (same habit, same date)
  → Returns { action: 'deleted' }
  → getCompletionsForDate('2026-03-20') does NOT include the completion

TEST 1.4.8: Unique constraint on habit+date
  → Create a completion for habit A on 2026-03-20
  → Attempt to INSERT (not toggle) another completion for habit A on 2026-03-20
  → Should throw UNIQUE constraint error

TEST 1.4.9: Date range query boundaries
  → Create completions for habit on 2026-03-18, 2026-03-19, 2026-03-20, 2026-03-21
  → getCompletionsForHabit(habitId, '2026-03-19', '2026-03-20')
  → Returns exactly 2 completions (19th and 20th — inclusive boundaries)

TEST 1.4.10: target_days JSON round-trip
  → createHabit({ ..., frequency: 'specific_days', targetDays: [1, 3, 5] })
  → getHabitById(id) → habit.targetDays deep equals [1, 3, 5]
  → Verify type is number[] not string

TEST 1.4.11: Settings CRUD
  → setSetting('theme', 'dark')
  → getSetting('theme') returns 'dark'
  → setSetting('theme', 'light') (overwrite)
  → getSetting('theme') returns 'light'
  → getSetting('nonexistent') returns null

TEST 1.4.12: Reorder habits
  → Create 3 habits (A, B, C) with sortOrder 0, 1, 2
  → reorderHabits([C.id, A.id, B.id])
  → getAllHabits() returns in order: C (0), A (1), B (2)
```

---

## 1.5 — Zustand state stores

### What to do

Create three Zustand stores that bridge the UI and the database. Stores call query functions and expose reactive state + actions.

### File: `src/stores/habitStore.ts`

```typescript
import { create } from 'zustand';
import type { Habit, HabitWithStreak, CreateHabitInput, UpdateHabitInput } from '@/types';
import * as queries from '@/db/queries';
import { calculateStreak } from '@/utils/streakCalculator';
import { getTodayString, isDueOnDate } from '@/utils/dateUtils';

interface HabitStore {
  habits: HabitWithStreak[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadHabits: () => Promise<void>;
  createHabit: (input: CreateHabitInput) => Promise<Habit>;
  updateHabit: (input: UpdateHabitInput) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  reorderHabits: (orderedIds: string[]) => Promise<void>;
  refreshHabit: (id: string) => Promise<void>;
}

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: [],
  isLoading: false,
  error: null,

  loadHabits: async () => {
    set({ isLoading: true, error: null });
    try {
      const habits = await queries.getAllHabits();
      const today = getTodayString();
      const habitsWithStreaks = await Promise.all(
        habits.map(async (habit) => {
          const completions = await queries.getCompletionsForHabitAll(habit.id);
          const dates = completions
            .filter(c => c.status === 'done')
            .map(c => c.completedAt);
          const streak = calculateStreak(dates, habit.targetDays, today);
          const todayCompletion = completions.find(c => c.completedAt === today);
          return {
            ...habit,
            streak,
            isDueToday: isDueOnDate(habit, today),
            isCompletedToday: todayCompletion?.status === 'done',
          };
        })
      );
      set({ habits: habitsWithStreaks, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createHabit: async (input) => {
    const habit = await queries.createHabit(input);
    await get().loadHabits(); // Reload all to recalculate
    return habit;
  },

  updateHabit: async (input) => {
    await queries.updateHabit(input);
    await get().loadHabits();
  },

  deleteHabit: async (id) => {
    await queries.deleteHabit(id);
    await get().loadHabits();
  },

  reorderHabits: async (orderedIds) => {
    await queries.reorderHabits(orderedIds);
    await get().loadHabits();
  },

  refreshHabit: async (id) => {
    // Reload just one habit's streak data (optimization)
    await get().loadHabits(); // Simple version; optimize later if needed
  },
}));
```

### File: `src/stores/completionStore.ts`

```typescript
import { create } from 'zustand';
import type { Completion, CompletionStatus } from '@/types';
import * as queries from '@/db/queries';
import { getTodayString } from '@/utils/dateUtils';
import { useHabitStore } from './habitStore';

interface CompletionStore {
  todayCompletions: Completion[];
  isToggling: string | null;  // habit ID currently being toggled (for UI feedback)

  loadTodayCompletions: () => Promise<void>;
  toggleHabit: (habitId: string) => Promise<'created' | 'deleted'>;
  skipHabit: (habitId: string) => Promise<void>;
}

export const useCompletionStore = create<CompletionStore>((set, get) => ({
  todayCompletions: [],
  isToggling: null,

  loadTodayCompletions: async () => {
    const today = getTodayString();
    const completions = await queries.getCompletionsForDate(today);
    set({ todayCompletions: completions });
  },

  toggleHabit: async (habitId) => {
    set({ isToggling: habitId });
    const today = getTodayString();
    try {
      const result = await queries.toggleCompletion(habitId, today);
      await get().loadTodayCompletions();
      // Also refresh habit store to update streak counts
      await useHabitStore.getState().loadHabits();
      return result.action;
    } finally {
      set({ isToggling: null });
    }
  },

  skipHabit: async (habitId) => {
    const today = getTodayString();
    await queries.skipHabit(habitId, today);
    await get().loadTodayCompletions();
    await useHabitStore.getState().loadHabits();
  },
}));
```

### File: `src/stores/settingsStore.ts`

```typescript
import { create } from 'zustand';
import type { AppSettings, ThemeMode } from '@/types';
import { DEFAULT_SETTINGS } from '@/types';
import * as queries from '@/db/queries';

interface SettingsStore {
  settings: AppSettings;
  isLoaded: boolean;

  loadSettings: () => Promise<void>;
  updateSetting: <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoaded: false,

  loadSettings: async () => {
    const stored: Partial<AppSettings> = {};
    for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof AppSettings)[]) {
      const value = await queries.getSetting(key);
      if (value !== null) {
        // Parse JSON for non-string values
        try {
          (stored as any)[key] = JSON.parse(value);
        } catch {
          (stored as any)[key] = value;
        }
      }
    }
    set({
      settings: { ...DEFAULT_SETTINGS, ...stored },
      isLoaded: true,
    });
  },

  updateSetting: async (key, value) => {
    await queries.setSetting(key, JSON.stringify(value));
    set((state) => ({
      settings: { ...state.settings, [key]: value },
    }));
  },
}));
```

### Acceptance criteria

- [ ] `useHabitStore.loadHabits()` populates the habits array with streak data
- [ ] `useCompletionStore.toggleHabit()` optimistically updates and syncs both stores
- [ ] `useSettingsStore.loadSettings()` merges stored values with defaults
- [ ] Stores are accessible from any component via hooks
- [ ] No circular dependency between stores (completionStore imports habitStore, not vice versa)

### Test checklist

```
TEST 1.5.1: Habit store loads empty state
  → On fresh DB, call loadHabits()
  → habits array is [] and isLoading is false

TEST 1.5.2: Create habit through store
  → Call createHabit({ name: 'Read', ... })
  → habits array now has 1 item
  → That item has streak.current = 0 and isDueToday = true

TEST 1.5.3: Toggle completion updates both stores
  → Create a habit → toggleHabit(habit.id)
  → completionStore.todayCompletions has 1 entry
  → habitStore.habits[0].isCompletedToday = true
  → habitStore.habits[0].streak.current = 1

TEST 1.5.4: Toggle off (un-check) updates both stores
  → toggleHabit(habit.id) again
  → completionStore.todayCompletions has 0 entries
  → habitStore.habits[0].isCompletedToday = false

TEST 1.5.5: Settings store loads defaults on fresh DB
  → loadSettings()
  → settings.theme = 'system'
  → settings.hapticFeedback = true

TEST 1.5.6: Settings store persists changes
  → updateSetting('theme', 'dark')
  → Force reload: loadSettings()
  → settings.theme = 'dark' (persisted to DB)
```

---

## 1.6 — Tab navigation setup

### What to do

Configure Expo Router with a bottom tab navigator for the three main screens (Today, Calendar, Stats), plus stack screens for create/edit/settings.

### File: `app/_layout.tsx`

```typescript
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { getDatabase } from '@/db/database';
import { runMigrations } from '@/db/migrations';
import { useHabitStore } from '@/stores/habitStore';
import { useCompletionStore } from '@/stores/completionStore';
import { useSettingsStore } from '@/stores/settingsStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const loadCompletions = useCompletionStore((s) => s.loadTodayCompletions);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const isSettingsLoaded = useSettingsStore((s) => s.isLoaded);

  useEffect(() => {
    async function init() {
      const db = await getDatabase();
      await runMigrations(db);
      await Promise.all([loadHabits(), loadCompletions(), loadSettings()]);
      await SplashScreen.hideAsync();
    }
    init();
  }, []);

  if (!isSettingsLoaded) return null; // Stay on splash

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="habit/create"
          options={{ presentation: 'modal', headerShown: true, title: 'New habit' }}
        />
        <Stack.Screen
          name="habit/[id]"
          options={{ presentation: 'modal', headerShown: true, title: 'Edit habit' }}
        />
        <Stack.Screen
          name="settings"
          options={{ headerShown: true, title: 'Settings' }}
        />
      </Stack>
    </>
  );
}
```

### File: `app/(tabs)/_layout.tsx`

```typescript
import { Tabs } from 'expo-router';
import { useSettingsStore } from '@/stores/settingsStore';
// Use whatever icon library you set up (lucide-react-native or @expo/vector-icons)

export default function TabLayout() {
  const theme = useSettingsStore((s) => s.settings.theme);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#6C5CE7',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          borderTopWidth: 0.5,
          elevation: 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => (
            // CheckCircle icon or equivalent
            null // Replace with actual icon component
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color, size }) => (
            // Calendar icon
            null
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ color, size }) => (
            // BarChart icon
            null
          ),
        }}
      />
    </Tabs>
  );
}
```

### Acceptance criteria

- [ ] App shows bottom tabs with Today, Calendar, Stats
- [ ] Tapping each tab navigates to the correct screen
- [ ] Tab icons and labels appear correctly on both platforms
- [ ] Active tab is highlighted in purple (#6C5CE7)
- [ ] "New habit" screen opens as a modal from Today view
- [ ] Back/close on modal returns to previous tab
- [ ] Settings screen pushes on the stack with a back button
- [ ] Splash screen shows until database + stores are initialized

### Test checklist

```
TEST 1.6.1: Tab navigation works
  → Launch app → see "Today" tab active
  → Tap "Calendar" → screen changes, Calendar tab is active
  → Tap "Stats" → screen changes, Stats tab is active
  → Tap "Today" → back to today screen

TEST 1.6.2: Modal navigation
  → From Today tab, navigate to habit/create
  → Screen slides up as a modal
  → Swipe down or tap close → returns to Today

TEST 1.6.3: Deep link (Expo Router)
  → Navigate to pulse://habit/create
  → Create habit modal opens

TEST 1.6.4: Splash screen timing
  → Cold launch the app
  → Splash screen shows for at least a brief moment
  → Splash hides after data is loaded (not before)
  → No flash of empty state between splash and content
```

---

## 1.7 — Reusable UI components

### What to do

Build the UI primitive library. These components are used everywhere — they must look and feel polished.

### Component list with specs

**`src/components/ui/Button.tsx`**
- Props: `title`, `onPress`, `variant` ('primary' | 'secondary' | 'danger' | 'ghost'), `size` ('sm' | 'md' | 'lg'), `disabled`, `loading`, `fullWidth`
- Primary variant: purple bg, white text
- Secondary variant: transparent bg, purple border, purple text
- Haptic feedback on press (light impact)
- Loading state shows ActivityIndicator instead of text
- Disabled state reduces opacity to 0.5

**`src/components/ui/Card.tsx`**
- Props: `children`, `onPress?`, `style?`
- White bg (dark: #1A1A1A), 0.5px border, border-radius 12
- If onPress provided, shows subtle press animation (scale 0.98)
- Padding: 16px

**`src/components/ui/Badge.tsx`**
- Props: `label`, `color` (one of the 8 habit colors), `size` ('sm' | 'md')
- Pill shape with color background at 15% opacity, text in full color
- Used for streak counts, categories, status indicators

**`src/components/ui/HapticPressable.tsx`**
- Wraps Pressable with haptic feedback
- Props: all Pressable props + `hapticType` ('light' | 'medium' | 'heavy')
- Checks settingsStore.hapticFeedback before firing

**`src/components/ui/ColorPicker.tsx`**
- Props: `selectedColor`, `onColorChange`
- Shows 8 habit colors as circles in a row
- Selected color has a checkmark overlay and a ring border
- Circle size: 36px with 12px gap

**`src/components/ui/IconPicker.tsx`**
- Props: `selectedEmoji`, `onEmojiChange`
- Shows a curated grid of ~40 common habit emojis
- Categories: fitness, mindfulness, learning, health, productivity, social, creative, misc
- Curated list (not a full emoji keyboard): 🏃 🧘 📚 💧 🎯 🏋️ 🧠 ✍️ 💤 🥗 🎨 🎸 🌱 💊 🧹 🐕 📝 🤝 ☀️ 🧘‍♂️ 🏊 🚴 📖 💰 🙏 ⭐ 🔥 💪 🎵 ☕ 🧪 🌿 🎮 🏠 💻 🧩 🗣️ 📱 🎓 ❤️
- Selected emoji has the same ring border as ColorPicker

**`src/components/ui/EmptyState.tsx`**
- Props: `title`, `description`, `actionLabel?`, `onAction?`
- Centered layout with large emoji/illustration, title, description, optional CTA button
- Used when habit list is empty, no stats yet, etc.

### Acceptance criteria

- [ ] Every component renders without errors on both iOS and Android
- [ ] Every component respects dark mode (test by toggling system theme)
- [ ] Button loading state shows spinner and disables interaction
- [ ] HapticPressable fires haptic only when settings allow it
- [ ] ColorPicker and IconPicker selections are visually obvious
- [ ] All interactive components have appropriate touch target sizes (min 44x44 points)
- [ ] No hardcoded colors — all use the Tailwind theme or constants

### Test checklist

```
TEST 1.7.1: Button variants render correctly
  → Render Button with variant='primary' → purple bg, white text
  → Render with variant='secondary' → transparent bg, purple border
  → Render with variant='danger' → red bg, white text
  → Render with variant='ghost' → no bg, no border, purple text

TEST 1.7.2: Button states
  → Render with disabled=true → opacity 0.5, press does nothing
  → Render with loading=true → shows spinner, press does nothing
  → Press enabled button → onPress fires exactly once

TEST 1.7.3: Card press animation
  → Render Card with onPress → press and hold → card scales to 0.98
  → Release → card returns to scale 1.0
  → Render Card without onPress → no animation on press

TEST 1.7.4: HapticPressable respects settings
  → Set settingsStore.hapticFeedback = true → press → haptic fires
  → Set settingsStore.hapticFeedback = false → press → no haptic

TEST 1.7.5: ColorPicker selection
  → Render with selectedColor='#6C5CE7'
  → Purple circle has checkmark and ring
  → Tap blue circle → onColorChange('#0984E3') fires
  → Blue circle now has checkmark, purple does not

TEST 1.7.6: IconPicker selection
  → Render with selectedEmoji='⭐'
  → Star emoji is highlighted
  → Tap '🧘' → onEmojiChange('🧘') fires

TEST 1.7.7: EmptyState renders
  → Render with title + description + action
  → All three visible, action button tappable
  → Render without action → no button shown

TEST 1.7.8: Dark mode for all components
  → Toggle device to dark mode
  → Card bg changes to dark surface
  → Button text remains readable
  → Badge colors remain distinguishable
  → No white-on-white or black-on-black text anywhere
```

---

## 1.8 — Utility functions

### What to do

Build pure utility functions with zero side effects. These are the easiest to test and the most critical to get right.

### File: `src/utils/constants.ts`

```typescript
export const APP_NAME = 'Pulse';
export const APP_VERSION = '1.0.0';

export const HABIT_COLORS = [
  '#6C5CE7', '#0984E3', '#00C48C', '#FFB020',
  '#FF6B6B', '#E84393', '#00CEC9', '#636E72',
] as const;

export const HABIT_EMOJIS = [
  '🏃', '🧘', '📚', '💧', '🎯', '🏋️', '🧠', '✍️', '💤', '🥗',
  '🎨', '🎸', '🌱', '💊', '🧹', '🐕', '📝', '🤝', '☀️', '🧘‍♂️',
  '🏊', '🚴', '📖', '💰', '🙏', '⭐', '🔥', '💪', '🎵', '☕',
  '🧪', '🌿', '🎮', '🏠', '💻', '🧩', '🗣️', '📱', '🎓', '❤️',
] as const;

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const MAX_HABIT_NAME_LENGTH = 50;
```

### File: `src/utils/dateUtils.ts`

```typescript
import type { Habit } from '@/types';

/**
 * Returns today's date as YYYY-MM-DD string in LOCAL timezone.
 * This is critical — all dates in Pulse are local calendar dates, not UTC.
 */
export function getTodayString(): string {
  return formatDate(new Date());
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);  // Local date, not UTC
}

export function addDays(dateStr: string, days: number): string {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export function subtractDays(dateStr: string, days: number): string {
  return addDays(dateStr, -days);
}

export function getDayOfWeek(dateStr: string): number {
  return parseDate(dateStr).getDay(); // 0=Sunday, 6=Saturday
}

export function getDayName(dateStr: string): string {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return dayNames[getDayOfWeek(dateStr)];
}

/**
 * Get all dates between start and end (inclusive) as YYYY-MM-DD strings.
 */
export function getDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  let current = startDate;
  while (current <= endDate) {
    dates.push(current);
    current = addDays(current, 1);
  }
  return dates;
}

/**
 * Returns start of current week (based on weekStartsOn setting).
 */
export function getWeekStart(dateStr: string, weekStartsOn: 0 | 1 = 1): string {
  const date = parseDate(dateStr);
  const day = date.getDay();
  const diff = (day - weekStartsOn + 7) % 7;
  return subtractDays(dateStr, diff);
}

/**
 * Returns end of current week.
 */
export function getWeekEnd(dateStr: string, weekStartsOn: 0 | 1 = 1): string {
  const start = getWeekStart(dateStr, weekStartsOn);
  return addDays(start, 6);
}

/**
 * Check if a habit is due on a given date.
 */
export function isDueOnDate(habit: Habit, dateStr: string): boolean {
  if (habit.isArchived) return false;

  switch (habit.frequency) {
    case 'daily':
      return true;

    case 'specific_days':
      if (!habit.targetDays) return true;
      const dayOfWeek = getDayOfWeek(dateStr);
      return habit.targetDays.includes(dayOfWeek);

    case 'times_per_week':
      // For "X times per week", the habit is technically due every day
      // but the user only needs to complete it X times in the week.
      // We show it every day and track weekly progress.
      return true;

    default:
      return true;
  }
}

/**
 * Get the number of days a habit was due in a date range.
 */
export function getDueDaysInRange(habit: Habit, startDate: string, endDate: string): number {
  const dates = getDateRange(startDate, endDate);
  return dates.filter(d => isDueOnDate(habit, d)).length;
}

/**
 * Days since a given date (inclusive of today).
 */
export function daysSince(dateStr: string, today?: string): number {
  const from = parseDate(dateStr);
  const to = parseDate(today ?? getTodayString());
  const diff = to.getTime() - from.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}
```

### File: `src/utils/streakCalculator.ts`

```typescript
import type { StreakInfo } from '@/types';
import { subtractDays, getDayOfWeek } from './dateUtils';

/**
 * Calculate current and longest streak for a habit.
 *
 * Rules:
 * - A streak is a consecutive run of "applicable days" with completions.
 * - "Applicable days" depends on habit frequency:
 *     - daily → every day
 *     - specific_days → only the specified days
 *     - times_per_week → treated as daily for streak purposes
 * - Non-applicable days (e.g., Saturday for a Mon/Wed/Fri habit) are SKIPPED,
 *   not counted as breaks. They don't extend the streak, but they don't break it.
 * - Today is only counted if completed today.
 *
 * @param completionDates Array of YYYY-MM-DD strings where habit was completed (status='done')
 * @param targetDays null for daily, number[] for specific days (0=Sun, 6=Sat)
 * @param today YYYY-MM-DD string for today's date
 */
export function calculateStreak(
  completionDates: string[],
  targetDays: number[] | null,
  today: string
): StreakInfo {
  if (completionDates.length === 0) {
    return { current: 0, longest: 0, isCompletedToday: false, lastCompletedDate: null };
  }

  // Sort descending (most recent first)
  const sorted = [...completionDates].sort().reverse();
  const completionSet = new Set(sorted);
  const isCompletedToday = completionSet.has(today);

  // ─── Calculate current streak ─────────────────
  let current = 0;
  let checkDate = today;

  // If today is not completed and today is an applicable day, streak is 0
  // (unless today is not an applicable day, in which case check yesterday)
  if (!isCompletedToday) {
    if (isApplicableDay(checkDate, targetDays)) {
      // Today was due but not done — current streak is 0
      // (We still calculate longest below)
      current = 0;
    } else {
      // Today is not a habit day — check backwards from yesterday
      checkDate = subtractDays(checkDate, 1);
      // Skip non-applicable days
      while (!isApplicableDay(checkDate, targetDays)) {
        checkDate = subtractDays(checkDate, 1);
      }
      // Now checkDate is the most recent applicable day before today
      if (completionSet.has(checkDate)) {
        current = 1;
        checkDate = subtractDays(checkDate, 1);
      } else {
        current = 0;
      }
    }
  } else {
    current = 1;
    checkDate = subtractDays(checkDate, 1);
  }

  // Continue counting backwards if we have a streak going
  if (current > 0) {
    while (true) {
      // Skip non-applicable days
      while (!isApplicableDay(checkDate, targetDays)) {
        checkDate = subtractDays(checkDate, 1);
      }
      if (completionSet.has(checkDate)) {
        current++;
        checkDate = subtractDays(checkDate, 1);
      } else {
        break;
      }
    }
  }

  // ─── Calculate longest streak ─────────────────
  // Walk through ALL completion dates chronologically
  const chronological = [...sorted].reverse(); // Now ascending
  let longest = 0;
  let streakCount = 0;
  let expectedDate: string | null = null;

  for (const date of chronological) {
    if (expectedDate === null) {
      streakCount = 1;
    } else {
      // Check if this date is the next applicable day after expectedDate
      let nextExpected = subtractDays(expectedDate, -1); // +1 day
      while (!isApplicableDay(nextExpected, targetDays)) {
        nextExpected = subtractDays(nextExpected, -1); // keep going forward
      }
      if (date === nextExpected) {
        streakCount++;
      } else {
        streakCount = 1;
      }
    }
    longest = Math.max(longest, streakCount);
    expectedDate = date;
  }

  // Current might also be the longest
  longest = Math.max(longest, current);

  return {
    current,
    longest,
    isCompletedToday,
    lastCompletedDate: sorted[0] ?? null,
  };
}

function isApplicableDay(dateStr: string, targetDays: number[] | null): boolean {
  if (targetDays === null) return true; // Daily habit
  return targetDays.includes(getDayOfWeek(dateStr));
}
```

### File: `src/utils/haptics.ts`

```typescript
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '@/stores/settingsStore';

export async function triggerHaptic(
  type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light'
): Promise<void> {
  const enabled = useSettingsStore.getState().settings.hapticFeedback;
  if (!enabled) return;

  switch (type) {
    case 'light':
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      break;
    case 'medium':
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      break;
    case 'heavy':
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      break;
    case 'success':
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      break;
    case 'warning':
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      break;
    case 'error':
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      break;
  }
}
```

### Acceptance criteria

- [ ] `getTodayString()` returns correct local date regardless of timezone
- [ ] `isDueOnDate()` correctly handles all three frequency types
- [ ] `calculateStreak()` handles every edge case listed in tests below
- [ ] `getDateRange()` is inclusive on both ends
- [ ] `getWeekStart()` respects weekStartsOn setting
- [ ] `triggerHaptic()` respects settings store

### Test checklist — dateUtils

```
TEST 1.8.1: formatDate produces correct string
  → formatDate(new Date(2026, 2, 20)) returns '2026-03-20'  (months are 0-indexed!)
  → formatDate(new Date(2026, 0, 1)) returns '2026-01-01'   (zero padding)

TEST 1.8.2: parseDate roundtrips correctly
  → formatDate(parseDate('2026-03-20')) returns '2026-03-20'
  → parseDate('2026-03-20').getDate() returns 20

TEST 1.8.3: addDays / subtractDays
  → addDays('2026-03-20', 5) returns '2026-03-25'
  → addDays('2026-02-28', 1) returns '2026-03-01' (not a leap year)
  → subtractDays('2026-03-01', 1) returns '2026-02-28'
  → addDays('2026-12-31', 1) returns '2027-01-01' (year boundary)

TEST 1.8.4: isDueOnDate
  → Daily habit → isDueOnDate(habit, any date) = true
  → Specific days [1,3,5] (Mon/Wed/Fri):
    → isDueOnDate(habit, '2026-03-20') → Friday = day 5 → true
    → isDueOnDate(habit, '2026-03-21') → Saturday = day 6 → false
  → Archived habit → isDueOnDate(habit, any date) = false

TEST 1.8.5: getDateRange is inclusive
  → getDateRange('2026-03-18', '2026-03-20') returns ['2026-03-18', '2026-03-19', '2026-03-20']
  → getDateRange('2026-03-20', '2026-03-20') returns ['2026-03-20'] (single day)

TEST 1.8.6: getWeekStart
  → weekStartsOn=1 (Monday): getWeekStart('2026-03-20') → '2026-03-16' (Monday)
  → weekStartsOn=0 (Sunday): getWeekStart('2026-03-20') → '2026-03-15' (Sunday)
```

### Test checklist — streakCalculator (THE MOST CRITICAL TESTS)

```
TEST 1.8.7: Empty completions → zero streak
  → calculateStreak([], null, '2026-03-20')
  → { current: 0, longest: 0, isCompletedToday: false, lastCompletedDate: null }

TEST 1.8.8: One completion today → streak of 1
  → calculateStreak(['2026-03-20'], null, '2026-03-20')
  → { current: 1, longest: 1, isCompletedToday: true }

TEST 1.8.9: Three consecutive days including today
  → calculateStreak(['2026-03-18', '2026-03-19', '2026-03-20'], null, '2026-03-20')
  → { current: 3, longest: 3, isCompletedToday: true }

TEST 1.8.10: Streak broken yesterday, not done today
  → Completions: 15, 16, 17 (missed 18, 19, and 20 = today)
  → calculateStreak([...], null, '2026-03-20')
  → { current: 0, longest: 3, isCompletedToday: false }

TEST 1.8.11: Streak was going, missed today
  → Completions: 18, 19 (today is 20, not completed)
  → calculateStreak(['2026-03-18', '2026-03-19'], null, '2026-03-20')
  → { current: 0, longest: 2, isCompletedToday: false }

TEST 1.8.12: Specific days (Mon/Wed/Fri) — skips non-applicable days
  → Habit targetDays: [1, 3, 5] (Mon, Wed, Fri)
  → Completions: Fri 3/13, Mon 3/16, Wed 3/18, Fri 3/20 (today)
  → Streak should be 4 (Tue, Thu, Sat, Sun are skipped, not breaks)

TEST 1.8.13: Specific days — missed an applicable day
  → Habit targetDays: [1, 3, 5]
  → Completions: Mon 3/16, Fri 3/20 (missed Wed 3/18)
  → Current streak = 1 (only Friday counts since Wed was missed)

TEST 1.8.14: Non-applicable today for specific days
  → Today is Saturday (day 6), habit is Mon/Wed/Fri
  → Last completion was Friday
  → Current streak should still count Friday (today is irrelevant)

TEST 1.8.15: Longest streak is in the past, not current
  → Had a 10-day streak in January, broke it, current streak is 3
  → longest = 10, current = 3

TEST 1.8.16: Single completion in the past, nothing today
  → Completions: ['2026-01-15'], today is '2026-03-20'
  → current = 0, longest = 1, isCompletedToday = false

TEST 1.8.17: Every day for a full year
  → 365 completion dates (all consecutive)
  → current = 365, longest = 365 — verify it doesn't time out or crash
```

---

## Phase 1 completion gate

**Phase 1 is DONE when ALL of the following are true:**

- [ ] App launches on both iOS simulator and Android emulator with tab navigation
- [ ] Database initializes with correct schema on first launch
- [ ] All CRUD operations for habits and completions work and are tested
- [ ] All three Zustand stores load and sync correctly
- [ ] All UI primitives render correctly in both light and dark mode
- [ ] Streak calculator passes ALL 11 test cases above
- [ ] Date utility functions pass ALL 6 test cases above
- [ ] No TypeScript errors with `strict: true`
- [ ] No console warnings or errors during normal operation
- [ ] App cold start time is under 2 seconds on a real device or emulator

**What this does NOT include** (deferred to Phase 2):
- Actual habit creation UI form
- Today view with habit cards
- Calendar heatmap visualization
- Any analytics or stats
- Notifications
- Export functionality
