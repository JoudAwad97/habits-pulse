# PULSE — Phase 2: Core Features

> **Goal**: Build the three main screens that make the app usable. By the end of this phase, a user can create habits, check them off daily, see streaks, view a calendar heatmap, and see basic weekly stats. The app is functionally complete enough to use daily.
>
> **Duration estimate**: Week 3–4
> **Depends on**: Phase 1 (Foundation) — all acceptance criteria passed
> **Feeds into**: Phase 3 (Polish & Retention)

---

## 2.1 — Today view (home screen)

### What to do

The Today view is the most important screen. It shows all habits due today, allows one-tap completion, displays streak counts, and provides a "daily progress" indicator at the top.

### Screen layout (top to bottom)

```
┌─────────────────────────────────────────┐
│  Header: "Today" + date + settings icon │
├─────────────────────────────────────────┤
│  Daily progress ring: "4 of 6 done"     │
├─────────────────────────────────────────┤
│  ┌─────────────────────────────────────┐│
│  │ 🧘 Meditate        🔥 12 days   ✓  ││
│  └─────────────────────────────────────┘│
│  ┌─────────────────────────────────────┐│
│  │ 📚 Read 30 min     🔥 5 days    ○  ││
│  └─────────────────────────────────────┘│
│  ┌─────────────────────────────────────┐│
│  │ 💧 Drink water     🔥 30 days   ✓  ││
│  └─────────────────────────────────────┘│
│  ┌─────────────────────────────────────┐│
│  │ 🏋️ Workout          🔥 0 days    ○  ││
│  └─────────────────────────────────────┘│
├─────────────────────────────────────────┤
│  + Add new habit (FAB or inline button) │
└─────────────────────────────────────────┘
```

### File: `app/(tabs)/index.tsx`

This is the route file. It composes the screen from components.

```typescript
// Pseudocode structure — implement with real components from Phase 1
export default function TodayScreen() {
  const { habits, isLoading, loadHabits } = useHabitStore();
  const { toggleHabit, isToggling } = useCompletionStore();
  const today = getTodayString();

  // Filter to habits due today, sorted by: incomplete first, then sort_order
  const todayHabits = habits
    .filter(h => h.isDueToday)
    .sort((a, b) => {
      if (a.isCompletedToday !== b.isCompletedToday) {
        return a.isCompletedToday ? 1 : -1; // Incomplete first
      }
      return a.sortOrder - b.sortOrder;
    });

  const completedCount = todayHabits.filter(h => h.isCompletedToday).length;
  const totalCount = todayHabits.length;

  return (
    <SafeAreaView>
      <TodayHeader date={today} />
      <DailyProgressRing completed={completedCount} total={totalCount} />
      <FlatList
        data={todayHabits}
        renderItem={({ item }) => (
          <HabitCard
            habit={item}
            onToggle={() => toggleHabit(item.id)}
            isToggling={isToggling === item.id}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No habits yet"
            description="Start building your routine by adding your first habit."
            actionLabel="Add habit"
            onAction={() => router.push('/habit/create')}
          />
        }
        onRefresh={loadHabits}
        refreshing={isLoading}
      />
      <AddHabitFAB onPress={() => router.push('/habit/create')} />
    </SafeAreaView>
  );
}
```

### Component: `src/components/habits/HabitCard.tsx`

The most important component in the app.

**Props:**
```typescript
interface HabitCardProps {
  habit: HabitWithStreak;
  onToggle: () => void;
  isToggling: boolean;
  onLongPress?: () => void;  // For future: edit/delete menu
}
```

**Layout:**
```
┌──────────────────────────────────────────────────┐
│  [emoji]  Habit name           🔥 12    [✓ / ○] │
│           Mon Wed Fri          streak            │
└──────────────────────────────────────────────────┘
```

**Behavior:**
- Left side: emoji (24px) + habit name (16px semibold) + subtitle showing frequency (12px secondary text: "Every day" or "Mon, Wed, Fri" or "3x per week")
- Middle: streak badge showing flame emoji + streak count. Color: amber when streak > 0, gray when 0.
- Right side: completion toggle button (44x44 touch target)
  - Uncompleted: empty circle with habit color border (2px)
  - Completed: filled circle with habit color + white checkmark + scale animation
