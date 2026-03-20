import React, { useEffect } from 'react';
import { Text, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import type { PendingBadge } from '@/hooks/useMilestones';

interface BadgeToastProps {
  badges: PendingBadge[];
  onDismiss: () => void;
}

export function BadgeToast({ badges, onDismiss }: BadgeToastProps) {
  const translateY = useSharedValue(100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 15, stiffness: 120 });
    opacity.value = withTiming(1, { duration: 300 });

    // Auto dismiss after 3.5s
    const timer = setTimeout(() => {
      translateY.value = withTiming(100, { duration: 300 });
      opacity.value = withTiming(0, { duration: 300 });
      setTimeout(onDismiss, 350);
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const badge = badges[0];
  if (!badge) return null;

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          bottom: 32,
          left: 24,
          right: 24,
          backgroundColor: '#1A1A2E',
          borderRadius: 16,
          paddingVertical: 14,
          paddingHorizontal: 20,
          flexDirection: 'row',
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
          elevation: 8,
        },
        animStyle,
      ]}
    >
      <Text style={{ fontSize: 24, marginRight: 12 }}>{badge.badgeIcon}</Text>
      <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 15, color: '#FFFFFF', flex: 1 }}>
        Badge earned: {badge.badgeName}
      </Text>
      <Pressable onPress={onDismiss} hitSlop={12}>
        <Text style={{ fontFamily: 'Inter', fontSize: 13, color: '#9CA3AF' }}>Dismiss</Text>
      </Pressable>
    </Animated.View>
  );
}
