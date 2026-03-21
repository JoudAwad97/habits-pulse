import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { useTheme } from '@/hooks/useTheme';
import { useHabitStore } from '@/stores/habitStore';
import { StreakCard, type CardTemplate, type CardFormat } from '@/components/share/StreakCard';
import { MILESTONE_COPY } from '@/utils/milestones';
import * as queries from '@/db/queries';
import { subtractDays, getTodayString } from '@/utils/dateUtils';
import { triggerHaptic } from '@/utils/haptics';
import type { HabitColor } from '@/types';

const TEMPLATES: { key: CardTemplate; label: string }[] = [
  { key: 'clean', label: 'Clean' },
  { key: 'dark', label: 'Dark' },
  { key: 'gradient', label: 'Gradient' },
  { key: 'minimal', label: 'Minimal' },
];

const FORMATS: { key: CardFormat; label: string }[] = [
  { key: 'square', label: 'Square 1:1' },
  { key: 'portrait', label: 'Portrait 4:5' },
  { key: 'story', label: 'Story 9:16' },
];

export default function ShareScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const { habitId, milestone } = useLocalSearchParams<{
    habitId: string;
    milestone?: string;
  }>();
  const habits = useHabitStore((s) => s.habits);
  const habit = habits.find((h) => h.id === habitId);

  const viewShotRef = useRef<ViewShot>(null);
  const [template, setTemplate] = useState<CardTemplate>('clean');
  const [format, setFormat] = useState<CardFormat>('portrait');
  const [heatmapData, setHeatmapData] = useState<boolean[]>([]);
  const [isSharing, setIsSharing] = useState(false);

  const milestoneNum = milestone ? parseInt(milestone, 10) : undefined;
  const milestoneName = milestoneNum ? MILESTONE_COPY[milestoneNum]?.title : undefined;

  useEffect(() => {
    async function loadHeatmap() {
      if (!habitId) return;
      const today = getTodayString();
      const startDate = subtractDays(today, 83);
      const completions = await queries.getCompletionsForHabit(habitId, startDate, today);
      const completionDates = new Set(
        completions.filter(c => c.status === 'done').map(c => c.completedAt)
      );

      const data: boolean[] = [];
      let d = startDate;
      for (let i = 0; i < 84; i++) {
        data.push(completionDates.has(d));
        d = subtractDays(d, -1);
      }
      setHeatmapData(data);
    }
    loadHeatmap();
  }, [habitId]);

  const handleShare = useCallback(async () => {
    if (!viewShotRef.current?.capture) return;
    setIsSharing(true);
    try {
      const uri = await viewShotRef.current.capture();
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share your streak',
      });
      if (milestoneNum && habitId) {
        await queries.markMilestoneShared(habitId, milestoneNum);
      }
      await triggerHaptic('success');
    } catch (e) {
      // User cancelled share sheet
    } finally {
      setIsSharing(false);
    }
  }, [milestoneNum, habitId]);

  const handleSaveToRoll = useCallback(async () => {
    if (!viewShotRef.current?.capture) return;
    setIsSharing(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission required',
          'Please allow access to your photo library to save the streak card.'
        );
        return;
      }
      const tmpUri = await viewShotRef.current.capture();
      const fileUri = tmpUri.startsWith('file://') ? tmpUri : `file://${tmpUri}`;
      const asset = await MediaLibrary.createAssetAsync(fileUri);
      if (!asset) throw new Error('Failed to create asset');
      await triggerHaptic('success');
      Alert.alert('Saved!', 'Streak card saved to your camera roll.');
    } catch (e: any) {
      console.error('Save to roll error:', e);
      Alert.alert('Error', e?.message || 'Failed to save image.');
    } finally {
      setIsSharing(false);
    }
  }, []);

  if (!habit) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontFamily: 'Inter', color: colors.textSecondary }}>Habit not found</Text>
      </SafeAreaView>
    );
  }

  const startDateFormatted = new Date(habit.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF' }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 24, paddingVertical: 16,
      }}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
          <Text style={{ fontFamily: 'Inter', fontSize: 16, color: colors.text }}>Back</Text>
        </Pressable>
        <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text }}>
          Share your streak
        </Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        {/* Card preview — scale down tall cards to fit screen */}
        {(() => {
          const previewW = 340;
          const ratio = format === 'story' ? 1920/1080 : format === 'portrait' ? 1350/1080 : 1;
          const cardH = previewW * ratio;
          const maxH = 420;
          const previewScale = cardH > maxH ? maxH / cardH : 1;
          return (
            <View style={{
              marginTop: 16, alignItems: 'center',
              height: cardH * previewScale,
              overflow: 'hidden',
            }}>
              <View style={{
                transform: [{ scale: previewScale }],
                transformOrigin: 'top center',
              }}>
                <ViewShot
                  ref={viewShotRef}
                  options={{ format: 'png', quality: 1, result: 'tmpfile' }}
                >
                  <StreakCard
                    template={template}
                    habitName={habit.name}
                    habitEmoji={habit.emoji}
                    habitColor={habit.color}
                    streakCount={habit.streak.current}
                    milestoneName={milestoneName}
                    startDate={startDateFormatted}
                    heatmapData={heatmapData}
                    format={format}
                  />
                </ViewShot>
              </View>
            </View>
          );
        })()}

        {/* Template picker */}
        <View style={{ marginTop: 28, width: '100%' }}>
          <Text style={{
            fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary,
            letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 12,
          }}>
            Template
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {TEMPLATES.map((t) => (
              <Pressable
                key={t.key}
                onPress={() => setTemplate(t.key)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: template === t.key
                    ? colors.primary
                    : isDark ? colors.surface : '#F5F5F5',
                  alignItems: 'center',
                }}
              >
                <Text style={{
                  fontFamily: 'Inter-Medium',
                  fontSize: 13,
                  color: template === t.key ? '#FFFFFF' : colors.text,
                }}>
                  {t.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Format picker */}
        <View style={{ marginTop: 20, width: '100%' }}>
          <Text style={{
            fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary,
            letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 12,
          }}>
            Format
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {FORMATS.map((f) => (
              <Pressable
                key={f.key}
                onPress={() => setFormat(f.key)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: format === f.key
                    ? colors.primary
                    : isDark ? colors.surface : '#F5F5F5',
                  alignItems: 'center',
                }}
              >
                <Text style={{
                  fontFamily: 'Inter-Medium',
                  fontSize: 13,
                  color: format === f.key ? '#FFFFFF' : colors.text,
                }}>
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Share button */}
        <Pressable
          onPress={handleShare}
          disabled={isSharing}
          style={{
            marginTop: 28,
            width: '100%',
            paddingVertical: 16,
            borderRadius: 16,
            backgroundColor: colors.primary,
            alignItems: 'center',
            opacity: isSharing ? 0.7 : 1,
          }}
        >
          <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: '#FFFFFF' }}>
            {isSharing ? 'Preparing...' : 'Share'}
          </Text>
        </Pressable>

        {/* Save to camera roll */}
        <Pressable
          onPress={handleSaveToRoll}
          disabled={isSharing}
          style={{
            marginTop: 12,
            width: '100%',
            paddingVertical: 14,
            borderRadius: 16,
            backgroundColor: isDark ? colors.surface : '#F5F5F5',
            alignItems: 'center',
          }}
        >
          <Text style={{ fontFamily: 'Inter-Medium', fontSize: 15, color: colors.text }}>
            Save to camera roll
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
