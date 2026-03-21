import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut, Layout } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { useHabitStore } from '@/stores/habitStore';
import { StreakBadge } from '@/components/habits/StreakBadge';
import { triggerHaptic } from '@/utils/haptics';
import * as queries from '@/db/queries';
import type { HabitWithStreak } from '@/types';

type Filter = 'active' | 'archived';

function getFrequencyLabel(habit: HabitWithStreak): string {
  switch (habit.frequency) {
    case 'daily':
      return 'Every day';
    case 'specific_days': {
      const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      if (!habit.targetDays) return 'Every day';
      return habit.targetDays.map(d => dayMap[d]).join(', ');
    }
    case 'times_per_week':
      return `${habit.targetCount}x weekly`;
    default:
      return '';
  }
}

export default function HabitsScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const habits = useHabitStore((s) => s.habits);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);

  const [filter, setFilter] = useState<Filter>('active');
  const [archivedHabits, setArchivedHabits] = useState<HabitWithStreak[]>([]);
  const [actionHabit, setActionHabit] = useState<HabitWithStreak | null>(null);
  const [actionType, setActionType] = useState<'archive' | 'unarchive' | 'delete' | null>(null);

  // Load archived habits when filter changes
  useFocusEffect(
    useCallback(() => {
      loadHabits();
      loadArchived();
    }, [])
  );

  async function loadArchived() {
    try {
      const all = await queries.getAllHabits(true);
      const archived = all.filter(h => h.isArchived);
      // Map to HabitWithStreak with zero streaks
      setArchivedHabits(archived.map(h => ({
        ...h,
        streak: { current: 0, longest: 0 },
        isDueToday: false,
        isCompletedToday: false,
      })));
    } catch {
      // ignore
    }
  }

  const displayedHabits = filter === 'active' ? habits : archivedHabits;

  function showAction(habit: HabitWithStreak, type: 'archive' | 'unarchive' | 'delete') {
    setActionHabit(habit);
    setActionType(type);
    triggerHaptic('light');
  }

  async function confirmAction() {
    if (!actionHabit || !actionType) return;
    if (actionType === 'delete') {
      await deleteHabit(actionHabit.id);
      triggerHaptic('medium');
    } else {
      await updateHabit({ ...actionHabit, isArchived: actionType === 'archive' });
      triggerHaptic('light');
    }
    await loadArchived();
    setActionHabit(null);
    setActionType(null);
  }

  function dismissAction() {
    setActionHabit(null);
    setActionType(null);
  }

  const actionConfig = actionType === 'delete'
    ? {
        icon: 'trash-outline' as const,
        iconBg: '#FEE2E2',
        iconColor: '#EF4444',
        title: 'Delete Habit',
        message: 'This will permanently delete this habit and all its completion data. This cannot be undone.',
        confirmLabel: 'Delete',
        confirmBg: '#EF4444',
      }
    : actionType === 'archive'
    ? {
        icon: 'archive-outline' as const,
        iconBg: isDark ? colors.surfaceContainer : '#FEF3C7',
        iconColor: '#F59E0B',
        title: 'Archive Habit',
        message: 'This habit will be hidden from your daily view. Your streak data is preserved and you can restore it anytime.',
        confirmLabel: 'Archive',
        confirmBg: '#F59E0B',
      }
    : {
        icon: 'arrow-undo-outline' as const,
        iconBg: isDark ? colors.surfaceContainer : '#DBEAFE',
        iconColor: colors.primary,
        title: 'Restore Habit',
        message: 'This habit will appear in your daily view again.',
        confirmLabel: 'Restore',
        confirmBg: colors.primary,
      };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF' }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12,
      }}>
        <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 28, color: colors.text }}>
          Habits
        </Text>
        <Pressable
          onPress={() => router.push('/habit/create')}
          hitSlop={12}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 6,
            backgroundColor: colors.primary, borderRadius: 12,
            paddingHorizontal: 14, paddingVertical: 8,
          }}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: '#FFFFFF' }}>New</Text>
        </Pressable>
      </View>

      {/* Filter tabs */}
      <View style={{
        flexDirection: 'row', marginHorizontal: 24, marginBottom: 16,
        backgroundColor: isDark ? colors.surface : '#F3F4F6',
        borderRadius: 12, padding: 4,
      }}>
        {(['active', 'archived'] as Filter[]).map((f) => {
          const isActive = filter === f;
          const count = f === 'active' ? habits.length : archivedHabits.length;
          return (
            <Pressable
              key={f}
              onPress={() => { setFilter(f); triggerHaptic('light'); }}
              style={{
                flex: 1, paddingVertical: 10, borderRadius: 10,
                backgroundColor: isActive ? (isDark ? colors.surfaceContainer : '#FFFFFF') : 'transparent',
                alignItems: 'center',
              }}
            >
              <Text style={{
                fontFamily: isActive ? 'Inter-SemiBold' : 'Inter',
                fontSize: 14, color: isActive ? colors.text : colors.textSecondary,
              }}>
                {f.charAt(0).toUpperCase() + f.slice(1)} ({count})
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Habit list */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {displayedHabits.length === 0 && (
          <View style={{ alignItems: 'center', paddingTop: 60, gap: 12 }}>
            <Ionicons
              name={filter === 'active' ? 'leaf-outline' : 'archive-outline'}
              size={48}
              color={colors.textSecondary}
            />
            <Text style={{
              fontFamily: 'Inter', fontSize: 16, color: colors.textSecondary, textAlign: 'center',
            }}>
              {filter === 'active'
                ? 'No habits yet. Create your first one!'
                : 'No archived habits.'}
            </Text>
          </View>
        )}

        {displayedHabits.map((habit) => (
          <Animated.View
            key={habit.id}
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            layout={Layout.springify()}
          >
            <Pressable
              onPress={() => router.push(`/habit/${habit.id}`)}
              style={{
                flexDirection: 'row', alignItems: 'center',
                padding: 14, borderRadius: 16, marginBottom: 8,
                backgroundColor: isDark ? colors.surface : '#F8F9FA',
              }}
            >
              {/* Emoji */}
              <View style={{
                width: 44, height: 44, borderRadius: 12,
                backgroundColor: habit.color + '1A',
                justifyContent: 'center', alignItems: 'center',
              }}>
                <Text style={{ fontSize: 22 }}>{habit.emoji}</Text>
              </View>

              {/* Info */}
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{
                  fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text,
                  opacity: habit.isArchived ? 0.5 : 1,
                }} numberOfLines={1}>
                  {habit.name}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3, gap: 6 }}>
                  <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>
                    {getFrequencyLabel(habit)}
                  </Text>
                  {!habit.isArchived && habit.streak.current > 0 && (
                    <>
                      <Text style={{ color: colors.textSecondary, fontSize: 10 }}>{'\u2022'}</Text>
                      <StreakBadge streak={habit.streak.current} color={habit.color} />
                    </>
                  )}
                </View>
              </View>

              {/* Action buttons */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                {/* Archive/Unarchive */}
                <Pressable
                  onPress={() => showAction(habit, habit.isArchived ? 'unarchive' : 'archive')}
                  hitSlop={8}
                  style={{
                    width: 36, height: 36, borderRadius: 10,
                    backgroundColor: isDark ? colors.surfaceContainer : '#EEEEF0',
                    justifyContent: 'center', alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name={habit.isArchived ? 'arrow-undo-outline' : 'archive-outline'}
                    size={16}
                    color={colors.textSecondary}
                  />
                </Pressable>

                {/* Delete (only for archived) */}
                {habit.isArchived && (
                  <Pressable
                    onPress={() => showAction(habit, 'delete')}
                    hitSlop={8}
                    style={{
                      width: 36, height: 36, borderRadius: 10,
                      backgroundColor: isDark ? '#3A1A1A' : '#FEE2E2',
                      justifyContent: 'center', alignItems: 'center',
                    }}
                  >
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  </Pressable>
                )}

                {/* Edit chevron */}
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} style={{ marginLeft: 2 }} />
              </View>
            </Pressable>
          </Animated.View>
        ))}
      </ScrollView>

      {/* Action confirmation modal */}
      <Modal
        visible={!!actionHabit && !!actionType}
        transparent
        animationType="fade"
        onRequestClose={dismissAction}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}
          onPress={dismissAction}
        >
          <Pressable
            onPress={() => {}}
            style={{
              width: 320, borderRadius: 24,
              backgroundColor: isDark ? colors.surface : '#FFFFFF',
              overflow: 'hidden',
            }}
          >
            {/* Top section with icon + habit info */}
            <View style={{ alignItems: 'center', paddingTop: 28, paddingBottom: 20, paddingHorizontal: 24 }}>
              {/* Action icon */}
              <View style={{
                width: 56, height: 56, borderRadius: 28,
                backgroundColor: actionConfig.iconBg,
                justifyContent: 'center', alignItems: 'center', marginBottom: 16,
              }}>
                <Ionicons name={actionConfig.icon} size={26} color={actionConfig.iconColor} />
              </View>

              {/* Habit emoji + name */}
              {actionHabit && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Text style={{ fontSize: 20 }}>{actionHabit.emoji}</Text>
                  <Text style={{
                    fontFamily: 'Manrope-SemiBold', fontSize: 17, color: colors.text,
                  }} numberOfLines={1}>
                    {actionHabit.name}
                  </Text>
                </View>
              )}

              {/* Title */}
              <Text style={{
                fontFamily: 'Manrope-Bold', fontSize: 20, color: colors.text,
                textAlign: 'center', marginBottom: 8,
              }}>
                {actionConfig.title}
              </Text>

              {/* Message */}
              <Text style={{
                fontFamily: 'Inter', fontSize: 14, color: colors.textSecondary,
                textAlign: 'center', lineHeight: 20,
              }}>
                {actionConfig.message}
              </Text>
            </View>

            {/* Buttons */}
            <View style={{ paddingHorizontal: 20, paddingBottom: 20, gap: 10 }}>
              <Pressable
                onPress={confirmAction}
                style={({ pressed }) => ({
                  paddingVertical: 14, borderRadius: 14,
                  backgroundColor: actionConfig.confirmBg,
                  alignItems: 'center',
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <Text style={{ fontFamily: 'Inter-SemiBold', fontSize: 16, color: '#FFFFFF' }}>
                  {actionConfig.confirmLabel}
                </Text>
              </Pressable>

              <Pressable
                onPress={dismissAction}
                style={({ pressed }) => ({
                  paddingVertical: 14, borderRadius: 14,
                  backgroundColor: isDark ? colors.surfaceContainer : '#F3F4F6',
                  alignItems: 'center',
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <Text style={{ fontFamily: 'Inter-Medium', fontSize: 16, color: colors.textSecondary }}>
                  Cancel
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
