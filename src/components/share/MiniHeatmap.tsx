import React from 'react';
import { View } from 'react-native';

interface MiniHeatmapProps {
  data: boolean[];
  activeColor: string;
  emptyColor: string;
  squareSize?: number;
  gap?: number;
}

export function MiniHeatmap({
  data,
  activeColor,
  emptyColor,
  squareSize = 10,
  gap = 3,
}: MiniHeatmapProps) {
  // 12 columns x 7 rows = 84 days
  const cols = 12;
  const rows = 7;
  const paddedData = [...Array(cols * rows - data.length).fill(false), ...data];

  return (
    <View style={{ flexDirection: 'row', gap }}>
      {Array.from({ length: cols }, (_, colIdx) => (
        <View key={colIdx} style={{ gap }}>
          {Array.from({ length: rows }, (_, rowIdx) => {
            const idx = colIdx * rows + rowIdx;
            const active = paddedData[idx];
            return (
              <View
                key={rowIdx}
                style={{
                  width: squareSize,
                  height: squareSize,
                  borderRadius: 2,
                  backgroundColor: active ? activeColor : emptyColor,
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}
