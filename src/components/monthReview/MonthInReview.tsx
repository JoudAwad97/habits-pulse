import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View, Text, Pressable, FlatList, Dimensions, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useTheme } from '@/hooks/useTheme';
import { calculateMonthReview, type MonthReviewData } from '@/utils/monthReviewCalculator';
import { COLORS } from '@/utils/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  year: number;
  month: number; // 0-indexed
  onClose: () => void;
}

export function MonthInReview({ year, month, onClose }: Props) {
  const { isDark, colors } = useTheme();
  const [data, setData] = useState<MonthReviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const shareCardRef = useRef<View>(null);

  useEffect(() => {
    calculateMonthReview(year, month).then((result) => {
      setData(result);
      setIsLoading(false);
    });
  }, [year, month]);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index ?? 0);
    }
  }).current;

  const handleShare = useCallback(async () => {
    if (!shareCardRef.current) return;
    try {
      const uri = await captureRef(shareCardRef, { format: 'png', quality: 1, width: 1080, height: 1350 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png' });
    } catch (e) {
      console.error('Share error:', e);
    }
  }, []);

  if (isLoading || !data) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#1A1A2E', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', marginTop: 16 }}>
          Reviewing your month...
        </Text>
      </SafeAreaView>
    );
  }

  const cards = [
    { id: 'intro', component: <IntroCard monthName={data.monthName} year={year} /> },
    { id: 'overview', component: <OverviewCard data={data} /> },
    { id: 'streak', component: <StreakCard streak={data.longestStreak} /> },
    { id: 'heatmap', component: <HeatmapCard data={data} /> },
    { id: 'habits', component: <HabitsCard perHabit={data.perHabit} /> },
    { id: 'weekly', component: <WeeklyCard breakdown={data.weeklyBreakdown} /> },
    { id: 'insights', component: <InsightsCard data={data} /> },
    {
      id: 'share',
      component: (
        <ShareCard ref={shareCardRef} data={data} onShare={handleShare} />
      ),
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A2E' }}>
      <SafeAreaView style={{ flex: 1 }}>
        <Pressable
          onPress={onClose}
          hitSlop={12}
          style={{
            position: 'absolute', top: 56, right: 20, zIndex: 10,
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: 'rgba(255,255,255,0.15)',
            justifyContent: 'center', alignItems: 'center',
          }}
        >
          <Ionicons name="close" size={20} color="#FFFFFF" />
        </Pressable>

        <FlatList
          ref={flatListRef}
          data={cards}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
          renderItem={({ item }) => (
            <View style={{ width: SCREEN_WIDTH, flex: 1, justifyContent: 'center', paddingHorizontal: 32 }}>
              {item.component}
            </View>
          )}
        />

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, paddingBottom: 20 }}>
          {cards.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === currentIndex ? 20 : 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: i === currentIndex ? COLORS.primary : 'rgba(255,255,255,0.3)',
              }}
            />
          ))}
        </View>
      </SafeAreaView>
    </View>
  );
}

// Card 1: Intro
function IntroCard({ monthName, year }: { monthName: string; year: number }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200).springify()}
        style={{
          fontFamily: 'Inter', fontSize: 14, color: COLORS.primary,
          letterSpacing: 3, textTransform: 'uppercase', marginBottom: 16,
        }}
      >
        PULSE
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(400).springify()}
        style={{
          fontFamily: 'Manrope-Bold', fontSize: 42, color: '#FFFFFF',
          textAlign: 'center', lineHeight: 50,
        }}
      >
        {monthName}{'\n'}{year}
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(600).springify()}
        style={{
          fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF',
          marginTop: 16, textAlign: 'center',
        }}
      >
        Your month in review
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(900).springify()}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#6B7280', marginTop: 32 }}
      >
        Swipe to begin
      </Animated.Text>
    </View>
  );
}

// Card 2: Overview
function OverviewCard({ data }: { data: MonthReviewData }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 20 }}
      >
        This month you showed up
      </Animated.Text>
      <AnimatedCounter value={data.totalCheckIns} />
      <Animated.Text
        entering={FadeInDown.delay(600)}
        style={{ fontFamily: 'Manrope-SemiBold', fontSize: 24, color: '#FFFFFF', marginTop: 4 }}
      >
        times
      </Animated.Text>
      <Animated.View
        entering={FadeInDown.delay(800)}
        style={{
          flexDirection: 'row', gap: 24, marginTop: 32,
          paddingVertical: 20, paddingHorizontal: 24,
          borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)',
        }}
      >
        <MiniStat label="Completion" value={`${data.completionRate}%`} />
        <MiniStat label="Perfect days" value={String(data.perfectDays)} />
        <MiniStat label="Habits" value={String(data.totalHabits)} />
      </Animated.View>
      <Animated.Text
        entering={FadeInDown.delay(1000)}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24 }}
      >
        {data.completionRate >= 80
          ? 'An outstanding month. You crushed it.'
          : data.completionRate >= 60
            ? 'Solid consistency. Keep building.'
            : data.completionRate >= 40
              ? 'Progress is still progress.'
              : 'A fresh start awaits next month.'}
      </Animated.Text>
    </View>
  );
}

