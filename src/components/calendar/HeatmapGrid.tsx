import React from 'react';
import { View, Text, useWindowDimensions } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { formatDate, getTodayString } from '@/utils/dateUtils';

interface HeatmapGridProps {
  getCompletionRate: (date: string) => number;
  habitColor: string;
  months?: number; // how many months back to show
}

export function HeatmapGrid({ getCompletionRate, habitColor, months = 4 }: HeatmapGridProps) {
  const { isDark, colors } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const today = getTodayString();
  const todayDate = new Date();

  // Build weeks grid: each column is a week, 7 rows
  const startDate = new Date(todayDate.getFullYear(), todayDate.getMonth() - months + 1, 1);
  // Align to start of week (Monday)
  const dayOfWeek = startDate.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  startDate.setDate(startDate.getDate() + mondayOffset);

  const weeks: string[][] = [];
  const current = new Date(startDate);

  while (formatDate(current) <= today) {
    const week: string[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(formatDate(current));
      current.setDate(current.getDate() + 1);
    }
    weeks.push(week);
  }

  // Auto-fit squares to fill container width (24px padding on each side)
  const containerWidth = screenWidth - 48;
  const numWeeks = weeks.length;
  const gap = 2;
  const squareSize = Math.floor((containerWidth - (numWeeks - 1) * gap) / numWeeks);

  // Month labels
  const monthLabels: { label: string; index: number }[] = [];
  let lastMonth = -1;
  for (let w = 0; w < weeks.length; w++) {
    const firstDay = new Date(weeks[w][0].split('-').map(Number).reduce((_, v, i) =>
      i === 0 ? v * 10000 : i === 1 ? _ + (v - 1) * 100 : _ + v, 0
    ));
    // Simpler: parse directly
    const [y, m] = weeks[w][0].split('-').map(Number);
    if (m !== lastMonth) {
      lastMonth = m;
      const monthName = new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
      monthLabels.push({ label: monthName, index: w });
    }
  }

  function getSquareColor(rate: number): string {
    if (rate === 0) return isDark ? '#2D2D2D' : '#F3F4F6';
    if (rate <= 0.33) return habitColor + '40'; // 25% opacity
    if (rate <= 0.66) return habitColor + '80'; // 50% opacity
    if (rate < 1) return habitColor + 'BF'; // 75% opacity
    return habitColor;
  }

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text }}>
          Yearly Intensity
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text style={{ fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary }}>Less</Text>
          {[0, 0.25, 0.5, 0.75, 1].map((rate, i) => (
            <View
              key={i}
              style={{
                width: 10, height: 10,
                borderRadius: 2,
                backgroundColor: getSquareColor(rate),
              }}
            />
          ))}
          <Text style={{ fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary }}>More</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {weeks.map((week, wi) => (
          <View key={wi} style={{ marginRight: gap }}>
            {week.map((dateStr, di) => {
              const isFuture = dateStr > today;
              const rate = isFuture ? 0 : getCompletionRate(dateStr);
              return (
                <View
                  key={di}
                  style={{
                    width: squareSize, height: squareSize,
                    borderRadius: Math.max(2, squareSize * 0.2),
                    backgroundColor: isFuture ? 'transparent' : getSquareColor(rate),
                    marginBottom: gap,
                    opacity: isFuture ? 0.2 : 1,
                  }}
                />
              );
            })}
          </View>
        ))}
      </View>

      {/* Month labels */}
      <View style={{ flexDirection: 'row', marginTop: 4 }}>
        {monthLabels.map(({ label, index }, i) => (
          <Text
            key={i}
            style={{
              fontFamily: 'Inter',
              fontSize: 10,
              color: colors.textSecondary,
              position: 'absolute',
              left: index * (squareSize + gap),
            }}
          >
            {label}
          </Text>
        ))}
      </View>
      <View style={{ height: 16 }} />
    </View>
  );
}
