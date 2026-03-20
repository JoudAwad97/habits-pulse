import { create } from 'zustand';
import type { Habit, HabitWithStreak, CreateHabitInput, UpdateHabitInput } from '@/types';
import * as queries from '@/db/queries';
import { calculateStreak } from '@/utils/streakCalculator';
import { getTodayString, isDueOnDate } from '@/utils/dateUtils';
import { useSettingsStore } from './settingsStore';

interface HabitStore {
  habits: HabitWithStreak[];
  isLoading: boolean;
  error: string | null;

  loadHabits: () => Promise<void>;
  createHabit: (input: CreateHabitInput) => Promise<Habit>;
  updateHabit: (input: UpdateHabitInput) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  reorderHabits: (orderedIds: string[]) => Promise<void>;
  refreshHabit: (id: string) => Promise<void>;
}

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: [],
  isLoading: false,
  error: null,

  loadHabits: async () => {
    set({ isLoading: true, error: null });
    try {
      const habits = await queries.getAllHabits();
      const today = getTodayString();
      const freezeEnabled = useSettingsStore.getState().settings.streakFreezeEnabled;
      const habitsWithStreaks = await Promise.all(
        habits.map(async (habit) => {
          const completions = await queries.getCompletionsForHabitAll(habit.id);
          const dates = completions
            .filter(c => c.status === 'done')
            .map(c => c.completedAt);
          const frozenDates = freezeEnabled
            ? await queries.getFrozenDatesForHabit(habit.id)
            : [];
          const streak = calculateStreak(dates, habit.targetDays, today, frozenDates);
          const todayCompletion = completions.find(c => c.completedAt === today);
          return {
            ...habit,
            streak,
            isDueToday: isDueOnDate(habit, today),
            isCompletedToday: todayCompletion?.status === 'done',
          };
        })
      );
      set({ habits: habitsWithStreaks, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createHabit: async (input) => {
    const habit = await queries.createHabit(input);
    await get().loadHabits();
    return habit;
  },

  updateHabit: async (input) => {
    await queries.updateHabit(input);
    await get().loadHabits();
  },

  deleteHabit: async (id) => {
    await queries.deleteHabit(id);
    await get().loadHabits();
  },

  reorderHabits: async (orderedIds) => {
    await queries.reorderHabits(orderedIds);
    await get().loadHabits();
  },

  refreshHabit: async (_id) => {
    await get().loadHabits();
  },
}));
