import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { triggerHaptic } from '@/utils/haptics';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, { bg: string; text: string; border?: string }> = {
  primary: { bg: '#6C5CE7', text: '#FFFFFF' },
  secondary: { bg: 'transparent', text: '#6C5CE7', border: '#6C5CE7' },
  danger: { bg: '#FF4757', text: '#FFFFFF' },
  ghost: { bg: 'transparent', text: '#6C5CE7' },
};

const SIZE_STYLES: Record<ButtonSize, { paddingH: number; paddingV: number; fontSize: number; radius: number }> = {
  sm: { paddingH: 16, paddingV: 8, fontSize: 13, radius: 10 },
  md: { paddingH: 24, paddingV: 12, fontSize: 15, radius: 12 },
  lg: { paddingH: 32, paddingV: 16, fontSize: 16, radius: 14 },
};

export function Button({
  title, onPress, variant = 'primary', size = 'md',
  disabled = false, loading = false, fullWidth = false,
}: ButtonProps) {
  const v = VARIANT_STYLES[variant];
  const s = SIZE_STYLES[size];

  async function handlePress() {
    if (disabled || loading) return;
    await triggerHaptic('light');
    onPress();
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => ({
        backgroundColor: v.bg,
        borderWidth: v.border ? 1.5 : 0,
        borderColor: v.border,
        borderRadius: s.radius,
        paddingHorizontal: s.paddingH,
        paddingVertical: s.paddingV,
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        alignSelf: fullWidth ? 'stretch' : 'auto',
      })}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text} />
      ) : (
        <Text style={{
          fontFamily: 'Inter-SemiBold',
          fontSize: s.fontSize,
          color: v.text,
          letterSpacing: 0.3,
        }}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
