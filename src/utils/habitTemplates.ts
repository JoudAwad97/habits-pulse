import type { HabitFrequency, HabitColor } from '@/types';

export interface HabitTemplate {
  name: string;
  emoji: string;
  color: HabitColor;
  frequency: HabitFrequency;
  targetDays: number[] | null;
  targetCount: number;
  category: 'health' | 'mind' | 'fitness' | 'productivity' | 'self-care';
  defaultReminderTime: string;
}

export const HABIT_TEMPLATES: HabitTemplate[] = [
  // Health
  { name: 'Drink water',      emoji: '\uD83D\uDCA7', color: '#0984E3', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'health',       defaultReminderTime: '08:00' },
  { name: 'Sleep 8 hours',    emoji: '\uD83D\uDCA4', color: '#6C5CE7', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'health',       defaultReminderTime: '22:00' },
  { name: 'Take vitamins',    emoji: '\uD83D\uDC8A', color: '#00C48C', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'health',       defaultReminderTime: '08:30' },
  { name: 'No junk food',     emoji: '\uD83E\uDD57', color: '#00CEC9', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'health',       defaultReminderTime: '12:00' },

  // Mind
  { name: 'Meditate',         emoji: '\uD83E\uDDD8', color: '#6C5CE7', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'mind',         defaultReminderTime: '07:00' },
  { name: 'Journal',          emoji: '\u270D\uFE0F', color: '#E84393', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'mind',         defaultReminderTime: '21:00' },
  { name: 'Read 30 minutes',  emoji: '\uD83D\uDCDA', color: '#FFB020', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'mind',         defaultReminderTime: '21:30' },
  { name: 'Learn something',  emoji: '\uD83C\uDF31', color: '#00C48C', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'mind',         defaultReminderTime: '19:00' },
  { name: 'No phone in bed',  emoji: '\uD83D\uDCF1', color: '#FF6B6B', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'mind',         defaultReminderTime: '22:00' },
  { name: 'Gratitude',        emoji: '\uD83D\uDE4F', color: '#FFB020', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'mind',         defaultReminderTime: '07:30' },

  // Fitness
  { name: 'Workout',          emoji: '\uD83C\uDFCB\uFE0F', color: '#FF6B6B', frequency: 'specific_days', targetDays: [1,3,5], targetCount: 1, category: 'fitness', defaultReminderTime: '07:00' },
  { name: 'Walk 10k steps',   emoji: '\uD83D\uDEB6', color: '#00C48C', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'fitness',       defaultReminderTime: '17:00' },
  { name: 'Stretch',          emoji: '\uD83E\uDD38', color: '#00CEC9', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'fitness',       defaultReminderTime: '07:30' },
  { name: 'Run',              emoji: '\uD83C\uDFC3', color: '#0984E3', frequency: 'specific_days', targetDays: [1,3,5], targetCount: 1, category: 'fitness',   defaultReminderTime: '06:30' },

  // Productivity
  { name: 'Morning routine',  emoji: '\u2600\uFE0F', color: '#FFB020', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'productivity',  defaultReminderTime: '06:00' },
  { name: 'Plan tomorrow',    emoji: '\uD83D\uDCDD', color: '#636E72', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'productivity',  defaultReminderTime: '21:00' },
  { name: 'Deep work block',  emoji: '\uD83E\uDDE0', color: '#6C5CE7', frequency: 'specific_days', targetDays: [1,2,3,4,5], targetCount: 1, category: 'productivity', defaultReminderTime: '09:00' },
  { name: 'Inbox zero',       emoji: '\uD83D\uDCE7', color: '#0984E3', frequency: 'specific_days', targetDays: [1,2,3,4,5], targetCount: 1, category: 'productivity', defaultReminderTime: '16:00' },

  // Self-care
  { name: 'Skincare routine', emoji: '\u2728', color: '#E84393', frequency: 'daily',         targetDays: null, targetCount: 1, category: 'self-care',     defaultReminderTime: '07:00' },
  { name: 'Cook at home',     emoji: '\uD83C\uDF73', color: '#FFB020', frequency: 'specific_days', targetDays: [1,2,3,4,5], targetCount: 1, category: 'self-care', defaultReminderTime: '18:00' },
];
