import React from 'react';
import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HABIT_COLORS } from '@/utils/constants';
import { triggerHaptic } from '@/utils/haptics';
import type { HabitColor } from '@/types';

interface ColorPickerProps {
  selectedColor: HabitColor;
  onColorChange: (color: HabitColor) => void;
}

export function ColorPicker({ selectedColor, onColorChange }: ColorPickerProps) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {HABIT_COLORS.map((color) => {
        const isSelected = color === selectedColor;
        return (
          <Pressable
            key={color}
            onPress={() => {
              triggerHaptic('light');
              onColorChange(color as HabitColor);
            }}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: color,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: isSelected ? 3 : 0,
              borderColor: '#FFFFFF',
              shadowColor: isSelected ? color : 'transparent',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isSelected ? 0.4 : 0,
              shadowRadius: 8,
              elevation: isSelected ? 4 : 0,
            }}
          >
            {isSelected && (
              <Ionicons name="checkmark" size={20} color="#FFFFFF" />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
