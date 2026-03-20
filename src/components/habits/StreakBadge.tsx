import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StreakBadgeProps {
  streak: number;
  color: string;
}

export function StreakBadge({ streak, color }: StreakBadgeProps) {
  if (streak === 0) return null;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <Ionicons name="flame" size={13} color={color} />
      <Text style={{
        fontFamily: 'Manrope-Bold',
        fontSize: 12,
        color: color,
      }}>
        {streak}
      </Text>
    </View>
  );
}
