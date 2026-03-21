import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useHabits } from '@/hooks/useHabits';
import { useCompletions } from '@/hooks/useCompletions';
import { useStreaks } from '@/hooks/useStreaks';
import { useHabitStore } from '@/stores/habitStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { HabitList } from '@/components/habits/HabitList';
import { DailyProgressRing } from '@/components/habits/DailyProgressRing';
import { EmptyState } from '@/components/ui/EmptyState';
import { MilestoneOverlay } from '@/components/celebrations/MilestoneOverlay';
import { BadgeToast } from '@/components/celebrations/BadgeToast';
import { useMilestones } from '@/hooks/useMilestones';
import { applyPendingFreezes, getGlobalFreezeStatus } from '@/utils/streakFreezeService';
import { maybePromptReview } from '@/utils/reviewService';
import type { HabitSortMode } from '@/types';

const SORT_OPTIONS: { mode: HabitSortMode; label: string; icon: string }[] = [
  { mode: 'incomplete_first', label: 'Incomplete first', icon: 'radio-button-off-outline' },
  { mode: 'completed_first', label: 'Completed first', icon: 'checkmark-circle-outline' },
  { mode: 'manual', label: 'Manual order', icon: 'reorder-three-outline' },
  { mode: 'name_az', label: 'Name (A-Z)', icon: 'text-outline' },
  { mode: 'streak', label: 'Longest streak', icon: 'flame-outline' },
];

