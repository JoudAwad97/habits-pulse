import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  Linking,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { useTheme } from '@/hooks/useTheme';
import { useHabitStore } from '@/stores/habitStore';
import { StreakCard } from '@/components/share/StreakCard';
import { MILESTONE_COPY } from '@/utils/milestones';
import * as queries from '@/db/queries';
import { subtractDays, getTodayString } from '@/utils/dateUtils';
import { triggerHaptic } from '@/utils/haptics';
import type { HabitColor } from '@/types';

// Placeholder handles — update these with your real accounts
const SOCIAL_HANDLES = {
  x: '@HabitsPulse',
  instagram: '@habitspulse',
  facebook: 'HabitsPulse',
};

const HASHTAGS = '#HabitsPulse #SuccessStory #StreakGoals';

function buildCaption(habitName: string, streak: number, milestoneName?: string): string {
  const milestoneText = milestoneName ? ` — ${milestoneName}!` : '!';
  return `I just hit a ${streak}-day streak on "${habitName}"${milestoneText}\n\n${HASHTAGS}\n\nTracked with @HabitsPulse`;
}

function openX(text: string) {
  const encoded = encodeURIComponent(text);
  const url = `twitter://post?message=${encoded}`;
  const webUrl = `https://x.com/intent/tweet?text=${encoded}`;
  Linking.canOpenURL(url).then((supported) => {
    Linking.openURL(supported ? url : webUrl);
  });
}

function openFacebook(text: string) {
  const encoded = encodeURIComponent(text);
  const url = `fb://publish/profile/me?text=${encoded}`;
  const webUrl = `https://www.facebook.com/sharer/sharer.php?quote=${encoded}`;
  Linking.canOpenURL(url).then((supported) => {
    Linking.openURL(supported ? url : webUrl);
  });
}

async function openInstagram() {
  const url = 'instagram://camera';
  const webUrl = 'https://www.instagram.com/';
  const supported = await Linking.canOpenURL(url);
  Linking.openURL(supported ? url : webUrl);
}

const SOCIAL_PLATFORMS = [
  {
    key: 'x' as const,
    label: 'X (Twitter)',
    icon: 'logo-twitter' as const,
    color: '#000000',
  },
  {
    key: 'instagram' as const,
    label: 'Instagram',
    icon: 'logo-instagram' as const,
    color: '#E4405F',
  },
  {
    key: 'facebook' as const,
    label: 'Facebook',
    icon: 'logo-facebook' as const,
    color: '#1877F2',
  },
];

