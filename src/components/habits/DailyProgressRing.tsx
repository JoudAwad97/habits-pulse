import React from 'react';
import { View, Text } from 'react-native';
import { CompletionRing } from './CompletionRing';
import { useTheme } from '@/hooks/useTheme';

interface DailyProgressRingProps {
  completed: number;
  total: number;
}

export const DailyProgressRing = React.memo(function DailyProgressRing({ completed, total }: DailyProgressRingProps) {
  const { isDark, colors } = useTheme();
  const progress = total > 0 ? completed / total : 0;

  function getMotivation(): string {
    if (total === 0) return 'Add your first habit!';
    const pct = Math.round(progress * 100);
    if (pct === 0) return "Let's get started!";
    if (pct < 50) return 'Keep going!';
    if (pct < 100) return 'Great progress!';
    return 'All done!';
  }

  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 20,
      borderRadius: 20,
      backgroundColor: isDark ? colors.surface : '#FFFFFF',
    }}>
      <View style={{ flex: 1 }}>
        <Text style={{
          fontFamily: 'Manrope-SemiBold',
          fontSize: 17,
          color: colors.text,
        }}>
          Daily Rituals
        </Text>
        <Text style={{
          fontFamily: 'Inter',
          fontSize: 13,
          color: colors.textSecondary,
          marginTop: 4,
        }}>
          {completed} of {total} habits completed today
        </Text>
        <Text style={{
          fontFamily: 'Inter-Medium',
          fontSize: 12,
          color: progress >= 1 ? colors.success : colors.primary,
          marginTop: 6,
        }}>
          {getMotivation()}
        </Text>
      </View>
      <CompletionRing
        progress={progress}
        size={56}
        strokeWidth={5}
        showPercentage={true}
      />
    </View>
  );
});