- Card background: white (dark: surface)
- When completed: card has subtle opacity reduction (0.7) to visually "de-emphasize" it
- Tap on card (not on toggle): navigate to habit detail/edit
- Tap on toggle: fires onToggle with haptic feedback

**Animation on completion (React Native Reanimated):**
```
1. Toggle circle: scale(1 → 1.3 → 1) over 300ms with spring physics
2. Checkmark: fade in from 0 to 1 over 200ms
3. Fill color: animate from transparent to habit color over 200ms
4. Card: brief scale(1 → 0.98 → 1) pulse
5. Streak number: if incrementing, roll up (old number slides up and out, new slides up from below)
6. Haptic: 'success' type feedback at the moment of completion
```

**Animation on un-completion (undo):**
```
1. Toggle circle: reverse the fill animation
2. Checkmark: fade out
3. Streak number: roll down if decrementing
4. Haptic: 'light' type feedback
```

### Component: `src/components/habits/CompletionRing.tsx`

The animated circular toggle.

**Implementation notes:**
- Use `react-native-reanimated` shared values for animation state
- Use `react-native-svg` for the circle and checkmark path
- Circle border: 2px of habit color
- Fill: animated from 0% to 100% (radial wipe or simple fill)
- Checkmark: SVG path `M6 12L10 16L18 8` (classic checkmark)
- Size: 32px circle, inside a 44px touch target (Pressable wrapper)

### Component: `src/components/habits/DailyProgressRing.tsx`

Shows overall daily progress.

**Layout:**
```
    ╭──────╮
    │ 4/6  │   ← Large ring with progress arc
    │ done │
    ╰──────╯
   "Great progress!"  ← Motivational subtitle
```

