# PULSE — Phase 6: Retention & Growth Mechanics

> **Goal**: Build the features that keep users from churning and drive organic discovery. Streak freeze prevents the #1 reason users quit. Quick-start onboarding maximizes activation. Smart review prompts drive ASO. Year-in-review creates an annual viral moment. By the end of this phase, Pulse has the retention profile of a top-10 habit app.
>
> **Duration estimate**: 1–2 weeks
> **Depends on**: Phase 3 (Polish) — notifications, settings, dark mode working
> **Can run in parallel with**: Phase 5 (Shareable Cards)

---

## 6.1 — Streak freeze system

### What to do

Automatically protect users from losing their streak when they miss ONE day per week. This is Duolingo's most powerful retention mechanic — users who build streaks beyond 7 days are 2.3x more likely to continue engaging daily. The biggest drop-off in habit apps is "I missed a day, my streak broke, and I gave up." Streak freeze eliminates this.

### How it works

- Every user gets 1 streak freeze per week (resets on the first day of each week, per their week-start setting)
- When the streak calculator detects a missed applicable day, it checks: "Does this user have a freeze available?"
- If YES: the freeze is consumed, the streak continues, the missed day shows as a special "frozen" state in the calendar
- If NO: the streak breaks normally
- The freeze is applied AUTOMATICALLY — the user doesn't have to manually activate it
- Users can see their freeze status in the Today view header

### UI indicator

Add to the Today view header area:
```
┌─────────────────────────────────────┐
│  Today, March 20        ❄️ 1 freeze  │
│                         available    │
└─────────────────────────────────────┘
```

When freeze is used:
```
┌─────────────────────────────────────┐
│  Today, March 21        ❄️ 0 freezes │
│  (yesterday's streak was saved!)     │
└─────────────────────────────────────┘
```

### Calendar display

- Normal completed day: solid habit color square
- Skipped day: habit color at 30% opacity
- Frozen day (streak freeze used): special icon — snowflake overlay or blue-tinted square with ice crystal indicator
- Missed day (no freeze): empty/gray square

### Data model

```sql
-- Track freeze usage per week
CREATE TABLE streak_freezes (
  id              TEXT PRIMARY KEY,
  habit_id        TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  frozen_date     TEXT NOT NULL,        -- YYYY-MM-DD: the date that was "frozen"
  week_start      TEXT NOT NULL,        -- YYYY-MM-DD: the Monday/Sunday of that week
  created_at      TEXT NOT NULL,
  UNIQUE(habit_id, frozen_date)
);
```

### Streak calculator modification

Update `src/utils/streakCalculator.ts`:

```typescript
export function calculateStreakWithFreezes(
  completionDates: string[],
  frozenDates: string[],          // NEW: dates where freeze was applied
  targetDays: number[] | null,
  today: string
): StreakInfo {
  // Same logic as before, but:
  // When walking backwards through applicable days:
  // - If the day has a completion → streak continues
  // - If the day is in frozenDates → streak continues (freeze saved it)
  // - If the day has neither → streak breaks
  //
  // Frozen days count as "maintained" (streak number stays the same)
  // but do NOT increment the streak count.
  // So a 10-day streak with 1 freeze is "10 days" not "11 days"
}
```

### Freeze logic per habit

```typescript
function shouldAutoFreeze(
  habitId: string,
  missedDate: string,
  weekStartsOn: 0 | 1
): boolean {
  // 1. Calculate the week that missedDate falls in
  // 2. Check: has a freeze already been used for this habit in this week?
  // 3. If no freeze used this week → apply freeze, return true
  // 4. If freeze already used this week → no freeze, return false
}
```

### When freeze is applied

The freeze check happens when:
1. The user opens the app and the Today view loads (checks if yesterday was missed)
2. At midnight rollover if the app is in the foreground
3. When completing a habit (recalculates streak which checks previous days)

The freeze is applied retroactively to the PREVIOUS missed day, not proactively.

### Settings integration

Add to settings screen:
```
STREAK FREEZE
Streak freeze          [toggle ON]
"Automatically save your streak once per week
when you miss a day. The missed day won't
count toward your streak, but won't break it."
```

Users who want "hard mode" (no safety net) can disable this.

