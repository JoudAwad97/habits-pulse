import type { StreakInfo } from '@/types';
import { subtractDays, getDayOfWeek } from './dateUtils';

export function calculateStreak(
  completionDates: string[],
  targetDays: number[] | null,
  today: string,
  frozenDates: string[] = []
): StreakInfo {
  if (completionDates.length === 0 && frozenDates.length === 0) {
    return { current: 0, longest: 0, isCompletedToday: false, lastCompletedDate: null };
  }

  const sorted = [...completionDates].sort().reverse();
  const completionSet = new Set(sorted);
  const frozenSet = new Set(frozenDates);
  const isCompletedToday = completionSet.has(today);

  // Calculate current streak
  // Frozen days maintain the streak (don't break it) but don't increment
  let current = 0;
  let checkDate = today;

  if (!isCompletedToday) {
    if (isApplicableDay(checkDate, targetDays)) {
      // Today is applicable but not completed — check if frozen
      if (frozenSet.has(checkDate)) {
        // Today is frozen — streak maintained, walk backwards
        checkDate = subtractDays(checkDate, 1);
      } else {
        current = 0;
      }
    } else {
      checkDate = subtractDays(checkDate, 1);
      while (!isApplicableDay(checkDate, targetDays)) {
        checkDate = subtractDays(checkDate, 1);
      }
      if (completionSet.has(checkDate)) {
        current = 1;
        checkDate = subtractDays(checkDate, 1);
      } else if (frozenSet.has(checkDate)) {
        // That day was frozen — streak maintained from before
        checkDate = subtractDays(checkDate, 1);
      } else {
        current = 0;
      }
    }
  } else {
    current = 1;
    checkDate = subtractDays(checkDate, 1);
  }

  if (current > 0 || (current === 0 && (isCompletedToday || frozenSet.has(today)))) {
    // Walk backwards counting streak
    if (current === 0 && frozenSet.has(today)) {
      // Started from a frozen today — need to find actual completions behind
    }

    let maxIter = 1500; // safety
    while (maxIter-- > 0) {
      while (!isApplicableDay(checkDate, targetDays)) {
        checkDate = subtractDays(checkDate, 1);
      }
      if (completionSet.has(checkDate)) {
        current++;
        checkDate = subtractDays(checkDate, 1);
      } else if (frozenSet.has(checkDate)) {
        // Frozen day — streak maintained but not incremented
        checkDate = subtractDays(checkDate, 1);
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  const allApplicableDates = getAllApplicableDatesFromCompletions(
    [...completionDates, ...frozenDates],
    targetDays
  );
  let longest = 0;

  if (allApplicableDates.length > 0) {
    const chronological = [...new Set(allApplicableDates)].sort();
    let streakCount = 0;
    let prevDate: string | null = null;

    for (const date of chronological) {
      if (!isApplicableDay(date, targetDays)) continue;

      const isCompleted = completionSet.has(date);
      const isFrozen = frozenSet.has(date);

      if (!isCompleted && !isFrozen) continue;

      if (prevDate === null) {
        streakCount = isCompleted ? 1 : 0;
      } else {
        // Check if this is consecutive from prevDate
        let nextExpected = subtractDays(prevDate, -1);
        while (!isApplicableDay(nextExpected, targetDays)) {
          nextExpected = subtractDays(nextExpected, -1);
        }

        if (date === nextExpected) {
          if (isCompleted) streakCount++;
          // frozen: maintain but don't increment
        } else {
          streakCount = isCompleted ? 1 : 0;
        }
      }
      longest = Math.max(longest, streakCount);
      prevDate = date;
    }
  }

  longest = Math.max(longest, current);

  return {
    current,
    longest,
    isCompletedToday,
    lastCompletedDate: sorted[0] ?? null,
  };
}

function isApplicableDay(dateStr: string, targetDays: number[] | null): boolean {
  if (targetDays === null) return true;
  return targetDays.includes(getDayOfWeek(dateStr));
}

function getAllApplicableDatesFromCompletions(
  dates: string[],
  targetDays: number[] | null
): string[] {
  return dates.filter(d => isApplicableDay(d, targetDays));
}
