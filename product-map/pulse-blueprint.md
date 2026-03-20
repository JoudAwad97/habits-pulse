# Pulse — Product Blueprint

> "Pay once. Build habits forever."

A cross-platform, offline-first habit tracker sold as a one-time $3.99 purchase. No backend. No subscriptions. No ads. No account required.

---

## 1. Product positioning

### The gap

Streaks (iOS-only, $4.99 one-time) proves people will pay once for a focused habit tracker. But there is no polished, cross-platform equivalent at this price point. Android users are stuck choosing between free apps with aggressive upsells, or $10+/month subscriptions for features they don't need.

### One-liner

Pulse is the Streaks alternative for everyone — a beautifully designed, one-time purchase habit tracker for iOS and Android.

### Target audience

- **Primary**: 22-35 year olds who are "subscription fatigued" and want a clean, focused tool
- **Secondary**: Minimalists and privacy-conscious users who don't want cloud accounts or data harvesting
- **Tertiary**: Self-improvement beginners trying their first habit tracker

### Competitive advantages

| Feature | Pulse ($3.99 once) | Streaks ($4.99 once) | Habitify ($3.33/mo) | Everyday ($2.50/mo) |
|---------|-------------------|---------------------|--------------------|--------------------|
| Cross-platform | Yes (iOS + Android) | iOS only | Yes | Yes |
| One-time purchase | Yes | Yes | No | No (lifetime $99) |
| No account required | Yes | Yes | No | No |
| Offline-first | Yes | Yes | Partial | Partial |
| Price | $3.99 | $4.99 | $40/yr | $30/yr |
| Habit limit | Unlimited | 12 | Free: 3 | Free: 3 |

### Key differentiators to emphasize in App Store listing

1. "One-time purchase — no subscriptions, ever"
2. "Your data stays on your device — no account, no cloud, no tracking"
3. "Works on both iOS and Android"
4. "Unlimited habits — no artificial limits"

---

## 2. Feature breakdown by release

### MVP (v1.0) — Ship this first

The MVP must nail three things: creating habits, checking them off, and seeing streaks. Everything else can wait.

**Core habit management**
- Create, edit, delete habits
- Custom habit name + emoji icon picker
- Color assignment per habit (from curated palette of 8 colors)
- Frequency options: daily, specific days of week (e.g., Mon/Wed/Fri), X times per week
- Habit ordering via drag-and-drop

