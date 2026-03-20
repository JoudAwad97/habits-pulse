import { useState, useCallback } from 'react';
import * as queries from '@/db/queries';
import { getMilestoneForStreak, BADGES } from '@/utils/milestones';
import { calculateStreak } from '@/utils/streakCalculator';
import { getTodayString } from '@/utils/dateUtils';
import type { HabitColor } from '@/types';

export interface PendingMilestone {
  milestone: number;
  habitId: string;
  habitName: string;
  habitEmoji: string;
  habitColor: HabitColor;
}

export interface PendingBadge {
  badgeId: string;
  badgeName: string;
  badgeIcon: string;
}

export function useMilestones() {
  const [pendingMilestone, setPendingMilestone] = useState<PendingMilestone | null>(null);
  const [pendingBadges, setPendingBadges] = useState<PendingBadge[]>([]);

  const checkMilestone = useCallback(async (
    habitId: string,
    habitName: string,
    habitEmoji: string,
    habitColor: HabitColor,
    targetDays: number[] | null,
  ): Promise<void> => {
    const today = getTodayString();
    const completions = await queries.getCompletionsForHabitAll(habitId);
    const dates = completions.filter(c => c.status === 'done').map(c => c.completedAt);
    const streak = calculateStreak(dates, targetDays, today);

    const milestone = getMilestoneForStreak(streak.current);
    if (milestone) {
      const alreadyAchieved = await queries.hasMilestoneBeenAchieved(habitId, milestone);
      if (!alreadyAchieved) {
        await queries.recordMilestone(habitId, milestone);
        setPendingMilestone({
          milestone,
          habitId,
          habitName,
          habitEmoji,
          habitColor,
        });
      }
    }

    // Check badges
    const newBadges: PendingBadge[] = [];

    for (const badge of BADGES) {
      const alreadyEarned = await queries.hasBadgeBeenEarned(badge.id);
      if (alreadyEarned) continue;

      let earned = false;
      let triggerHabitId: string | null = habitId;

      switch (badge.requirement.type) {
        case 'streak':
          if (streak.current >= badge.requirement.value) {
            earned = true;
          }
          break;

        case 'total_completions': {
          const total = await queries.getTotalCompletionsCount();
          if (total >= badge.requirement.value) {
            earned = true;
            triggerHabitId = null;
          }
          break;
        }

        case 'habits_created': {
          const count = await queries.getActiveHabitsCount();
          if (count >= badge.requirement.value) {
            earned = true;
            triggerHabitId = null;
          }
          break;
        }

        // perfect_week and perfect_month are checked but simplified:
        // They require ALL habits completed every day for the period
        case 'perfect_week':
        case 'perfect_month':
          // These are checked less frequently for perf; skip during toggle
          break;
      }

      if (earned) {
        await queries.recordBadge(badge.id, triggerHabitId);
        newBadges.push({
          badgeId: badge.id,
          badgeName: badge.name,
          badgeIcon: badge.icon,
        });
      }
    }

    if (newBadges.length > 0) {
      setPendingBadges(newBadges);
    }
  }, []);

  const dismissMilestone = useCallback(() => {
    setPendingMilestone(null);
  }, []);

  const dismissBadges = useCallback(() => {
    setPendingBadges([]);
  }, []);

  return {
    pendingMilestone,
    pendingBadges,
    checkMilestone,
    dismissMilestone,
    dismissBadges,
  };
}
