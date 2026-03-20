import React from 'react';
import { Pressable, PressableProps } from 'react-native';
import { triggerHaptic } from '@/utils/haptics';

interface HapticPressableProps extends PressableProps {
  hapticType?: 'light' | 'medium' | 'heavy';
}

export function HapticPressable({
  hapticType = 'light',
  onPress,
  children,
  ...props
}: HapticPressableProps) {
  async function handlePress(e: any) {
    await triggerHaptic(hapticType);
    onPress?.(e);
  }

  return (
    <Pressable onPress={handlePress} {...props}>
      {children}
    </Pressable>
  );
}
