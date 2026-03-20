import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { HABIT_EMOJIS } from '@/utils/constants';
import { useTheme } from '@/hooks/useTheme';
import { triggerHaptic } from '@/utils/haptics';

interface IconPickerProps {
  selectedEmoji: string;
  onEmojiChange: (emoji: string) => void;
}

export function IconPicker({ selectedEmoji, onEmojiChange }: IconPickerProps) {
  const { isDark, colors } = useTheme();

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {HABIT_EMOJIS.map((emoji) => {
        const isSelected = emoji === selectedEmoji;
        return (
          <Pressable
            key={emoji}
            onPress={() => {
              triggerHaptic('light');
              onEmojiChange(emoji);
            }}
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: isSelected
                ? (isDark ? colors.surfaceContainer : '#F0EDFF')
                : 'transparent',
              borderWidth: isSelected ? 2 : 0,
              borderColor: colors.primary,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 24 }}>{emoji}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