**Behavior:**
- Ring diameter: 80px
- Ring stroke: 6px
- Background track: gray (light: #E5E7EB, dark: #2D2D2D)
- Progress arc: gradient from pulse-primary to pulse-success based on completion %
- Center text: "X/Y" in 24px bold + "done" in 12px secondary
- Subtitle below ring changes based on progress:
  - 0%: "Let's get started!"
  - 1-49%: "Keep going!"
  - 50-99%: "Great progress!"
  - 100%: "All done! 🎉"
- Animate the arc on mount and when values change

### Acceptance criteria

- [ ] Today view shows all habits due today
- [ ] Habits are sorted: incomplete first, then by sortOrder
- [ ] Tapping the completion toggle marks habit as done with animation
- [ ] Tapping again un-marks it (toggle behavior)
- [ ] Streak count updates immediately after toggle
- [ ] Daily progress ring updates immediately after toggle
- [ ] Empty state shows when no habits exist
- [ ] "Add habit" button navigates to create screen
- [ ] Pull-to-refresh reloads all data
- [ ] Completed habits have reduced opacity
- [ ] Haptic feedback fires on toggle (when enabled in settings)
- [ ] All animations run at 60fps (no frame drops)
- [ ] Screen loads in under 500ms with 10 habits

### Test checklist

```
TEST 2.1.1: Empty state
  → Fresh app with 0 habits
  → Empty state component visible with "Add habit" button
  → Tap "Add habit" → navigates to create screen

TEST 2.1.2: Habits display correctly
  → Create 3 habits (daily, Mon/Wed/Fri, 3x/week)
  → Today view shows correct habits (based on what's due today)
  → Each card shows emoji, name, frequency subtitle, streak count, toggle

TEST 2.1.3: Toggle completion
  → Tap toggle on uncompleted habit
  → Circle fills with color, checkmark appears, haptic fires
  → Streak count increments (if applicable)
  → Progress ring updates (e.g., "1/3 done")
  → Card moves to bottom of list (completed section)

TEST 2.1.4: Toggle off (undo)
  → Tap toggle on completed habit
  → Circle empties, checkmark disappears
  → Streak count decrements
  → Progress ring updates
  → Card moves back to top of list

TEST 2.1.5: Specific-day habit filtering
  → Create a Mon/Wed/Fri habit
  → If today is Tuesday → habit does NOT appear in today view
  → If today is Wednesday → habit DOES appear

TEST 2.1.6: Streak display accuracy
  → Create habit, complete it for 5 consecutive days
  → Streak badge shows "🔥 5"
  → Miss one day → streak resets to 0 (badge shows gray)

TEST 2.1.7: Progress ring accuracy
  → 3 habits due today, 0 completed → ring at 0%, "Let's get started!"
  → Complete 1 → ring at 33%, "Keep going!"
  → Complete 2 → ring at 67%, "Great progress!"
  → Complete all 3 → ring at 100%, "All done! 🎉"

TEST 2.1.8: Pull to refresh
  → Pull down on the list → loading indicator shows → data reloads

TEST 2.1.9: Performance with many habits
  → Create 20 habits → today view loads in < 500ms
  → Scrolling is smooth (no frame drops)
  → Toggle animation is smooth

TEST 2.1.10: Navigate to edit
  → Tap on a habit card (not on the toggle) → navigates to edit screen for that habit
```

---

## 2.2 — Create / Edit habit screen

### What to do

A modal screen for creating a new habit or editing an existing one. Same component handles both modes.

### Screen layout

```
┌─────────────────────────────────────────┐
│  [✕ Cancel]    New Habit    [✓ Save]    │
├─────────────────────────────────────────┤
│                                         │
│  ┌────────┐                             │
│  │  🧘    │  ← Tap to change emoji      │
│  └────────┘                             │
│                                         │
│  Habit name: [___________________]      │
│                                         │
│  Color:  ● ● ● ● ● ● ● ●              │
│                                         │
│  Frequency:                             │
│  [Every day] [Specific days] [X/week]   │
│                                         │
│  (If specific days selected:)           │
│  [M] [T] [W] [T] [F] [S] [S]           │
│                                         │
│  (If X/week selected:)                  │
│  Times per week: [- 3 +]               │
│                                         │
│  Reminder:  [○ Off]  [● On → 9:00 AM]  │
│                                         │
├─────────────────────────────────────────┤
│  (Edit mode only:)                      │
│  [Archive habit]  [Delete habit]        │
└─────────────────────────────────────────┘
```

### File: `app/habit/create.tsx` and `app/habit/[id].tsx`

Both routes render the same form component with different initial state.

### Component: `src/components/habits/HabitForm.tsx`

**Props:**
```typescript
interface HabitFormProps {
  initialHabit?: Habit;           // undefined = create mode, defined = edit mode
  onSave: (input: CreateHabitInput | UpdateHabitInput) => Promise<void>;
  onDelete?: () => Promise<void>; // Only in edit mode
  onCancel: () => void;
}
```

**State:**
```typescript
const [name, setName] = useState(initialHabit?.name ?? '');
const [emoji, setEmoji] = useState(initialHabit?.emoji ?? '⭐');
const [color, setColor] = useState<HabitColor>(initialHabit?.color ?? '#6C5CE7');
const [frequency, setFrequency] = useState<HabitFrequency>(initialHabit?.frequency ?? 'daily');
const [targetDays, setTargetDays] = useState<number[]>(initialHabit?.targetDays ?? [1,2,3,4,5]); // Default weekdays
const [targetCount, setTargetCount] = useState(initialHabit?.targetCount ?? 3);
const [showEmojiPicker, setShowEmojiPicker] = useState(false);
```

**Validation rules:**
- Name is required (min 1 char, max 50 chars)
- Name is trimmed of whitespace before saving
- If frequency is 'specific_days', at least one day must be selected
- If frequency is 'times_per_week', targetCount must be 1–7
- Save button is disabled until validation passes

**Behavior:**
- Emoji picker: tapping the emoji circle opens the IconPicker as a bottom sheet or expandable section
- Color picker: row of 8 circles, tap to select (ColorPicker component)
- Frequency selector: 3 segmented control buttons
- Day selector (specific_days mode): 7 circular buttons for each day, toggle on/off, min 1 required
- Times per week (times_per_week mode): stepper control with minus/plus buttons, shows number in the middle
- Save: calls onSave and closes the modal
- Cancel: if form is dirty (changed from initial), show confirmation alert. Otherwise close immediately
- Delete: show confirmation alert "This will delete the habit and all its history. This cannot be undone."
- Archive: show confirmation "This habit will be hidden but its data will be preserved."

### Component: `src/components/habits/FrequencyPicker.tsx`

**Props:**
```typescript
interface FrequencyPickerProps {
  frequency: HabitFrequency;
  onFrequencyChange: (f: HabitFrequency) => void;
  targetDays: number[];
  onTargetDaysChange: (days: number[]) => void;
  targetCount: number;
  onTargetCountChange: (count: number) => void;
}
```

**Day selector behavior:**
- Each day is a 40px circle
- Selected: filled with habit color, white text
- Unselected: transparent bg, border, secondary text
- Attempting to deselect the last remaining day: show haptic error + brief shake animation
- Day abbreviations: M T W T F S S (matches locale if possible)

### Acceptance criteria

- [ ] Create mode: form is empty with defaults (⭐ emoji, purple color, daily frequency)
- [ ] Edit mode: form pre-fills with existing habit data
- [ ] Name field validates min/max length
- [ ] Emoji picker opens and selection updates the preview
- [ ] Color picker selection updates the emoji circle border color
- [ ] All three frequency modes work and show/hide their respective sub-controls
- [ ] Day selector enforces minimum 1 day selected
- [ ] Times per week stepper is bounded to 1–7
- [ ] Save button is disabled when form is invalid
- [ ] Save creates/updates the habit and closes modal
- [ ] Cancel with dirty form shows confirmation
- [ ] Cancel with clean form closes immediately
- [ ] Delete shows confirmation then deletes habit + all completions
- [ ] Archive hides the habit without deleting data
- [ ] Keyboard avoidance: form scrolls when keyboard opens so active field is visible

### Test checklist

```
TEST 2.2.1: Create a daily habit
  → Navigate to create → enter name "Meditate" → select 🧘 emoji → select teal color
  → Frequency = "Every day" (default)
  → Tap Save → modal closes → habit appears in Today view
  → Habit has correct emoji, name, color, frequency

TEST 2.2.2: Create a specific-days habit
  → Navigate to create → enter name "Gym"
  → Select frequency "Specific days" → select Mon, Wed, Fri
  → Tap Save → habit created
  → If today is one of those days, it appears in Today view
  → If not, it doesn't appear

TEST 2.2.3: Create a times-per-week habit
  → Navigate to create → enter name "Call family"
  → Select frequency "X per week" → set to 2
  → Tap Save → habit created → appears in Today view (always shows for X/week)

TEST 2.2.4: Validation — empty name
  → Leave name blank → Save button is disabled
  → Type a name → Save button enables

TEST 2.2.5: Validation — name too long
  → Type 51+ characters → input stops accepting or shows error
  → Trim to 50 → Save enables

TEST 2.2.6: Validation — no days selected
  → Select "Specific days" → deselect all days
  → Last day tap shows error shake, day stays selected

TEST 2.2.7: Edit mode pre-fill
  → Create a habit with specific settings
  → Tap on the habit card → edit screen opens
  → All fields match the created habit

TEST 2.2.8: Edit and save
  → Change the habit name from "Meditate" to "Morning meditation"
  → Save → Today view shows updated name

TEST 2.2.9: Delete habit
  → Edit a habit → tap "Delete habit"
  → Confirmation dialog appears
  → Confirm → habit removed from Today view
  → All completions for that habit are also gone

TEST 2.2.10: Cancel with dirty form
  → Change the name → tap Cancel
  → Alert: "Discard changes?" → Confirm → modal closes
  → Habit is unchanged

TEST 2.2.11: Cancel with clean form
  → Open edit → don't change anything → tap Cancel
  → Modal closes immediately (no alert)

TEST 2.2.12: Keyboard behavior
  → Tap name field → keyboard opens
  → Scroll to see the rest of the form → frequency picker is accessible
  → Tap outside → keyboard dismisses
```

---

## 2.3 — Calendar heatmap view

### What to do

A GitHub-style contribution heatmap showing habit completion history. User can select a specific habit or see "All habits" aggregate.

### Screen layout

```
┌─────────────────────────────────────────┐
│  Calendar          [Habit picker ▼]     │
├─────────────────────────────────────────┤
│                                         │
│  March 2026                             │
│  ┌─┬─┬─┬─┬─┬─┬─┐                       │
│  │M│T│W│T│F│S│S│  ← Day headers        │
│  ├─┼─┼─┼─┼─┼─┼─┤                       │
│  │ │ │ │ │ │ │1│  ← Empty / filled      │
│  │2│3│4│5│6│7│8│     squares             │
│  │9│⬛│⬛│⬛│⬛│⬛│⬛│  ← Filled = done    │
│  │⬛│⬛│⬛│⬛│⬛│ │ │                      │
│  │⬛│⬛│⬛│ │ │ │ │                       │
│  └─┴─┴─┴─┴─┴─┴─┘                       │
│                                         │
│  February 2026                          │
│  ┌─┬─┬─┬─┬─┬─┬─┐                       │
│  │ │ │ │ │ │ │ │  (scrollable months)   │
│  └─┴─┴─┴─┴─┴─┴─┘                       │
│                                         │
├─────────────────────────────────────────┤
│  Selected day detail:                   │
│  "March 20, 2026"                       │
│  ✓ Meditate  ✓ Read  ○ Workout          │
└─────────────────────────────────────────┘
```

### Component: `src/components/calendar/HeatmapGrid.tsx`

**Props:**
```typescript
interface HeatmapGridProps {
  completions: Completion[];
  habitColor: HabitColor;    // Color for the fill squares
  month: number;             // 0-indexed
  year: number;
  weekStartsOn: 0 | 1;
  onDayPress: (date: string) => void;
  selectedDate?: string;
}
```

**Square colors (for single-habit view):**
- No completion: light gray (light: #F3F4F6, dark: #2D2D2D)
- Completed (done): habit's color at full opacity
- Skipped: habit's color at 30% opacity
- Not due (specific-days habit on non-target day): no square / very light outline only
- Future dates: hidden or very faint outline
- Selected date: 2px border ring around the square
- Today: subtle dot indicator below the square

**Square colors (for "All habits" aggregate view):**
- Color intensity scales with completion percentage for that day
- 0% complete: light gray
- 1-33%: habit color at 25% opacity
- 34-66%: habit color at 50% opacity
- 67-99%: habit color at 75% opacity
- 100%: habit color at full opacity

**Square size:** Calculate dynamically to fill the available width with 7 columns + 6 gaps. Approximately 40px per square with 4px gap.

### Component: `src/components/calendar/MonthView.tsx`

Renders a single month's grid with header.

**Props:**
```typescript
interface MonthViewProps {
  month: number;
  year: number;
  completions: Map<string, Completion[]>;  // date → completions
  selectedHabitId: string | null;          // null = all habits
  weekStartsOn: 0 | 1;
  onDayPress: (date: string) => void;
  selectedDate?: string;
}
```

### Screen: `app/(tabs)/calendar.tsx`

- Habit picker at top: dropdown or horizontal scroll pill list with "All" + each habit name
- Scrollable list of months (current month at top, older months below)
- Load 3 months initially, load more on scroll
- Tapping a day shows a bottom detail section with completion status for each habit on that day
- Allow toggling completions from the calendar view (tap a habit in the detail section)

### Acceptance criteria

- [ ] Calendar shows current month with correct day alignment
- [ ] Scrolling loads previous months
- [ ] Habit picker filters the heatmap to a single habit or all habits
- [ ] Square colors correctly reflect completion status
- [ ] Tapping a day shows the detail section for that date
- [ ] Today is visually distinguished
- [ ] Future dates are not interactive
- [ ] Aggregate view shows intensity based on completion percentage
- [ ] Week starts on the correct day (Monday or Sunday per settings)
- [ ] Scrolling through months is smooth (no jank)

### Test checklist

```
TEST 2.3.1: Current month renders correctly
  → March 2026 starts on Sunday → first square should be in the correct column
  → Day numbers are correct (1-31 for March)

TEST 2.3.2: Single habit heatmap
  → Select a habit with 10 completions in March
  → 10 squares are colored, rest are gray
  → Color matches the habit's assigned color

TEST 2.3.3: All habits aggregate
  → Select "All" → squares show intensity
  → Day with 3/3 habits done = full color
  → Day with 1/3 habits done = 33% opacity
  → Day with 0/3 done = gray

TEST 2.3.4: Day detail view
  → Tap on March 18 → detail shows all habits and their status on that date
  → Completed habits show ✓, incomplete show ○

TEST 2.3.5: Specific-days habit on calendar
  → Mon/Wed/Fri habit → Tue/Thu/Sat/Sun squares show as "not applicable" (light outline)

TEST 2.3.6: Scroll to previous months
  → Scroll down → February appears → January appears
  → Each month shows correct data

TEST 2.3.7: Future dates not interactive
  → Dates after today are dimmed and non-tappable

TEST 2.3.8: Week starts on Monday
  → Settings: weekStartsOn = 1
  → First column header is "M", last is "S" (Sunday)

TEST 2.3.9: Toggle from calendar
  → Tap a day → see detail → tap a habit's toggle → completion changes
  → Heatmap square updates color immediately
```

---

## 2.4 — Stats view (basic analytics)

### What to do

Show weekly completion statistics. Keep it simple for MVP — just the data users need to stay motivated.

### Screen layout

```
┌─────────────────────────────────────────┐
│  Stats                 [This week ▼]    │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│  │ 85%      │ │ 23       │ │ 🔥 12   │ │
│  │ Complete  │ │ Check-ins│ │ Best    │ │
│  └──────────┘ └──────────┘ │ streak  │ │
│                             └─────────┘ │
│                                         │
│  Weekly breakdown                       │
│  ┌─────────────────────────────────────┐│
│  │  Mon  ████████████  4/4  100%      ││
│  │  Tue  ████████░░░░  3/4   75%      ││
│  │  Wed  ████████████  4/4  100%      ││
│  │  Thu  ████░░░░░░░░  1/4   25%      ││
│  │  Fri  ████████████  4/4  100%      ││
│  │  Sat  ████████░░░░  3/4   75%      ││
│  │  Sun  ░░░░░░░░░░░░  0/4    0%      ││
│  └─────────────────────────────────────┘│
│                                         │
│  Best day: Monday                       │
│  Needs work: Sunday                     │
│                                         │
│  Per habit this week                    │
│  ┌─────────────────────────────────────┐│
│  │ 🧘 Meditate          7/7   100% ✨ ││
│  │ 📚 Read              5/7    71%    ││
│  │ 🏋️ Workout            3/5    60%    ││
│  │ 💧 Water             4/7    57%    ││
│  └─────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

### Implementation details

**Data calculation hook: `src/hooks/useWeeklyStats.ts`**

```typescript
interface UseWeeklyStatsResult {
  overallRate: number;          // 0.0 to 1.0
  totalCheckIns: number;
  bestStreak: number;           // Best current streak across all habits
  dailyBreakdown: {
    day: string;                // 'Mon', 'Tue', etc.
    date: string;               // YYYY-MM-DD
    completed: number;
    due: number;
    rate: number;
  }[];
  bestDay: string;
  worstDay: string;
  perHabit: {
    habit: HabitWithStreak;
    completed: number;
    due: number;
    rate: number;
  }[];
}
```

**Calculation logic:**
1. Get the current week's date range (Mon–Sun or Sun–Sat based on settings)
2. For each day in the range, get all habits that were due and all completions
3. Calculate daily completion rates
4. Aggregate for the overall rate
5. Sort per-habit list by completion rate descending
6. Best day = day with highest rate, worst day = lowest rate

**Components:**

`src/components/charts/WeeklyBar.tsx` — horizontal bar chart
- One bar per day
- Bar width proportional to completion rate
- Filled portion in pulse-success color, unfilled in gray
- Show "X/Y" and percentage on the right
- Animate bars on mount (grow from left)

### Acceptance criteria

- [ ] Three summary cards show correct data for current week
- [ ] Weekly breakdown shows one bar per day with correct completion count
- [ ] Best day and worst day are identified correctly
- [ ] Per-habit breakdown shows each habit's weekly completion rate
- [ ] Habits sorted by completion rate (highest first)
- [ ] 100% completion habits get a ✨ indicator
- [ ] All numbers update when a habit is toggled on the Today view
- [ ] Week picker allows switching between current and past weeks

### Test checklist

```
TEST 2.4.1: Stats with no data
  → Fresh app → stats shows "0% complete", "0 check-ins"
  → Bars are all empty → no crash

TEST 2.4.2: Stats after some completions
  → Create 3 daily habits, complete 2 today
  → Stats for today shows 2/3 (67%)
  → Overall weekly rate accounts for past days too

TEST 2.4.3: Best/worst day accuracy
  → Complete all habits on Monday, none on Sunday
  → Best day = Monday, Worst day = Sunday

TEST 2.4.4: Per-habit breakdown
  → Habit A: 7/7 this week (100%) → shows first with ✨
  → Habit B: 3/7 this week (43%) → shows last
  → Sorted descending by rate

TEST 2.4.5: Specific-days habit in stats
  → Mon/Wed/Fri habit → "due" count for the week = 3, not 7
  → Completing all 3 = 100% rate

TEST 2.4.6: Week navigation
  → Switch to "Last week" → shows data from previous 7 days
  → Switch back to "This week" → shows current data

TEST 2.4.7: Real-time update
  → Have stats screen open → switch to Today tab → complete a habit → switch back to Stats
  → Numbers have updated
```

---

## 2.5 — Streak calculation integration

### What to do

Wire up the streak calculator to show accurate streak data everywhere: Today view badges, Calendar view, and Stats view. This is the glue between the pure function (Phase 1) and the UI.

### Hook: `src/hooks/useStreaks.ts`

```typescript
export function useStreaks(habitId: string) {
  const [streak, setStreak] = useState<StreakInfo>({ current: 0, longest: 0, isCompletedToday: false, lastCompletedDate: null });
  const today = getTodayString();

  useEffect(() => {
    async function load() {
      const completions = await getCompletionsForHabitAll(habitId);
      const habit = await getHabitById(habitId);
      if (!habit) return;
      const dates = completions.filter(c => c.status === 'done').map(c => c.completedAt);
      const result = calculateStreak(dates, habit.targetDays, today);
      setStreak(result);
    }
    load();
  }, [habitId, today]);

  return streak;
}
```

### Acceptance criteria

- [ ] Streak badges show correct current streak count
- [ ] Streak resets to 0 when a day is missed
- [ ] Specific-day habits don't break streak on non-target days
- [ ] Completing a habit immediately updates the streak badge (no reload needed)
- [ ] "Longest streak" is tracked and shown in edit/detail view
- [ ] Streak of 0 shows gray badge, streak > 0 shows amber badge

### Test checklist

```
TEST 2.5.1: New habit starts at streak 0
  → Create a habit → badge shows "0" or no flame

TEST 2.5.2: First completion gives streak of 1
  → Complete habit today → badge shows "🔥 1"

TEST 2.5.3: Consecutive days build streak
  → (Simulate by creating backdated completions in DB)
  → 5 consecutive days → badge shows "🔥 5"

TEST 2.5.4: Missing a day resets streak
  → Complete Mon, Tue, skip Wed, complete Thu (today)
  → Current streak = 1 (Thu only), longest = 2 (Mon-Tue)

TEST 2.5.5: Specific-day streak skips non-target days
  → Mon/Wed/Fri habit → complete Mon + Wed + Fri
  → Streak = 3 (Tue, Thu are not breaks)

TEST 2.5.6: Un-check today reduces streak
  → Streak is 5 (today is day 5) → un-check today
  → Streak drops to 0 (today is missed) or 4 (depending on time of day logic)
  → Badge updates immediately
```

---

## Phase 2 completion gate

**Phase 2 is DONE when ALL of the following are true:**

- [ ] User can create a habit with name, emoji, color, and frequency options
- [ ] User can edit an existing habit (all fields)
- [ ] User can delete a habit with confirmation (cascades completions)
- [ ] User can archive a habit
- [ ] Today view shows all due habits sorted correctly
- [ ] One-tap toggle marks habits complete/incomplete with satisfying animation
- [ ] Streak badges show accurate counts and update in real-time
- [ ] Daily progress ring shows correct X/Y count
- [ ] Calendar heatmap shows completion history with correct colors
- [ ] Calendar allows filtering by individual habit or all habits
- [ ] Tapping a calendar day shows completion detail for that date
- [ ] Stats view shows weekly completion rate, daily breakdown, and per-habit rates
- [ ] All data persists across app restarts (SQLite)
- [ ] No crashes or ANRs during normal usage
- [ ] All animations run at 60fps

**What this does NOT include** (deferred to Phase 3):
- Notifications / reminders
- Dark mode toggle (follows system only)
- Data export
- Widgets
- Drag-and-drop reordering
- Settings screen implementation
