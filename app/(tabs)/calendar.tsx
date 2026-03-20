import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useCalendarData } from '@/hooks/useCalendarData';
import { HeatmapGrid } from '@/components/calendar/HeatmapGrid';
import { MonthView } from '@/components/calendar/MonthView';
import { getTodayString } from '@/utils/dateUtils';

export default function CalendarScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const {
    habits, selectedHabitId, setSelectedHabitId,
    weekStartsOn, getCompletionRate, getHabitStatsForMonth,
  } = useCalendarData();

  const [showPicker, setShowPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | undefined>(undefined);

  const selectedHabit = habits.find(h => h.id === selectedHabitId);
  const habitColor = selectedHabit?.color ?? '#6C5CE7';

  // Generate months to display (current + 5 previous)
  const months = useMemo(() => {
    const today = new Date();
    const result: { month: number; year: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      result.push({ month: d.getMonth(), year: d.getFullYear() });
    }
    return result;
  }, []);

  // Stats cards for selected habit
  const currentStreak = selectedHabit?.streak.current ?? 0;
  const longestStreak = selectedHabit?.streak.longest ?? 0;

  // Total completions for selected habit
  const totalCompletions = useMemo(() => {
    if (!selectedHabitId) {
      return habits.reduce((sum, h) => sum + h.streak.current, 0);
    }
    // Sum up all months
    return months.reduce((sum, { month, year }) => {
      const stats = getHabitStatsForMonth(month, year);
      return sum + stats.totalCompleted;
    }, 0);
  }, [selectedHabitId, habits, months, getHabitStatsForMonth]);

  function handleDayPress(date: string) {
    setSelectedDate(date);
    router.push(`/calendar/${date}`);
  }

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
        <Pressable onPress={() => router.push('/settings')} hitSlop={12}>
          <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Habit Picker */}
        <View style={{ marginTop: 16 }}>
          <Pressable
            onPress={() => setShowPicker(!showPicker)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
          >
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: habitColor }}>
              {selectedHabit ? selectedHabit.name : 'All Habits'}
            </Text>
            <Ionicons name={showPicker ? 'chevron-up' : 'chevron-down'} size={16} color={habitColor} />
            {selectedHabit && (
              <View style={{
                width: 28, height: 28, borderRadius: 14,
                backgroundColor: habitColor,
                justifyContent: 'center', alignItems: 'center',
                marginLeft: 'auto',
              }}>
                <Text style={{ fontSize: 14 }}>{selectedHabit.emoji}</Text>
              </View>
            )}
          </Pressable>

          {showPicker && (
            <View style={{
              marginTop: 8,
              backgroundColor: isDark ? colors.surface : '#F8F9FA',
              borderRadius: 16,
              padding: 8,
            }}>
              <Pressable
                onPress={() => { setSelectedHabitId(null); setShowPicker(false); }}
                style={{
                  padding: 12, borderRadius: 12,
                  backgroundColor: !selectedHabitId ? (habitColor + '1A') : 'transparent',
                }}
              >
                <Text style={{
                  fontFamily: 'Inter', fontSize: 15,
                  color: !selectedHabitId ? habitColor : colors.text,
                }}>
                  All Habits
                </Text>
              </Pressable>
              {habits.filter(h => !h.isArchived).map(h => (
                <Pressable
                  key={h.id}
                  onPress={() => { setSelectedHabitId(h.id); setShowPicker(false); }}
                  style={{
                    flexDirection: 'row', alignItems: 'center', gap: 10,
                    padding: 12, borderRadius: 12,
                    backgroundColor: selectedHabitId === h.id ? (h.color + '1A') : 'transparent',
                  }}
                >
                  <Text style={{ fontSize: 18 }}>{h.emoji}</Text>
                  <Text style={{
                    fontFamily: 'Inter', fontSize: 15,
                    color: selectedHabitId === h.id ? h.color : colors.text,
                  }}>
                    {h.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Stats Cards */}
        {selectedHabit && (
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
            <View style={{
              flex: 1, padding: 16, borderRadius: 16,
              backgroundColor: isDark ? colors.surface : '#F8F9FA',
              alignItems: 'center',
            }}>
              <Text style={{
                fontFamily: 'Inter', fontSize: 10, color: colors.textSecondary,
                letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4,
              }}>Current</Text>
              <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 28, color: colors.text }}>
                {currentStreak}
              </Text>
              <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>days</Text>
            </View>
            <View style={{
              flex: 1, padding: 16, borderRadius: 16,
              backgroundColor: isDark ? colors.surface : '#F8F9FA',
              alignItems: 'center',
              borderWidth: 1.5, borderColor: habitColor + '30',
            }}>
              <Text style={{
                fontFamily: 'Inter', fontSize: 10, color: colors.textSecondary,
                letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4,
              }}>Longest</Text>
              <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 28, color: habitColor }}>
                {longestStreak}
              </Text>
              <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>days</Text>
            </View>
            <View style={{
              flex: 1, padding: 16, borderRadius: 16,
              backgroundColor: isDark ? colors.surface : '#F8F9FA',
              alignItems: 'center',
            }}>
              <Text style={{
                fontFamily: 'Inter', fontSize: 10, color: colors.textSecondary,
                letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4,
              }}>Total</Text>
              <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 28, color: colors.text }}>
                {totalCompletions}
              </Text>
              <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}> </Text>
            </View>
          </View>
        )}

        {/* Yearly Intensity Heatmap */}
        <View style={{ marginTop: 24 }}>
          <HeatmapGrid
            getCompletionRate={getCompletionRate}
            habitColor={habitColor}
            months={4}
          />
        </View>

        {/* Monthly Rituals */}
        <View style={{ marginTop: 24 }}>
          <Text style={{
            fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text, marginBottom: 16,
          }}>
            Monthly Rituals
          </Text>

          {months.map(({ month, year }) => {
            const stats = getHabitStatsForMonth(month, year);
            const now = new Date();
            const isCurrentOrFutureMonth = year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth());
            const monthUnlocked = stats.totalCompleted > 0 && !isCurrentOrFutureMonth;
            const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long' });
            return (
              <View key={`${year}-${month}`}>
                <MonthView
                  month={month}
                  year={year}
                  getCompletionRate={getCompletionRate}
                  habitColor={habitColor}
                  weekStartsOn={weekStartsOn}
                  onDayPress={handleDayPress}
                  selectedDate={selectedDate}
                  stats={stats}
                />
                {stats.totalCompleted > 0 && (
                  <Pressable
                    onPress={monthUnlocked ? () => router.push({ pathname: '/month-review', params: { year: String(year), month: String(month) } }) : undefined}
                    disabled={!monthUnlocked}
                    style={{
                      alignSelf: 'center', marginTop: 8, marginBottom: 16,
                      paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
                      backgroundColor: isDark ? colors.surface : (monthUnlocked ? '#F0EDFF' : '#F3F4F6'),
                      flexDirection: 'row', alignItems: 'center', gap: 6,
                      opacity: monthUnlocked ? 1 : 0.6,
                    }}
                  >
                    {!monthUnlocked && (
                      <Ionicons name="lock-closed" size={12} color={colors.textSecondary} />
                    )}
                    <Text style={{ fontFamily: 'Inter-Medium', fontSize: 12, color: monthUnlocked ? colors.primary : colors.textSecondary }}>
                      {monthUnlocked ? 'View month in review' : `Unlocks after ${monthName} ends`}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
