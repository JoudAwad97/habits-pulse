import { useState, useEffect, useCallback } from 'react';
import type { Completion, HabitWithStreak } from '@/types';
import * as queries from '@/db/queries';
import { useHabitStore } from '@/stores/habitStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { getTodayString, formatDate, isDueOnDate } from '@/utils/dateUtils';

interface CalendarData {
  completionsByDate: Map<string, Completion[]>;
  habits: HabitWithStreak[];
  selectedHabitId: string | null;
  weekStartsOn: 0 | 1;
  isLoading: boolean;
}

export function useCalendarData() {
  const habits = useHabitStore((s) => s.habits);
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const [completionsByDate, setCompletionsByDate] = useState<Map<string, Completion[]>>(new Map());
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadCompletions = useCallback(async (startDate: string, endDate: string) => {
    setIsLoading(true);
    try {
      const completions = await queries.getCompletionsForDateRange(startDate, endDate);
      const map = new Map<string, Completion[]>();
      for (const c of completions) {
        const existing = map.get(c.completedAt) ?? [];
        existing.push(c);
        map.set(c.completedAt, existing);
      }
      setCompletionsByDate(map);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load 6 months of data
  useEffect(() => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    loadCompletions(formatDate(start), getTodayString());
  }, [habits, loadCompletions]);

  const getCompletionRate = useCallback((date: string): number => {
    const dayCompletions = completionsByDate.get(date) ?? [];
    const doneCompletions = dayCompletions.filter(c => c.status === 'done');

    if (selectedHabitId) {
      const habitCompletion = doneCompletions.find(c => c.habitId === selectedHabitId);
      return habitCompletion ? 1 : 0;
    }

    const dueHabits = habits.filter(h => isDueOnDate(h, date));
    if (dueHabits.length === 0) return 0;

    const completedCount = dueHabits.filter(h =>
      doneCompletions.some(c => c.habitId === h.id)
    ).length;

    return completedCount / dueHabits.length;
  }, [completionsByDate, habits, selectedHabitId]);

  const getHabitStatsForMonth = useCallback((month: number, year: number) => {
    let totalDue = 0;
    let totalCompleted = 0;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = getTodayString();

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDate(new Date(year, month, day));
      if (dateStr > today) break;

      const dayCompletions = (completionsByDate.get(dateStr) ?? []).filter(c => c.status === 'done');

      if (selectedHabitId) {
        const habit = habits.find(h => h.id === selectedHabitId);
        if (habit && isDueOnDate(habit, dateStr)) {
          totalDue++;
          if (dayCompletions.some(c => c.habitId === selectedHabitId)) totalCompleted++;
        }
      } else {
        const dueHabits = habits.filter(h => isDueOnDate(h, dateStr));
        totalDue += dueHabits.length;
        totalCompleted += dueHabits.filter(h =>
          dayCompletions.some(c => c.habitId === h.id)
        ).length;
      }
    }

    return { totalDue, totalCompleted };
  }, [completionsByDate, habits, selectedHabitId]);

  return {
    completionsByDate,
    habits,
    selectedHabitId,
    setSelectedHabitId,
    weekStartsOn,
    isLoading,
    getCompletionRate,
    getHabitStatsForMonth,
    refresh: loadCompletions,
  };
}
