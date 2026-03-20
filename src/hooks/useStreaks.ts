import { useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';

export function useStreaks() {
  const habits = useHabitStore((s) => s.habits);

  const overallStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map((h) => h.streak.current), 0);
  }, [habits]);

  const longestStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map((h) => h.streak.longest), 0);
  }, [habits]);

  return { overallStreak, longestStreak };
}
