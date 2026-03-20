import * as queries from '@/db/queries';
import {
  getTodayString,
  subtractDays,
  getWeekStart,
  isDueOnDate,
} from './dateUtils';
import type { Habit } from '@/types';

export interface FreezeResult {
  habitId: string;
  habitName: string;
  habitEmoji: string;
  frozenDate: string;
}

/**
 * Checks all active habits for missed applicable days yesterday (or earlier
 * in the current week) and auto-applies a streak freeze if available.
 * Returns any newly applied freezes so the UI can show a toast.
 */
export async function applyPendingFreezes(
  weekStartsOn: 0 | 1
): Promise<FreezeResult[]> {
  const today = getTodayString();
  const yesterday = subtractDays(today, 1);
  const habits = await queries.getAllHabits();
  const results: FreezeResult[] = [];

  for (const habit of habits) {
    if (habit.isArchived) continue;
    if (!isDueOnDate(habit, yesterday)) continue;

    // Check if yesterday was completed
    const comps = await queries.getCompletionsForHabit(habit.id, yesterday, yesterday);
    const wasDone = comps.some(c => c.status === 'done' || c.status === 'skipped');
    if (wasDone) continue;

    // Yesterday was missed and applicable — check if freeze available
    const weekStart = getWeekStart(yesterday, weekStartsOn);
    const alreadyFrozen = await queries.hasFreezeBeenUsedThisWeek(habit.id, weekStart);
    if (alreadyFrozen) continue;

    // Check that the habit had a streak to protect
    const allComps = await queries.getCompletionsForHabitAll(habit.id);
    const dates = allComps.filter(c => c.status === 'done').map(c => c.completedAt);
    // If there's no streak at all (streak would be 0 before yesterday), don't freeze
    // Simple check: was the day before yesterday completed?
    const dayBeforeYesterday = subtractDays(yesterday, 1);
    const hadStreakBefore = dates.includes(dayBeforeYesterday) || dates.includes(yesterday);
    if (!hadStreakBefore && dates.length === 0) continue;

    // Apply freeze
    await queries.applyStreakFreeze(habit.id, yesterday, weekStart);
    results.push({
      habitId: habit.id,
      habitName: habit.name,
      habitEmoji: habit.emoji,
      frozenDate: yesterday,
    });
  }

  return results;
}

/**
 * Returns how many freezes are available this week for a given habit.
 * Max 1 per week, so returns 0 or 1.
 */
export async function getFreezesAvailableThisWeek(
  habitId: string,
  weekStartsOn: 0 | 1
): Promise<number> {
  const today = getTodayString();
  const weekStart = getWeekStart(today, weekStartsOn);
  const used = await queries.getFreezesCountThisWeek(habitId, weekStart);
  return Math.max(0, 1 - used);
}

/**
 * Returns global freeze availability: min across all habits.
 * If any habit has used its freeze this week, shows 0.
 * For simplicity, we show the min freeze available across all habits.
 */
export async function getGlobalFreezeStatus(
  weekStartsOn: 0 | 1
): Promise<{ available: number; usedThisWeek: boolean }> {
  const today = getTodayString();
  const weekStart = getWeekStart(today, weekStartsOn);
  const habits = await queries.getAllHabits();

  let anyUsed = false;
  for (const habit of habits) {
    if (habit.isArchived) continue;
    const used = await queries.getFreezesCountThisWeek(habit.id, weekStart);
    if (used > 0) {
      anyUsed = true;
      break;
    }
  }

  return {
    available: anyUsed ? 0 : 1,
    usedThisWeek: anyUsed,
  };
}
