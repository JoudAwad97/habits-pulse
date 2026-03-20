import * as queries from '@/db/queries';
import type { Habit, Completion } from '@/types';
import { isDueOnDate } from '@/utils/dateUtils';

export interface YearReviewData {
  year: number;
  totalCheckIns: number;
  totalHabits: number;
  longestStreak: { habitName: string; habitEmoji: string; days: number };
  topHabit: { name: string; emoji: string; completions: number; totalDue: number; rate: number };
  bestDay: string;
  worstDay: string;
  bestMonth: string;
  badgesEarned: number;
  freezesUsed: number;
  perfectWeeks: number;
  heatmapData: { date: string; count: number }[];
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function getAllDatesInYear(year: number): string[] {
  const dates: string[] = [];
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export async function calculateYearReview(year: number): Promise<YearReviewData> {
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  const [allHabits, completions, badges] = await Promise.all([
    queries.getAllHabits(true),
    queries.getCompletionsForDateRange(startDate, endDate),
    queries.getAllBadgesEarned(),
  ]);

  const doneCompletions = completions.filter(c => c.status === 'done');
  const totalCheckIns = doneCompletions.length;

  // Completions by date
  const completionsByDate = new Map<string, Set<string>>();
  for (const c of doneCompletions) {
    if (!completionsByDate.has(c.completedAt)) {
      completionsByDate.set(c.completedAt, new Set());
    }
    completionsByDate.get(c.completedAt)!.add(c.habitId);
  }

  // Heatmap data
  const allDates = getAllDatesInYear(year);
  const heatmapData = allDates.map(date => ({
    date,
    count: completionsByDate.get(date)?.size ?? 0,
  }));

  // Per-habit stats
  const habitCompletions = new Map<string, string[]>();
  for (const c of doneCompletions) {
    if (!habitCompletions.has(c.habitId)) {
      habitCompletions.set(c.habitId, []);
    }
    habitCompletions.get(c.habitId)!.push(c.completedAt);
  }

  // Longest streak per habit
  let longestStreak = { habitName: 'None', habitEmoji: '—', days: 0 };
  let topHabit = { name: 'None', emoji: '—', completions: 0, totalDue: 0, rate: 0 };

  for (const habit of allHabits) {
    const dates = (habitCompletions.get(habit.id) ?? []).sort();
    const streak = calculateLongestStreakInYear(dates, habit, year);
    if (streak > longestStreak.days) {
      longestStreak = { habitName: habit.name, habitEmoji: habit.emoji, days: streak };
    }

    const completionCount = dates.length;
    const dueDays = allDates.filter(d => isDueOnDate(habit, d)).length;
    if (completionCount > topHabit.completions) {
      topHabit = {
        name: habit.name,
        emoji: habit.emoji,
        completions: completionCount,
        totalDue: dueDays,
        rate: dueDays > 0 ? Math.round((completionCount / dueDays) * 100) : 0,
      };
    }
  }

  // Best/worst day of week
  const dayTotals = [0, 0, 0, 0, 0, 0, 0];
  const dayCounts = [0, 0, 0, 0, 0, 0, 0];
  for (const date of allDates) {
    const dow = new Date(date + 'T12:00:00').getDay();
    dayCounts[dow]++;
    dayTotals[dow] += completionsByDate.get(date)?.size ?? 0;
  }
  const dayRates = dayTotals.map((t, i) => dayCounts[i] > 0 ? t / dayCounts[i] : 0);
  const bestDayIdx = dayRates.indexOf(Math.max(...dayRates));
  const worstDayIdx = dayRates.indexOf(Math.min(...dayRates));

  // Best month
  const monthTotals = new Array(12).fill(0);
  for (const c of doneCompletions) {
    const month = parseInt(c.completedAt.split('-')[1], 10) - 1;
    monthTotals[month]++;
  }
  const bestMonthIdx = monthTotals.indexOf(Math.max(...monthTotals));

  // Badges earned this year
  const yearBadges = badges.filter(b => b.earnedAt >= startDate && b.earnedAt <= endDate + 'T23:59:59');

  // Freezes used this year
  let freezesUsed = 0;
  try {
    const db = await (await import('@/db/database')).getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM streak_freezes WHERE frozen_date >= ? AND frozen_date <= ?',
      startDate, endDate,
    );
    freezesUsed = result?.count ?? 0;
  } catch {
    freezesUsed = 0;
  }

  // Perfect weeks
  const perfectWeeks = calculatePerfectWeeks(allHabits, completionsByDate, allDates);

  return {
    year,
    totalCheckIns,
    totalHabits: allHabits.length,
    longestStreak,
    topHabit,
    bestDay: DAY_NAMES[bestDayIdx],
    worstDay: DAY_NAMES[worstDayIdx],
    bestMonth: MONTH_NAMES[bestMonthIdx],
    badgesEarned: yearBadges.length,
    freezesUsed,
    perfectWeeks,
    heatmapData,
  };
}

function calculateLongestStreakInYear(sortedDates: string[], habit: Habit, year: number): number {
  const allDates = getAllDatesInYear(year);
  const dueDates = allDates.filter(d => isDueOnDate(habit, d));
  const completionSet = new Set(sortedDates);

  let longest = 0;
  let current = 0;

  for (const date of dueDates) {
    if (completionSet.has(date)) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }

  return longest;
}

function calculatePerfectWeeks(
  habits: Habit[],
  completionsByDate: Map<string, Set<string>>,
  allDates: string[],
): number {
  let perfectWeeks = 0;
  // Group dates by week (Mon-Sun)
  for (let i = 0; i < allDates.length; i += 7) {
    const weekDates = allDates.slice(i, i + 7);
    if (weekDates.length < 7) break;

    let perfect = true;
    for (const date of weekDates) {
      const dueHabits = habits.filter(h => isDueOnDate(h, date));
      const completedIds = completionsByDate.get(date) ?? new Set();
      for (const habit of dueHabits) {
        if (!completedIds.has(habit.id)) {
          perfect = false;
          break;
        }
      }
      if (!perfect) break;
    }
    if (perfect) perfectWeeks++;
  }

  return perfectWeeks;
}
