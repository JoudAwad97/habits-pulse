import React from 'react';
import { View, Text } from 'react-native';

interface BadgeProps {
  label: string;
  color: string;
  size?: 'sm' | 'md';
}

export function Badge({ label, color, size = 'md' }: BadgeProps) {
  const isSmall = size === 'sm';

  return (
    <View style={{
      backgroundColor: color + '26',
      borderRadius: 100,
      paddingHorizontal: isSmall ? 8 : 12,
      paddingVertical: isSmall ? 2 : 4,
    }}>
      <Text style={{
        fontFamily: 'Inter-SemiBold',
        fontSize: isSmall ? 11 : 13,
        color: color,
      }}>
        {label}
      </Text>
    </View>
  );
}