// Card 3: Best streak
function StreakCard({ streak }: { streak: MonthReviewData['longestStreak'] }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 20 }}
      >
        Your longest streak
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(400)} style={{ fontSize: 48, marginBottom: 8 }}>
        {streak.habitEmoji}
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(500)}
        style={{ fontFamily: 'Manrope-SemiBold', fontSize: 20, color: '#FFFFFF', marginBottom: 16 }}
      >
        {streak.habitName}
      </Animated.Text>
      <AnimatedCounter value={streak.days} />
      <Animated.Text
        entering={FadeInDown.delay(700)}
        style={{ fontFamily: 'Manrope-SemiBold', fontSize: 24, color: '#FFFFFF', marginTop: 4 }}
      >
        days straight
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(900)}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24 }}
      >
        {streak.days >= 25
          ? 'Nearly the entire month without missing a day.'
          : streak.days >= 14
            ? 'Two solid weeks of consistency.'
            : streak.days >= 7
              ? 'A full week of momentum.'
              : 'Every day you show up matters.'}
      </Animated.Text>
    </View>
  );
}

// Card 4: Heatmap
function HeatmapCard({ data }: { data: MonthReviewData }) {
  const maxCount = Math.max(...data.heatmapData.map(d => d.count), 1);
  const daysInMonth = data.heatmapData.length;
  const firstDow = new Date(data.heatmapData[0].date + 'T12:00:00').getDay();
  // Build grid: 7 rows (Sun-Sat), fill blanks before first day
  const grid: (typeof data.heatmapData[0] | null)[] = [];
  for (let i = 0; i < firstDow; i++) grid.push(null);
  grid.push(...data.heatmapData);

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 24 }}
      >
        Your {data.monthName} at a glance
      </Animated.Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center', maxWidth: 280 }}>
        {grid.map((day, i) => {
          if (!day) return <View key={`blank-${i}`} style={{ width: 34, height: 34 }} />;
          const intensity = day.count / maxCount;
          const bg = day.count === 0
            ? 'rgba(255,255,255,0.06)'
            : `rgba(108, 92, 231, ${0.25 + intensity * 0.75})`;
          const dayNum = parseInt(day.date.split('-')[2], 10);
          return (
            <View
              key={day.date}
              style={{
                width: 34, height: 34, borderRadius: 8,
                backgroundColor: bg,
                justifyContent: 'center', alignItems: 'center',
              }}
            >
              <Text style={{
                fontFamily: 'Inter', fontSize: 11,
                color: day.count > 0 ? '#FFFFFF' : '#6B7280',
              }}>
                {dayNum}
              </Text>
            </View>
          );
        })}
      </View>

      <Animated.Text
        entering={FadeInDown.delay(600)}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24 }}
      >
        {data.perfectDays} perfect days, {data.zeroDays === 0 ? 'zero missed days' : `${data.zeroDays} missed days`}
      </Animated.Text>
    </View>
  );
}

// Card 5: Per-habit breakdown
function HabitsCard({ perHabit }: { perHabit: MonthReviewData['perHabit'] }) {
  const top5 = perHabit.slice(0, 5);
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 24 }}
      >
        Habit breakdown
      </Animated.Text>

      <View style={{ gap: 10, width: '100%' }}>
        {top5.map((habit, i) => (
          <Animated.View
            key={habit.name}
            entering={FadeInDown.delay(300 + i * 80)}
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
              paddingVertical: 14, paddingHorizontal: 16,
              borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
              <Text style={{ fontSize: 22 }}>{habit.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: '#FFFFFF' }} numberOfLines={1}>
                  {habit.name}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.1)' }}>
                    <View style={{
                      width: `${Math.min(habit.rate, 100)}%`, height: 4, borderRadius: 2,
                      backgroundColor: habit.color,
                    }} />
                  </View>
                </View>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end', marginLeft: 12 }}>
              <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 16, color: '#FFFFFF' }}>
                {habit.rate}%
              </Text>
              <Text style={{ fontFamily: 'Inter', fontSize: 11, color: '#6B7280' }}>
                {habit.completions}/{habit.totalDue}
              </Text>
            </View>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

// Card 6: Weekly progression
function WeeklyCard({ breakdown }: { breakdown: MonthReviewData['weeklyBreakdown'] }) {
  const maxRate = Math.max(...breakdown.map(w => w.rate), 1);
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 28 }}
      >
        Week by week
      </Animated.Text>

      <View style={{ gap: 12, width: '100%' }}>
        {breakdown.map((week, i) => (
          <Animated.View
            key={week.weekLabel}
            entering={FadeInDown.delay(300 + i * 100)}
            style={{ gap: 6 }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: 'Inter', fontSize: 13, color: '#9CA3AF' }}>
                Days {week.weekLabel}
              </Text>
              <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 13, color: '#FFFFFF' }}>
                {week.rate}%
              </Text>
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)' }}>
              <View style={{
                width: `${(week.rate / maxRate) * 100}%`, height: 8, borderRadius: 4,
                backgroundColor: COLORS.primary,
              }} />
            </View>
            <Text style={{ fontFamily: 'Inter', fontSize: 11, color: '#6B7280' }}>
              {week.completions}/{week.total} completed
            </Text>
          </Animated.View>
        ))}
      </View>

      {breakdown.length >= 2 && (
        <Animated.Text
          entering={FadeInDown.delay(700)}
          style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24 }}
        >
          {breakdown[breakdown.length - 1].rate > breakdown[0].rate
            ? 'You finished stronger than you started.'
            : breakdown[breakdown.length - 1].rate === breakdown[0].rate
              ? 'Steady consistency throughout.'
              : 'You started strong — keep that energy.'}
        </Animated.Text>
      )}
    </View>
  );
}

