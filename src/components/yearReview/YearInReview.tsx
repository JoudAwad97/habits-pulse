import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View, Text, Pressable, FlatList, Dimensions, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withDelay, withSpring,
  FadeIn, FadeInDown,
} from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { calculateYearReview, type YearReviewData } from '@/utils/yearReviewCalculator';
import { COLORS } from '@/utils/constants';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
  year: number;
  onClose: () => void;
}

export function YearInReview({ year, onClose }: Props) {
  const { isDark, colors } = useTheme();
  const [data, setData] = useState<YearReviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const shareCardRef = useRef<View>(null);

  useEffect(() => {
    calculateYearReview(year).then((result) => {
      setData(result);
      setIsLoading(false);
    });
  }, [year]);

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

  const handleSaveAll = useCallback(async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') return;
      if (!shareCardRef.current) return;
      const uri = await captureRef(shareCardRef, { format: 'png', quality: 1, width: 1080, height: 1350 });
      await MediaLibrary.saveToLibraryAsync(uri);
    } catch (e) {
      console.error('Save error:', e);
    }
  }, []);

  if (isLoading || !data) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#1A1A2E', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', marginTop: 16 }}>
          Crunching your year...
        </Text>
      </SafeAreaView>
    );
  }

  const cards = [
    { id: 'intro', component: <IntroCard year={year} /> },
    { id: 'checkins', component: <CheckInsCard total={data.totalCheckIns} /> },
    { id: 'streak', component: <StreakCard streak={data.longestStreak} /> },
    { id: 'heatmap', component: <HeatmapCard data={data.heatmapData} bestMonth={data.bestMonth} /> },
    { id: 'top', component: <TopHabitCard habit={data.topHabit} /> },
    { id: 'fun', component: <FunStatsCard data={data} /> },
    {
      id: 'share',
      component: (
        <ShareCard
          ref={shareCardRef}
          data={data}
          onShare={handleShare}
          onSave={handleSaveAll}
        />
      ),
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#1A1A2E' }}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Close button */}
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

        {/* Page dots */}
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
function IntroCard({ year }: { year: number }) {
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
          fontFamily: 'Manrope-Bold', fontSize: 44, color: '#FFFFFF',
          textAlign: 'center', lineHeight: 52,
        }}
      >
        Your {year}{'\n'}in habits
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(700).springify()}
        style={{
          fontFamily: 'Inter', fontSize: 15, color: '#9CA3AF',
          marginTop: 24,
        }}
      >
        Swipe to begin
      </Animated.Text>
    </View>
  );
}

// Card 2: Total check-ins
function CheckInsCard({ total }: { total: number }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{
          fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 20,
        }}
      >
        This year you showed up
      </Animated.Text>
      <AnimatedCounter value={total} />
      <Animated.Text
        entering={FadeInDown.delay(600)}
        style={{
          fontFamily: 'Manrope-SemiBold', fontSize: 24, color: '#FFFFFF', marginTop: 4,
        }}
      >
        times
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(800)}
        style={{
          fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF',
          textAlign: 'center', marginTop: 24, lineHeight: 22,
        }}
      >
        {total > 365
          ? `That's more than once every single day.`
          : total > 200
            ? `That's incredible consistency.`
            : `Every check-in counts.`}
      </Animated.Text>
    </View>
  );
}

// Card 3: Best streak
function StreakCard({ streak }: { streak: YearReviewData['longestStreak'] }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 20 }}
      >
        Your longest streak
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(400)}
        style={{ fontSize: 48, marginBottom: 8 }}
      >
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
        days
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(900)}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24, lineHeight: 22 }}
      >
        {streak.days >= 100
          ? 'Your most consistent habit. Over a hundred days straight.'
          : streak.days >= 30
            ? 'Your most consistent habit. A full month and beyond.'
            : 'Your most consistent habit this year.'}
      </Animated.Text>
    </View>
  );
}

// Card 4: Year heatmap
function HeatmapCard({ data, bestMonth }: { data: YearReviewData['heatmapData']; bestMonth: string }) {
  const maxCount = Math.max(...data.map(d => d.count), 1);

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 24 }}
      >
        Your year at a glance
      </Animated.Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 2, justifyContent: 'center', maxWidth: SCREEN_WIDTH - 64 }}>
        {data.map((day, i) => {
          const intensity = day.count / maxCount;
          const bg = day.count === 0
            ? 'rgba(255,255,255,0.06)'
            : `rgba(108, 92, 231, ${0.2 + intensity * 0.8})`;
          return (
            <View
              key={i}
              style={{
                width: 4.5,
                height: 4.5,
                borderRadius: 1,
                backgroundColor: bg,
              }}
            />
          );
        })}
      </View>

      <Animated.Text
        entering={FadeInDown.delay(600)}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24 }}
      >
        You were most consistent in {bestMonth}.
      </Animated.Text>
    </View>
  );
}