### Acceptance criteria

- [ ] 1 freeze available per habit per week
- [ ] Freeze count resets at the start of each week (based on week-start setting)
- [ ] Freeze is applied automatically when a missed day is detected
- [ ] Frozen day appears in calendar with distinct visual (snowflake/ice indicator)
- [ ] Streak continues through a frozen day (not incremented, not broken)
- [ ] Second missed day in the same week breaks the streak (only 1 freeze)
- [ ] Freeze status visible in Today view header
- [ ] Freeze can be toggled off in settings
- [ ] When disabled, existing freezes are preserved but no new ones are applied
- [ ] Streak calculator correctly handles sequences with frozen days
- [ ] "Used a freeze" notification/toast appears when freeze is consumed

### Test checklist

```
TEST 6.1.1: Freeze saves a streak
  → Build a 10-day streak → miss day 11 → open app on day 12
  → Streak shows as 10 (not 0)
  → Day 11 shows frozen indicator in calendar
  → Toast: "Streak freeze saved your 🧘 Meditate streak!"

TEST 6.1.2: Second miss in same week breaks streak
  → Build a 10-day streak → miss day 11 (freeze used) → miss day 13
  → Streak resets to 0
  → Day 11 shows frozen, day 13 shows missed

TEST 6.1.3: Freeze resets weekly
  → Use freeze on Monday → new week starts next Monday
  → Miss a day in the new week → freeze applied again (new week, new freeze)

TEST 6.1.4: Multiple habits independent freezes
  → Habit A and Habit B both have 10-day streaks
  → Miss both on the same day → both get freeze applied independently
  → Each habit has its own 1/week freeze budget

TEST 6.1.5: Freeze off in settings
  → Settings → disable streak freeze → miss a day
  → Streak breaks normally, no freeze applied

TEST 6.1.6: Specific-days habit freeze
  → Mon/Wed/Fri habit → miss Wednesday → freeze applied
  → Thursday and Friday are not applicable days (not "misses")
  → Next Monday: if missed, streak breaks (freeze already used this week on Wed)

TEST 6.1.7: Calendar visual distinction
  → View calendar for a month with frozen days
  → Frozen days look visually distinct from completed, skipped, and missed days
  → Easy to tell at a glance which days were frozen

TEST 6.1.8: Freeze indicator in Today header
  → Start of week: header shows "❄️ 1 freeze available"
  → After using freeze: shows "❄️ 0 freezes"
  → Start of new week: resets to "❄️ 1 freeze available"

TEST 6.1.9: Frozen day doesn't increment streak
  → 10-day streak → day 11 frozen → complete day 12
  → Streak is 11 (not 12) — frozen day maintained but didn't add
```

---

## 6.2 — Quick-start onboarding

### What to do

Reduce time-to-first-value from "minutes" to "under 30 seconds." New users should check off their first habit within 30 seconds of opening the app. The onboarding is 3 screens maximum, and the fastest path skips directly to a pre-populated Today view.

### Onboarding flow

```
Screen 1: Welcome (5 seconds max)
┌─────────────────────────────────────┐
│                                     │
│          [Pulse icon]               │
│                                     │
│    "Build habits that stick."       │
│                                     │
│    Pay once. No subscriptions.      │
│    No account needed.               │
│                                     │
│   ┌─────────────────────────────┐   │
│   │     Get started  →          │   │
│   └─────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘

Screen 2: Pick your habits (15 seconds)
┌─────────────────────────────────────┐
│                                     │
│  "What do you want to build?"       │
│   Pick a few to start.              │
│                                     │
│  ┌─────────┐ ┌──────────┐          │
│  │🧘 Meditate│ │📚 Read    │         │
│  └─────────┘ └──────────┘          │
│  ┌─────────┐ ┌──────────┐          │
│  │💧 Water  │ │🏋️ Workout │         │
│  └─────────┘ └──────────┘          │
│  ┌─────────┐ ┌──────────┐          │
│  │✍️ Journal│ │💤 Sleep   │         │
│  └─────────┘ └──────────┘          │
│  ┌─────────┐ ┌──────────┐          │
│  │🚶 Walk   │ │📱 No phone│         │
│  └─────────┘ └──────────┘          │
│  ┌─────────┐ ┌──────────┐          │
│  │🌱 Learn  │ │☕ Morning │         │
│  │  something│ │  routine  │         │
│  └─────────┘ └──────────┘          │
│                                     │
│  Or [create your own →]             │
│                                     │
│   Selected: 3         [Continue →]  │
│                                     │
└─────────────────────────────────────┘

Screen 3: Set your reminder (10 seconds)
┌─────────────────────────────────────┐
│                                     │
│  "When do you want a reminder?"     │
│                                     │
│  ┌────────────────────────────┐     │
│  │  Morning       9:00 AM    │     │
│  └────────────────────────────┘     │
│                                     │
│  [Skip — I'll set this later]       │
│                                     │
│   ┌─────────────────────────────┐   │
│   │     Start tracking  →       │   │
│   └─────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘

→ Today view with selected habits ready to check off!
```

