# PULSE — Phase 5: Shareable Streak Cards & Milestone Celebrations

> **Goal**: Build the primary viral growth engine. Users hit milestones, see beautiful celebrations, generate designed share cards, and post them to social media with "Tracked with Pulse" watermark. Every share is a free ad. By the end of this phase, the app has a self-sustaining organic growth loop.
>
> **Duration estimate**: 1–2 weeks
> **Depends on**: Phase 2 (Core Features) — streaks working correctly
> **Can run in parallel with**: Phase 3 (Polish)

---

## 5.1 — Milestone celebration system

### What to do

When a user's streak hits a predefined milestone, trigger a full-screen celebration animation that feels genuinely rewarding — not a generic popup, but a moment that makes the user feel proud and want to share it.

### Milestone tiers

```
Day 3    → "First spark"        → Subtle confetti burst (small, encouraging)
Day 7    → "One week strong"    → Medium confetti + streak flame animation
Day 14   → "Two weeks locked"   → Larger celebration, particle burst
Day 21   → "Habit forming"      → Reference to the 21-day myth, gentle humor
Day 30   → "One month"          → Major celebration, full confetti shower
Day 50   → "Unstoppable"        → Premium animation
Day 66   → "Officially a habit" → Reference to science (66-day study), special badge
Day 100  → "Triple digits"      → Grand celebration, unique animation
Day 200  → "Dedicated"          → Rare achievement feel
Day 365  → "One full year"      → Maximum celebration, year badge, fireworks
Day 500  → "Legend"             → Ultra-rare, premium feel
Day 1000 → "Immortal"          → Easter egg tier celebration
```

### Screen: Milestone celebration overlay

```
┌─────────────────────────────────────────┐
│                                         │
│         ✨ ✨ ✨ ✨ ✨ ✨ ✨ ✨         │
│              (confetti)                 │
│                                         │
│              🔥                          │
│           (large, animated)             │
│                                         │
│            30 DAYS                       │
│         One month strong                │
│                                         │
│       🧘 Morning meditation             │
│                                         │
│    "You've shown up 30 days in a row.   │
│     That's rarer than you think."       │
│                                         │
│   ┌─────────────────────────────────┐   │
│   │    Share your achievement  →    │   │
│   └─────────────────────────────────┘   │
│                                         │
│           [Continue]                    │
│                                         │
└─────────────────────────────────────────┘
```

### Implementation details

**When to trigger:**
- Check streak AFTER each completion toggle
- If new streak value matches a milestone tier → trigger celebration
- Only trigger ONCE per milestone per habit (store triggered milestones in DB)
- Do NOT trigger on app open (only on the moment of completion — the action should feel causal)

**Database addition:**
```sql
CREATE TABLE milestones_achieved (
  id          TEXT PRIMARY KEY,
  habit_id    TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  milestone   INTEGER NOT NULL,     -- 7, 30, 66, 100, etc.
  achieved_at TEXT NOT NULL,        -- ISO 8601
  shared      INTEGER DEFAULT 0,    -- Whether user shared this milestone
  UNIQUE(habit_id, milestone)
);
```

**Component: `src/components/celebrations/MilestoneOverlay.tsx`**

```typescript
interface MilestoneOverlayProps {
  visible: boolean;
  milestone: number;
  habitName: string;
  habitEmoji: string;
  habitColor: HabitColor;
  onShare: () => void;
  onDismiss: () => void;
}
```

**Animation sequence (React Native Reanimated):**
```
0ms     → Overlay fades in (bg darkens to 60% black)
100ms   → Streak number scales up from 0 with spring overshoot
300ms   → Confetti particles begin falling (see confetti spec below)
500ms   → Title text fades in from below
700ms   → Subtitle / motivational text fades in
900ms   → Share button slides up from bottom
1200ms  → Continue button fades in at low opacity
```

