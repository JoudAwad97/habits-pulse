import type { Habit } from '@/types';

export function getTodayString(): string {
  return formatDate(new Date());
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateStr: string, days: number): string {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export function subtractDays(dateStr: string, days: number): string {
  return addDays(dateStr, -days);
}

export function getDayOfWeek(dateStr: string): number {
  return parseDate(dateStr).getDay();
}

export function getDayName(dateStr: string): string {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return dayNames[getDayOfWeek(dateStr)];
}

export function getDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  let current = startDate;
  while (current <= endDate) {
    dates.push(current);
    current = addDays(current, 1);
  }
  return dates;
}

export function getWeekStart(dateStr: string, weekStartsOn: 0 | 1 = 1): string {
  const date = parseDate(dateStr);
  const day = date.getDay();
  const diff = (day - weekStartsOn + 7) % 7;
  return subtractDays(dateStr, diff);
}

export function getWeekEnd(dateStr: string, weekStartsOn: 0 | 1 = 1): string {
  const start = getWeekStart(dateStr, weekStartsOn);
  return addDays(start, 6);
}

export function isDueOnDate(habit: Habit, dateStr: string): boolean {
  if (habit.isArchived) return false;

  switch (habit.frequency) {
    case 'daily':
      return true;
    case 'specific_days':
      if (!habit.targetDays) return true;
      return habit.targetDays.includes(getDayOfWeek(dateStr));
    case 'times_per_week':
      return true;
    default:
      return true;
  }
}

export function getDueDaysInRange(habit: Habit, startDate: string, endDate: string): number {
  const dates = getDateRange(startDate, endDate);
  return dates.filter(d => isDueOnDate(habit, d)).length;
}

export function daysSince(dateStr: string, today?: string): number {
  const from = parseDate(dateStr);
  const to = parseDate(today ?? getTodayString());
  const diff = to.getTime() - from.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function formatDisplayDate(dateStr: string): string {
  const date = parseDate(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function getMonthName(dateStr: string): string {
  const date = parseDate(dateStr);
  return date.toLocaleDateString('en-US', { month: 'long' });
}
