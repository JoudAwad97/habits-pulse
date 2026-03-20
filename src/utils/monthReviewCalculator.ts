import * as queries from '@/db/queries';
import type { Habit } from '@/types';
import { isDueOnDate } from '@/utils/dateUtils';

export interface MonthReviewData {
  year: number;
  month: number; // 0-indexed
  monthName: string;
  totalCheckIns: number;
  totalHabits: number;
  completionRate: number;
  longestStreak: { habitName: string; habitEmoji: string; days: number };
  topHabit: { name: string; emoji: string; completions: number; totalDue: number; rate: number };
  bestDay: string;
  worstDay: string;
  perfectDays: number;
  zeroDays: number;
  perHabit: { name: string; emoji: string; color: string; completions: number; totalDue: number; rate: number }[];
  weeklyBreakdown: { weekLabel: string; completions: number; total: number; rate: number }[];
  heatmapData: { date: string; count: number }[];
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function getAllDatesInMonth(year: number, month: number): string[] {
  const dates: string[] = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    dates.push(`${year}-${mm}-${dd}`);
  }
  return dates;
}

export async function calculateMonthReview(year: number, month: number): Promise<MonthReviewData> {
  const mm = String(month + 1).padStart(2, '0');
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDate = `${year}-${mm}-01`;
  const endDate = `${year}-${mm}-${String(daysInMonth).padStart(2, '0')}`;

  const [allHabits, completions] = await Promise.all([
    queries.getAllHabits(true),
    queries.getCompletionsForDateRange(startDate, endDate),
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

  const allDates = getAllDatesInMonth(year, month);

  // Heatmap
  const heatmapData = allDates.map(date => ({
    date,
    count: completionsByDate.get(date)?.size ?? 0,
  }));

  // Overall completion rate
  let totalDueAll = 0;
  let totalDoneAll = 0;
  for (const date of allDates) {
    for (const habit of allHabits) {
      if (isDueOnDate(habit, date)) {
        totalDueAll++;
        if (completionsByDate.get(date)?.has(habit.id)) totalDoneAll++;
      }
    }
  }
  const completionRate = totalDueAll > 0 ? Math.round((totalDoneAll / totalDueAll) * 100) : 0;

  // Per-habit stats
  const habitCompletionDates = new Map<string, string[]>();
  for (const c of doneCompletions) {
    if (!habitCompletionDates.has(c.habitId)) {
      habitCompletionDates.set(c.habitId, []);
    }
    habitCompletionDates.get(c.habitId)!.push(c.completedAt);
  }

  let longestStreak = { habitName: 'None', habitEmoji: '—', days: 0 };
  let topHabit = { name: 'None', emoji: '—', completions: 0, totalDue: 0, rate: 0 };
  const perHabit: MonthReviewData['perHabit'] = [];

  for (const habit of allHabits) {
    const dates = (habitCompletionDates.get(habit.id) ?? []).sort();
    const dueDates = allDates.filter(d => isDueOnDate(habit, d));
    const completionCount = dates.length;
    const rate = dueDates.length > 0 ? Math.round((completionCount / dueDates.length) * 100) : 0;

    perHabit.push({
      name: habit.name,
      emoji: habit.emoji,
      color: habit.color,
      completions: completionCount,
      totalDue: dueDates.length,
      rate,
    });

    // Streak
    const completionSet = new Set(dates);
    let current = 0;
    let best = 0;
    for (const d of dueDates) {
      if (completionSet.has(d)) {
        current++;
        best = Math.max(best, current);
      } else {
        current = 0;
      }
    }
    if (best > longestStreak.days) {
      longestStreak = { habitName: habit.name, habitEmoji: habit.emoji, days: best };
    }

    if (completionCount > topHabit.completions) {
      topHabit = { name: habit.name, emoji: habit.emoji, completions: completionCount, totalDue: dueDates.length, rate };
    }
  }

  perHabit.sort((a, b) => b.rate - a.rate);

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

  // Perfect days (all due habits completed) and zero days
  let perfectDays = 0;
  let zeroDays = 0;
  for (const date of allDates) {
    const dueHabits = allHabits.filter(h => isDueOnDate(h, date));
    if (dueHabits.length === 0) continue;
    const completedIds = completionsByDate.get(date) ?? new Set();
    const allDone = dueHabits.every(h => completedIds.has(h.id));
    const noneDone = dueHabits.every(h => !completedIds.has(h.id));
    if (allDone) perfectDays++;
    if (noneDone) zeroDays++;
  }

  // Weekly breakdown
  const weeklyBreakdown: MonthReviewData['weeklyBreakdown'] = [];
  let weekStart = 0;
  while (weekStart < allDates.length) {
    const weekEnd = Math.min(weekStart + 7, allDates.length);
    const weekDates = allDates.slice(weekStart, weekEnd);
    let wComp = 0;
    let wTotal = 0;
    for (const date of weekDates) {
      for (const habit of allHabits) {
        if (isDueOnDate(habit, date)) {
          wTotal++;
          if (completionsByDate.get(date)?.has(habit.id)) wComp++;
        }
      }
    }
    const startDay = parseInt(weekDates[0].split('-')[2], 10);
    const endDay = parseInt(weekDates[weekDates.length - 1].split('-')[2], 10);
    weeklyBreakdown.push({
      weekLabel: `${startDay}-${endDay}`,
      completions: wComp,
      total: wTotal,
      rate: wTotal > 0 ? Math.round((wComp / wTotal) * 100) : 0,
    });
    weekStart = weekEnd;
  }

  return {
    year,
    month,
    monthName: MONTH_NAMES[month],
    totalCheckIns,
    totalHabits: allHabits.length,
    completionRate,
    longestStreak,
    topHabit,
    bestDay: DAY_NAMES[bestDayIdx],
    worstDay: DAY_NAMES[worstDayIdx],
    perfectDays,
    zeroDays,
    perHabit,
    weeklyBreakdown,
    heatmapData,
  };
}