**Confetti system:**
- Use `react-native-reanimated` with shared values for each particle
- 40-60 particles for small milestones, 100+ for day 100/365
- Particle shapes: small rectangles (4x8px) and circles (4px radius)
- Colors: use the habit's color + complementary colors from the palette
- Physics: random initial velocity (upward fan), gravity pulls down, slight horizontal drift
- Duration: 2-3 seconds, particles fade out as they fall offscreen
- No external library needed — pure Reanimated worklets on UI thread

**Motivational copy per milestone:**
```typescript
const MILESTONE_COPY: Record<number, { title: string; subtitle: string; quote: string }> = {
  3:    { title: 'First spark',        subtitle: '3 days in a row',     quote: 'Every streak starts with day one. You\'re already on day three.' },
  7:    { title: 'One week strong',    subtitle: '7 days in a row',     quote: 'A full week. Most people never make it this far.' },
  14:   { title: 'Two weeks locked',   subtitle: '14 days in a row',    quote: 'Two weeks of showing up. This is becoming part of who you are.' },
  21:   { title: 'Habit forming',      subtitle: '21 days in a row',    quote: 'They say 21 days makes a habit. Science says 66. You\'re on your way.' },
  30:   { title: 'One month',          subtitle: '30 days in a row',    quote: 'You\'ve shown up every single day for a month. That\'s rarer than you think.' },
  50:   { title: 'Unstoppable',        subtitle: '50 days in a row',    quote: 'Half a hundred days. This isn\'t motivation anymore — it\'s momentum.' },
  66:   { title: 'Officially a habit', subtitle: '66 days in a row',    quote: 'Research says 66 days is the average to form a habit. You just crossed the line.' },
  100:  { title: 'Triple digits',      subtitle: '100 days in a row',   quote: 'One hundred days. You\'ve done what most people only talk about.' },
  200:  { title: 'Dedicated',          subtitle: '200 days in a row',   quote: 'Two hundred days of discipline. This is who you are now.' },
  365:  { title: 'One full year',      subtitle: '365 days in a row',   quote: 'Three hundred and sixty-five days. Every single one. Extraordinary.' },
  500:  { title: 'Legend',             subtitle: '500 days in a row',   quote: 'Five hundred days. There are no words. Just respect.' },
  1000: { title: 'Immortal',          subtitle: '1000 days in a row',  quote: 'A thousand days. You are the proof that consistency changes everything.' },
};
```

### Acceptance criteria

- [ ] Milestone triggers on the exact moment of completion (not on app open)
- [ ] Each milestone triggers only once per habit (no re-trigger)
- [ ] Celebration overlay appears with smooth animation
- [ ] Confetti particles run at 60fps on mid-range devices
- [ ] Correct milestone copy shows for each tier
- [ ] Habit name, emoji, and color are displayed on the overlay
- [ ] "Share" button opens the streak card generator (Section 5.2)
- [ ] "Continue" dismisses the overlay and returns to Today view
- [ ] Overlay does not appear for milestones that were triggered in a previous session
- [ ] Tapping outside the overlay does NOT dismiss it (prevent accidental dismissal)
- [ ] Milestone data is stored in the database for analytics and "year in review"

### Test checklist

```
TEST 5.1.1: Day 7 milestone triggers
  → Create a habit → backdate 6 completions → complete today (day 7)
  → Celebration overlay appears with "One week strong" title
  → Confetti animation plays

TEST 5.1.2: Milestone only triggers once
  → After seeing day 7 celebration → dismiss it
  → Un-check and re-check the habit for today
  → Celebration does NOT appear again

TEST 5.1.3: Multiple milestones for different habits
  → Habit A reaches day 30, Habit B reaches day 7
  → Both milestones trigger independently

TEST 5.1.4: Correct copy per tier
  → Trigger day 21 → shows "Habit forming" and the 21/66 day science quote
  → Trigger day 66 → shows "Officially a habit" with research reference
  → Trigger day 365 → shows "One full year" with maximum celebration

TEST 5.1.5: Share button works
  → Tap "Share your achievement" → streak card generator opens (test after 5.2)

TEST 5.1.6: Animation performance
  → Trigger day 100 celebration (100+ confetti particles)
  → Monitor FPS → should stay at 60fps
  → No visible jank or stutter

TEST 5.1.7: Milestone stored in database
  → Trigger a milestone → check milestones_achieved table
  → Row exists with correct habit_id, milestone number, and timestamp

TEST 5.1.8: Day 66 specific
  → This is a key marketing milestone (the science number)
  → Verify the copy references the University College London study
  → Verify the celebration is notably bigger than day 50
```

