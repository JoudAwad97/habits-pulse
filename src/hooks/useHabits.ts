import { useEffect, useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { useSettingsStore } from '@/stores/settingsStore';
import type { HabitSortMode, HabitWithStreak } from '@/types';

function sortHabits(habits: HabitWithStreak[], mode: HabitSortMode): HabitWithStreak[] {
  const sorted = [...habits];
  switch (mode) {
    case 'manual':
      return sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    case 'incomplete_first':
      return sorted.sort((a, b) => {
        if (a.isCompletedToday !== b.isCompletedToday) {
          return a.isCompletedToday ? 1 : -1;
        }
        return a.sortOrder - b.sortOrder;
      });
    case 'completed_first':
      return sorted.sort((a, b) => {
        if (a.isCompletedToday !== b.isCompletedToday) {
          return a.isCompletedToday ? -1 : 1;
        }
        return a.sortOrder - b.sortOrder;
      });
    case 'name_az':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'streak':
      return sorted.sort((a, b) => b.streak.current - a.streak.current);
    default:
      return sorted;
  }
}

export function useHabits() {
  const habits = useHabitStore((s) => s.habits);
  const isLoading = useHabitStore((s) => s.isLoading);
  const error = useHabitStore((s) => s.error);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const sortMode = useSettingsStore((s) => s.settings.habitSortMode);

  useEffect(() => {
    if (habits.length === 0 && !isLoading) {
      loadHabits();
    }
  }, []);

  const dueToday = useMemo(() => habits.filter((h) => h.isDueToday), [habits]);
  const todayHabits = useMemo(() => sortHabits(dueToday, sortMode), [dueToday, sortMode]);
  const completedToday = useMemo(() => todayHabits.filter((h) => h.isCompletedToday), [todayHabits]);

  return {
    habits,
    todayHabits,
    completedToday,
    isLoading,
    error,
    refresh: loadHabits,
    sortMode,
  };
}
