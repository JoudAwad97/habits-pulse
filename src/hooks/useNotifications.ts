import { useEffect } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import type { Habit } from '@/types';

let Notifications: typeof import('expo-notifications') | null = null;
try {
  Notifications = require('expo-notifications');
  Notifications!.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
} catch {
  // expo-notifications not available (Expo Go SDK 53+)
}

export function useNotifications() {
  const habits = useHabitStore((s) => s.habits);

  useEffect(() => {
    requestPermissions();
  }, []);

  useEffect(() => {
    syncAllReminders(habits);
  }, [habits]);

  return { scheduleHabitReminder, cancelHabitReminders, requestPermissions };
}

export async function requestPermissions(): Promise<boolean> {
  if (!Notifications) return false;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function getPermissionStatus(): Promise<string> {
  if (!Notifications) return 'unavailable';
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status;
  } catch {
    return 'unavailable';
  }
}

async function syncAllReminders(habits: Habit[]): Promise<void> {
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const habit of habits) {
      if (habit.reminderEnabled && habit.reminderTime && !habit.isArchived) {
        await scheduleHabitReminder(habit);
      }
    }
  } catch {
    // Notifications not available
  }
}

export async function scheduleHabitReminder(habit: Habit): Promise<void> {
  if (!Notifications) return;
  if (!habit.reminderEnabled || !habit.reminderTime || habit.isArchived) return;

  try {
    const [hourStr, minuteStr] = habit.reminderTime.split(':');
    const hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);

    if (habit.frequency === 'specific_days' && habit.targetDays) {
      for (const dayOfWeek of habit.targetDays) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Habits Pulse',
            body: `${habit.emoji} Time to ${habit.name}!`,
            data: { habitId: habit.id },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: dayOfWeek === 0 ? 1 : dayOfWeek + 1,
            hour,
            minute,
          },
        });
      }
    } else {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Habits Pulse',
          body: `${habit.emoji} Time to ${habit.name}!`,
          data: { habitId: habit.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
        },
      });
    }
  } catch {
    // Notifications not available
  }
}

export async function cancelHabitReminders(): Promise<void> {
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Notifications not available
  }
}
