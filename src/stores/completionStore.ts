import { create } from 'zustand';
import type { Completion, CompletionStatus } from '@/types';
import * as queries from '@/db/queries';
import { getTodayString } from '@/utils/dateUtils';
import { useHabitStore } from './habitStore';

interface CompletionStore {
  todayCompletions: Completion[];
  isToggling: string | null;

  loadTodayCompletions: () => Promise<void>;
  toggleHabit: (habitId: string) => Promise<'created' | 'deleted'>;
  skipHabit: (habitId: string) => Promise<void>;
}

export const useCompletionStore = create<CompletionStore>((set, get) => ({
  todayCompletions: [],
  isToggling: null,

  loadTodayCompletions: async () => {
    const today = getTodayString();
    const completions = await queries.getCompletionsForDate(today);
    set({ todayCompletions: completions });
  },

  toggleHabit: async (habitId) => {
    set({ isToggling: habitId });
    const today = getTodayString();
    try {
      const result = await queries.toggleCompletion(habitId, today);
      await get().loadTodayCompletions();
      await useHabitStore.getState().loadHabits();
      return result.action;
    } finally {
      set({ isToggling: null });
    }
  },

  skipHabit: async (habitId) => {
    const today = getTodayString();
    await queries.skipHabit(habitId, today);
    await get().loadTodayCompletions();
    await useHabitStore.getState().loadHabits();
  },
}));
