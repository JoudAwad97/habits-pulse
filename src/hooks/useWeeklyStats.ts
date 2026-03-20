import { useState, useEffect, useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { useSettingsStore } from '@/stores/settingsStore';
import * as queries from '@/db/queries';
import {
  getTodayString, getWeekStart, getWeekEnd, getDateRange,
  isDueOnDate, addDays, formatDate,
} from '@/utils/dateUtils';
import type { Completion, HabitWithStreak } from '@/types';

const DAY_LABELS_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_LABELS_SUN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface DailyBreakdown {
  day: string;
  date: string;
  completed: number;
  due: number;
  rate: number;
}

export interface PerHabitStat {
  habit: HabitWithStreak;
  completed: number;
  due: number;
  rate: number;
}

export interface WeeklyStatsResult {
  overallRate: number;
  totalCheckIns: number;
  bestStreak: number;
  dailyBreakdown: DailyBreakdown[];
  bestDay: string;
  worstDay: string;
  perHabit: PerHabitStat[];
  weekOffset: number;
  weekLabel: string;
  isLoading: boolean;
}

export function useWeeklyStats(): WeeklyStatsResult & {
  setWeekOffset: (offset: number) => void;
} {
  const habits = useHabitStore((s) => s.habits);
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const [weekOffset, setWeekOffset] = useState(0);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const today = getTodayString();
  const baseDate = weekOffset === 0 ? today : addDays(today, weekOffset * 7);
  const weekStart = getWeekStart(baseDate, weekStartsOn);
  const weekEnd = getWeekEnd(baseDate, weekStartsOn);

  useEffect(() => {
    setIsLoading(true);
    queries.getCompletionsForDateRange(weekStart, weekEnd).then(c => {
      setCompletions(c);
      setIsLoading(false);
    });
  }, [weekStart, weekEnd, habits]);

  const stats = useMemo(() => {
    const dayLabels = weekStartsOn === 1 ? DAY_LABELS_MON : DAY_LABELS_SUN;
    const dates = getDateRange(weekStart, weekEnd);

    // Daily breakdown
    const dailyBreakdown: DailyBreakdown[] = dates.map((date, i) => {
      const dueHabits = habits.filter(h => isDueOnDate(h, date));
      const dayCompletions = completions.filter(c => c.completedAt === date && c.status === 'done');
      const completed = dueHabits.filter(h =>
        dayCompletions.some(c => c.habitId === h.id)
      ).length;
      const due = dueHabits.length;
      return {
        day: dayLabels[i] ?? '',
        date,
        completed,
        due,
        rate: due > 0 ? completed / due : 0,
      };
    });

    // Only count days up to today
    const pastDays = dailyBreakdown.filter(d => d.date <= today);

    let totalDue = 0;
    let totalCompleted = 0;
    for (const d of pastDays) {
      totalDue += d.due;
      totalCompleted += d.completed;
    }

    const overallRate = totalDue > 0 ? totalCompleted / totalDue : 0;
    const totalCheckIns = completions.filter(c => c.status === 'done').length;

    // Best/worst day
    const validDays = pastDays.filter(d => d.due > 0);
    const bestDay = validDays.length > 0
      ? validDays.reduce((a, b) => a.rate >= b.rate ? a : b).day
      : '-';
    const worstDay = validDays.length > 0
      ? validDays.reduce((a, b) => a.rate <= b.rate ? a : b).day
      : '-';

    // Best streak across all habits
    const bestStreak = Math.max(...habits.map(h => h.streak.current), 0);

    // Per-habit stats
    const perHabit: PerHabitStat[] = habits
      .filter(h => !h.isArchived)
      .map(habit => {
        const dueDates = dates.filter(d => d <= today && isDueOnDate(habit, d));
        const completed = dueDates.filter(d =>
          completions.some(c => c.habitId === habit.id && c.completedAt === d && c.status === 'done')
        ).length;
        const due = dueDates.length;
        return {
          habit,
          completed,
          due,
          rate: due > 0 ? completed / due : 0,
        };
      })
      .sort((a, b) => b.rate - a.rate);

    // Week label
    const weekLabel = weekOffset === 0
      ? 'This Week'
      : weekOffset === -1
        ? 'Last Week'
        : `${new Date(weekStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(weekEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

    return {
      overallRate,
      totalCheckIns,
      bestStreak,
      dailyBreakdown,
      bestDay,
      worstDay,
      perHabit,
      weekOffset,
      weekLabel,
      isLoading,
    };
  }, [habits, completions, weekStart, weekEnd, weekStartsOn, weekOffset, today, isLoading]);

  return { ...stats, setWeekOffset };
}
