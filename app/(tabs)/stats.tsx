import React, { useMemo, useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useWeeklyStats } from '@/hooks/useWeeklyStats';
import { useHabitStore } from '@/stores/habitStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { WeeklyBar } from '@/components/charts/WeeklyBar';
import { TrendLine } from '@/components/charts/TrendLine';
import { BadgesGrid } from '@/components/celebrations/BadgesGrid';
import * as queries from '@/db/queries';
import { formatDate, getWeekStart, getWeekEnd, getDateRange, isDueOnDate, getTodayString } from '@/utils/dateUtils';

const MOTIVATIONAL_QUOTES = [
  'Small habits are the interest that pays off over time.',
  'Every day is a fresh start to build momentum.',
  'Consistency beats intensity. Show up daily.',
  'The secret of getting ahead is getting started.',
  'Progress, not perfection.',
];

export default function StatsScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const habits = useHabitStore((s) => s.habits);
  const stats = useWeeklyStats();

  // Monthly trend data (past 3 months, weekly rates)
  const [monthlyRates, setMonthlyRates] = useState<number[]>([]);
  const [monthLabels, setMonthLabels] = useState<string[]>([]);

  useEffect(() => {
    async function loadTrend() {
      const today = getTodayString();
      const rates: number[] = [];
      const labels: string[] = [];

      for (let i = 11; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i * 7);
        const weekStart = getWeekStart(formatDate(d), 1);
        const weekEnd = getWeekEnd(formatDate(d), 1);
        const comps = await queries.getCompletionsForDateRange(weekStart, weekEnd);
        const dates = getDateRange(weekStart, weekEnd).filter(dt => dt <= today);

        let totalDue = 0;
        let totalCompleted = 0;
        for (const date of dates) {
          const doneComps = comps.filter(c => c.completedAt === date && c.status === 'done');
          const dueHabits = habits.filter(h => isDueOnDate(h, date));
          totalDue += dueHabits.length;
          totalCompleted += dueHabits.filter(h =>
            doneComps.some(c => c.habitId === h.id)
          ).length;
        }

        rates.push(totalDue > 0 ? totalCompleted / totalDue : 0);
        if (i % 4 === 0) {
          labels.push(new Date(d).toLocaleDateString('en-US', { month: 'short' }));
        } else {
          labels.push('');
        }
      }

      setMonthlyRates(rates);
      setMonthLabels(labels);
    }
    loadTrend();
  }, [habits]);

  // Weekly growth comparison
  const prevWeekRate = useMemo(() => {
    // This is an approximation; we could load previous week data
    return 0;
  }, []);

  const growthPct = stats.overallRate > 0
    ? Math.round(stats.overallRate * 100)
    : 0;

  const firstOpenDate = useSettingsStore((s) => s.settings.firstOpenDate);

  const daysSinceFirstOpen = useMemo(() => {
    if (!firstOpenDate) return 0;
    const diff = Date.now() - new Date(firstOpenDate).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }, [firstOpenDate]);

  const yearUnlocked = daysSinceFirstOpen >= 365;

  const quote = MOTIVATIONAL_QUOTES[Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % MOTIVATIONAL_QUOTES.length];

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
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Weekly Growth Hero */}
        <View style={{ marginTop: 16 }}>
          <Text style={{
            fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary,
            letterSpacing: 1, textTransform: 'uppercase',
          }}>
            Weekly Growth
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 6 }}>
            <Text style={{
              fontFamily: 'Manrope-Bold', fontSize: 48, color: colors.text,
              letterSpacing: -1,
            }}>
              {growthPct > 0 ? '+' : ''}{growthPct}%
            </Text>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary }}>
                {stats.weekLabel}
              </Text>
              <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 14, color: colors.primary }}>
                {stats.totalCheckIns}/{stats.dailyBreakdown.reduce((s, d) => s + d.due, 0)} Goals
              </Text>
            </View>
          </View>
        </View>

        {/* Week Picker */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 16 }}>
          <Pressable onPress={() => stats.setWeekOffset(stats.weekOffset - 1)} hitSlop={12}>
            <Ionicons name="chevron-back" size={20} color={colors.textSecondary} />
          </Pressable>
          <Text style={{ fontFamily: 'Inter', fontSize: 14, color: colors.text }}>
            {stats.weekLabel}
          </Text>
          <Pressable
            onPress={() => stats.setWeekOffset(Math.min(stats.weekOffset + 1, 0))}
            disabled={stats.weekOffset >= 0}
            hitSlop={12}
          >
            <Ionicons name="chevron-forward" size={20}
              color={stats.weekOffset >= 0 ? colors.textSecondary + '40' : colors.textSecondary} />
          </Pressable>
        </View>

        {/* Completion Rate Card */}
        <View style={{
          marginTop: 20, padding: 20, borderRadius: 20,
          backgroundColor: isDark ? colors.surface : '#FFFFFF',
        }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 17, color: colors.text }}>
              Completion Rate
            </Text>
            <View style={{
              width: 32, height: 32, borderRadius: 10,
              backgroundColor: colors.primary + '1A',
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Ionicons name="bar-chart" size={16} color={colors.primary} />
            </View>
          </View>
          <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>
            Daily average {Math.round(stats.overallRate * 100)}%
          </Text>

          <WeeklyBar data={stats.dailyBreakdown} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
            <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>
              Best day: <Text style={{ color: colors.success }}>{stats.bestDay}</Text>
            </Text>
            <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>
              Needs work: <Text style={{ color: colors.warning ?? '#FFB020' }}>{stats.worstDay}</Text>
            </Text>
          </View>
        </View>

        {/* Consistency Trend Card */}
        <View style={{
          marginTop: 16, padding: 20, borderRadius: 20,
          backgroundColor: isDark ? colors.surface : '#FFFFFF',
        }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 17, color: colors.text }}>
              Consistency Trend
            </Text>
            <View style={{
              paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
              backgroundColor: colors.primary + '1A',
            }}>
              <Text style={{ fontFamily: 'Inter', fontSize: 11, color: colors.primary, letterSpacing: 0.5 }}>
                QUARTERLY
              </Text>
            </View>
          </View>
          <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary, marginBottom: 12 }}>
            Past 12 weeks activity log
          </Text>

          <TrendLine
            data={monthlyRates}
            labels={monthLabels.filter(l => l !== '').length > 0 ? monthLabels : ['', '', '']}
            width={screenWidth - 88}
            height={120}
          />
        </View>

        {/* Per Habit This Week */}
        <View style={{ marginTop: 24 }}>
          <Text style={{
            fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text, marginBottom: 16,
          }}>
            Per Habit This Week
          </Text>

          {stats.perHabit.map(({ habit, completed, due, rate }) => (
            <View
              key={habit.id}
              style={{
                flexDirection: 'row', alignItems: 'center',
                padding: 14, borderRadius: 16, marginBottom: 8,
                backgroundColor: isDark ? colors.surface : '#FFFFFF',
              }}
            >
              <Text style={{ fontSize: 20, marginRight: 12 }}>{habit.emoji}</Text>
              <Text style={{
                fontFamily: 'Manrope-SemiBold', fontSize: 15, color: colors.text, flex: 1,
              }} numberOfLines={1}>
                {habit.name}
              </Text>
              <Text style={{
                fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary, marginRight: 8,
              }}>
                {completed}/{due}
              </Text>
              <Text style={{
                fontFamily: 'Manrope-SemiBold', fontSize: 14,
                color: rate >= 1 ? colors.success : rate >= 0.5 ? colors.text : colors.textSecondary,
              }}>
                {due > 0 ? `${Math.round(rate * 100)}%` : '-'}
              </Text>
              {rate >= 1 && due > 0 && (
                <Text style={{ fontSize: 14, marginLeft: 4 }}>{'\u{2728}'}</Text>
              )}
            </View>
          ))}

          {stats.perHabit.length === 0 && (
            <Text style={{
              fontFamily: 'Inter', fontSize: 15, color: colors.textSecondary,
              textAlign: 'center', paddingVertical: 32,
            }}>
              Add some habits to see stats here.
            </Text>
          )}
        </View>

        {/* Year in Review */}
        <Pressable
          onPress={yearUnlocked ? () => router.push({ pathname: '/year-review', params: { year: String(new Date().getFullYear()) } }) : undefined}
          disabled={!yearUnlocked}
          style={{
            marginTop: 24, padding: 20, borderRadius: 20,
            backgroundColor: isDark ? colors.surfaceContainer : '#F5F2FF',
            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
            opacity: yearUnlocked ? 1 : 0.5,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {yearUnlocked ? (
              <Text style={{ fontSize: 24 }}>{'\u2728'}</Text>
            ) : (
              <Ionicons name="lock-closed" size={22} color={colors.textSecondary} />
            )}
            <View>
              <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: yearUnlocked ? colors.text : colors.textSecondary }}>
                Year in Review
              </Text>
              <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary }}>
                {yearUnlocked
                  ? `See your ${new Date().getFullYear()} habit summary`
                  : `Unlocks after 1 year \u2022 ${365 - daysSinceFirstOpen} days left`}
              </Text>
            </View>
          </View>
          {yearUnlocked && <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />}
        </Pressable>

        {/* Achievements */}
        <BadgesGrid colors={colors} isDark={isDark} />

        {/* Pulse Insight Quote */}
        <View style={{
          marginTop: 12, padding: 24, borderRadius: 20,
          backgroundColor: isDark ? colors.surfaceContainer : '#F5F2FF',
        }}>
          <Text style={{
            fontFamily: 'Inter', fontSize: 15, color: colors.text,
            fontStyle: 'italic', lineHeight: 24, textAlign: 'center',
          }}>
            "{quote}"
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 12, gap: 6 }}>
            <View style={{ width: 20, height: 2, backgroundColor: colors.primary, borderRadius: 1 }} />
            <Text style={{
              fontFamily: 'Inter', fontSize: 11, color: colors.primary,
              letterSpacing: 1, textTransform: 'uppercase',
            }}>
              Pulse Insight
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
