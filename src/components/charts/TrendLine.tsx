import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Polyline, Circle, Line } from 'react-native-svg';
import { useTheme } from '@/hooks/useTheme';

interface TrendLineProps {
  data: number[]; // Array of rates (0-1) for each period
  labels: string[];
  width?: number;
  height?: number;
}

export function TrendLine({ data, labels, width = 300, height = 120 }: TrendLineProps) {
  const { isDark, colors } = useTheme();

  if (data.length === 0) {
    return (
      <View style={{ height, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontFamily: 'Inter', fontSize: 14, color: colors.textSecondary }}>
          Not enough data yet
        </Text>
      </View>
    );
  }

  const padding = { top: 10, bottom: 30, left: 10, right: 10 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const points = data.map((val, i) => {
    const x = padding.left + (data.length > 1 ? (i / (data.length - 1)) * chartWidth : chartWidth / 2);
    const y = padding.top + chartHeight - val * chartHeight;
    return { x, y };
  });

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <View>
      <Svg width={width} height={height}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((val, i) => {
          const y = padding.top + chartHeight - val * chartHeight;
          return (
            <Line
              key={i}
              x1={padding.left} y1={y}
              x2={padding.left + chartWidth} y2={y}
              stroke={isDark ? '#2D2D2D' : '#F3F4F6'}
              strokeWidth={1}
            />
          );
        })}

        {/* Line */}
        <Polyline
          points={polylinePoints}
          fill="none"
          stroke={colors.primary}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Dots */}
        {points.map((p, i) => (
          <Circle
            key={i}
            cx={p.x} cy={p.y}
            r={3}
            fill={colors.primary}
          />
        ))}
      </Svg>

      {/* Labels */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: padding.left,
        marginTop: -20,
      }}>
        {labels.map((label, i) => (
          <Text key={i} style={{
            fontFamily: 'Inter', fontSize: 10, color: colors.textSecondary,
          }}>
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}
