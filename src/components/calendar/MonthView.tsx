import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { formatDate, getTodayString } from '@/utils/dateUtils';

interface MonthViewProps {
  month: number; // 0-indexed
  year: number;
  getCompletionRate: (date: string) => number;
  habitColor: string;
  weekStartsOn: 0 | 1;
  onDayPress: (date: string) => void;
  selectedDate?: string;
  stats?: { totalDue: number; totalCompleted: number };
}

export function MonthView({
  month, year, getCompletionRate, habitColor, weekStartsOn,
  onDayPress, selectedDate, stats,
}: MonthViewProps) {
  const { isDark, colors } = useTheme();
  const today = getTodayString();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  // Offset for week start
  const offset = (firstDayOfMonth - weekStartsOn + 7) % 7;

  // Day headers
  const dayHeaders = weekStartsOn === 1
    ? ['M', 'T', 'W', 'T', 'F', 'S', 'S']
    : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const monthName = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long' });

  // Build grid
  const cells: (number | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const cellSize = 38;
  const gap = 6;

  function getCircleStyle(day: number) {
    const dateStr = formatDate(new Date(year, month, day));
    const isFuture = dateStr > today;
    const isToday = dateStr === today;
    const isSelected = dateStr === selectedDate;
    const rate = isFuture ? 0 : getCompletionRate(dateStr);

    let bgColor = 'transparent';
    if (!isFuture && rate > 0) {
      if (rate <= 0.33) bgColor = habitColor + '40';
      else if (rate <= 0.66) bgColor = habitColor + '80';
      else if (rate < 1) bgColor = habitColor + 'BF';
      else bgColor = habitColor;
    }

    const textColor = rate >= 0.67 && !isFuture
      ? '#FFFFFF'
      : isFuture
        ? colors.textSecondary + '60'
        : colors.text;

    return {
      bgColor,
      textColor,
      isToday,
      isSelected,
      isFuture,
      rate,
    };
  }

  return (
    <View style={{
      backgroundColor: isDark ? colors.surface : '#FFFFFF',
      borderRadius: 20,
      padding: 20,
      marginBottom: 16,
    }}>
      {/* Month header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text }}>
          {monthName}
        </Text>
        {stats && stats.totalDue > 0 && (
          <Text style={{ fontFamily: 'Inter', fontSize: 13, color: habitColor }}>
            {stats.totalCompleted}/{stats.totalDue} days
          </Text>
        )}
      </View>

      {/* Day headers */}
      <View style={{ flexDirection: 'row', marginBottom: 8 }}>
        {dayHeaders.map((d, i) => (
          <View key={i} style={{ width: cellSize, marginRight: i < 6 ? gap : 0, alignItems: 'center' }}>
            <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>
              {d}
            </Text>
          </View>
        ))}
      </View>

      {/* Day grid */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((day, i) => {
          if (day === null) {
            return <View key={i} style={{ width: cellSize, height: cellSize, marginRight: (i + 1) % 7 !== 0 ? gap : 0, marginBottom: gap }} />;
          }

          const style = getCircleStyle(day);

          return (
            <Pressable
              key={i}
              onPress={() => {
                if (!style.isFuture) {
                  onDayPress(formatDate(new Date(year, month, day)));
                }
              }}
              disabled={style.isFuture}
              style={{
                width: cellSize,
                height: cellSize,
                borderRadius: cellSize / 2,
                backgroundColor: style.bgColor,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: (i + 1) % 7 !== 0 ? gap : 0,
                marginBottom: gap,
                borderWidth: style.isSelected ? 2 : style.isToday ? 1.5 : 0,
                borderColor: style.isSelected ? habitColor : style.isToday ? colors.primary : 'transparent',
              }}
            >
              <Text style={{
                fontFamily: style.isToday ? 'Manrope-Bold' : 'Inter',
                fontSize: 14,
                color: style.textColor,
              }}>
                {day}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