// Card 5: Top habit
function TopHabitCard({ habit }: { habit: YearReviewData['topHabit'] }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 20 }}
      >
        Your #1 habit
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(400)} style={{ fontSize: 48, marginBottom: 8 }}>
        {habit.emoji}
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(500)}
        style={{ fontFamily: 'Manrope-SemiBold', fontSize: 20, color: '#FFFFFF', marginBottom: 20 }}
      >
        {habit.name}
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(600)}
        style={{ fontFamily: 'Inter', fontSize: 15, color: '#9CA3AF', textAlign: 'center' }}
      >
        Completed {habit.completions} out of {habit.totalDue} days
      </Animated.Text>
      <AnimatedCounter value={habit.rate} suffix="%" delay={700} />
      <Animated.Text
        entering={FadeInDown.delay(1000)}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24 }}
      >
        {habit.rate >= 90
          ? 'Practically second nature.'
          : habit.rate >= 70
            ? 'Strong consistency.'
            : 'Building the foundation.'}
      </Animated.Text>
    </View>
  );
}

// Card 6: Fun stats
function FunStatsCard({ data }: { data: YearReviewData }) {
  const stats = [
    { label: 'Your best day', value: data.bestDay },
    { label: 'Your worst day', value: data.worstDay },
    { label: 'Badges earned', value: String(data.badgesEarned) },
    { label: 'Streak freezes used', value: String(data.freezesUsed) },
    { label: 'Perfect weeks', value: String(data.perfectWeeks) },
  ];

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.Text
        entering={FadeInDown.delay(200)}
        style={{ fontFamily: 'Inter', fontSize: 16, color: '#9CA3AF', marginBottom: 28 }}
      >
        Random stats
      </Animated.Text>

      <View style={{ gap: 16, width: '100%' }}>
        {stats.map((stat, i) => (
          <Animated.View
            key={stat.label}
            entering={FadeInDown.delay(300 + i * 100)}
            style={{
              flexDirection: 'row', justifyContent: 'space-between',
              paddingVertical: 12, paddingHorizontal: 20,
              borderRadius: 12,
              backgroundColor: 'rgba(255,255,255,0.06)',
            }}
          >
            <Text style={{ fontFamily: 'Inter', fontSize: 15, color: '#9CA3AF' }}>
              {stat.label}
            </Text>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 15, color: '#FFFFFF' }}>
              {stat.value}
            </Text>
          </Animated.View>
        ))}
      </View>

      <Animated.Text
        entering={FadeInDown.delay(900)}
        style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', textAlign: 'center', marginTop: 24 }}
      >
        {data.bestDay}s are YOUR day.
      </Animated.Text>
    </View>
  );
}

// Card 7: Share card
const ShareCard = React.forwardRef<View, {
  data: YearReviewData;
  onShare: () => void;
  onSave: () => void;
}>(({ data, onShare, onSave }, ref) => {
  return (
    <View style={{ alignItems: 'center' }}>
      <View
        ref={ref}
        collapsable={false}
        style={{
          width: SCREEN_WIDTH - 64,
          paddingVertical: 40,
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
          letterSpacing: 3, textTransform: 'uppercase', marginBottom: 16,
        }}>
          PULSE {data.year}
        </Text>

        <Text style={{
          fontFamily: 'Manrope-Bold', fontSize: 48, color: '#FFFFFF', marginBottom: 4,
        }}>
          {data.totalCheckIns}
        </Text>
        <Text style={{
          fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF', marginBottom: 20,
        }}>
          check-ins
        </Text>

        <View style={{
          flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16,
        }}>
          <MiniStat label="Best streak" value={`${data.longestStreak.days}d`} />
          <MiniStat label="Habits" value={String(data.totalHabits)} />
          <MiniStat label="Perfect weeks" value={String(data.perfectWeeks)} />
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
          Share your year
        </Text>
      </Pressable>

      <Pressable onPress={onSave} style={{ marginTop: 16 }}>
        <Text style={{ fontFamily: 'Inter', fontSize: 14, color: '#9CA3AF' }}>
          Save to camera roll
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

// Animated number counter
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
