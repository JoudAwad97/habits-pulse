# PULSE — Phase 4: Launch Prep

> **Goal**: Everything needed to submit to the App Store and Google Play. Branding, screenshots, listing copy, legal pages, landing page, beta testing, and final submission. By the end of this phase, the app is live in both stores.
>
> **Duration estimate**: Week 7–8
> **Depends on**: Phase 3 (Polish) — all acceptance criteria passed
> **Feeds into**: Phase 5 (Post-Launch)

---

## 4.1 — App icon & branding assets

### What to do

Create a professional app icon and all required platform assets.

### App icon design spec

**Concept:** A minimalist pulse/heartbeat line forming a checkmark, on a purple (#6C5CE7) background.

**Design requirements:**
- 1024x1024 PNG (no transparency for iOS, transparency allowed for Android)
- No text in the icon (too small to read at app size)
- Clean at 60x60, 120x120, and 1024x1024
- Recognizable in the sea of habit tracker icons
- Avoid: generic checkmarks, brain icons, flame icons, calendar icons (overused in this category)

**Suggested concept variations to explore:**
1. Abstract pulse wave that ends in an upward checkmark
2. Rounded square with a subtle gradient from #6C5CE7 to #4834D4, white pulse line
3. Minimalist "P" letterform with integrated streak marks

**Required exports:**
```
icon.png                   1024x1024   iOS App Store icon
adaptive-icon.png          1024x1024   Android adaptive icon (foreground)
splash-icon.png            200x200     Splash screen logo (white on transparent)
favicon.png                48x48       Web/PWA favicon
notification-icon.png      96x96       Android notification (white on transparent)
```

### Acceptance criteria

- [ ] Icon looks professional and distinct at all sizes
- [ ] Icon doesn't look like any top-10 competitor in the category
- [ ] Adaptive icon renders correctly on Android (with various mask shapes)
- [ ] Splash screen shows the icon centered on #6C5CE7 background
- [ ] Notification icon is visible on both light and dark status bars (Android)

### Test checklist

```
TEST 4.1.1: Icon rendering
  → Install on iOS → home screen icon is crisp, no artifacts
  → Install on Android → adaptive icon renders correctly with circle, squircle, and rounded square masks

TEST 4.1.2: Splash screen
  → Cold launch → splash shows icon centered on purple background
  → Icon is not pixelated or stretched

TEST 4.1.3: Notification icon (Android)
  → Receive a notification → icon in status bar is recognizable
```

---

## 4.2 — App Store screenshots

### What to do

Create 5 screenshots for each platform showing the app's key value propositions.

### Screenshot plan

**Dimensions needed:**
- iPhone 6.7" (1290 x 2796) — required
- iPhone 6.5" (1242 x 2688) — required
- iPad 12.9" (2048 x 2732) — if supporting iPad
- Android phone (1080 x 1920 minimum) — Google Play

**Screenshot sequence (same for both platforms):**

**Screenshot 1: "Build habits that stick."**
- Today view with 5 habits, 3 completed
- Progress ring showing "3/5 done"
- Clean, inviting first impression
- Device frame + gradient background

**Screenshot 2: "Track your streaks."**
- Calendar heatmap view showing 30+ days of green squares
- Streak badge showing "🔥 32"
- Visual proof that the app delivers results

**Screenshot 3: "Pay once. Use forever."**
- Side-by-side price comparison:
  - Left: "Others: $5-15/month = $60-180/year"
  - Right: "Pulse: $3.99 one-time"
- Big bold "$3.99" with "No subscriptions. Ever." below
- This is the conversion screenshot

**Screenshot 4: "Your data stays private."**
- Settings screen or a privacy-focused mockup
- Lock icon + "No account required"
- "All data stored on your device"
- Key selling point for privacy-conscious users

**Screenshot 5: "See your progress."**
- Stats view with weekly breakdown
- Beautiful bar chart showing high completion rate
- Per-habit breakdown with ✨ on 100% habits

### Production process

1. Populate the app with realistic demo data (create habits, backdate completions for 30+ days)
2. Take raw screenshots on device/simulator
3. Add device frames + headline text + gradient backgrounds in Figma or similar
4. Export at correct dimensions for each required size

### Acceptance criteria

- [ ] 5 screenshots per platform at correct dimensions
- [ ] Each screenshot has a clear headline in large text
- [ ] App content is visible and realistic (not dummy data)
- [ ] Consistent visual style across all screenshots (same fonts, colors, device frame style)
- [ ] Screenshot 3 (pricing) clearly communicates the one-time purchase model
- [ ] Screenshots look professional — comparable to top-10 apps in the category

### Test checklist

```
TEST 4.2.1: Upload to App Store Connect
  → Upload all screenshots → preview in store listing → renders correctly
  → No cropping issues, text is readable

TEST 4.2.2: Upload to Google Play Console
  → Upload screenshots → preview → renders correctly
  → Meets Google Play's minimum dimension requirements
```

---

## 4.3 — App Store listing copy

### What to do

Write conversion-optimized copy for both App Store and Google Play.

### iOS App Store

**Name (30 char max):** `Pulse — Habit Tracker`

**Subtitle (30 char max):** `Build streaks. Pay once.`

**Promotional text (170 chars, can be updated without app update):**
`Tired of monthly subscriptions for habit trackers? Pulse is a one-time purchase. Pay $3.99 and build habits forever. No ads, no accounts.`

**Description (4000 chars max):**
```
Pulse is the habit tracker that respects your time and your wallet. Pay once, own it forever. No subscriptions. No ads. No account required.

SIMPLE AND FOCUSED
Create habits in seconds. Check them off with a single tap. See your streaks grow. That's it. No bloated features, no complicated onboarding, no upsells.

TRACK YOUR STREAKS
Watch your consistency build with beautiful streak counters and a calendar heatmap that fills up as you keep showing up. Your daily progress is always one glance away.

SEE YOUR PROGRESS
Weekly completion rates, per-habit breakdowns, and clear insights into your best and worst days. Know exactly where you're crushing it and where to improve.

SMART REMINDERS
Set per-habit reminders at the perfect time. Morning meditation reminder at 7 AM. Evening reading reminder at 9 PM. Never forget the habits that matter.

YOUR DATA, YOUR DEVICE
All your data stays on your phone. No accounts, no cloud storage, no data collection. Export your data to JSON anytime. Your habits are your business.

FLEXIBLE TRACKING
- Daily habits (every day)
- Specific days (Mon/Wed/Fri, weekdays only, etc.)
- Weekly targets (3 times per week, etc.)
- Custom emoji and colors for each habit

DESIGNED FOR REAL LIFE
Miss a day? Your habit history is preserved — no guilt, no shame. Just pick up where you left off. Pulse tracks your progress, not your perfection.

WHY PULSE?
Most habit trackers charge $5-15 per month. That's $60-180 per year to check off boxes. Pulse costs $3.99 once. We believe great tools shouldn't require a monthly subscription.

PRIVACY FIRST
- No account required
- No data collection
- No analytics tracking
- No ads, ever
- Data exportable to JSON

Built with care. Pay once. Build habits forever.
```

**Keywords (100 chars):** `habit,tracker,streak,routine,daily,planner,goals,no subscription,one time,offline`

**Category:** Health & Fitness (primary), Productivity (secondary)

### Google Play

**Title (50 chars):** `Pulse: Habit Tracker — No Subscription`

**Short description (80 chars):** `Build daily habits with streak tracking. Pay once, no subscriptions. No ads.`

**Full description:** Same as iOS but formatted for Google Play (no markdown, just plain text with line breaks).

### Acceptance criteria

- [ ] All text fits within character limits
- [ ] Key selling points appear in the first 3 lines (before "Read More" fold)
- [ ] "One-time purchase" / "No subscription" mentioned prominently
- [ ] Keywords target high-value search terms
- [ ] Description reads naturally (not keyword-stuffed)
- [ ] No false claims or exaggerated features

### Test checklist

```
TEST 4.3.1: Character limits
  → App name ≤ 30 chars ✓
  → Subtitle ≤ 30 chars ✓
  → Promo text ≤ 170 chars ✓
  → Description ≤ 4000 chars ✓
  → Keywords ≤ 100 chars ✓

TEST 4.3.2: Read the description as a potential customer
  → Does the first paragraph answer "what is this?"
  → Does it address subscription fatigue?
  → Does it mention privacy/offline?
  → Is the CTA clear? (buy once, own forever)
```

---

## 4.4 — Legal pages

### What to do

Create a privacy policy and terms of service. Required for App Store submission.

### Privacy policy content

Host at: `https://joudawad.com/pulse/privacy` (or `pulse-habits.com/privacy`)

**Key points the privacy policy must cover:**
- App does NOT collect any personal data
- App does NOT use analytics or tracking SDKs
- All data is stored locally on the user's device
- App does NOT transmit data to any server
- Notification permissions are used solely for local reminders
- No third-party data sharing
- Data can be exported and deleted by the user at any time
- Contact email for questions

### Terms of service content

Host at: `https://joudawad.com/pulse/terms`

**Key points:**
- App is provided "as is"
- One-time purchase, non-refundable (per Apple/Google policies)
- User is responsible for their own data (backups)
- No warranty on data preservation

### Acceptance criteria

- [ ] Privacy policy is hosted at a public URL
- [ ] Terms of service is hosted at a public URL
- [ ] Both are linked in the App Store / Play Store listings
- [ ] Both are accessible from the Settings screen in the app
- [ ] Privacy policy accurately describes the app's data practices
- [ ] Pages are readable on mobile browsers

### Test checklist

```
TEST 4.4.1: Privacy policy accessible
  → Open the URL in Safari/Chrome → page loads and is readable
  → Settings → "Privacy policy" → opens the correct URL

TEST 4.4.2: Content accuracy
  → Read through privacy policy → no mention of data collection (because there is none)
  → No mention of third-party SDKs or analytics
```

---

## 4.5 — Landing page

### What to do

Create a simple one-page website for Pulse. This is needed for the App Store developer URL and for marketing.

### Host at: `pulse-habits.com` or `joudawad.com/pulse`

**Page structure:**
```
┌────────────────────────────────────┐
│  Pulse [logo]                      │
├────────────────────────────────────┤
│                                    │
│  "Build habits that stick.         │
│   Pay once. No subscriptions."     │
│                                    │
│  [App Store badge] [Play Store]    │
│                                    │
│  [Hero screenshot of the app]      │
│                                    │
├────────────────────────────────────┤
│  Feature highlights (3 cards):     │
│  🔥 Streak Tracking               │
│  🔒 Privacy First                  │
│  💰 One-Time $3.99                 │
│                                    │
├────────────────────────────────────┤
│  "Why Pulse?" pricing comparison   │
│                                    │
├────────────────────────────────────┤
│  Footer: Privacy | Terms | Contact │
└────────────────────────────────────┘
```

**Build with:** Static HTML/CSS (can use Astro since you already have it for joudawad.com), or a simple single-page site. Host on GitHub Pages.

### Acceptance criteria

- [ ] Page loads fast (< 2 seconds)
- [ ] Responsive design works on mobile and desktop
- [ ] App Store and Play Store links point to the correct listings
- [ ] Hero screenshot matches the actual app
- [ ] Privacy policy and terms links work
- [ ] No JavaScript required (pure HTML/CSS preferred for speed)

---

## 4.6 — Beta testing

### What to do

Distribute the app to beta testers before public launch.

### iOS (TestFlight)

1. Set up EAS Build: `eas build --platform ios --profile preview`
2. Upload to App Store Connect
3. Create a TestFlight beta group
4. Invite 5-10 testers (friends, family, colleagues)
5. Collect feedback for 3-5 days

### Android (Internal Testing)

1. Build: `eas build --platform android --profile preview`
2. Upload to Google Play Console
3. Create an internal testing track
4. Invite testers via email
5. Collect feedback for 3-5 days

### Beta feedback checklist

Send this to testers:

```
Please use Pulse for 3-5 days and report back on:

1. Did the app crash at any point? What were you doing?
2. Is anything confusing about the UI? What took you more than 2 seconds to figure out?
3. Do notifications arrive on time?
4. Does the streak count seem accurate?
5. Does anything feel slow or janky?
6. On a scale of 1-10, how likely are you to actually use this app daily?
7. Would you pay $3.99 for this?
8. What ONE feature is missing that would make you use it?
9. Any visual bugs? (Text cut off, colors wrong, dark mode issues)
10. What's your device model and OS version?
```

### Acceptance criteria

- [ ] TestFlight build installs successfully on 3+ different iPhone models
- [ ] Internal testing build installs on 3+ different Android devices
- [ ] At least 5 testers have used the app for 3+ days
- [ ] All critical bugs from feedback are fixed
- [ ] No crash reports in TestFlight/Play Console
- [ ] Average tester rating is 7+/10 on "would you use this daily?"
- [ ] Tester feedback has been reviewed and high-priority items addressed

---

## 4.7 — Store submission

### What to do

Submit the final builds to App Store and Google Play.

### iOS submission checklist

- [ ] App Store Connect account set up ($99/year paid)
- [ ] Bundle ID registered: `com.pulse.habittracker`
- [ ] App icon uploaded (1024x1024)
- [ ] Screenshots uploaded for all required sizes
- [ ] App name, subtitle, description, keywords filled in
- [ ] Privacy policy URL added
- [ ] Category set: Health & Fitness (primary), Productivity (secondary)
- [ ] Pricing set: Tier 2 ($3.99 USD)
- [ ] Age rating questionnaire completed
- [ ] Build uploaded via EAS: `eas submit --platform ios`
- [ ] Build selected in App Store Connect
- [ ] App review notes: "This is a simple habit tracker. All data is stored locally — no backend or account required."
- [ ] Submit for review

### Google Play submission checklist

- [ ] Google Play Developer account set up ($25 one-time)
- [ ] Package name registered: `com.pulse.habittracker`
- [ ] Store listing completed (title, descriptions, screenshots)
- [ ] Privacy policy URL added
- [ ] Category: Health & Fitness
- [ ] Pricing: $3.99 (one-time purchase, set at account-level or per-country)
- [ ] Content rating questionnaire completed
- [ ] Target audience and content: 13+ (or appropriate)
- [ ] Data safety section completed (No data collected, no data shared)
- [ ] AAB uploaded via EAS: `eas submit --platform android`
- [ ] Released to Production track (or start with Open Testing)

### Expected review timelines

- iOS: 24-48 hours for first submission (can take up to 7 days)
- Android: 1-3 days (sometimes hours)

### Acceptance criteria

- [ ] iOS build submitted and accepted by App Store review
- [ ] Android build submitted and approved by Google Play
- [ ] App appears in search results for "habit tracker" and "pulse habit"
- [ ] Purchase flow works (test with sandbox/test accounts)
- [ ] App is downloadable and installable from the store
- [ ] No review rejections (or if rejected, issues are resolved and resubmitted)

### Test checklist

```
TEST 4.7.1: Purchase flow (iOS sandbox)
  → On a test device with sandbox account
  → Find Pulse in App Store → tap $3.99 → confirm purchase
  → App downloads and installs → full functionality available

TEST 4.7.2: Purchase flow (Android test)
  → On a device with test Google account
  → Find Pulse → purchase → installs correctly

TEST 4.7.3: Search visibility
  → Search "pulse habit tracker" in the store → app appears
  → Search "habit tracker no subscription" → app appears (may take days to index)
```

---

## Phase 4 completion gate

**Phase 4 is DONE when ALL of the following are true:**

- [ ] App icon is finalized and looks professional
- [ ] 5 App Store screenshots per platform are created and uploaded
- [ ] Store listing copy is written and submitted
- [ ] Privacy policy and terms of service are hosted and linked
- [ ] Landing page is live and links to both stores
- [ ] Beta tested with 5+ users for 3+ days
- [ ] All critical feedback from beta addressed
- [ ] iOS build submitted and approved by App Store Review
- [ ] Android build submitted and approved by Google Play
- [ ] Purchase flow verified on both platforms
- [ ] App is discoverable via search in both stores

**The app is now LIVE. Congratulations. 🎉**

---

## What comes next: Phase 5 (Post-Launch)

Phase 5 is ongoing and includes:
- Monitor crash reports and reviews daily (first 2 weeks)
- Respond to every App Store / Play Store review
- Track downloads and revenue in App Store Connect / Play Console
- Plan v1.1 based on user feedback (widgets, enhanced analytics, categories)
- Content marketing: LinkedIn posts, Medium article, Reddit engagement
- ASO refinement: adjust keywords based on ranking data
- Consider "Pulse Pro" IAP for v2.0 if there's demand for premium features