---

## 5.2 — Shareable streak card generator

### What to do

Generate beautiful, Instagram-ready images from habit data, entirely on-device. This is the core viral mechanic — every shared card is a branded advertisement.

### Card templates

Design 4 card templates that look genuinely good — not "app-generated" but "designer-made." Each template has a distinct personality.

**Template 1: "Clean" (default)**
```
┌─────────────────────────────────────┐
│                                     │
│  Background: white                  │
│  Accent: habit color                │
│                                     │
│       🧘                             │
│                                     │
│    Morning meditation               │
│                                     │
│    ┌─────────────┐                  │
│    │  🔥 66 days │                  │
│    └─────────────┘                  │
│                                     │
│    ░░░░████████████████░░░░         │
│    (mini heatmap: last 12 weeks)    │
│                                     │
│    ─────────────────────            │
│    Tracked with Pulse               │
│                                     │
└─────────────────────────────────────┘
```

**Template 2: "Dark"**
```
┌─────────────────────────────────────┐
│                                     │
│  Background: #0F0F0F                │
│  Text: white                        │
│  Accent: habit color (glowing)      │
│                                     │
│       🧘                             │
│    Morning meditation               │
│                                     │
│         66                          │
│      days strong                    │
│                                     │
│    ████████████████████████         │
│    (mini heatmap: color on dark)    │
│                                     │
│    Tracked with Pulse               │
│                                     │
└─────────────────────────────────────┘
```

**Template 3: "Gradient"**
```
┌─────────────────────────────────────┐
│                                     │
│  Background: gradient from habit    │
│  color (light) to habit color (dark)│
│  Text: white                        │
│                                     │
│       🧘                             │
│    Morning meditation               │
│                                     │
│    66 DAYS                          │
│    ━━━━━━━━━━━━━━━━━━━━━            │
│    Officially a habit               │
│                                     │
│    Started: Jan 14, 2026            │
│                                     │
│    Tracked with Pulse               │
│                                     │
└─────────────────────────────────────┘
```

**Template 4: "Minimal"**
```
┌─────────────────────────────────────┐
│                                     │
│  Background: habit color at 10%     │
│  Text: habit color at 100%          │
│                                     │
│                                     │
│         66                          │
│       days                          │
│                                     │
│    Morning meditation 🧘             │
│                                     │
│                                     │
│    ── Tracked with Pulse ──         │
│                                     │
└─────────────────────────────────────┘
```

### Technical implementation

**Library:** `react-native-view-shot`

This library captures any React Native `<View>` as a PNG image. You render the card template as a hidden (or visible preview) View component, then capture it.

```bash
npx expo install react-native-view-shot
```

**Component: `src/components/share/StreakCard.tsx`**

```typescript
interface StreakCardProps {
  template: 'clean' | 'dark' | 'gradient' | 'minimal';
  habitName: string;
  habitEmoji: string;
  habitColor: HabitColor;
  streakCount: number;
  milestoneName?: string;        // "Officially a habit"
  startDate?: string;            // "Jan 14, 2026"
  heatmapData?: boolean[];       // Last 84 days (12 weeks), true = completed
}
```

**Card dimensions:**
- Render at 1080 x 1350 pixels (Instagram portrait 4:5 ratio)
- Also support 1080 x 1920 (Instagram Stories 9:16 ratio)
- Use `PixelRatio` to ensure crisp rendering on all devices

