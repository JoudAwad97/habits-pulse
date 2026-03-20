import { useCompletionStore } from '@/stores/completionStore';

export function useCompletions() {
  const todayCompletions = useCompletionStore((s) => s.todayCompletions);
  const isToggling = useCompletionStore((s) => s.isToggling);
  const toggleHabit = useCompletionStore((s) => s.toggleHabit);
  const skipHabit = useCompletionStore((s) => s.skipHabit);

  return {
    todayCompletions,
    isToggling,
    toggleHabit,
    skipHabit,
  };
}
