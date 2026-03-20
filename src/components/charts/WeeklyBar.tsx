import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, useSharedValue, withDelay } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import type { DailyBreakdown } from '@/hooks/useWeeklyStats';
import { getTodayString } from '@/utils/dateUtils';

interface WeeklyBarProps {
  data: DailyBreakdown[];
}

function DayBar({ item, index }: { item: DailyBreakdown; index: number }) {
  const { isDark, colors } = useTheme();
  const today = getTodayString();
  const isFuture = item.date > today;
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withDelay(index * 60, withTiming(item.rate * 100, { duration: 500 }));
  }, [item.rate]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
      <Text style={{
        fontFamily: item.date === today ? 'Manrope-SemiBold' : 'Inter',
        fontSize: 13,
        color: isFuture ? colors.textSecondary + '60' : colors.textSecondary,
        width: 36,
      }}>
        {item.day}
      </Text>
      <View style={{
        flex: 1, height: 24, borderRadius: 12,
        backgroundColor: isDark ? '#2D2D2D' : '#F3F4F6',
        overflow: 'hidden',
        marginHorizontal: 10,
      }}>
        {!isFuture && item.due > 0 && (
          <Animated.View style={[{
            height: '100%', borderRadius: 12,
            backgroundColor: item.rate >= 1 ? colors.success : colors.primary,
          }, barStyle]} />
        )}
      </View>
      <Text style={{
        fontFamily: 'Inter', fontSize: 12,
        color: isFuture ? colors.textSecondary + '60' : colors.textSecondary,
        width: 36, textAlign: 'right',
      }}>
        {isFuture ? '' : item.due > 0 ? `${item.completed}/${item.due}` : '-'}
      </Text>
      <Text style={{
        fontFamily: 'Inter', fontSize: 12,
        color: isFuture ? colors.textSecondary + '60' : (item.rate >= 1 ? colors.success : colors.text),
        width: 40, textAlign: 'right',
      }}>
        {isFuture ? '' : item.due > 0 ? `${Math.round(item.rate * 100)}%` : ''}
      </Text>
    </View>
  );
}

export function WeeklyBar({ data }: WeeklyBarProps) {
  return (
    <View>
      {data.map((item, i) => (
        <DayBar key={item.date} item={item} index={i} />
      ))}
    </View>
  );
}
