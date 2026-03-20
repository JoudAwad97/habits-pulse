import React, { useCallback, useState, useRef } from 'react';
import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HabitCard } from './HabitCard';
import { triggerHaptic } from '@/utils/haptics';
import { useTheme } from '@/hooks/useTheme';
import type { HabitWithStreak } from '@/types';

interface HabitListProps {
  habits: HabitWithStreak[];
  onToggle: (habitId: string) => Promise<'created' | 'deleted'>;
  togglingId: string | null;
  onReorder?: (orderedIds: string[]) => void;
}

export function HabitList({ habits, onToggle, togglingId, onReorder }: HabitListProps) {
  const { colors } = useTheme();
  const [delayedIds, setDelayedIds] = useState<Set<string>>(new Set());
  const delayTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const handleToggleWithDelay = useCallback(async (habitId: string): Promise<'created' | 'deleted'> => {
    const result = await onToggle(habitId);

    setDelayedIds(prev => new Set(prev).add(habitId));

    const existing = delayTimers.current.get(habitId);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(() => {
      setDelayedIds(prev => {
        const next = new Set(prev);
        next.delete(habitId);
        return next;
      });
      delayTimers.current.delete(habitId);
    }, 300);
    delayTimers.current.set(habitId, timer);

    return result;
  }, [onToggle]);

  const displayHabits = habits.map(h => {
    if (delayedIds.has(h.id)) {
      return { ...h, _isDelayed: true } as HabitWithStreak & { _isDelayed?: boolean };
    }
    return h;
  });

  const moveItem = useCallback((index: number, direction: 'up' | 'down') => {
    if (!onReorder) return;
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= displayHabits.length) return;

    const reordered = [...displayHabits];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(newIndex, 0, moved);

    triggerHaptic('light');
    onReorder(reordered.map(h => h.id));
  }, [onReorder, displayHabits]);

  return (
    <View>
      {displayHabits.map((habit, index) => (
        <View key={habit.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
          {onReorder && (
            <View style={{ marginRight: 8, gap: 2 }}>
              <Pressable
                onPress={() => moveItem(index, 'up')}
                disabled={index === 0}
                hitSlop={6}
                style={{ opacity: index === 0 ? 0.25 : 1, padding: 4 }}
              >
                <Ionicons name="chevron-up" size={18} color={colors.textSecondary} />
              </Pressable>
              <Pressable
                onPress={() => moveItem(index, 'down')}
                disabled={index === displayHabits.length - 1}
                hitSlop={6}
                style={{ opacity: index === displayHabits.length - 1 ? 0.25 : 1, padding: 4 }}
              >
                <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
              </Pressable>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <HabitCard
              habit={habit}
              onToggle={handleToggleWithDelay}
              isToggling={togglingId === habit.id}
            />
          </View>
        </View>
      ))}
    </View>
  );
}