### Habit templates (pre-built)

```typescript
interface HabitTemplate {
  name: string;
  emoji: string;
  color: HabitColor;
  frequency: HabitFrequency;
  targetDays: number[] | null;
  category: 'health' | 'mind' | 'productivity' | 'fitness' | 'self-care';
  defaultReminderTime: string;     // Suggested time
}

const HABIT_TEMPLATES: HabitTemplate[] = [
  // Health
  { name: 'Drink water',      emoji: '💧', color: '#0984E3', frequency: 'daily',         targetDays: null, category: 'health',       defaultReminderTime: '08:00' },
  { name: 'Sleep 8 hours',    emoji: '💤', color: '#6C5CE7', frequency: 'daily',         targetDays: null, category: 'health',       defaultReminderTime: '22:00' },
  { name: 'Take vitamins',    emoji: '💊', color: '#00C48C', frequency: 'daily',         targetDays: null, category: 'health',       defaultReminderTime: '08:30' },
  { name: 'No junk food',     emoji: '🥗', color: '#00CEC9', frequency: 'daily',         targetDays: null, category: 'health',       defaultReminderTime: '12:00' },

  // Mind
  { name: 'Meditate',         emoji: '🧘', color: '#6C5CE7', frequency: 'daily',         targetDays: null, category: 'mind',         defaultReminderTime: '07:00' },
  { name: 'Journal',          emoji: '✍️', color: '#E84393', frequency: 'daily',         targetDays: null, category: 'mind',         defaultReminderTime: '21:00' },
  { name: 'Read 30 minutes',  emoji: '📚', color: '#FFB020', frequency: 'daily',         targetDays: null, category: 'mind',         defaultReminderTime: '21:30' },
  { name: 'Learn something',  emoji: '🌱', color: '#00C48C', frequency: 'daily',         targetDays: null, category: 'mind',         defaultReminderTime: '19:00' },
  { name: 'No phone in bed',  emoji: '📱', color: '#FF6B6B', frequency: 'daily',         targetDays: null, category: 'mind',         defaultReminderTime: '22:00' },
  { name: 'Gratitude',        emoji: '🙏', color: '#FFB020', frequency: 'daily',         targetDays: null, category: 'mind',         defaultReminderTime: '07:30' },

  // Fitness
  { name: 'Workout',          emoji: '🏋️', color: '#FF6B6B', frequency: 'specific_days', targetDays: [1,3,5], category: 'fitness',   defaultReminderTime: '07:00' },
  { name: 'Walk 10k steps',   emoji: '🚶', color: '#00C48C', frequency: 'daily',         targetDays: null, category: 'fitness',       defaultReminderTime: '17:00' },
  { name: 'Stretch',          emoji: '🤸', color: '#00CEC9', frequency: 'daily',         targetDays: null, category: 'fitness',       defaultReminderTime: '07:30' },
  { name: 'Run',              emoji: '🏃', color: '#0984E3', frequency: 'times_per_week', targetDays: null, category: 'fitness',      defaultReminderTime: '06:30' },

  // Productivity
  { name: 'Morning routine',  emoji: '☀️', color: '#FFB020', frequency: 'daily',         targetDays: null, category: 'productivity',  defaultReminderTime: '06:00' },
  { name: 'Plan tomorrow',    emoji: '📝', color: '#636E72', frequency: 'daily',         targetDays: null, category: 'productivity',  defaultReminderTime: '21:00' },
  { name: 'Deep work block',  emoji: '🧠', color: '#6C5CE7', frequency: 'specific_days', targetDays: [1,2,3,4,5], category: 'productivity', defaultReminderTime: '09:00' },
  { name: 'Inbox zero',       emoji: '📧', color: '#0984E3', frequency: 'specific_days', targetDays: [1,2,3,4,5], category: 'productivity', defaultReminderTime: '16:00' },

  // Self-care
  { name: 'Skincare routine', emoji: '✨', color: '#E84393', frequency: 'daily',         targetDays: null, category: 'self-care',     defaultReminderTime: '07:00' },
  { name: 'Cook at home',     emoji: '🍳', color: '#FFB020', frequency: 'times_per_week', targetDays: null, category: 'self-care',    defaultReminderTime: '18:00' },
];
```

