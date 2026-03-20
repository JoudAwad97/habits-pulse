# PULSE — Phase 3: Polish & Ship-Ready

> **Goal**: Transform the functional app from Phase 2 into a polished, ship-ready product. Add notifications, dark mode, settings, data export, drag-and-drop reordering, and overall UX refinement. By the end of this phase, the app is ready for TestFlight/Internal Testing submission.
>
> **Duration estimate**: Week 5–6
> **Depends on**: Phase 2 (Core Features) — all acceptance criteria passed
> **Feeds into**: Phase 4 (Launch Prep)

---

## 3.1 — Notification system (local push)

### What to do

Per-habit reminders using expo-notifications. All local — no server involved.

### Implementation: `src/hooks/useNotifications.ts`

**Setup flow:**
1. On first app open, request notification permission
2. If denied, show a one-time in-app message explaining why reminders help (don't nag)
3. When a habit is created/edited with a reminder time, schedule a local notification
4. When a habit is deleted, cancel its scheduled notifications
5. When the app opens, recalculate and re-schedule all notifications (in case times changed)

**Notification scheduling logic:**
```typescript
interface HabitReminder {
  habitId: string;
  habitName: string;
  habitEmoji: string;
  time: string;           // HH:MM format
  daysOfWeek: number[];   // 0-6 for repeating. Empty = daily
}
```

For each habit with a reminder:
- Schedule a repeating notification at the specified time
- For "daily" habits: repeat every day
- For "specific_days" habits: schedule one notification per target day
- For "times_per_week" habits: schedule every day (user decides when)

**Notification content:**
```
Title: "Pulse"
Body: "[emoji] Time to [habit name]!"
Example: "🧘 Time to Meditate!"
```

**Data to add to habit:**
```typescript
// Add to Habit type:
reminderEnabled: boolean;
reminderTime: string | null;  // HH:MM or null
```

**Database migration (v1 → v2):**
```sql
ALTER TABLE habits ADD COLUMN reminder_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE habits ADD COLUMN reminder_time TEXT;
```

### Acceptance criteria

- [ ] Permission request shows on first launch (iOS) / runtime (Android)
- [ ] User can enable/disable reminder per habit in the edit screen
- [ ] User can set reminder time per habit
- [ ] Notification fires at the correct time
- [ ] Notification shows habit emoji and name
- [ ] Tapping the notification opens the app (bonus: opens Today view)
- [ ] Deleting a habit cancels its notification
- [ ] Editing reminder time reschedules the notification
- [ ] If permission is denied, reminder toggle is disabled with explanation
- [ ] Notifications don't fire for archived habits
- [ ] On app open, all notifications are re-synced (handles timezone changes, etc.)

### Test checklist

```
TEST 3.1.1: Permission request
  → Fresh install → open app → notification permission prompt appears (iOS)
  → Grant → no error
  → Deny → reminder toggle in habit form is disabled with explanation text

TEST 3.1.2: Schedule a notification
  → Create habit with reminder ON, time = 2 minutes from now
  → Background the app → wait 2 minutes → notification appears
  → Notification text: "🧘 Time to Meditate!"

TEST 3.1.3: Cancel notification
  → Create habit with reminder → delete the habit
  → Reminder time passes → NO notification appears

TEST 3.1.4: Reschedule notification
  → Create habit with reminder at 9:00 AM → edit to 10:00 AM
  → 9:00 AM passes → no notification
  → 10:00 AM → notification appears

TEST 3.1.5: Specific-days habit notifications
  → Mon/Wed/Fri habit with reminder at 8:00 AM
  → Tuesday at 8:00 AM → NO notification
  → Wednesday at 8:00 AM → notification fires

TEST 3.1.6: Archived habit
  → Archive a habit that has a reminder
  → Reminder time passes → NO notification

TEST 3.1.7: App open re-sync
  → Create habit with reminder → force-close app → reopen
  → Notifications are still scheduled (check via Notifications.getAllScheduledNotificationsAsync())

TEST 3.1.8: Tapping notification opens app
  → Tap the notification from lock screen / notification center
  → App opens to the Today view
```

---

## 3.2 — Dark mode implementation

### What to do

Full dark mode support. Follow system preference by default, allow manual override in settings.

### Implementation

**Color strategy:**
Use NativeWind's `dark:` prefix for all components. The root layout applies the color scheme.

```typescript
// In root _layout.tsx
import { useColorScheme } from 'react-native';

const systemTheme = useColorScheme();
const userTheme = useSettingsStore(s => s.settings.theme);
const activeTheme = userTheme === 'system' ? systemTheme : userTheme;
```

**Color mappings:**
```
                        Light           Dark
Background (main):     #FFFFFF         #0F0F0F
Surface (cards):       #F8F9FA         #1A1A1A
Text primary:          #1A1A2E         #F5F5F5
Text secondary:        #6B7280         #9CA3AF
Border:                #E5E7EB         #2D2D2D
Tab bar bg:            #FFFFFF         #0F0F0F
Modal bg:              #FFFFFF         #1A1A1A
Heatmap empty:         #F3F4F6         #2D2D2D
```

**Habit colors** stay the same in both modes (they're already vibrant enough for dark backgrounds).

**Status bar:**
- Light mode: dark content (dark text/icons)
- Dark mode: light content (white text/icons)

### Acceptance criteria

- [ ] App follows system theme by default
- [ ] Settings screen has 3-option selector: System / Light / Dark
- [ ] Changing theme applies immediately (no restart required)
- [ ] Every screen looks correct in both modes (no invisible text, no contrast issues)
- [ ] Status bar style matches the current theme
- [ ] Habit colors are legible on both light and dark backgrounds
- [ ] Calendar heatmap squares are distinguishable in both modes
- [ ] Modal backgrounds match the current mode
- [ ] No white flash on app launch in dark mode (splash screen should be dark too)

### Test checklist

```
TEST 3.2.1: System theme follow
  → Set device to light mode → app is light
  → Set device to dark mode → app switches to dark immediately

TEST 3.2.2: Manual override
  → Settings → select "Dark" → app switches to dark regardless of system setting
  → Set device to light → app stays dark
  → Settings → select "System" → app follows system again

TEST 3.2.3: Every screen audit (MANUAL)
  → Open each screen in dark mode and verify:
    → Today view: backgrounds, text, cards, toggle circles, progress ring
    → Calendar: month headers, heatmap squares, day detail
    → Stats: metric cards, bar charts, text
    → Create/Edit: form fields, pickers, buttons
    → Settings: all rows, toggles, descriptions

TEST 3.2.4: No white flash on launch
  → Close app → set to dark mode → open app
  → Splash screen is dark (#0F0F0F or #6C5CE7)
  → No white screen between splash and content

TEST 3.2.5: Habit colors on dark backgrounds
  → Each of the 8 habit colors is visible and distinguishable on dark surface
  → Verify: purple, blue, green, amber, coral, pink, teal, gray
```

---

## 3.3 — Settings screen

### What to do

Build the settings screen with all user preferences and app info.

### Screen layout

```
┌─────────────────────────────────────────┐
│  ← Settings                             │
├─────────────────────────────────────────┤
│                                         │
│  APPEARANCE                             │
│  Theme              [System ▼]          │
│  App icon            (future)           │
│                                         │
│  BEHAVIOR                               │
│  Haptic feedback     [toggle ON]        │
│  Week starts on      [Monday ▼]         │
│  Show completed      [toggle ON]        │
│                                         │
│  DATA                                   │
│  Export data          [→]               │
│  Import data          [→]  (v1.2)       │
│                                         │
│  ABOUT                                  │
│  Version             1.0.0              │
│  Rate Pulse          [→]  (opens store) │
│  Privacy policy      [→]  (opens URL)   │
│  Contact             [→]  (opens email) │
│                                         │
│  Made with ♥ by Joud                    │
│                                         │
└─────────────────────────────────────────┘
```

### Implementation

Each row is a standardized component:

```typescript
interface SettingsRowProps {
  label: string;
  type: 'toggle' | 'select' | 'navigation' | 'info';
  value?: any;
  options?: { label: string; value: any }[];
  onValueChange?: (value: any) => void;
  onPress?: () => void;
}
```

**"Export data" flow:**
1. Tap "Export data" → show action sheet: "Export as JSON" / "Cancel"
2. Generate JSON with all habits and completions
3. Use `expo-sharing` to open the system share sheet
4. User can save to Files, send via email, AirDrop, etc.

**Export JSON format:**
```json
{
  "appName": "Pulse",
  "exportVersion": 1,
  "exportDate": "2026-03-20T12:00:00Z",
  "habits": [
    {
      "id": "...",
      "name": "Meditate",
      "emoji": "🧘",
      "color": "#00CEC9",
      "frequency": "daily",
      "targetDays": null,
      "targetCount": 1,
      "createdAt": "...",
      "completions": [
        { "date": "2026-03-18", "status": "done" },
        { "date": "2026-03-19", "status": "done" },
        { "date": "2026-03-20", "status": "done" }
      ]
    }
  ],
  "settings": {
    "theme": "system",
    "weekStartsOn": 1,
    "hapticFeedback": true
  }
}
```

### Acceptance criteria

- [ ] All settings rows render correctly
- [ ] Theme setting changes are applied immediately
- [ ] Haptic toggle disables all haptic feedback throughout the app
- [ ] Week start preference updates the calendar and stats views
- [ ] "Show completed" toggle affects Today view behavior
- [ ] Export generates a valid JSON file with all data
- [ ] Share sheet opens with the export file
- [ ] "Rate Pulse" opens the correct App Store / Play Store page
- [ ] "Privacy policy" opens the URL in system browser
- [ ] Version number is correct and auto-updated from app.json

### Test checklist

```
TEST 3.3.1: Theme setting
  → Select "Dark" → app switches → go back → setting persists
  → Close and reopen app → still dark

TEST 3.3.2: Haptic feedback toggle
  → Disable haptic → go to Today → complete a habit → no haptic
  → Re-enable → complete a habit → haptic fires

TEST 3.3.3: Week starts on
  → Set to Sunday → Calendar view → first column is "S"
  → Stats → weekly breakdown starts from Sunday
  → Set to Monday → Calendar first column is "M"

TEST 3.3.4: Export data
  → Create 3 habits, complete some → Settings → Export → JSON
  → Share sheet opens → save to Files
  → Open the JSON file → verify structure matches spec
  → Verify all habits and completions are included

TEST 3.3.5: Rate app
  → Tap "Rate Pulse" → App Store opens (iOS) / Play Store opens (Android)
  → If store link not configured yet → graceful error or no-op

TEST 3.3.6: Privacy policy
  → Tap → system browser opens with privacy policy URL
```

---

## 3.4 — Drag-and-drop habit reordering

### What to do

Allow users to long-press and drag habits in the Today view to reorder them.

### Implementation

Use `react-native-gesture-handler` + `react-native-reanimated` for a native-feel drag experience.

Consider using a library like `react-native-draggable-flatlist` which handles the complexity.

**Behavior:**
- Long press on a habit card → card lifts (slight scale + shadow/elevation)
- Drag up/down → other cards animate out of the way
- Release → card drops into new position → sort order saved to DB
- Haptic feedback on pickup and on drop
- Only works on the incomplete habits section (completed habits auto-sort to bottom)
- Save new order to database via `reorderHabits()`

### Acceptance criteria

- [ ] Long press initiates drag mode with visual feedback (lift + haptic)
- [ ] Dragging smoothly moves the card with neighboring cards animating aside
- [ ] Dropping saves the new order to the database
- [ ] New order persists after app restart
- [ ] Dragging is smooth at 60fps
- [ ] Only incomplete habits are reorderable
- [ ] Short tap (not long press) still navigates to edit screen

### Test checklist

```
TEST 3.4.1: Long press triggers drag
  → Long press on a habit card (500ms) → card lifts with animation + haptic
  → Short tap → navigates to edit (no drag)

TEST 3.4.2: Reorder two habits
  → Have habit A (position 1) and habit B (position 2)
  → Drag A below B → release → order is now B, A
  → Reload app → order is still B, A

TEST 3.4.3: Reorder with many habits
  → Have 5 habits → drag #1 to position #4
  → All positions update correctly
  → No visual glitches during the drag

TEST 3.4.4: Completed habits excluded
  → Complete habit A → it moves to bottom
  → Try to long-press it → drag does NOT initiate
  → Only incomplete habits can be dragged
```

---

## 3.5 — Performance optimization

### What to do

Profile and optimize the app to ensure snappy performance.

### Target metrics

| Metric | Target | How to measure |
|--------|--------|---------------|
| Cold start (splash → interactive) | < 1.5 seconds | Stopwatch or `performance.now()` |
| Today view render (10 habits) | < 300ms | React DevTools profiler |
| Toggle completion (tap → visual) | < 100ms | `console.time()` around toggle |
| Calendar month render | < 200ms | React DevTools profiler |
| Memory usage (idle) | < 80MB | Xcode Instruments / Android Studio Profiler |
| FlatList scroll (20 items) | 60fps constant | FPS monitor in dev tools |

### Optimization checklist

- [ ] **Memoize HabitCard**: wrap in `React.memo()` with custom comparison (only re-render when habit data changes)
- [ ] **Memoize streak calculations**: use `useMemo()` keyed on completion dates
- [ ] **Batch DB reads**: load all completions for today in a single query, not per-habit
- [ ] **FlatList optimization**: set `removeClippedSubviews={true}`, `maxToRenderPerBatch={10}`, `windowSize={5}`
- [ ] **Avoid re-renders**: ensure Zustand selectors are granular (don't subscribe to entire store)
- [ ] **Image optimization**: all icons are vectors or emojis (no bitmap images in the main flow)
- [ ] **Animation threads**: all Reanimated animations run on the UI thread (no JS thread blocking)
- [ ] **Lazy load calendar months**: only render visible months + 1 buffer month
- [ ] **SQLite WAL mode**: already enabled in Phase 1, verify it's active

### Test checklist

```
TEST 3.5.1: Cold start time
  → Force-close app → open → time until Today view is interactive
  → Must be < 1.5 seconds on a mid-range device

TEST 3.5.2: Toggle response time
  → Tap toggle → measure time until visual feedback
  → Must feel instant (< 100ms perceived)

TEST 3.5.3: Scroll performance
  → Create 20 habits → scroll the Today view up and down rapidly
  → No frame drops (check with FPS overlay)

TEST 3.5.4: Calendar scroll
  → Scroll through 12 months of calendar data
  → Smooth scrolling, no jank when new months load

TEST 3.5.5: Memory after 10 minutes of use
  → Use the app for 10 minutes (create habits, toggle, browse calendar, stats)
  → Check memory in profiler → should be < 100MB
  → No memory leaks (memory should stabilize, not continuously grow)

TEST 3.5.6: Stress test — 50 habits
  → Create 50 habits with various frequencies
  → Complete 30 of them
  → Today view loads and scrolls smoothly
  → Stats calculate without noticeable delay
```

---

## 3.6 — Error handling & edge cases

### What to do

Handle every edge case gracefully. No crashes, no data loss, helpful error messages.

### Edge cases to handle

**Date/time edge cases:**
- [ ] Timezone change: user travels, local date changes → streaks should still be correct
- [ ] Midnight rollover: user opens app at 11:59 PM, completes habit, then it becomes next day → completion is for the correct date
- [ ] Day change while app is open: if app is in foreground when midnight passes, refresh Today view
- [ ] DST transitions: spring forward / fall back should not create phantom days or break streaks

**Data edge cases:**
- [ ] Habit with no completions ever → streak 0, calendar empty, stats show 0%
- [ ] Habit created today → should appear in today view, streak starts at 0
- [ ] All habits archived → Today view shows empty state "No active habits"
- [ ] 100+ habits → performance remains acceptable
- [ ] Rapid toggle: user taps toggle very fast 10 times → final state is correct (no race conditions)

**UI edge cases:**
- [ ] Very long habit name (50 chars) → text truncates with ellipsis, doesn't overflow
- [ ] Keyboard covers form fields → KeyboardAvoidingView or ScrollView handles it
- [ ] Interrupted animation: user navigates away mid-animation → no crash
- [ ] Back button on Android → expected behavior (close modal, go back, exit app)
- [ ] Screen rotation: app is portrait-locked (specified in app.json)
- [ ] System font scaling: if user has large text enabled, app remains usable (buttons don't overflow, text doesn't clip critical UI)

**Database edge cases:**
- [ ] DB corruption: if database is corrupted, show error and offer to reset
- [ ] Migration failure: if migration fails, roll back and show error
- [ ] Concurrent writes: two toggles happening simultaneously → no data corruption (WAL mode helps)

### Test checklist

```
TEST 3.6.1: Rapid toggle
  → Tap toggle on one habit 10 times quickly
  → Final state is correct (even number = uncompleted, odd = completed)
  → No crash, no duplicate completions in DB

TEST 3.6.2: Long habit name
  → Create habit with 50-character name
  → Today view card truncates with "..." — no overflow

TEST 3.6.3: Day change while app is open
  → Open app at 11:59 PM → wait for midnight
  → Today view should refresh to show the new day's habits
  → Yesterday's completions are locked in

TEST 3.6.4: Empty states everywhere
  → New app, no habits → Today shows empty state
  → Calendar with no data → shows empty months
  → Stats with no data → shows "0%" and empty bars

TEST 3.6.5: Android back button
  → Today view → tap back → exits app (or goes to home)
  → Edit modal → tap back → closes modal
  → Settings → tap back → returns to previous screen

TEST 3.6.6: System font scaling
  → Set device to largest font size
  → Navigate every screen → no critical text clipped, buttons still functional
```

---

## Phase 3 completion gate

**Phase 3 is DONE when ALL of the following are true:**

- [ ] Notifications work for all frequency types (daily, specific days, times/week)
- [ ] Notifications can be enabled/disabled per habit with custom times
- [ ] Dark mode works perfectly across all screens
- [ ] Theme can be set to System/Light/Dark in settings
- [ ] Settings screen shows all options and they all function
- [ ] Data export generates correct JSON and share sheet works
- [ ] Drag-and-drop reordering works smoothly
- [ ] Cold start time < 1.5 seconds
- [ ] Toggle response time < 100ms perceived
- [ ] Scrolling is 60fps everywhere
- [ ] All edge cases handled (no crashes on rapid toggle, long names, empty states, etc.)
- [ ] Android back button behaves correctly throughout
- [ ] App has been used daily for 3+ days by the developer without issues

**What this does NOT include** (deferred to Phase 4):
- App Store screenshots
- App Store listing copy
- Privacy policy
- Landing page
- TestFlight / beta distribution
- Final app icon design
