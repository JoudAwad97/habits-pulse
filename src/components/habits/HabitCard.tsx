import React, { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withSpring, withTiming,
  interpolate, interpolateColor, Easing,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { triggerHaptic } from '@/utils/haptics';
import { playSound } from '@/utils/sounds';
import { StreakBadge } from './StreakBadge';
import type { HabitWithStreak } from '@/types';

interface HabitCardProps {
  habit: HabitWithStreak;
  onToggle: (habitId: string) => Promise<'created' | 'deleted'>;
  isToggling: boolean;
}

function getFrequencyLabel(habit: HabitWithStreak): string {
  switch (habit.frequency) {
    case 'daily':
      return 'Every day';
    case 'specific_days': {
      const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      if (!habit.targetDays) return 'Every day';
      return habit.targetDays.map(d => dayMap[d]).join(', ');
    }
    case 'times_per_week':
      return `${habit.targetCount}x weekly`;
    default:
      return '';
  }
}

export const HabitCard = React.memo(function HabitCard({ habit, onToggle, isToggling }: HabitCardProps) {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const checkFill = useSharedValue(habit.isCompletedToday ? 1 : 0);
  const cardScale = useSharedValue(1);

  useEffect(() => {
    checkFill.value = withTiming(habit.isCompletedToday ? 1 : 0, {
      duration: 250,
      easing: Easing.out(Easing.cubic),
    });
  }, [habit.isCompletedToday]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
    opacity: interpolate(checkFill.value, [0, 1], [1, 0.9]),
  }));

  const checkContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(checkFill.value, [0, 0.5, 1], [1, 1.15, 1]) }],
    backgroundColor: interpolateColor(
      checkFill.value,
      [0, 1],
      ['transparent', colors.success],
    ),
    borderWidth: interpolate(checkFill.value, [0, 1], [2, 0]),
  }));

  const checkOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(checkFill.value, [0.4, 0.7], [0, 1]),
    transform: [{ scale: interpolate(checkFill.value, [0.4, 1], [0.5, 1]) }],
  }));

  async function handleToggle() {
    if (isToggling) return;

    // Subtle card press feedback
    cardScale.value = withSpring(0.98, { damping: 20, stiffness: 300 });
    setTimeout(() => {
      cardScale.value = withSpring(1, { damping: 15, stiffness: 200 });
    }, 100);

    const result = await onToggle(habit.id);
    if (result === 'created') {
      triggerHaptic('success');
      playSound('complete');
    } else {
      triggerHaptic('light');
      playSound('undo');
    }
  }

  const isCompleted = habit.isCompletedToday;
  const frequencyLabel = getFrequencyLabel(habit);

  return (
    <Animated.View style={[cardStyle, {
      marginBottom: 8,
    }]}>
      <Pressable
        onPress={() => router.push(`/habit/${habit.id}`)}
        onLongPress={() => router.push(`/habit/${habit.id}`)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          padding: 16,
          paddingVertical: 12,
          borderRadius: 20,
          backgroundColor: isCompleted
            ? (isDark ? '#0D2818' : '#F0FFF4')
            : (isDark ? colors.surface : '#FFFFFF'),
        }}
      >
        {/* Emoji container */}
        <View style={{
          width: 48, height: 48, borderRadius: 14,
          backgroundColor: habit.color + '1A',
          justifyContent: 'center', alignItems: 'center',
        }}>
          <Text style={{ fontSize: 24 }}>{habit.emoji}</Text>
        </View>

        {/* Info */}
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text
            style={{
              fontFamily: 'Manrope-SemiBold',
              fontSize: 16,
              color: isCompleted ? colors.success : colors.text,
              textDecorationLine: isCompleted ? 'line-through' : 'none',
            }}
            numberOfLines={1}
          >
            {habit.name}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
            {isCompleted ? (
              <Text style={{
                fontFamily: 'Inter',
                fontSize: 12,
                color: colors.success,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
              }}>
                Completed
              </Text>
            ) : (
              <Text style={{
                fontFamily: 'Inter',
                fontSize: 12,
                color: colors.textSecondary,
              }}>
                {frequencyLabel}
              </Text>
            )}
            <Text style={{ color: colors.textSecondary, fontSize: 10 }}>{'\u{2022}'}</Text>
            <StreakBadge streak={habit.streak.current} color={habit.color} />
          </View>
        </View>

        {/* Check Button - smooth fill */}
        <Pressable
          onPress={handleToggle}
          disabled={isToggling}
          hitSlop={12}
        >
          <Animated.View style={[
            {
              width: 36, height: 36, borderRadius: 18,
              borderColor: isDark ? colors.border : '#E0E0E0',
              justifyContent: 'center', alignItems: 'center',
              opacity: isToggling ? 0.5 : 1,
            },
            checkContainerStyle,
          ]}>
            <Animated.View style={checkOpacity}>
              <Ionicons name="checkmark" size={20} color="#FFFFFF" />
            </Animated.View>
          </Animated.View>
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}, (prev, next) => {
  return (
    prev.habit.id === next.habit.id &&
    prev.habit.isCompletedToday === next.habit.isCompletedToday &&
    prev.habit.streak.current === next.habit.streak.current &&
    prev.habit.name === next.habit.name &&
    prev.habit.emoji === next.habit.emoji &&
    prev.habit.color === next.habit.color &&
    prev.isToggling === next.isToggling
  );
});
