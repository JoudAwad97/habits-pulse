import React from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import Animated, {
  FadeIn, FadeOut, SlideInDown, SlideOutDown,
  ZoomIn,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BADGE_TIER_COLORS } from '@/utils/milestones';
import type { BadgeDef, BadgeEarned, BadgeTier } from '@/utils/milestones';

interface BadgeDetailModalProps {
  badge: BadgeDef | null;
  earned: BadgeEarned | null;
  onClose: () => void;
  colors: {
    text: string;
    textSecondary: string;
    surface: string;
    primary: string;
  };
  isDark: boolean;
}

const TIER_LABELS: Record<BadgeTier, string> = {
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  platinum: 'Platinum',
  diamond: 'Diamond',
};

function formatRequirement(badge: BadgeDef): string {
  switch (badge.requirement.type) {
    case 'streak':
      return `Complete a ${badge.requirement.value}-day streak`;
    case 'total_completions':
      return `Reach ${badge.requirement.value} total check-ins`;
    case 'habits_created':
      return `Track ${badge.requirement.value} habits simultaneously`;
    case 'perfect_week':
      return '100% completion for 7 consecutive days';
    case 'perfect_month':
      return '100% completion for 30 consecutive days';
    default:
      return '';
  }
}

export function BadgeDetailModal({ badge, earned, onClose, colors, isDark }: BadgeDetailModalProps) {
  if (!badge) return null;

  const tierColor = BADGE_TIER_COLORS[badge.tier];
  const isEarned = !!earned;
  const earnedDate = earned
    ? new Date(earned.earnedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(150)}
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'flex-end',
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />

        <Animated.View
          entering={SlideInDown.springify().damping(18).stiffness(140)}
          exiting={SlideOutDown.duration(200)}
          style={{
            backgroundColor: isDark ? '#1A1A2E' : '#FFFFFF',
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingTop: 12,
            paddingBottom: 44,
            paddingHorizontal: 28,
            alignItems: 'center',
          }}
        >
          {/* Handle */}
          <View style={{
            width: 36, height: 4, borderRadius: 2,
            backgroundColor: isDark ? '#333' : '#D1D5DB',
            marginBottom: 24,
          }} />

          {/* Badge icon with glow ring */}
          <Animated.View
            entering={ZoomIn.delay(100).springify().damping(12).stiffness(150)}
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: isEarned ? tierColor + '20' : (isDark ? '#2D2D3D' : '#F3F4F6'),
              borderWidth: 3,
              borderColor: isEarned ? tierColor : (isDark ? '#3D3D4D' : '#E5E7EB'),
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 20,
              shadowColor: isEarned ? tierColor : 'transparent',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: isEarned ? 0.4 : 0,
              shadowRadius: 20,
              elevation: isEarned ? 8 : 0,
            }}
          >
            {isEarned ? (
              <Text style={{ fontSize: 42 }}>{badge.icon}</Text>
            ) : (
              <Ionicons name="lock-closed" size={36} color={isDark ? '#555' : '#9CA3AF'} />
            )}
          </Animated.View>

          {/* Tier pill */}
          <Animated.View
            entering={FadeIn.delay(150).duration(200)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 5,
              borderRadius: 20,
              backgroundColor: tierColor + '20',
              borderWidth: 1,
              borderColor: tierColor + '40',
              marginBottom: 14,
            }}
          >
            <Text style={{
              fontFamily: 'Inter-SemiBold',
              fontSize: 11,
              color: tierColor,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}>
              {TIER_LABELS[badge.tier]}
            </Text>
          </Animated.View>

          {/* Badge name */}
          <Animated.Text
            entering={FadeIn.delay(200).duration(200)}
            style={{
              fontFamily: 'Manrope-Bold',
              fontSize: 24,
              color: colors.text,
              textAlign: 'center',
              marginBottom: 8,
            }}
          >
            {badge.name}
          </Animated.Text>

          {/* Description */}
          <Animated.Text
            entering={FadeIn.delay(250).duration(200)}
            style={{
              fontFamily: 'Inter',
              fontSize: 15,
              color: colors.textSecondary,
              textAlign: 'center',
              lineHeight: 22,
              marginBottom: 20,
            }}
          >
            {badge.description}
          </Animated.Text>

          {/* Requirement / Earned info */}
          <Animated.View
            entering={FadeIn.delay(300).duration(200)}
            style={{
              width: '100%',
              padding: 16,
              borderRadius: 16,
              backgroundColor: isDark ? '#252540' : '#F9FAFB',
              borderWidth: 1,
              borderColor: isDark ? '#333' : '#F3F4F6',
              marginBottom: 24,
            }}
          >
            {isEarned ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{
                  width: 36, height: 36, borderRadius: 18,
                  backgroundColor: '#10B98120',
                  justifyContent: 'center', alignItems: 'center',
                }}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'Inter-SemiBold', fontSize: 13, color: '#10B981' }}>
                    Unlocked
                  </Text>
                  <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>
                    Earned on {earnedDate}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{
                  width: 36, height: 36, borderRadius: 18,
                  backgroundColor: isDark ? '#333' : '#F3F4F6',
                  justifyContent: 'center', alignItems: 'center',
                }}>
                  <Ionicons name="flag-outline" size={18} color={colors.textSecondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'Inter-SemiBold', fontSize: 13, color: colors.text }}>
                    How to unlock
                  </Text>
                  <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>
                    {formatRequirement(badge)}
                  </Text>
                </View>
              </View>
            )}
          </Animated.View>

          {/* Close button */}
          <Pressable
            onPress={onClose}
            style={{
              width: '100%',
              paddingVertical: 16,
              borderRadius: 14,
              backgroundColor: isDark ? '#252540' : '#F3F4F6',
              alignItems: 'center',
            }}
          >
            <Text style={{
              fontFamily: 'Manrope-SemiBold',
              fontSize: 15,
              color: colors.text,
            }}>
              Close
            </Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
