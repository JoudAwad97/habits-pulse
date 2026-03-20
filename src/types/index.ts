// --- Habit ---
export type HabitFrequency = 'daily' | 'specific_days' | 'times_per_week';

export type HabitColor =
  | '#6C5CE7'
  | '#0984E3'
  | '#00C48C'
  | '#FFB020'
  | '#FF6B6B'
  | '#E84393'
  | '#00CEC9'
  | '#636E72';

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: HabitColor;
  frequency: HabitFrequency;
  targetDays: number[] | null;
  targetCount: number;
  sortOrder: number;
  isArchived: boolean;
  reminderEnabled: boolean;
  reminderTime: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CreateHabitInput = Omit<Habit, 'id' | 'sortOrder' | 'isArchived' | 'reminderEnabled' | 'reminderTime' | 'createdAt' | 'updatedAt'>;
export type UpdateHabitInput = Partial<Omit<Habit, 'id' | 'createdAt'>> & { id: string };

// --- Completion ---
export type CompletionStatus = 'done' | 'skipped';

export interface Completion {
  id: string;
  habitId: string;
  completedAt: string;
  status: CompletionStatus;
  note: string | null;
  createdAt: string;
}

export type CreateCompletionInput = {
  habitId: string;
  completedAt: string;
  status: CompletionStatus;
};

// --- Streak ---
export interface StreakInfo {
  current: number;
  longest: number;
  isCompletedToday: boolean;
  lastCompletedDate: string | null;
}

// --- Stats ---
export interface WeeklyStats {
  totalDue: number;
  totalCompleted: number;
  completionRate: number;
  bestDay: string;
  worstDay: string;
  dailyBreakdown: {
    day: string;
    due: number;
    completed: number;
  }[];
}

export interface HabitWithStreak extends Habit {
  streak: StreakInfo;
  isDueToday: boolean;
  isCompletedToday: boolean;
}

// --- Sort ---
export type HabitSortMode = 'manual' | 'incomplete_first' | 'completed_first' | 'name_az' | 'streak';

// --- Settings ---
export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppSettings {
  theme: ThemeMode;
  hapticFeedback: boolean;
  defaultReminderTime: string;
  weekStartsOn: 0 | 1;
  showCompletedHabits: boolean;
  streakFreezeEnabled: boolean;
  onboardingCompleted: boolean;
  lastReviewPrompt: string | null;
  reviewPromptCount: number;
  firstOpenDate: string | null;
  totalSessions: number;
  walkthroughCompleted: boolean;
  habitSortMode: HabitSortMode;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  hapticFeedback: true,
  defaultReminderTime: '09:00',
  weekStartsOn: 1,
  showCompletedHabits: true,
  streakFreezeEnabled: true,
  onboardingCompleted: false,
  lastReviewPrompt: null,
  reviewPromptCount: 0,
  firstOpenDate: null,
  totalSessions: 0,
  walkthroughCompleted: false,
  habitSortMode: 'incomplete_first',
};

// --- Navigation ---
export type RootTabParamList = {
  index: undefined;
  calendar: undefined;
  stats: undefined;
};