// Card 7: Insights
function InsightsCard({ data }: { data: MonthReviewData }) {
  const stats = [
    { label: 'Best day of the week', value: data.bestDay },
    { label: 'Needs work', value: data.worstDay },
    { label: 'Perfect days', value: String(data.perfectDays) },
    { label: 'Zero days', value: String(data.zeroDays) },
    { label: 'Top habit', value: `${data.topHabit.emoji} ${data.topHabit.rate}%` },
  ];

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 28 }}
      >
        Monthly insights
      </Animated.Text>

      <View style={{ gap: 12, width: '100%' }}>
        {stats.map((stat, i) => (
          <Animated.View
            key={stat.label}
            entering={FadeInDown.delay(300 + i * 80)}
            style={{
              flexDirection: 'row', justifyContent: 'space-between',
              paddingVertical: 14, paddingHorizontal: 20,
              borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)',
            }}
          >
            <Text style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF' }}>
              {stat.label}
            </Text>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 14, color: '#FFFFFF' }}>
              {stat.value}
            </Text>
          </Animated.View>
        ))}
      </View>

      <Animated.Text
        entering={FadeInDown.delay(800)}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24 }}
      >
        {data.bestDay}s are your power day.
      </Animated.Text>
    </View>
  );
}

// Card 8: Share
const ShareCard = React.forwardRef<View, {
  data: MonthReviewData;
  onShare: () => void;
}>(({ data, onShare }, ref) => {
  return (
    <View style={{ alignItems: 'center' }}>
      <View
        ref={ref}
        collapsable={false}
        style={{
          width: SCREEN_WIDTH - 64,
          paddingVertical: 36,
          paddingHorizontal: 24,
          borderRadius: 24,
          backgroundColor: '#1E1B2E',
          borderWidth: 1,
          borderColor: 'rgba(108, 92, 231, 0.3)',
          alignItems: 'center',
        }}
      >
        <Text style={{
          fontFamily: 'Inter', fontSize: 12, color: COLORS.primary,
          letterSpacing: 3, textTransform: 'uppercase', marginBottom: 8,
        }}>
          PULSE
        </Text>
        <Text style={{
          fontFamily: 'Manrope-Bold', fontSize: 22, color: '#FFFFFF', marginBottom: 16,
        }}>
          {data.monthName} {data.year}
        </Text>

        <Text style={{
          fontFamily: 'Manrope-Bold', fontSize: 48, color: '#FFFFFF', marginBottom: 4,
        }}>
          {data.completionRate}%
        </Text>
        <Text style={{
          fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', marginBottom: 20,
        }}>
          completion rate
        </Text>

        <View style={{
          flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16,
        }}>
          <MiniStat label="Check-ins" value={String(data.totalCheckIns)} />
          <MiniStat label="Best streak" value={`${data.longestStreak.days}d`} />
          <MiniStat label="Perfect days" value={String(data.perfectDays)} />
        </View>

        <View style={{
          width: '60%', height: 1, backgroundColor: 'rgba(255,255,255,0.1)',
          marginVertical: 20,
        }} />

        <Text style={{ fontFamily: 'Inter', fontSize: 11, color: '#6B7280' }}>
          Tracked with Habits Pulse
        </Text>
      </View>

      <Pressable
        onPress={onShare}
        style={{
          marginTop: 24,
          backgroundColor: COLORS.primary,
          paddingHorizontal: 32, paddingVertical: 16,
          borderRadius: 16,
        }}
      >
        <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: '#FFFFFF' }}>
          Share your month
        </Text>
      </Pressable>
    </View>
  );
});

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 20, color: '#FFFFFF' }}>
        {value}
      </Text>
      <Text style={{ fontFamily: 'Inter', fontSize: 11, color: '#9CA3AF' }}>
        {label}
      </Text>
    </View>
  );
}

function AnimatedCounter({ value, suffix = '', delay = 400 }: { value: number; suffix?: string; delay?: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 1500;
    const steps = 30;
    const stepDuration = duration / steps;
    let step = 0;

    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        step++;
        const progress = step / steps;
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayValue(Math.round(eased * value));
        if (step >= steps) clearInterval(interval);
      }, stepDuration);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return (
    <Text style={{
      fontFamily: 'Manrope-Bold', fontSize: 64, color: '#FFFFFF',
      letterSpacing: -2,
    }}>
      {displayValue}{suffix}
    </Text>
  );
}
