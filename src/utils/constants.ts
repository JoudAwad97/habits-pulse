export const APP_NAME = 'Habits Pulse';
export const APP_VERSION = '1.0.0';

export const HABIT_COLORS = [
  '#6C5CE7', '#0984E3', '#00C48C', '#FFB020',
  '#FF6B6B', '#E84393', '#00CEC9', '#636E72',
] as const;

export const HABIT_EMOJIS = [
  '\u{1F3C3}', '\u{1F9D8}', '\u{1F4DA}', '\u{1F4A7}', '\u{1F3AF}', '\u{1F3CB}\u{FE0F}', '\u{1F9E0}', '\u{270D}\u{FE0F}', '\u{1F4A4}', '\u{1F957}',
  '\u{1F3A8}', '\u{1F3B8}', '\u{1F331}', '\u{1F48A}', '\u{1F9F9}', '\u{1F415}', '\u{1F4DD}', '\u{1F91D}', '\u{2600}\u{FE0F}', '\u{1F9D8}\u{200D}\u{2642}\u{FE0F}',
  '\u{1F3CA}', '\u{1F6B4}', '\u{1F4D6}', '\u{1F4B0}', '\u{1F64F}', '\u{2B50}', '\u{1F525}', '\u{1F4AA}', '\u{1F3B5}', '\u{2615}',
  '\u{1F9EA}', '\u{1F33F}', '\u{1F3AE}', '\u{1F3E0}', '\u{1F4BB}', '\u{1F9E9}', '\u{1F5E3}\u{FE0F}', '\u{1F4F1}', '\u{1F393}', '\u{2764}\u{FE0F}',
] as const;

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const MAX_HABIT_NAME_LENGTH = 50;

// Design system colors
export const COLORS = {
  primary: '#6C5CE7',
  primaryDark: '#4834D4',
  primaryContainer: '#6C5CE7',
  success: '#00C48C',
  successContainer: '#00825c',
  warning: '#FFB020',
  danger: '#FF4757',

  // Light theme
  light: {
    background: '#FFFFFF',
    surface: '#F8F9FA',
    surfaceContainer: '#F5F2FF',
    surfaceContainerLow: '#FCF8FF',
    text: '#1A1A2E',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
  },

  // Dark theme
  dark: {
    background: '#0F0F0F',
    surface: '#1A1A1A',
    surfaceContainer: '#1E1B2E',
    surfaceContainerLow: '#151515',
    text: '#F5F5F5',
    textSecondary: '#9CA3AF',
    border: '#2D2D2D',
  },
} as const;