**Mini heatmap component:**
- 12 columns x 7 rows = 84 squares (12 weeks of data)
- Each square: 8x8 pixels with 2px gap
- Completed: habit color, Not completed: 20% opacity of habit color
- Renders inside the card as a visual proof of consistency

**Watermark "Tracked with Pulse":**
- Always present at the bottom of every card
- Font: system sans-serif, 14px, secondary opacity
- Positioned with enough padding to not be cropped by Instagram
- This is NON-REMOVABLE — it's the growth mechanic

### Screen: Share card preview & export

```
┌─────────────────────────────────────┐
│  ← Share your streak                │
├─────────────────────────────────────┤
│                                     │
│  ┌─────────────────────────────┐    │
│  │                             │    │
│  │    (Card preview, live)     │    │
│  │                             │    │
│  │                             │    │
│  └─────────────────────────────┘    │
│                                     │
│  Template:                          │
│  [Clean] [Dark] [Gradient] [Mini]   │
│                                     │
│  Format:                            │
│  [Square 1:1] [Portrait 4:5] [Story]│
│                                     │
│  ┌─────────────────────────────┐    │
│  │   Share →                   │    │
│  └─────────────────────────────┘    │
│                                     │
│  [Save to camera roll]             │
│                                     │
└─────────────────────────────────────┘
```

