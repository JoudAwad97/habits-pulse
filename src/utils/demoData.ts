import * as queries from '@/db/queries';
import { formatDate, addDays, getTodayString } from '@/utils/dateUtils';
import type { HabitColor } from '@/types';

interface DemoHabit {
  name: string;
  emoji: string;
  color: HabitColor;
  frequency: 'daily' | 'specific_days' | 'times_per_week';
  targetDays: number[] | null;
  targetCount: number;
  completionRate: number; // 0-1, how often this habit is completed in the past
}

const DEMO_HABITS: DemoHabit[] = [
  {
    name: 'Meditation',
    emoji: '\u{1F9D8}',
    color: '#00CEC9',
    frequency: 'daily',
    targetDays: null,
    targetCount: 1,
    completionRate: 0.92,
  },
  {
    name: 'Read 30 Pages',
    emoji: '\u{1F4DA}',
    color: '#6C5CE7',
    frequency: 'daily',
    targetDays: null,
    targetCount: 1,
    completionRate: 0.78,
  },
  {
    name: 'Workout',
    emoji: '\u{1F3CB}\u{FE0F}',
    color: '#FF6B6B',
    frequency: 'specific_days',
    targetDays: [1, 3, 5], // Mon, Wed, Fri
    targetCount: 1,
    completionRate: 0.85,
  },
  {
    name: 'Drink 2L Water',
    emoji: '\u{1F4A7}',
    color: '#0984E3',
    frequency: 'daily',
    targetDays: null,
    targetCount: 1,
    completionRate: 0.88,
  },
  {
    name: 'Journal',
    emoji: '\u{270D}\u{FE0F}',
    color: '#FFB020',
    frequency: 'daily',
    targetDays: null,
    targetCount: 1,
    completionRate: 0.65,
  },
  {
    name: 'Call Family',
    emoji: '\u{1F91D}',
    color: '#E84393',
    frequency: 'times_per_week',
    targetDays: null,
    targetCount: 2,
    completionRate: 0.7,
  },
];

export async function seedDemoData(): Promise<void> {
  const today = getTodayString();

  // Create habits
  for (const demo of DEMO_HABITS) {
    const habit = await queries.createHabit({
      name: demo.name,
      emoji: demo.emoji,
      color: demo.color,
      frequency: demo.frequency,
      targetDays: demo.targetDays,
      targetCount: demo.targetCount,
    });

    // Backdate completions for 45 days
    for (let daysAgo = 45; daysAgo >= 0; daysAgo--) {
      const date = addDays(today, -daysAgo);
      const dayOfWeek = new Date(date).getDay();

      // Check if habit is due on this day
      if (demo.frequency === 'specific_days' && demo.targetDays) {
        if (!demo.targetDays.includes(dayOfWeek)) continue;
      }

      // Randomly complete based on completion rate
      // Use a deterministic seed based on habit name + date for consistency
      const hash = simpleHash(habit.id + date);
      if ((hash % 100) / 100 < demo.completionRate) {
        await queries.toggleCompletion(habit.id, date, 'done');
      }
    }
  }
}

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}