### Implementation

**Storage:** `onboarding_completed` flag in settings store. If false → show onboarding. If true → skip directly to Today view.

**Screen 2 (habit picker) behavior:**
- Templates shown as tappable pills/cards in a grid
- Tapping toggles selection (filled = selected, outline = not)
- Minimum 1 habit required, suggest 3 ("pick a few to start")
- Counter at bottom: "Selected: 3"
- "Create your own" link at bottom → goes to the standard create habit screen
- Selected templates are bulk-created with a single DB transaction

**Screen 3 (reminder) behavior:**
- Simple time picker defaulting to 9:00 AM
- This sets the DEFAULT reminder time for all selected habits
- "Skip" link → habits created without reminders
- Individual habit reminders can be customized later in settings

**Animation between screens:**
- Horizontal slide transition (left to right)
- Page dots at the bottom (● ● ○)
- Back gesture allowed on screens 2 and 3

### Acceptance criteria

- [ ] Onboarding shows ONLY on first launch (never again after completion)
- [ ] Screen 1 → Screen 2 → Screen 3 → Today view in under 30 seconds
- [ ] Habit templates are pre-populated with sensible defaults
- [ ] Selecting 3 templates and tapping "Start tracking" creates all 3 habits in DB
- [ ] Reminder time from Screen 3 is applied to all selected habits
- [ ] "Skip" on reminder screen creates habits without reminders
- [ ] "Create your own" link navigates to the custom create habit screen
- [ ] After onboarding, Today view shows the selected habits ready to check off
- [ ] Onboarding state persists (closing app mid-onboarding and reopening → resumes)
- [ ] Minimum 1 habit required to proceed past Screen 2
- [ ] Template grid scrolls if there are more templates than fit on screen

### Test checklist

```
TEST 6.2.1: First launch shows onboarding
  → Fresh install → open app → onboarding Screen 1 appears

TEST 6.2.2: Quick path (30 seconds)
  → Tap "Get started" → select 3 templates → tap "Continue"
  → Pick 9:00 AM → tap "Start tracking"
  → Timer: entire flow under 30 seconds
  → Today view shows 3 habits

TEST 6.2.3: Habits created correctly from templates
  → Select "Meditate" + "Drink water" + "Workout"
  → After onboarding, verify:
    → Meditate: daily, 🧘, purple
    → Drink water: daily, 💧, blue
    → Workout: Mon/Wed/Fri, 🏋️, coral
  → All have reminders set to chosen time

TEST 6.2.4: Skip reminders
  → Select habits → tap "Skip" on reminder screen
  → Habits created, none have reminders enabled
  → Settings later shows reminders are off for those habits

TEST 6.2.5: Create your own
  → On template screen, tap "Create your own"
  → Standard create habit screen opens
  → After creating, returns to onboarding flow (or Today view)

TEST 6.2.6: Second launch skips onboarding
  → Complete onboarding → close app → reopen
  → Goes directly to Today view, no onboarding

TEST 6.2.7: Minimum selection enforcement
  → On Screen 2, don't select any habits → "Continue" button is disabled
  → Select 1 → button enables

TEST 6.2.8: Onboarding resume after kill
  → Start onboarding → on Screen 2, force-kill the app
  → Reopen → onboarding resumes (or restarts from Screen 1)
  → Does NOT skip to Today with zero habits
```