**Share flow:**
1. User taps "Share" on milestone overlay (or from a habit's detail view)
2. Share screen opens showing the card preview
3. User can swipe between 4 templates
4. User can pick format (square, portrait, story)
5. Tap "Share" → `react-native-view-shot` captures the card View as a PNG
6. `expo-sharing` opens the system share sheet
7. User picks Instagram, X, Messages, AirDrop, etc.
8. Alternatively: "Save to camera roll" saves the image via `expo-media-library`

**Alternative share path (no preview screen):**
For milestone celebrations, offer a "quick share" that uses the default template and goes straight to the share sheet. Fewer taps = more shares.

### Acceptance criteria

- [ ] All 4 card templates render correctly with dynamic habit data
- [ ] Card dimensions match Instagram requirements (1080x1350 for portrait, 1080x1920 for stories)
- [ ] "Tracked with Pulse" watermark appears on every card
- [ ] Mini heatmap shows accurate data from the last 12 weeks
- [ ] Template switcher updates the preview in real-time
- [ ] Format switcher updates dimensions in real-time
- [ ] "Share" opens the system share sheet with the generated PNG
- [ ] "Save to camera roll" saves successfully and shows confirmation
- [ ] Card image is high-resolution (not blurry on retina displays)
- [ ] Emoji renders correctly in the captured image (not as boxes or ?)
- [ ] Habit colors are vibrant and match the app's palette
- [ ] Cards look good on both white and dark Instagram feeds
- [ ] Share screen is accessible from: milestone overlay, habit detail, and stats view
- [ ] Media library permission is requested only when "Save to camera roll" is tapped

### Test checklist

```
TEST 5.2.1: Clean template renders correctly
  → Open share screen → select "Clean" template
  → Card shows: white bg, habit emoji, name, streak count, mini heatmap, watermark
  → All elements are centered and properly spaced

TEST 5.2.2: Dark template renders correctly
  → Select "Dark" → black background, white text, colored accent
  → All text is readable, no elements cut off

TEST 5.2.3: Gradient template renders correctly
  → Select "Gradient" → background uses the habit's color as gradient
  → White text is readable on the gradient

TEST 5.2.4: Minimal template renders correctly
  → Select "Minimal" → clean, lots of whitespace, large number

TEST 5.2.5: Format dimensions
  → Select "Square" → preview shows 1:1 ratio
  → Select "Portrait" → preview shows 4:5 ratio (taller)
  → Select "Story" → preview shows 9:16 ratio (tallest)

TEST 5.2.6: Share to Instagram
  → Tap Share → share sheet opens → select Instagram
  → Image opens in Instagram Stories / post composer
  → Image is crisp, not blurry
  → "Tracked with Pulse" watermark is visible

TEST 5.2.7: Save to camera roll
  → Tap "Save to camera roll" → permission prompt (first time)
  → Grant → image saved → confirmation toast shown
  → Open Photos app → image is there and high-res

TEST 5.2.8: Mini heatmap accuracy
  → Create a habit with 30 completions over the last 12 weeks
  → Open share card → heatmap shows 30 colored squares, rest are dim
  → Pattern matches the actual completion history

TEST 5.2.9: Emoji rendering in capture
  → Create habit with emoji 🏋️ → generate card
  → Emoji appears correctly in the saved image (not a blank square)
  → Test with: 🧘 📚 💧 🔥 (different emoji families)

TEST 5.2.10: Quick share from milestone
  → Hit a milestone → celebration overlay → tap "Share your achievement"
  → Default template card is ready with milestone data
  → Tap Share → goes straight to share sheet (minimal friction)

TEST 5.2.11: Share from habit detail
  → Go to edit/detail screen for a habit with a streak
  → Tap "Share streak" button → share screen opens
  → Card shows current streak data for that habit

TEST 5.2.12: Watermark always present
  → Generate cards with all 4 templates and all 3 formats
  → "Tracked with Pulse" is visible on every single one
  → Watermark is not cropped by any format
```

---

## 5.3 — Streak card design specifications (for Figma/design handoff)

### What to do

These are exact design specs you can use to design the templates in Figma before coding them.

### Shared design tokens

```
Card border radius:    24px
Card padding:          40px (top/bottom), 32px (left/right)
Emoji size:            64px
Streak number size:    72px, font-weight: 800, tabular figures
Streak label size:     20px, font-weight: 500
Habit name size:       24px, font-weight: 600
Milestone name size:   18px, font-weight: 500
Watermark size:        14px, font-weight: 400, 50% opacity
Heatmap square size:   10px, gap: 3px, border-radius: 2px
Font family:           System default (San Francisco / Roboto)
```

### Template: "Clean" — full spec

```
Background:         #FFFFFF
Emoji:              64px, centered, 40px from top
Habit name:         24px, #1A1A2E, centered, 16px below emoji
Streak number:      72px, habit color, centered, 24px below name, font-weight: 800
Streak label:       20px, #6B7280, centered, 4px below number, "days"
Milestone badge:    (if milestone) Pill shape: habit color at 15% opacity bg,
                    habit color text, 16px, 8px padding vertical, centered,
                    16px below "days" label
Heatmap:            Centered, 24px below milestone badge (or below "days" label)
                    12 cols x 7 rows, 10px squares, 3px gap
                    Completed: habit color 100%, Empty: #E5E7EB
Divider:            1px solid #E5E7EB, full width, 32px below heatmap
Watermark:          14px, #9CA3AF (50% opacity), centered, 16px below divider
                    "Tracked with Pulse"
```

### Template: "Dark" — full spec

```
Background:         #0F0F0F
Emoji:              64px, centered, 40px from top
Habit name:         24px, #F5F5F5, centered, 16px below emoji
Streak number:      72px, habit color, centered, 24px below name
                    Add subtle glow: text-shadow 0 0 20px {habitColor}40
Streak label:       20px, #9CA3AF, centered, 4px below number
Milestone badge:    Pill with habit color at 25% bg, white text
Heatmap:            Completed: habit color 100%, Empty: #2D2D2D
Divider:            1px solid #2D2D2D
Watermark:          14px, #6B7280, centered
```

### Template: "Gradient" — full spec

```
Background:         Linear gradient 180deg:
                    Top: habit color at 60% opacity
                    Bottom: habit color at 100% opacity (darkened 20%)
All text:           #FFFFFF
Emoji:              64px, centered, top
Habit name:         24px, white, centered
Streak number:      72px, white, font-weight: 800, centered
Streak label:       20px, white at 80%, centered
Milestone line:     1px solid white at 30%, 60% width, centered
Milestone text:     18px, white at 80%, centered below line
Start date:         16px, white at 60%, "Started Jan 14, 2026"
Watermark:          14px, white at 50%
```

### Template: "Minimal" — full spec

```
Background:         Habit color at 8% opacity
Streak number:      96px (!), habit color, centered vertically and horizontally
                    This is THE focal point — huge, bold, dominant
Streak label:       24px, habit color at 60%, "days", directly below number
Habit name + emoji: 18px, habit color at 80%, bottom area, "Morning meditation 🧘"
Watermark:          14px, habit color at 40%, "── Tracked with Pulse ──"
                    Decorative em dashes on each side
```

---

## 5.4 — Achievement badges system

### What to do

Award permanent badges for milestone achievements. These live in the user's profile / stats area and provide long-term motivation. Badges are LOCAL only — no server, no Game Center.

### Badge definitions

```typescript
interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;              // Emoji or custom SVG
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  requirement: {
    type: 'streak' | 'total_completions' | 'habits_created' | 'perfect_week' | 'perfect_month';
    value: number;
  };
}

const BADGES: Badge[] = [
  // Streak badges
  { id: 'streak_7',    name: 'Spark',        description: '7-day streak on any habit',    icon: '✨', tier: 'bronze',   requirement: { type: 'streak', value: 7 } },
  { id: 'streak_30',   name: 'Flame',        description: '30-day streak',                icon: '🔥', tier: 'silver',   requirement: { type: 'streak', value: 30 } },
  { id: 'streak_66',   name: 'Forged',       description: '66-day streak (habit formed)', icon: '⚡', tier: 'gold',     requirement: { type: 'streak', value: 66 } },
  { id: 'streak_100',  name: 'Centurion',    description: '100-day streak',               icon: '💎', tier: 'platinum', requirement: { type: 'streak', value: 100 } },
  { id: 'streak_365',  name: 'Eternal',      description: '365-day streak',               icon: '👑', tier: 'diamond',  requirement: { type: 'streak', value: 365 } },

  // Total completion badges
  { id: 'total_50',    name: 'Starter',      description: '50 total check-ins',           icon: '🌱', tier: 'bronze',   requirement: { type: 'total_completions', value: 50 } },
  { id: 'total_500',   name: 'Committed',    description: '500 total check-ins',          icon: '🌿', tier: 'silver',   requirement: { type: 'total_completions', value: 500 } },
  { id: 'total_1000',  name: 'Thousand',     description: '1,000 total check-ins',        icon: '🌳', tier: 'gold',     requirement: { type: 'total_completions', value: 1000 } },
  { id: 'total_5000',  name: 'Force',        description: '5,000 total check-ins',        icon: '🏔️', tier: 'platinum', requirement: { type: 'total_completions', value: 5000 } },

  // Consistency badges
  { id: 'perfect_week',  name: 'Perfect week',  description: '100% completion for 7 days',  icon: '⭐', tier: 'bronze',  requirement: { type: 'perfect_week', value: 1 } },
  { id: 'perfect_month', name: 'Perfect month', description: '100% completion for 30 days', icon: '🏆', tier: 'gold',    requirement: { type: 'perfect_month', value: 1 } },

  // Multi-habit badges
  { id: 'habits_3',    name: 'Juggler',      description: 'Track 3 habits simultaneously', icon: '🎯', tier: 'bronze',   requirement: { type: 'habits_created', value: 3 } },
  { id: 'habits_7',    name: 'Architect',    description: 'Track 7 habits simultaneously', icon: '🏗️', tier: 'silver',   requirement: { type: 'habits_created', value: 7 } },
];
```

### Badge display

**Stats screen section: "Achievements"**
```
┌─────────────────────────────────────┐
│  Achievements          5/14 earned  │
│                                     │
│  ✨ Spark     🔥 Flame    ⚡ Forged │
│  (earned)    (earned)    (locked)   │
│                                     │
│  💎 Centurion  👑 Eternal            │
│  (locked)     (locked)              │
│                                     │
│  ⭐ Perfect    🏆 Perfect            │
│     week         month              │
│  (earned)     (locked)              │
│  ...                                │
└─────────────────────────────────────┘
```

- Earned badges: full color, emoji visible, name shown
- Locked badges: grayed out (20% opacity), emoji hidden (show lock icon instead), name shown
- Tapping an earned badge shows the date it was earned
- Tapping a locked badge shows the requirement ("Complete a 66-day streak")
- Tier colors on the badge border: bronze=#CD7F32, silver=#C0C0C0, gold=#FFD700, platinum=#E5E4E2, diamond=#B9F2FF

### Database

```sql
CREATE TABLE badges_earned (
  id          TEXT PRIMARY KEY,
  badge_id    TEXT NOT NULL UNIQUE,  -- From BADGES array
  habit_id    TEXT REFERENCES habits(id) ON DELETE SET NULL,  -- Which habit triggered it (nullable for total/multi badges)
  earned_at   TEXT NOT NULL
);
```

### Acceptance criteria

- [ ] All 14 badges defined with correct requirements
- [ ] Badge check runs after every completion toggle
- [ ] Earned badges display in full color with emoji
- [ ] Locked badges show as grayed out with lock icon
- [ ] Badge count shows "X/14 earned" in stats section
- [ ] Tapping earned badge shows earned date
- [ ] Tapping locked badge shows requirement
- [ ] Badge earned notification: brief toast at bottom "Badge earned: Flame 🔥"
- [ ] Badges persist across app restarts
- [ ] "Perfect week" correctly checks ALL habits were completed every day for 7 days
- [ ] Badges can be shown on share cards (optional toggle)

### Test checklist

```
TEST 5.4.1: Streak badge triggers
  → Build a 7-day streak → "Spark ✨" badge earned notification
  → Check stats → badge shows as earned with today's date

TEST 5.4.2: Total completions badge
  → Complete various habits until total reaches 50
  → "Starter 🌱" badge earned

TEST 5.4.3: Perfect week badge
  → Create 3 habits → complete all 3 every day for 7 days
  → "Perfect week ⭐" badge earned

TEST 5.4.4: Locked badge display
  → View badges section → locked badges show lock icon and gray
  → Tap locked "Centurion" → shows "Complete a 100-day streak"

TEST 5.4.5: Multi-habit badge
  → Create 3 active habits → "Juggler 🎯" badge earned
  → Archive one (now 2 active) → badge is NOT revoked (once earned, always earned)

TEST 5.4.6: Badge persistence
  → Earn 3 badges → force close app → reopen
  → All 3 badges still shown as earned in stats

TEST 5.4.7: Badge on share card (optional)
  → Earn a badge → open share card
  → Badge icon appears on the card if toggle is on
```

---

## Phase 5 completion gate

**Phase 5 is DONE when ALL of the following are true:**

- [ ] Milestone celebrations trigger at all 12 tier levels
- [ ] Confetti animation runs at 60fps
- [ ] Each milestone triggers only once per habit
- [ ] 4 streak card templates render correctly with dynamic data
- [ ] Cards generate as high-res PNGs (1080x1350 and 1080x1920)
- [ ] "Tracked with Pulse" watermark appears on every card
- [ ] System share sheet opens correctly on both iOS and Android
- [ ] Save to camera roll works with permission handling
- [ ] Mini heatmap on cards shows accurate 12-week data
- [ ] 14 achievement badges defined and triggering correctly
- [ ] Badge earned notification appears as a non-intrusive toast
- [ ] All share flows are accessible from: milestone overlay, habit detail, stats
- [ ] Emoji renders correctly in captured card images on both platforms
