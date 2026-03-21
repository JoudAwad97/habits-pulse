import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { MilestoneOverlay } from '@/components/celebrations/MilestoneOverlay';
import { BadgeToast } from '@/components/celebrations/BadgeToast';
import { MILESTONE_COPY, BADGES } from '@/utils/milestones';
import type { PendingBadge } from '@/hooks/useMilestones';
import type { HabitColor } from '@/types';

const SAMPLE_COLORS: HabitColor[] = ['#6C5CE7', '#00B894', '#FF6B6B', '#0984E3', '#FDCB6E'];

export default function DebugNotificationsScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();

  const [activeMilestone, setActiveMilestone] = useState<{
    milestone: number;
    color: HabitColor;
  } | null>(null);

  const [activeBadges, setActiveBadges] = useState<PendingBadge[]>([]);

  const milestones = Object.entries(MILESTONE_COPY).map(([key, val]) => ({
    streak: Number(key),
    ...val,
  }));

  function triggerMilestone(streak: number) {
    const colorIndex = milestones.findIndex(m => m.streak === streak) % SAMPLE_COLORS.length;
    setActiveMilestone({ milestone: streak, color: SAMPLE_COLORS[colorIndex] });
  }

  function triggerBadge(badge: typeof BADGES[number]) {
    setActiveBadges([{ badgeId: badge.id, badgeName: badge.name, badgeIcon: badge.icon }]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF' }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 24, paddingVertical: 16,
      }}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text }}>
          Test Notifications
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Milestones Section */}
        <Text style={{
          fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary,
          letterSpacing: 1, textTransform: 'uppercase', marginTop: 8, marginBottom: 16,
        }}>
          Milestone Overlays
        </Text>
        <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>
          Full-screen celebration with confetti. Triggers when a streak hits an exact milestone.
        </Text>

        {milestones.map((m) => {
          const colorIndex = milestones.indexOf(m) % SAMPLE_COLORS.length;
          return (
            <Pressable
              key={m.streak}
              onPress={() => triggerMilestone(m.streak)}
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingVertical: 14, paddingHorizontal: 16,
                borderRadius: 14, marginBottom: 8,
                backgroundColor: isDark ? colors.surface : '#F8F9FA',
              }}
            >
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{
                    width: 40, height: 40, borderRadius: 12,
                    backgroundColor: SAMPLE_COLORS[colorIndex] + '1A',
                    justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Text style={{
                      fontFamily: 'Manrope-Bold', fontSize: 14,
                      color: SAMPLE_COLORS[colorIndex],
                    }}>
                      {m.streak}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: 'Inter-Medium', fontSize: 15, color: colors.text }}>
                      {m.title}
                    </Text>
                    <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                      {m.subtitle}
                    </Text>
                  </View>
                </View>
              </View>
              <Ionicons name="play" size={16} color={colors.primary} />
            </Pressable>
          );
        })}

        {/* Badges Section */}
        <Text style={{
          fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary,
          letterSpacing: 1, textTransform: 'uppercase', marginTop: 32, marginBottom: 16,
        }}>
          Badge Toasts
        </Text>
        <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>
          Bottom toast notification. Triggers when a badge is earned.
        </Text>

        {BADGES.map((badge) => (
          <Pressable
            key={badge.id}
            onPress={() => triggerBadge(badge)}
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
              paddingVertical: 14, paddingHorizontal: 16,
              borderRadius: 14, marginBottom: 8,
              backgroundColor: isDark ? colors.surface : '#F8F9FA',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
              <Text style={{ fontSize: 24 }}>{badge.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: 'Inter-Medium', fontSize: 15, color: colors.text }}>
                  {badge.name}
                </Text>
                <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                  {badge.description}
                </Text>
              </View>
            </View>
            <Ionicons name="play" size={16} color={colors.primary} />
          </Pressable>
        ))}

        {/* Push Notification Section */}
        <Text style={{
          fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary,
          letterSpacing: 1, textTransform: 'uppercase', marginTop: 32, marginBottom: 16,
        }}>
          Push Notifications
        </Text>
        <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>
          Local push notifications via expo-notifications. These appear in the system notification tray.
        </Text>

        {[
          { title: 'Habits Pulse', body: '🏃 Time to Morning routine!', label: 'Habit Reminder', desc: 'Standard daily reminder notification', delay: 3 },
          { title: 'Habits Pulse', body: "🔥 You're on a 7-day streak! Keep it going!", label: 'Streak Motivation', desc: 'Motivational streak notification', delay: 3 },
          { title: 'Habits Pulse', body: "📋 You have 3 habits left today. Don't break the chain!", label: 'Evening Nudge', desc: 'End-of-day incomplete habits reminder', delay: 3 },
          { title: '🎉 New Badge!', body: "You've earned the Spark badge — 7-day streak!", label: 'Badge Earned', desc: 'Badge unlock push notification', delay: 3 },
        ].map((notif, i) => (
          <Pressable
            key={i}
            onPress={async () => {
              try {
                const Notifs = require('expo-notifications');
                const { status } = await Notifs.getPermissionsAsync();
                if (status !== 'granted') {
                  const { status: newStatus } = await Notifs.requestPermissionsAsync();
                  if (newStatus !== 'granted') {
                    alert('Notification permission denied');
                    return;
                  }
                }
                await Notifs.scheduleNotificationAsync({
                  content: { title: notif.title, body: notif.body },
                  trigger: { type: Notifs.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: notif.delay },
                });
                alert(`Notification will appear in ${notif.delay} seconds`);
              } catch (e: any) {
                alert('Error: ' + (e?.message || 'Could not send notification'));
              }
            }}
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
              paddingVertical: 14, paddingHorizontal: 16,
              borderRadius: 14, marginBottom: 8,
              backgroundColor: isDark ? colors.surface : '#F8F9FA',
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: 'Inter-Medium', fontSize: 15, color: colors.text }}>
                {notif.label}
              </Text>
              <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                {notif.desc}
              </Text>
            </View>
            <Ionicons name="notifications-outline" size={18} color={colors.primary} />
          </Pressable>
        ))}
      </ScrollView>

      {/* Milestone Overlay */}
      {activeMilestone && (
        <MilestoneOverlay
          visible={!!activeMilestone}
          milestone={activeMilestone.milestone}
          habitName="Sample Habit"
          habitEmoji={'\uD83C\uDFC3'}
          habitColor={activeMilestone.color}
          onShare={() => setActiveMilestone(null)}
          onShareStory={() => setActiveMilestone(null)}
          onDismiss={() => setActiveMilestone(null)}
        />
      )}

      {/* Badge Toast */}
      {activeBadges.length > 0 && (
        <BadgeToast badges={activeBadges} onDismiss={() => setActiveBadges([])} />
      )}
    </SafeAreaView>
  );
}
