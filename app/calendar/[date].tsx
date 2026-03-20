import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useHabitStore } from '@/stores/habitStore';
import * as queries from '@/db/queries';
import { formatDisplayDate, isDueOnDate, getTodayString } from '@/utils/dateUtils';
import { triggerHaptic } from '@/utils/haptics';
import type { Completion } from '@/types';

export default function DayDetailScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const habits = useHabitStore((s) => s.habits);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const [completions, setCompletions] = useState<Completion[]>([]);

  const today = getTodayString();
  const isFuture = date > today;

  useEffect(() => {
    if (date) {
      queries.getCompletionsForDate(date).then(setCompletions);
    }
  }, [date]);

  const dueHabits = habits.filter(h => isDueOnDate(h, date));
  const completedHabits = dueHabits.filter(h =>
    completions.some(c => c.habitId === h.id && c.status === 'done')
  );
  const completedCount = completedHabits.length;
  const totalCount = dueHabits.length;
  const score = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Find the streak for the date (use current streak from habit data)
  const maxStreak = Math.max(...habits.map(h => h.streak.current), 0);

  async function handleToggle(habitId: string) {
    if (isFuture) return;
    const result = await queries.toggleCompletion(habitId, date);
    if (result.action === 'created') {
      await triggerHaptic('success');
    } else {
      await triggerHaptic('light');
    }
    const updated = await queries.getCompletionsForDate(date);
    setCompletions(updated);
    await loadHabits();
  }

  function getFocusMessage(): string {
    if (totalCount === 0) return 'No habits were due on this day.';
    if (score === 100) return `Perfect day! You completed all ${totalCount} rituals.`;
    if (score >= 67) return `Your focus was high. You completed ${completedCount} out of ${totalCount} rituals.`;
    if (score >= 33) return `You completed ${completedCount} out of ${totalCount} rituals on this day.`;
    if (score > 0) return `You completed ${completedCount} out of ${totalCount} rituals. Every step counts!`;
    return 'No rituals were completed on this day.';
  }

  const dayName = date ? new Date(date.split('-').map(Number).reduce((_, v, i) =>
    i === 0 ? new Date(v, 0, 1).getTime() : _, 0
  )).toLocaleDateString('en-US', { weekday: 'long' }) : '';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF' }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 24, paddingVertical: 16,
      }}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 17, color: colors.text }}>
            Pulse
          </Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Historical Log Label */}
        <Text style={{
          fontFamily: 'Inter', fontSize: 11, color: colors.primary,
          letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 8,
        }}>
          Historical Log
        </Text>

        {/* Date */}
        <Text style={{
          fontFamily: 'Manrope-Bold', fontSize: 28, color: colors.text, marginTop: 8,
        }}>
          {date ? formatDisplayDate(date) : ''}
        </Text>

        {/* Focus message */}
        <Text style={{
          fontFamily: 'Inter', fontSize: 15, color: colors.textSecondary,
          marginTop: 8, lineHeight: 22,
        }}>
          {getFocusMessage()}
        </Text>

        {/* Score & Streak Cards */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
          <View style={{
            flex: 1, padding: 16, borderRadius: 16,
            backgroundColor: isDark ? colors.surface : '#F8F9FA',
            flexDirection: 'row', alignItems: 'center', gap: 12,
          }}>
            <View style={{
              width: 36, height: 36, borderRadius: 10,
              backgroundColor: colors.primary + '1A',
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Ionicons name="flash" size={18} color={colors.primary} />
            </View>
            <View>
              <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 22, color: colors.text }}>
                {score}%
              </Text>
              <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>
                Daily Score
              </Text>
            </View>
          </View>

          <View style={{
            flex: 1, padding: 16, borderRadius: 16,
            backgroundColor: colors.primary,
            flexDirection: 'row', alignItems: 'center', gap: 12,
          }}>
            <View style={{
              width: 36, height: 36, borderRadius: 10,
              backgroundColor: 'rgba(255,255,255,0.2)',
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Ionicons name="star" size={18} color="#FFFFFF" />
            </View>
            <View>
              <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 22, color: '#FFFFFF' }}>
                {maxStreak}
              </Text>
              <Text style={{ fontFamily: 'Inter', fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>
                Day Streak
              </Text>
            </View>
          </View>
        </View>

        {/* Daily Rituals */}
        <View style={{ marginTop: 28 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text }}>
              Daily Rituals
            </Text>
            <Text style={{ fontFamily: 'Inter', fontSize: 14, color: colors.textSecondary }}>
              {completedCount} Completed
            </Text>
          </View>

          {dueHabits.map(habit => {
            const isCompleted = completions.some(c => c.habitId === habit.id && c.status === 'done');
            return (
              <Pressable
                key={habit.id}
                onPress={() => handleToggle(habit.id)}
                style={{
                  flexDirection: 'row', alignItems: 'center',
                  padding: 16, borderRadius: 16, marginBottom: 10,
                  backgroundColor: isDark ? colors.surface : '#F8F9FA',
                }}
              >
                <View style={{
                  width: 44, height: 44, borderRadius: 22,
                  backgroundColor: habit.color + '1A',
                  justifyContent: 'center', alignItems: 'center',
                }}>
                  <Text style={{ fontSize: 22 }}>{habit.emoji}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={{
                    fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text,
                  }}>
                    {habit.name}
                  </Text>
                </View>
                <View style={{
                  width: 32, height: 32, borderRadius: 16,
                  backgroundColor: isCompleted ? colors.success : 'transparent',
                  borderWidth: isCompleted ? 0 : 2,
                  borderColor: isDark ? colors.border : '#E0E0E0',
                  justifyContent: 'center', alignItems: 'center',
                }}>
                  {isCompleted && (
                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  )}
                </View>
              </Pressable>
            );
          })}

          {dueHabits.length === 0 && (
            <Text style={{
              fontFamily: 'Inter', fontSize: 15, color: colors.textSecondary,
              textAlign: 'center', paddingVertical: 32,
            }}>
              No habits were due on this day.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