export default function TodayScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const { todayHabits, completedToday, isLoading, refresh, sortMode } = useHabits();
  const [showSortMenu, setShowSortMenu] = useState(false);
  const { toggleHabit, isToggling } = useCompletions();
  const { overallStreak } = useStreaks();
  const reorderHabits = useHabitStore((s) => s.reorderHabits);
  const settings = useSettingsStore((s) => s.settings);
  const updateSetting = useSettingsStore((s) => s.updateSetting);
  const [freezeAvailable, setFreezeAvailable] = useState(1);
  const [freezeUsedThisWeek, setFreezeUsedThisWeek] = useState(false);

  // Auto-apply streak freezes on mount
  useEffect(() => {
    async function checkFreezes() {
      if (!settings.streakFreezeEnabled) return;
      await applyPendingFreezes(settings.weekStartsOn);
      const status = await getGlobalFreezeStatus(settings.weekStartsOn);
      setFreezeAvailable(status.available);
      setFreezeUsedThisWeek(status.usedThisWeek);
    }
    checkFreezes();
  }, [settings.streakFreezeEnabled, settings.weekStartsOn]);

  const {
    pendingMilestone,
    pendingBadges,
    checkMilestone,
    dismissMilestone,
    dismissBadges,
  } = useMilestones();

  const onRefresh = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleReorder = useCallback((orderedIds: string[]) => {
    reorderHabits(orderedIds);
  }, [reorderHabits]);

  const handleToggle = useCallback(async (habitId: string): Promise<'created' | 'deleted'> => {
    const result = await toggleHabit(habitId);
    if (result === 'created') {
      const habit = todayHabits.find(h => h.id === habitId);
      if (habit) {
        checkMilestone(
          habit.id,
          habit.name,
          habit.emoji,
          habit.color,
          habit.targetDays,
        );
      }
    }
    return result;
  }, [toggleHabit, todayHabits, checkMilestone]);

  const triggerReviewAfterMilestone = useCallback(() => {
    setTimeout(() => {
      maybePromptReview(overallStreak);
    }, 500);
  }, [overallStreak]);

  const handleShareMilestone = useCallback(() => {
    if (!pendingMilestone) return;
    dismissMilestone();
    triggerReviewAfterMilestone();
    router.push({
      pathname: '/habit/share',
      params: {
        habitId: pendingMilestone.habitId,
        milestone: String(pendingMilestone.milestone),
      },
    });
  }, [pendingMilestone, dismissMilestone, triggerReviewAfterMilestone, router]);

  const handleShareStory = useCallback(() => {
    if (!pendingMilestone) return;
    dismissMilestone();
    triggerReviewAfterMilestone();
    router.push({
      pathname: '/habit/success-story',
      params: {
        habitId: pendingMilestone.habitId,
        milestone: String(pendingMilestone.milestone),
      },
    });
  }, [pendingMilestone, dismissMilestone, triggerReviewAfterMilestone, router]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF' }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: isDark ? colors.surfaceContainer : colors.surfaceContainer,
            justifyContent: 'center', alignItems: 'center',
          }}>
            <Text style={{ fontSize: 18 }}>{'\u{1F4AB}'}</Text>
          </View>
          <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 20, color: colors.text }}>
            {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {settings.streakFreezeEnabled && (
            <View style={{
              flexDirection: 'row', alignItems: 'center', gap: 4,
              paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
              backgroundColor: isDark ? colors.surfaceContainer : '#F0F4FF',
            }}>
              <Text style={{ fontSize: 12 }}>{'\u2744\uFE0F'}</Text>
              <Text style={{
                fontFamily: 'Inter', fontSize: 11,
                color: freezeAvailable > 0 ? colors.primary : colors.textSecondary,
              }}>
                {freezeAvailable}
              </Text>
            </View>
          )}
          <Pressable onPress={() => router.push('/settings')} hitSlop={12}>
            <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {/* Year-in-Review banner (Dec 15 - Jan 15) */}
      {(() => {
        const now = new Date();
        const month = now.getMonth();
        const day = now.getDate();
        const showBanner = (month === 11 && day >= 15) || (month === 0 && day <= 15);
        if (!showBanner || todayHabits.length === 0) return null;
        const reviewYear = month === 0 ? now.getFullYear() - 1 : now.getFullYear();
        return (
          <Pressable
            onPress={() => router.push({ pathname: '/year-review', params: { year: String(reviewYear) } })}
            style={{
              marginHorizontal: 24, marginTop: 8, paddingHorizontal: 16, paddingVertical: 14,
              borderRadius: 14, backgroundColor: isDark ? colors.surfaceContainer : '#F5F2FF',
              flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ fontSize: 18 }}>{'\u2728'}</Text>
              <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: colors.primary }}>
                Your {reviewYear} Year in Review is ready!
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.primary} />
          </Pressable>
        );
      })()}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {todayHabits.length > 0 && (
          <>
            {/* Streak Hero */}
            <View style={{ marginTop: 24 }}>
              <Text style={{
                fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary,
                letterSpacing: 1, textTransform: 'uppercase',
              }}>
                Your Pulse
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
                <Text style={{
                  fontFamily: 'Manrope-Bold', fontSize: 52, color: colors.text,
                  letterSpacing: -1,
                }}>
                  {overallStreak}
                </Text>
                <Text style={{
                  fontFamily: 'Inter', fontSize: 18, color: colors.textSecondary, marginLeft: 8,
                }}>
                  day streak
                </Text>
              </View>
            </View>

            {/* Daily Rituals Card */}
            <View style={{ marginTop: 24 }}>
              <DailyProgressRing
                completed={completedToday.length}
                total={todayHabits.length}
              />
            </View>

            {/* Due Today */}
            <View style={{ marginTop: 32 }}>
              <View style={{
                flexDirection: 'row', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: 16,
              }}>
                <Text style={{
                  fontFamily: 'Manrope-SemiBold', fontSize: 20, color: colors.text,
                }}>
                  Due Today
                </Text>
                <Pressable
                  onPress={() => setShowSortMenu(true)}
                  hitSlop={8}
                  style={{
                    flexDirection: 'row', alignItems: 'center', gap: 4,
                    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
                    backgroundColor: isDark ? colors.surfaceContainer : '#F3F4F6',
                  }}
                >
                  <Ionicons name="swap-vertical-outline" size={16} color={colors.textSecondary} />
                  <Text style={{
                    fontFamily: 'Inter-Medium', fontSize: 12, color: colors.textSecondary,
                  }}>
                    Sort
                  </Text>
                </Pressable>
              </View>
              <HabitList
                habits={todayHabits}
                onToggle={handleToggle}
                togglingId={isToggling}
                onReorder={sortMode === 'manual' ? handleReorder : undefined}
              />
            </View>
          </>
        )}

        {todayHabits.length === 0 && !isLoading && (
          <EmptyState
            title="No habits yet"
            description="Start building your routine by adding your first habit."
            actionLabel="Add Habit"
            onAction={() => router.push('/habit/create')}
          />
        )}
      </ScrollView>

      {/* FAB */}
      {todayHabits.length > 0 && (
        <Pressable
          onPress={() => router.push('/habit/create')}
          style={{
            position: 'absolute',
            bottom: 32,
            right: 20,
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.primary,
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 8,
          }}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </Pressable>
      )}
      {/* Milestone celebration overlay */}
      {pendingMilestone && (
        <MilestoneOverlay
          visible={!!pendingMilestone}
          milestone={pendingMilestone.milestone}
          habitName={pendingMilestone.habitName}
          habitEmoji={pendingMilestone.habitEmoji}
          habitColor={pendingMilestone.habitColor}
          onShare={handleShareMilestone}
          onShareStory={handleShareStory}
          onDismiss={() => {
            dismissMilestone();
            triggerReviewAfterMilestone();
          }}
        />
      )}

      {/* Badge earned toast */}
      {pendingBadges.length > 0 && (
        <BadgeToast badges={pendingBadges} onDismiss={dismissBadges} />
      )}

      {/* Sort menu */}
      <Modal
        visible={showSortMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSortMenu(false)}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}
          onPress={() => setShowSortMenu(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: isDark ? colors.surface : '#FFFFFF',
              borderTopLeftRadius: 24, borderTopRightRadius: 24,
              paddingTop: 16, paddingBottom: 40, paddingHorizontal: 24,
            }}
          >
            <View style={{
              width: 36, height: 4, borderRadius: 2,
              backgroundColor: isDark ? colors.border : '#D1D5DB',
              alignSelf: 'center', marginBottom: 20,
            }} />
            <Text style={{
              fontFamily: 'Manrope-Bold', fontSize: 18, color: colors.text, marginBottom: 16,
            }}>
              Sort habits
            </Text>
            {SORT_OPTIONS.map((option) => {
              const isActive = sortMode === option.mode;
              return (
                <Pressable
                  key={option.mode}
                  onPress={() => {
                    updateSetting('habitSortMode', option.mode);
                    setShowSortMenu(false);
                  }}
                  style={{
                    flexDirection: 'row', alignItems: 'center', gap: 14,
                    paddingVertical: 14, paddingHorizontal: 12,
                    borderRadius: 12,
                    backgroundColor: isActive
                      ? (isDark ? colors.primary + '20' : colors.primary + '10')
                      : 'transparent',
                  }}
                >
                  <Ionicons
                    name={option.icon as any}
                    size={20}
                    color={isActive ? colors.primary : colors.textSecondary}
                  />
                  <Text style={{
                    fontFamily: isActive ? 'Inter-SemiBold' : 'Inter-Medium',
                    fontSize: 15,
                    color: isActive ? colors.primary : colors.text,
                    flex: 1,
                  }}>
                    {option.label}
                  </Text>
                  {isActive && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
