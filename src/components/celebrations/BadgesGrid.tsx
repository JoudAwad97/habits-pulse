import React, { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BADGES, BADGE_TIER_COLORS } from '@/utils/milestones';
import type { BadgeEarned, BadgeDef } from '@/utils/milestones';
import { BadgeDetailModal } from './BadgeDetailModal';
import * as queries from '@/db/queries';

interface BadgesGridProps {
  colors: {
    text: string;
    textSecondary: string;
    surface: string;
    primary: string;
  };
  isDark: boolean;
}

export function BadgesGrid({ colors, isDark }: BadgesGridProps) {
  const [earnedBadges, setEarnedBadges] = useState<BadgeEarned[]>([]);
  const [selectedBadge, setSelectedBadge] = useState<BadgeDef | null>(null);

  useEffect(() => {
    queries.getAllBadgesEarned().then(setEarnedBadges);
  }, []);

  const earnedIds = new Set(earnedBadges.map(b => b.badgeId));
  const earnedCount = earnedBadges.length;

  return (
    <View style={{ marginTop: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text }}>
          Achievements
        </Text>
        <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary }}>
          {earnedCount}/{BADGES.length} earned
        </Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }}>
        {BADGES.map((badge) => {
          const isEarned = earnedIds.has(badge.id);
          const tierColor = BADGE_TIER_COLORS[badge.tier];

          return (
            <Pressable
              key={badge.id}
              onPress={() => setSelectedBadge(badge)}
              style={{
                width: '31.5%',
                aspectRatio: 1,
                borderRadius: 14,
                backgroundColor: isDark ? colors.surface : '#FFFFFF',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: isEarned ? 2 : 1,
                borderColor: isEarned ? tierColor : isDark ? '#2D2D2D' : '#E5E7EB',
                opacity: isEarned ? 1 : 0.5,
                paddingTop: 8,
                paddingBottom: 8,
              }}
            >
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                {isEarned ? (
                  <Text style={{ fontSize: 28 }}>{badge.icon}</Text>
                ) : (
                  <Ionicons name="lock-closed" size={22} color={colors.textSecondary} />
                )}
              </View>
              <Text
                style={{
                  fontFamily: 'Inter',
                  fontSize: 10,
                  color: isEarned ? colors.text : colors.textSecondary,
                  textAlign: 'center',
                  paddingHorizontal: 4,
                }}
                numberOfLines={1}
              >
                {badge.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <BadgeDetailModal
        badge={selectedBadge}
        earned={selectedBadge ? earnedBadges.find(b => b.badgeId === selectedBadge.id) ?? null : null}
        onClose={() => setSelectedBadge(null)}
        colors={colors}
        isDark={isDark}
      />
    </View>
  );
}
