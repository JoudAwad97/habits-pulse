import React, { useEffect } from 'react';
import { View, Text, Pressable, Dimensions, Modal } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
  FadeIn,
} from 'react-native-reanimated';
import { ConfettiCannon } from './ConfettiCannon';
import { MILESTONE_COPY, getConfettiCount } from '@/utils/milestones';
import type { HabitColor } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Complementary colors per habit color for confetti variety
function getConfettiColors(habitColor: string): string[] {
  return [
    habitColor,
    habitColor + 'CC',
    '#FFD700',
    '#FF6B6B',
    '#00C48C',
    '#6C5CE7',
    '#00CEC9',
    '#E84393',
  ];
}

interface MilestoneOverlayProps {
  visible: boolean;
  milestone: number;
  habitName: string;
  habitEmoji: string;
  habitColor: HabitColor;
  onShare: () => void;
  onShareStory: () => void;
  onDismiss: () => void;
}

export function MilestoneOverlay({
  visible,
  milestone,
  habitName,
  habitEmoji,
  habitColor,
  onShare,
  onShareStory,
  onDismiss,
}: MilestoneOverlayProps) {
  const copy = MILESTONE_COPY[milestone];
  if (!copy) return null;

  const bgOpacity = useSharedValue(0);
  const numberScale = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(20);
  const subtitleOpacity = useSharedValue(0);
  const shareOpacity = useSharedValue(0);
  const shareTranslateY = useSharedValue(30);
  const continueOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Animation sequence per spec
      bgOpacity.value = withTiming(1, { duration: 200 });
      numberScale.value = withDelay(100, withSpring(1, { damping: 12, stiffness: 150 }));
      titleOpacity.value = withDelay(500, withTiming(1, { duration: 300 }));
      titleTranslateY.value = withDelay(500, withTiming(0, { duration: 300 }));
      subtitleOpacity.value = withDelay(700, withTiming(1, { duration: 300 }));
      shareOpacity.value = withDelay(900, withTiming(1, { duration: 300 }));
      shareTranslateY.value = withDelay(900, withTiming(0, { duration: 300 }));
      continueOpacity.value = withDelay(1200, withTiming(0.7, { duration: 300 }));
    } else {
      bgOpacity.value = 0;
      numberScale.value = 0;
      titleOpacity.value = 0;
      titleTranslateY.value = 20;
      subtitleOpacity.value = 0;
      shareOpacity.value = 0;
      shareTranslateY.value = 30;
      continueOpacity.value = 0;
    }
  }, [visible]);

  const bgStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  const numberStyle = useAnimatedStyle(() => ({
    transform: [{ scale: numberScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
  }));

  const shareStyle = useAnimatedStyle(() => ({
    opacity: shareOpacity.value,
    transform: [{ translateY: shareTranslateY.value }],
  }));

  const continueStyle = useAnimatedStyle(() => ({
    opacity: continueOpacity.value,
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {}}
    >
      <Animated.View
        style={[
          {
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.6)',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 32,
          },
          bgStyle,
        ]}
      >
        {/* Confetti */}
        {visible && (
          <ConfettiCannon
            count={getConfettiCount(milestone)}
            colors={getConfettiColors(habitColor)}
          />
        )}

        {/* Content card */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 28,
            paddingVertical: 48,
            paddingHorizontal: 32,
            width: SCREEN_WIDTH - 64,
            alignItems: 'center',
          }}
        >
          {/* Emoji */}
          <Text style={{ fontSize: 48, marginBottom: 8 }}>{habitEmoji}</Text>

          {/* Streak number */}
          <Animated.View style={numberStyle}>
            <Text
              style={{
                fontFamily: 'Manrope-Bold',
                fontSize: 72,
                color: habitColor,
                fontVariant: ['tabular-nums'],
                letterSpacing: -2,
              }}
            >
              {milestone}
            </Text>
          </Animated.View>

          {/* Title */}
          <Animated.View style={titleStyle}>
            <Text
              style={{
                fontFamily: 'Manrope-Bold',
                fontSize: 24,
                color: '#1A1A2E',
                textAlign: 'center',
                marginTop: -4,
              }}
            >
              {copy.title}
            </Text>
          </Animated.View>

          {/* Habit name */}
          <Animated.View style={subtitleStyle}>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 16,
                color: '#6B7280',
                textAlign: 'center',
                marginTop: 8,
              }}
            >
              {habitName}
            </Text>
          </Animated.View>

          {/* Quote */}
          <Animated.View style={subtitleStyle}>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 14,
                color: '#6B7280',
                textAlign: 'center',
                marginTop: 20,
                lineHeight: 22,
                fontStyle: 'italic',
                paddingHorizontal: 8,
              }}
            >
              "{copy.quote}"
            </Text>
          </Animated.View>

          {/* Share button */}
          <Animated.View style={[{ width: '100%', marginTop: 32 }, shareStyle]}>
            <Pressable
              onPress={onShare}
              style={{
                backgroundColor: habitColor,
                paddingVertical: 16,
                borderRadius: 16,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: 'Manrope-SemiBold',
                  fontSize: 16,
                  color: '#FFFFFF',
                }}
              >
                Share your achievement
              </Text>
            </Pressable>
          </Animated.View>

          {/* Share your story button */}
          <Animated.View style={[{ width: '100%', marginTop: 10 }, shareStyle]}>
            <Pressable
              onPress={onShareStory}
              style={{
                borderWidth: 1.5,
                borderColor: habitColor,
                paddingVertical: 14,
                borderRadius: 16,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: 'Manrope-SemiBold',
                  fontSize: 15,
                  color: habitColor,
                }}
              >
                Share your success story
              </Text>
            </Pressable>
          </Animated.View>

          {/* Continue button */}
          <Animated.View style={[{ marginTop: 16 }, continueStyle]}>
            <Pressable onPress={onDismiss} hitSlop={12}>
              <Text
                style={{
                  fontFamily: 'Inter',
                  fontSize: 15,
                  color: '#9CA3AF',
                }}
              >
                Continue
              </Text>
            </Pressable>
          </Animated.View>
        </View>
      </Animated.View>
    </Modal>
  );
}