export default function SuccessStoryScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const { habitId, milestone } = useLocalSearchParams<{
    habitId: string;
    milestone?: string;
  }>();
  const habits = useHabitStore((s) => s.habits);
  const habit = habits.find((h) => h.id === habitId);

  const viewShotRef = useRef<ViewShot>(null);
  const [heatmapData, setHeatmapData] = useState<boolean[]>([]);
  const [isSharing, setIsSharing] = useState(false);
  const [caption, setCaption] = useState('');

  const milestoneNum = milestone ? parseInt(milestone, 10) : undefined;
  const milestoneName = milestoneNum ? MILESTONE_COPY[milestoneNum]?.title : undefined;

  useEffect(() => {
    if (habit) {
      setCaption(buildCaption(habit.name, habit.streak.current, milestoneName));
    }
  }, [habit, milestoneName]);

  useEffect(() => {
    async function loadHeatmap() {
      if (!habitId) return;
      const today = getTodayString();
      const startDate = subtractDays(today, 83);
      const completions = await queries.getCompletionsForHabit(habitId, startDate, today);
      const completionDates = new Set(
        completions.filter((c) => c.status === 'done').map((c) => c.completedAt)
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

  const saveImageToCameraRoll = useCallback(async (): Promise<boolean> => {
    if (!viewShotRef.current?.capture) return false;
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission required',
          'Please allow access to your photo library to save the streak card.'
        );
        return false;
      }
      const tmpUri = await viewShotRef.current.capture();
      const fileUri = tmpUri.startsWith('file://') ? tmpUri : `file://${tmpUri}`;
      await MediaLibrary.createAssetAsync(fileUri);
      return true;
    } catch {
      return false;
    }
  }, []);

  const handleShareToX = useCallback(async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      await saveImageToCameraRoll();
      openX(caption);
      await triggerHaptic('success');
      if (milestoneNum && habitId) {
        await queries.markMilestoneShared(habitId, milestoneNum);
      }
    } catch {
      // User cancelled
    } finally {
      setIsSharing(false);
    }
  }, [caption, milestoneNum, habitId, isSharing, saveImageToCameraRoll]);

  const handleShareToInstagram = useCallback(async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      const saved = await saveImageToCameraRoll();
      if (saved) {
        Alert.alert(
          'Image saved!',
          'Your streak card has been saved to your camera roll. Opening Instagram — paste your story from the clipboard!',
          [
            {
              text: 'Open Instagram',
              onPress: () => openInstagram(),
            },
          ]
        );
      }
      await triggerHaptic('success');
      if (milestoneNum && habitId) {
        await queries.markMilestoneShared(habitId, milestoneNum);
      }
    } catch {
      // User cancelled
    } finally {
      setIsSharing(false);
    }
  }, [milestoneNum, habitId, isSharing, saveImageToCameraRoll]);

  const handleShareToFacebook = useCallback(async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      await saveImageToCameraRoll();
      openFacebook(caption);
      await triggerHaptic('success');
      if (milestoneNum && habitId) {
        await queries.markMilestoneShared(habitId, milestoneNum);
      }
    } catch {
      // User cancelled
    } finally {
      setIsSharing(false);
    }
  }, [caption, milestoneNum, habitId, isSharing, saveImageToCameraRoll]);

  const handleNativeShare = useCallback(async () => {
    if (!viewShotRef.current?.capture || isSharing) return;
    setIsSharing(true);
    try {
      const uri = await viewShotRef.current.capture();
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share your success story',
      });
      if (milestoneNum && habitId) {
        await queries.markMilestoneShared(habitId, milestoneNum);
      }
      await triggerHaptic('success');
    } catch {
      // User cancelled
    } finally {
      setIsSharing(false);
    }
  }, [milestoneNum, habitId, isSharing]);

  const shareHandlers: Record<string, () => void> = {
    x: handleShareToX,
    instagram: handleShareToInstagram,
    facebook: handleShareToFacebook,
  };

  if (!habit) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: isDark ? colors.background : '#FFFFFF',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 24,
            paddingVertical: 16,
          }}
        >
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
            <Text style={{ fontFamily: 'Inter', fontSize: 16, color: colors.text }}>Back</Text>
          </Pressable>
          <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text }}>
            Share your story
          </Text>
          <View style={{ width: 50 }} />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Card preview */}
          <View style={{ marginTop: 8, alignItems: 'center' }}>
            <View
              style={{
                transform: [{ scale: 0.65 }],
                transformOrigin: 'top center',
                height: 340 * 0.65,
              }}
            >
              <ViewShot
                ref={viewShotRef}
                options={{ format: 'png', quality: 1, result: 'tmpfile' }}
              >
                <StreakCard
                  template="clean"
                  habitName={habit.name}
                  habitEmoji={habit.emoji}
                  habitColor={habit.color}
                  streakCount={habit.streak.current}
                  milestoneName={milestoneName}
                  startDate={startDateFormatted}
                  heatmapData={heatmapData}
                  format="square"
                />
              </ViewShot>
            </View>
          </View>

          {/* Editable caption */}
          <View style={{ marginTop: 20 }}>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 13,
                color: colors.textSecondary,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                marginBottom: 10,
              }}
            >
              Your story
            </Text>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              multiline
              maxLength={500}
              style={{
                fontFamily: 'Inter',
                fontSize: 15,
                color: colors.text,
                backgroundColor: isDark ? colors.surface : '#F5F5F5',
                borderRadius: 14,
                padding: 16,
                minHeight: 120,
                textAlignVertical: 'top',
                lineHeight: 22,
              }}
              placeholderTextColor={colors.textSecondary}
              placeholder="Tell us about your journey..."
            />
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 11,
                color: colors.textSecondary,
                textAlign: 'right',
                marginTop: 6,
              }}
            >
              {caption.length}/500
            </Text>
          </View>

          {/* Social platform buttons */}
          <View style={{ marginTop: 20 }}>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 13,
                color: colors.textSecondary,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                marginBottom: 12,
              }}
            >
              Share to
            </Text>
            <View style={{ gap: 10 }}>
              {SOCIAL_PLATFORMS.map((platform) => (
                <Pressable
                  key={platform.key}
                  onPress={shareHandlers[platform.key]}
                  disabled={isSharing}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    paddingVertical: 14,
                    paddingHorizontal: 18,
                    borderRadius: 14,
                    backgroundColor: isDark ? colors.surface : '#F5F5F5',
                    opacity: isSharing ? 0.6 : 1,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: platform.color + '15',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name={platform.icon} size={22} color={platform.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: 'Inter-Medium',
                        fontSize: 15,
                        color: colors.text,
                      }}
                    >
                      {platform.label}
                    </Text>
                    <Text
                      style={{
                        fontFamily: 'Inter',
                        fontSize: 12,
                        color: colors.textSecondary,
                        marginTop: 1,
                      }}
                    >
                      Tag {SOCIAL_HANDLES[platform.key]}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                </Pressable>
              ))}
            </View>
          </View>

          {/* Native share fallback */}
          <Pressable
            onPress={handleNativeShare}
            disabled={isSharing}
            style={{
              marginTop: 20,
              paddingVertical: 16,
              borderRadius: 16,
              backgroundColor: colors.primary,
              alignItems: 'center',
              opacity: isSharing ? 0.7 : 1,
            }}
          >
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: '#FFFFFF' }}>
              {isSharing ? 'Preparing...' : 'More sharing options'}
            </Text>
          </Pressable>

          {/* Mention note */}
          <Text
            style={{
              fontFamily: 'Inter',
              fontSize: 12,
              color: colors.textSecondary,
              textAlign: 'center',
              marginTop: 16,
              lineHeight: 18,
              paddingHorizontal: 8,
            }}
          >
            Tag {SOCIAL_HANDLES.x} so we can feature your story in our community!
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
