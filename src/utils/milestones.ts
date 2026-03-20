import type { HabitColor } from '@/types';

export const MILESTONE_TIERS = [3, 7, 14, 21, 30, 50, 66, 100, 200, 365, 500, 1000] as const;

export type MilestoneTier = (typeof MILESTONE_TIERS)[number];

export const MILESTONE_COPY: Record<number, { title: string; subtitle: string; quote: string }> = {
  3:    { title: 'First spark',        subtitle: '3 days in a row',     quote: 'Every streak starts with day one. You\'re already on day three.' },
  7:    { title: 'One week strong',    subtitle: '7 days in a row',     quote: 'A full week. Most people never make it this far.' },
  14:   { title: 'Two weeks locked',   subtitle: '14 days in a row',    quote: 'Two weeks of showing up. This is becoming part of who you are.' },
  21:   { title: 'Habit forming',      subtitle: '21 days in a row',    quote: 'They say 21 days makes a habit. Science says 66. You\'re on your way.' },
  30:   { title: 'One month',          subtitle: '30 days in a row',    quote: 'You\'ve shown up every single day for a month. That\'s rarer than you think.' },
  50:   { title: 'Unstoppable',        subtitle: '50 days in a row',    quote: 'Half a hundred days. This isn\'t motivation anymore \u2014 it\'s momentum.' },
  66:   { title: 'Officially a habit', subtitle: '66 days in a row',    quote: 'Research says 66 days is the average to form a habit. You just crossed the line.' },
  100:  { title: 'Triple digits',      subtitle: '100 days in a row',   quote: 'One hundred days. You\'ve done what most people only talk about.' },
  200:  { title: 'Dedicated',          subtitle: '200 days in a row',   quote: 'Two hundred days of discipline. This is who you are now.' },
  365:  { title: 'One full year',      subtitle: '365 days in a row',   quote: 'Three hundred and sixty-five days. Every single one. Extraordinary.' },
  500:  { title: 'Legend',             subtitle: '500 days in a row',   quote: 'Five hundred days. There are no words. Just respect.' },
  1000: { title: 'Immortal',          subtitle: '1000 days in a row',  quote: 'A thousand days. You are the proof that consistency changes everything.' },
};

export function getConfettiCount(milestone: number): number {
  if (milestone >= 365) return 120;
  if (milestone >= 100) return 100;
  if (milestone >= 66) return 80;
  if (milestone >= 30) return 60;
  if (milestone >= 7) return 50;
  return 40;
}

export function getMilestoneForStreak(streak: number): number | null {
  for (let i = MILESTONE_TIERS.length - 1; i >= 0; i--) {
    if (streak === MILESTONE_TIERS[i]) return MILESTONE_TIERS[i];
  }
  return null;
}

export interface MilestoneAchieved {
  id: string;
  habitId: string;
  milestone: number;
  achievedAt: string;
  shared: boolean;
}

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export const BADGE_TIER_COLORS: Record<BadgeTier, string> = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700',
  platinum: '#E5E4E2',
  diamond: '#B9F2FF',
};

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: BadgeTier;
  requirement: {
    type: 'streak' | 'total_completions' | 'habits_created' | 'perfect_week' | 'perfect_month';
    value: number;
  };
}

export interface BadgeEarned {
  id: string;
  badgeId: string;
  habitId: string | null;
  earnedAt: string;
}

export const BADGES: BadgeDef[] = [
  // Streak badges
  { id: 'streak_7',    name: 'Spark',        description: '7-day streak on any habit',    icon: '\u2728', tier: 'bronze',   requirement: { type: 'streak', value: 7 } },
  { id: 'streak_30',   name: 'Flame',        description: '30-day streak',                icon: '\uD83D\uDD25', tier: 'silver',   requirement: { type: 'streak', value: 30 } },
  { id: 'streak_66',   name: 'Forged',       description: '66-day streak (habit formed)', icon: '\u26A1', tier: 'gold',     requirement: { type: 'streak', value: 66 } },
  { id: 'streak_100',  name: 'Centurion',    description: '100-day streak',               icon: '\uD83D\uDC8E', tier: 'platinum', requirement: { type: 'streak', value: 100 } },
  { id: 'streak_365',  name: 'Eternal',      description: '365-day streak',               icon: '\uD83D\uDC51', tier: 'diamond',  requirement: { type: 'streak', value: 365 } },

  // Total completion badges
  { id: 'total_50',    name: 'Starter',      description: '50 total check-ins',           icon: '\uD83C\uDF31', tier: 'bronze',   requirement: { type: 'total_completions', value: 50 } },
  { id: 'total_500',   name: 'Committed',    description: '500 total check-ins',          icon: '\uD83C\uDF3F', tier: 'silver',   requirement: { type: 'total_completions', value: 500 } },
  { id: 'total_1000',  name: 'Thousand',     description: '1,000 total check-ins',        icon: '\uD83C\uDF33', tier: 'gold',     requirement: { type: 'total_completions', value: 1000 } },
  { id: 'total_5000',  name: 'Force',        description: '5,000 total check-ins',        icon: '\uD83C\uDFD4\uFE0F', tier: 'platinum', requirement: { type: 'total_completions', value: 5000 } },

  // Consistency badges
  { id: 'perfect_week',  name: 'Perfect week',  description: '100% completion for 7 days',  icon: '\u2B50', tier: 'bronze',  requirement: { type: 'perfect_week', value: 1 } },
  { id: 'perfect_month', name: 'Perfect month', description: '100% completion for 30 days', icon: '\uD83C\uDFC6', tier: 'gold',    requirement: { type: 'perfect_month', value: 1 } },

  // Multi-habit badges
  { id: 'habits_3',    name: 'Juggler',      description: 'Track 3 habits simultaneously', icon: '\uD83C\uDFAF', tier: 'bronze',   requirement: { type: 'habits_created', value: 3 } },
  { id: 'habits_7',    name: 'Architect',    description: 'Track 7 habits simultaneously', icon: '\uD83C\uDFD7\uFE0F', tier: 'silver',   requirement: { type: 'habits_created', value: 7 } },
];