---

## 6.3 — Smart review prompting

### What to do

Prompt for an App Store / Google Play review at the moment of peak user satisfaction — right after hitting a major milestone. This is the highest-impact ASO lever. Apps with more 5-star reviews rank higher in search, which drives more organic downloads.

### When to prompt

**Trigger conditions (ALL must be true):**
1. User just hit a 30-day streak OR completed their 100th total check-in (whichever comes first)
2. App has been installed for at least 7 days
3. User has NOT been prompted in the last 90 days
4. User has NOT previously left a review (approximated: if they've tapped "Rate" before)
5. App session count is at least 10 (they're a real user, not a tire-kicker)

**Why these conditions:**
- Day 30 or 100 completions = proven satisfaction (they've used it extensively)
- 7+ days installed = not a brand-new user who hasn't formed an opinion
- 90-day cooldown = respectful, not nagging
- 10+ sessions = genuine engagement, not someone who opened it twice

### Implementation

**Use native review API:**
```typescript
import * as StoreReview from 'expo-store-review';

async function maybePromptReview(): Promise<void> {
  const eligible = await checkReviewEligibility();
  if (!eligible) return;

  const isAvailable = await StoreReview.isAvailableAsync();
  if (!isAvailable) return;

  // Mark that we prompted (regardless of whether they actually review)
  await setSetting('last_review_prompt', new Date().toISOString());
  await setSetting('review_prompt_count', String(promptCount + 1));

  // This uses the NATIVE in-app review dialog
  // iOS: SKStoreReviewController (shows Apple's native overlay)
  // Android: Google's In-App Review API
  await StoreReview.requestReview();
}
```

**Tracking settings:**
```typescript
// Settings keys for review prompting
'last_review_prompt'   → ISO date string of last prompt
'review_prompt_count'  → Number of times prompted (max 3 lifetime)
'first_open_date'      → ISO date of first app open
'total_sessions'       → Number of app opens
```

**Integration points:**
- Call `maybePromptReview()` inside the milestone celebration flow
- AFTER the celebration overlay is dismissed (not during — don't interrupt the moment)
- Sequence: completion → milestone celebration → dismiss → 500ms delay → review prompt
- The review prompt is the NATIVE dialog (controlled by iOS/Android), not a custom modal

### Do NOT:
- Show a custom "Rate us!" popup (annoying, low conversion)
- Prompt before the user has proven satisfaction
- Prompt more than once per 90 days
- Prompt more than 3 times total lifetime
- Interrupt the milestone celebration with the review prompt

### Acceptance criteria

- [ ] Review prompt only triggers after meeting ALL 5 conditions
- [ ] Uses native `StoreReview.requestReview()` API (not a custom dialog)
- [ ] Prompt appears AFTER milestone celebration is dismissed
- [ ] 90-day cooldown is enforced between prompts
- [ ] Maximum 3 prompts lifetime
- [ ] First possible prompt is at day 30 streak (or 100 completions, whichever first)
- [ ] Prompt does not appear if app installed less than 7 days ago
- [ ] Prompt does not appear if fewer than 10 sessions
- [ ] All tracking data persists across app restarts

### Test checklist

```
TEST 6.3.1: Prompt triggers at day 30
  → Build a 30-day streak (backdate completions)
  → Complete day 30 → milestone celebration → dismiss
  → Native review dialog appears
  → (Note: in development, iOS may not show the actual dialog — verify via logs)

TEST 6.3.2: Prompt does NOT trigger at day 7
  → Build a 7-day streak → milestone celebration → dismiss
  → No review dialog appears (too early)

TEST 6.3.3: Cooldown enforced
  → Trigger review prompt at day 30 → dismiss
  → Reach day 66 milestone (36 days later, < 90 days)
  → No review prompt (cooldown active)

TEST 6.3.4: New user protection
  → Install app → immediately backdate a 30-day streak
  → Complete today → milestone shows, but NO review prompt
  → (App installed less than 7 days ago)

TEST 6.3.5: Session count minimum
  → Install app → open only 5 times → reach day 30
  → No review prompt (< 10 sessions)

TEST 6.3.6: Lifetime maximum
  → Trigger 3 review prompts over time (mock the 90-day gaps)
  → 4th eligible moment → no prompt (lifetime max reached)
```

---

## 6.4 — Year-in-review (Spotify Wrapped for habits)

### What to do

Generate a series of beautiful, swipeable, shareable cards summarizing the user's habit year. Ship this before December to capture the New Year's resolution crowd. This is a once-a-year viral bomb — everyone posts their "year in review."

### When it activates

- Available from December 15 through January 15
- Banner at top of Today view: "Your 2026 Year in Review is ready! →"
- Can also be accessed from Stats tab year-round (but with current year data)

### Card sequence (swipeable story-style)

**Card 1: Intro**
```
┌─────────────────────────────────────┐
│                                     │
│  Background: app purple gradient    │
│                                     │
│           PULSE                     │
│                                     │
│      Your 2026                      │
│      in habits                      │
│                                     │
│      [Tap to begin →]               │
│                                     │
└─────────────────────────────────────┘
```

**Card 2: Total check-ins**
```
┌─────────────────────────────────────┐
│                                     │
│     This year you showed up         │
│                                     │
│         847                         │
│        times                        │
│                                     │
│  "That's more than 2 times every    │
│   single day."                      │
│                                     │
└─────────────────────────────────────┘
```

**Card 3: Best streak**
```
┌─────────────────────────────────────┐
│                                     │
│     Your longest streak             │
│                                     │
│     🧘 Meditate                     │
│                                     │
│        94 days                      │
│                                     │
│  "Your most consistent habit.       │
│   Nearly a hundred days straight."  │
│                                     │
└─────────────────────────────────────┘
```

**Card 4: Year heatmap**
```
┌─────────────────────────────────────┐
│                                     │
│     Your year at a glance           │
│                                     │
│  ░░▓▓████████████▓▓░░▓▓████████   │
│  ████████████░░▓▓████████████████   │
│  ████████████████████████████████   │
│  (365-day GitHub-style heatmap)     │
│                                     │
│  "You were most consistent in       │
│   September."                       │
│                                     │
└─────────────────────────────────────┘
```

**Card 5: Top habit**
```
┌─────────────────────────────────────┐
│                                     │
│     Your #1 habit                   │
│                                     │
│     💧 Drink water                  │
│                                     │
│     Completed 341 out of 365 days   │
│             93%                     │
│                                     │
│  "Practically second nature."       │
│                                     │
└─────────────────────────────────────┘
```

**Card 6: Fun stats**
```
┌─────────────────────────────────────┐
│                                     │
│     Random stats                    │
│                                     │
│  Your best day: Wednesday           │
│  Your worst day: Sunday             │
│  Badges earned: 8                   │
│  Streak freezes used: 12            │
│  Perfect weeks: 23                  │
│                                     │
│  "Wednesdays are YOUR day."         │
│                                     │
└─────────────────────────────────────┘
```

**Card 7: Share card (final)**
```
┌─────────────────────────────────────┐
│                                     │
│  Background: gradient               │
│                                     │
│          PULSE 2026                 │
│                                     │
│  847 check-ins · 94-day best streak │
│  6 habits · 23 perfect weeks        │
│                                     │
│  ────────────────────               │
│  Tracked with Pulse                 │
│                                     │
│  ┌─────────────────────────────┐    │
│  │     Share your year  →      │    │
│  └─────────────────────────────┘    │
│                                     │
│  [Save all cards to camera roll]    │
│                                     │
└─────────────────────────────────────┘
```

### Implementation

**Component: `src/components/yearReview/YearInReview.tsx`**

- Full-screen modal / new screen
- Swipeable horizontal pager (use `react-native-pager-view` or `FlatList` with paging)
- Page indicator dots at the bottom
- Each card is a full-screen View with unique layout and animations
- Cards animate in: numbers count up, heatmap fades in row by row, text fades in

**Data calculation: `src/utils/yearReviewCalculator.ts`**

```typescript
interface YearReviewData {
  year: number;
  totalCheckIns: number;
  totalHabits: number;
  longestStreak: { habitName: string; habitEmoji: string; days: number };
  topHabit: { name: string; emoji: string; completions: number; totalDue: number; rate: number };
  bestDay: string;                    // Day name
  worstDay: string;                   // Day name
  bestMonth: string;                  // Month name
  badgesEarned: number;
  freezesUsed: number;
  perfectWeeks: number;
  heatmapData: { date: string; rate: number }[];  // 365 days
}

function calculateYearReview(year: number): Promise<YearReviewData> {
  // Query all completions for the given year
  // Aggregate per-habit, per-day, per-week, per-month stats
  // Calculate all fields above
}
```

**Share card generation:**
- The final card (Card 7) is the shareable summary
- Uses the same `react-native-view-shot` system from Phase 5
- Generates a 1080x1350 PNG with "Tracked with Pulse" watermark
- "Save all cards" saves each card individually to the camera roll (7 images)

### Acceptance criteria

- [ ] Year-in-review is accessible from December 15 to January 15 via banner
- [ ] Year-in-review is accessible year-round from Stats tab (for current year data)
- [ ] All 7 cards render with correct data from the database
- [ ] Swiping between cards is smooth with animations
- [ ] Numbers animate (count up) when each card appears
- [ ] Heatmap correctly shows 365 days of data
- [ ] "Best month" and "best day" calculations are correct
- [ ] Share card generates a high-res PNG with watermark
- [ ] "Save all cards" saves 7 images to camera roll
- [ ] Works correctly even if user only has 1 month of data (partial year)
- [ ] Cards use the app's color scheme (respects dark mode? or fixed design?)

### Test checklist

```
TEST 6.4.1: Year review with full year data
  → Create habits with 12 months of backdated completions
  → Open year in review → all 7 cards show correct numbers
  → Total check-ins matches actual DB count

TEST 6.4.2: Year review with partial data
  → User started in October → only 3 months of data
  → Cards still render (showing smaller numbers, not errors)
  → Heatmap shows empty months as gray, active months as colored

TEST 6.4.3: Best streak card accuracy
  → Manually verify: habit with longest streak in the year matches Card 3

TEST 6.4.4: Top habit card accuracy
  → The habit with the highest completion count matches Card 5
  → Percentage is correct (completions / days due)

TEST 6.4.5: Swipe navigation
  → Swipe left → moves to next card → animation plays
  → Swipe right → moves to previous card
  → Page dots update correctly
  → Can't swipe past first or last card

TEST 6.4.6: Share final card
  → Reach Card 7 → tap "Share your year"
  → Share sheet opens with a 1080x1350 PNG
  → Image shows summary stats and "Tracked with Pulse" watermark

TEST 6.4.7: Save all cards
  → Tap "Save all cards" → permission request (if needed)
  → 7 images saved to camera roll
  → Each image corresponds to one card

TEST 6.4.8: Banner only shows in December/January
  → Set device date to December 20 → Today view shows banner
  → Set device date to March → no banner (but still accessible from Stats)

TEST 6.4.9: Number animation
  → Open Card 2 → "847" counts up from 0 to 847 over ~1.5 seconds
  → Animation feels satisfying, not too fast or slow
```

---

## Phase 6 completion gate

**Phase 6 is DONE when ALL of the following are true:**

- [ ] Streak freeze: 1 per habit per week, auto-applied, visible in calendar and header
- [ ] Streak freeze correctly modifies streak calculation (continues but doesn't increment)
- [ ] Streak freeze can be disabled in settings
- [ ] Onboarding: 3-screen flow completes in under 30 seconds
- [ ] Onboarding: 20 habit templates available across 5 categories
- [ ] Onboarding: habits created from templates with correct defaults
- [ ] Onboarding: only shows on first launch, never again
- [ ] Smart review: triggers at day-30 streak or 100 completions
- [ ] Smart review: respects 7-day minimum install, 10-session minimum, 90-day cooldown
- [ ] Smart review: uses native iOS/Android review dialog (not custom popup)
- [ ] Smart review: maximum 3 lifetime prompts
- [ ] Year-in-review: 7 cards with accurate data calculations
- [ ] Year-in-review: swipeable with animations
- [ ] Year-in-review: shareable summary card with watermark
- [ ] Year-in-review: accessible from banner (Dec–Jan) and Stats (year-round)
- [ ] All features work in both light and dark mode
- [ ] No new features require a backend or API calls