**Daily check-in**
- Today view as the home screen — shows all habits due today
- One-tap completion (satisfying haptic feedback + micro-animation)
- Undo within 5 seconds of marking complete
- "Skip" option (doesn't break streak, shown differently in calendar)

**Streak tracking**
- Current streak counter per habit
- Longest streak record per habit
- Calendar heatmap view (GitHub-style contribution graph per habit)
- Color intensity increases with consistency

**Minimal analytics**
- Weekly completion rate (simple percentage)
- "Best day" and "worst day" of the week
- Total completions this week/month

**Settings**
- Notification reminders (per habit, customizable time)
- Dark mode / light mode (follows system by default, manual override)
- Data export to JSON
- Backup to device storage

**Design requirements for MVP**
- Clean, minimal UI — white space is a feature
- Maximum 2-tap depth for any action
- Home screen loads in < 500ms
- Smooth 60fps animations on check-in

---

### v1.1 — Polish & retention

Ship 2-4 weeks after MVP based on initial user feedback.

**Enhanced analytics**
- Monthly and yearly overview screens
- Habit completion trends (line chart over time)
- "Consistency score" — weighted metric that forgives occasional misses

**Widgets**
- iOS home screen widget (today's habits, streak counts)
- Android home screen widget (same)
- Widgets are a TOP acquisition driver for habit apps

**Quality of life**
- Habit categories/groups (e.g., "Morning routine", "Health", "Learning")
- Habit notes — optional text note when completing a habit
- "Not Boring" streak recovery — if you miss one day, streak shows as "paused" not "broken" (configurable)
- Archive habits (hide without deleting data)

---

### v1.2 — Differentiation

Ship 1-2 months after v1.1. These features move Pulse from "Streaks clone" to "Pulse is better."

**Smart reminders**
- Location-based reminders (e.g., "Gym workout" triggers when near gym)
- Contextual reminders (morning habits at wake-up time, evening at wind-down)

**Habit types expansion**
- Yes/No habits (default)
- Numeric habits (e.g., "Drink 8 glasses of water" — tap to increment)
- Timer habits (e.g., "Meditate 10 min" — built-in countdown timer)
- Checklist habits (e.g., "Morning routine" with sub-items)

**Visual rewards**
- Achievement badges (milestone-based: 7 days, 30 days, 100 days, 365 days)
- Yearly "year in review" visualization
- Shareable streak cards (generate image for social media)

**Data portability**
- Import from Streaks, Habitify, HabitNow (CSV/JSON)
- iCloud sync (iOS-to-iOS) / Google Drive backup (Android-to-Android)

---

### v2.0 — Future vision (post-launch validation)

Only build if v1.x proves product-market fit.

- Cross-device sync via iCloud/Google Drive (no custom backend needed)
- Apple Watch companion app
- Wear OS companion app
- Apple Health integration (auto-complete workout habits)
- Google Fit integration
- Habit templates library (pre-built routines users can install)
- Optional "Pulse Pro" in-app purchase ($2.99) for premium themes and advanced charts

---

## 3. Technical architecture

### Stack decision: React Native + Expo

| Decision | Choice | Reasoning |
|----------|--------|-----------|
| Framework | React Native with Expo | TypeScript ecosystem, your existing expertise, Expo handles 90% of native config |
| Expo SDK | SDK 52+ (latest stable) | New Architecture enabled by default, better performance |
| Navigation | Expo Router (file-based) | Familiar pattern, deep linking for free |
| State management | Zustand | Lightweight, no boilerplate, perfect for local-first apps |
| Local storage | expo-sqlite | SQLite is the right choice for structured habit data with queries |
| Styling | NativeWind (Tailwind for RN) | Consistent with your web expertise, fast iteration |
| Animations | React Native Reanimated | 60fps native animations for check-in interactions |
| Haptics | expo-haptics | Satisfying tactile feedback on habit completion |
| Notifications | expo-notifications | Local push notifications (no server needed) |
| Charts | Victory Native | Lightweight charting built for React Native |
| Icons | lucide-react-native | Clean, consistent icon set |
| Testing | Jest + React Native Testing Library | Standard, reliable |

### Why NOT these alternatives

- **Redux**: Overkill for local-only state. Zustand gives you 90% of Redux with 10% of the code.
- **AsyncStorage**: Key-value only. You need relational queries for habit data (streaks, date ranges, analytics).
- **Realm/WatermelonDB**: Heavier than needed. SQLite via expo-sqlite is simpler and Expo-native.
- **Supabase/Firebase**: Requires a backend. Violates the "no backend cost" constraint.

### Project structure

```
pulse/
├── app/                          # Expo Router file-based routes
│   ├── (tabs)/                   # Tab navigator
│   │   ├── index.tsx             # Today view (home)
│   │   ├── calendar.tsx          # Calendar/heatmap view
│   │   └── stats.tsx             # Analytics view
│   ├── habit/
│   │   ├── create.tsx            # Create new habit
│   │   └── [id].tsx              # Edit habit
│   ├── settings.tsx              # App settings
│   └── _layout.tsx               # Root layout
├── src/
│   ├── components/
│   │   ├── ui/                   # Reusable UI primitives
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── IconPicker.tsx
│   │   │   └── HapticPressable.tsx
│   │   ├── habits/
│   │   │   ├── HabitCard.tsx     # Single habit row in today view
│   │   │   ├── HabitList.tsx     # Scrollable habit list
│   │   │   ├── StreakBadge.tsx   # Streak counter display
│   │   │   └── CompletionRing.tsx # Animated check-in circle
│   │   ├── calendar/
│   │   │   ├── HeatmapGrid.tsx   # GitHub-style heatmap
│   │   │   └── MonthView.tsx     # Month calendar with dots
│   │   └── charts/
│   │       ├── WeeklyBar.tsx     # Weekly completion bar chart
│   │       └── TrendLine.tsx     # Completion trend over time
│   ├── stores/
│   │   ├── habitStore.ts         # Zustand store — habit CRUD
│   │   ├── completionStore.ts    # Zustand store — daily completions
│   │   └── settingsStore.ts      # Zustand store — app preferences
│   ├── db/
│   │   ├── schema.ts             # SQLite table definitions
│   │   ├── migrations.ts         # Schema migration system
│   │   └── queries.ts            # Typed query functions
│   ├── hooks/
│   │   ├── useHabits.ts          # Habit data access hook
│   │   ├── useStreaks.ts         # Streak calculation hook
│   │   ├── useCompletions.ts     # Completion history hook
│   │   └── useNotifications.ts   # Local notification hook
│   ├── utils/
│   │   ├── streakCalculator.ts   # Pure function: dates → streak count
│   │   ├── dateUtils.ts          # Date formatting, ranges
│   │   ├── exportData.ts         # JSON export logic
│   │   └── constants.ts          # Colors, limits, defaults
│   └── types/
│       └── index.ts              # TypeScript type definitions
├── assets/
│   ├── fonts/
│   └── images/
├── app.json                      # Expo config
├── eas.json                      # EAS Build config
└── tsconfig.json
```

### Database schema (SQLite)

```sql
-- Core habit definition
CREATE TABLE habits (
  id            TEXT PRIMARY KEY,  -- UUID
  name          TEXT NOT NULL,
  emoji         TEXT DEFAULT '⭐',
  color         TEXT DEFAULT '#7C3AED',
  frequency     TEXT NOT NULL,     -- 'daily' | 'weekly' | 'specific_days'
  target_days   TEXT,              -- JSON array: [1,3,5] for Mon/Wed/Fri
  target_count  INTEGER DEFAULT 1, -- For "X times per week"
  sort_order    INTEGER DEFAULT 0,
  is_archived   INTEGER DEFAULT 0,
  created_at    TEXT NOT NULL,     -- ISO 8601
  updated_at    TEXT NOT NULL
);

-- Individual completion records
CREATE TABLE completions (
  id            TEXT PRIMARY KEY,  -- UUID
  habit_id      TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  completed_at  TEXT NOT NULL,     -- ISO 8601 date (YYYY-MM-DD)
  status        TEXT DEFAULT 'done', -- 'done' | 'skipped'
  note          TEXT,              -- Optional note (v1.1)
  created_at    TEXT NOT NULL,
  UNIQUE(habit_id, completed_at)   -- One completion per habit per day
);

-- Indexes for fast queries
CREATE INDEX idx_completions_habit_date ON completions(habit_id, completed_at);
CREATE INDEX idx_completions_date ON completions(completed_at);
CREATE INDEX idx_habits_archived ON habits(is_archived);

-- App settings (key-value)
CREATE TABLE settings (
  key           TEXT PRIMARY KEY,
  value         TEXT NOT NULL
);
```

### Key algorithms

**Streak calculation (pure function, no DB dependency):**
```typescript
// streakCalculator.ts
type StreakResult = {
  current: number;
  longest: number;
  isActiveToday: boolean;
};

function calculateStreak(
  completionDates: string[],   // sorted DESC: ['2026-03-20', '2026-03-19', ...]
  habitDays: number[] | null,  // null = daily, [1,3,5] = Mon/Wed/Fri
  today: string                // '2026-03-20'
): StreakResult {
  // 1. Filter to only "applicable" days (days the habit was supposed to be done)
  // 2. Walk backwards from today
  // 3. Current streak = consecutive applicable days with completions
  // 4. Longest streak = max streak found across all history
  // 5. "Skip" status days don't break the streak but don't extend it
}
```

This is the most important algorithm in the app — it must be fast (runs on every render of the today view) and correct (users will notice if their streak is wrong).

---

## 4. Monetization strategy

### Primary: One-time purchase ($3.99)

- iOS: Paid app on App Store ($3.99)
- Android: Paid app on Google Play ($3.99)
- Apple takes 30% → you get $2.79 per sale
- Google takes 15% (for first $1M) → you get $3.39 per sale

### Revenue projections (conservative)

| Scenario | Daily downloads | Monthly revenue | Annual revenue |
|----------|----------------|-----------------|----------------|
| Cold start (months 1-3) | 5-10/day | $450-900 | - |
| Organic growth (months 4-6) | 15-30/day | $1,350-2,700 | - |
| Steady state (after 6 months) | 20-50/day | $1,800-4,500 | $21,600-54,000 |
| Viral moment | 200+/day | $18,000+ | - |

### Cost structure

| Item | Cost | Frequency |
|------|------|-----------|
| Apple Developer Program | $99 | Annual |
| Google Play Developer | $25 | One-time |
| Domain (pulse-habits.com) | ~$12 | Annual |
| Total ongoing cost | ~$111/year | |
| Backend cost | $0 | Forever |

**Break-even: ~40 sales** (covers first year costs). After that, it's nearly pure margin.

### Future upsell (v2.0, optional)

- "Pulse Pro" IAP ($2.99 one-time) for premium themes, advanced analytics
- This gives users who love the app a way to "tip" / support continued development
- Never gate core functionality behind this

---

## 5. App Store optimization (ASO)

### App name strategy

**Primary**: "Pulse — Habit Tracker"
**Subtitle (iOS)**: "Build streaks. One-time purchase."
**Short description (Android)**: "The habit tracker with no subscriptions. Pay once, build habits forever."

### Keywords to target

High-value keywords (based on competitor research):
- "habit tracker no subscription"
- "one-time purchase habit app"
- "habit tracker one time payment"
- "streak tracker"
- "daily habit tracker"
- "simple habit tracker"
- "habit tracker offline"
- "habit tracker no account"

### App Store listing copy framework

**Title**: Pulse — Habit Tracker
**Subtitle**: Build streaks. Pay once. No subscriptions.

**Description (first 3 lines — what users see before "Read More"):**
"Tired of paying monthly for habit trackers? Pulse is a one-time purchase. Pay $3.99 and own it forever. No subscriptions. No ads. No account required. Your habit data stays on your device."

**Feature callouts:**
- Unlimited habits with customizable icons and colors
- Streak tracking with calendar heatmap
- Smart reminders that actually help
- Dark mode support
- Works completely offline
- Export your data anytime

### Screenshot strategy (5 screenshots)

1. **Hero shot**: Today view with 5 habits, 2 completed with satisfying check animations. Headline: "Build habits that stick."
2. **Streak shot**: Calendar heatmap showing 30+ day streak. Headline: "See your progress grow."
3. **Price shot**: Side-by-side comparison showing competitors' monthly prices vs Pulse's one-time price. Headline: "Pay once. Use forever."
4. **Privacy shot**: Lock icon with "Your data stays on your device." Headline: "No account. No cloud. No tracking."
5. **Customization shot**: Multiple habits with different colors and emojis. Headline: "Make it yours."

---

## 6. Design system

### Color palette

```
Primary:       #6C5CE7 (Soft purple — main brand color)
Primary Dark:  #4834D4 (Buttons, active states)
Success:       #00C48C (Completed habit, positive stats)
Warning:       #FFB020 (Streak at risk, reminders)
Danger:        #FF4757 (Missed habit, broken streak)
Background:    #FFFFFF (Light) / #0F0F0F (Dark)
Surface:       #F8F9FA (Light) / #1A1A1A (Dark)
Text Primary:  #1A1A2E (Light) / #F5F5F5 (Dark)
Text Secondary:#6B7280 (Light) / #9CA3AF (Dark)
Border:        #E5E7EB (Light) / #2D2D2D (Dark)
```

### Typography

- **Primary font**: System font stack (San Francisco on iOS, Roboto on Android)
- **Headings**: 24px semibold, 20px semibold, 16px medium
- **Body**: 16px regular
- **Caption**: 13px regular, secondary color
- **Numbers** (streaks, stats): 32px bold, tabular numbers

### Habit color presets

Users choose from 8 curated colors per habit:
```
#6C5CE7  Purple (default)
#0984E3  Blue
#00C48C  Green
#FFB020  Amber
#FF6B6B  Coral
#E84393  Pink
#00CEC9  Teal
#636E72  Gray
```

### Animation principles

- **Check-in**: Scale(1 → 1.15 → 1) + color fill + confetti particles (subtle). Duration: 300ms.
- **Streak counter**: Number rolls up (odometer-style) when incremented.
- **Calendar heatmap**: Tiles fade in sequentially when scrolling into view.
- **All transitions**: Spring-based (not linear). Use Reanimated's `withSpring()`.

### Spacing system

Base unit: 4px. Use multiples: 4, 8, 12, 16, 20, 24, 32, 40, 48.

---

## 7. Build phases

### Phase 1: Foundation (Week 1-2)

- [ ] Initialize Expo project with TypeScript
- [ ] Set up NativeWind + design tokens
- [ ] Configure Expo Router with tab navigation
- [ ] Set up SQLite database + schema + migration system
- [ ] Create Zustand stores (habits, completions, settings)
- [ ] Build reusable UI components (Button, Card, etc.)
- [ ] Build HabitCard component with check-in animation
- [ ] Build emoji/icon picker

### Phase 2: Core features (Week 3-4)

- [ ] Today view — list of habits due today with completion toggles
- [ ] Create/edit habit screen (name, emoji, color, frequency)
- [ ] Habit deletion with confirmation
- [ ] Streak calculation engine (with comprehensive tests)
- [ ] Calendar heatmap component
- [ ] Basic weekly stats screen

### Phase 3: Polish (Week 5-6)

- [ ] Notification system (local push, per-habit scheduling)
- [ ] Dark mode implementation
- [ ] Drag-and-drop habit reordering
- [ ] Settings screen (theme, notifications, export)
- [ ] JSON data export
- [ ] Performance optimization (< 500ms cold start)
- [ ] Haptic feedback on all interactions

### Phase 4: Launch prep (Week 7-8)

- [ ] App Store screenshots (design in Figma, render with device frames)
- [ ] App Store listing copy (title, subtitle, description, keywords)
- [ ] Privacy policy page (static HTML — can host on GitHub Pages alongside your site)
- [ ] Landing page: pulse-habits.com (simple, one-page, links to stores)
- [ ] TestFlight beta (iOS) + Internal testing (Android)
- [ ] Fix bugs from beta testing
- [ ] Submit to App Store + Google Play

### Phase 5: Post-launch (Week 9-12)

- [ ] Monitor reviews and crash reports
- [ ] v1.1 planning based on user feedback
- [ ] Home screen widgets (iOS + Android)
- [ ] Content marketing: "I built a habit tracker and here's what I learned" (LinkedIn, Medium)
- [ ] Respond to every App Store review (builds trust, improves ranking)

---

## 8. Marketing strategy (zero budget)

### Pre-launch (2 weeks before)

1. **Landing page** at pulse-habits.com with email capture
2. **Twitter/X thread**: "I'm building a habit tracker with no subscriptions. Here's why." (ties into your existing audience)
3. **LinkedIn post**: "Why I built a $3.99 one-time purchase app in a world of subscriptions" (your EDA/architecture audience will engage)
4. **Product Hunt**: Prep a launch page (ship day launch)

### Launch day

1. Submit to Product Hunt
2. Post on r/productivity, r/getdisciplined, r/androidapps, r/iosapps
3. Hacker News "Show HN" post
4. LinkedIn announcement
5. Twitter/X thread with GIFs showing the app

### Ongoing

1. **Reply to "best habit tracker" posts on Reddit** — not spammy, genuinely helpful with a mention
2. **App Store keyword optimization** — track rankings, adjust keywords monthly
3. **Blog content**: "5 habit tracker apps that don't charge monthly" (SEO play, includes Pulse)
4. **YouTube**: You already have the channel — a "Building Pulse" behind-the-scenes series is content + marketing in one

---

## 9. Risk assessment

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Streaks launches Android version | Medium | High | Ship fast, differentiate on analytics and unlimited habits |
| App Store rejection | Low | Medium | Follow guidelines strictly, no dark patterns |
| Low initial downloads | High | Medium | ASO optimization, Reddit marketing, patience — one-time apps have long tails |
| Users want sync (backend) | High | Low | v1.2 can add iCloud/Google Drive sync without a custom backend |
| React Native performance issues | Low | Medium | Use New Architecture, profile early, optimize renders |
| Negative reviews | Medium | Medium | Respond to every review, ship fixes quickly |

---

## 10. Success metrics

### Month 1
- 150+ total downloads
- 4.5+ star rating
- < 1% crash rate
- Average session: 45+ seconds

### Month 3
- 500+ total downloads
- 20+ organic reviews
- 40%+ Day-7 retention

### Month 6
- 2,000+ total downloads
- Revenue exceeding $5,000 cumulative
- Top 50 in "Productivity" category in at least one country

### Month 12
- 10,000+ total downloads
- $20,000+ cumulative revenue
- Featured in at least one "best habit tracker" article
- v1.2 shipped with expanded habit types

---

## Appendix: Useful resources

- **Expo docs**: https://docs.expo.dev
- **React Native Reanimated**: https://docs.swmansion.com/react-native-reanimated
- **NativeWind**: https://www.nativewind.dev
- **Expo SQLite**: https://docs.expo.dev/versions/latest/sdk/sqlite
- **App Store Review Guidelines**: https://developer.apple.com/app-store/review/guidelines
- **Google Play Policy Center**: https://play.google.com/console/about/policy-center
- **ASO keyword tools**: AppFollow, Sensor Tower (free tiers)
