import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, Pressable, FlatList, Dimensions, BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
  FadeInDown,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { HABIT_TEMPLATES, type HabitTemplate } from '@/utils/habitTemplates';
import { useHabitStore } from '@/stores/habitStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { triggerHaptic } from '@/utils/haptics';
import { COLORS } from '@/utils/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const REMINDER_TIMES = ['07:00', '08:00', '09:00', '12:00', '18:00', '21:00'];

export default function OnboardingScreen() {
  const router = useRouter();
  const createHabit = useHabitStore((s) => s.createHabit);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  const [step, setStep] = useState(0); // 0=welcome, 1=pick habits, 2=reminder
  const [selectedTemplates, setSelectedTemplates] = useState<Set<number>>(new Set());
  const [reminderTime, setReminderTime] = useState('09:00');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step > 0) {
        setStep(step - 1);
      }
      return true; // prevent default GO_BACK navigation
    });
    return () => handler.remove();
  }, [step]);

  const toggleTemplate = useCallback((index: number) => {
    setSelectedTemplates(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
    triggerHaptic('light');
  }, []);

  const handleFinish = useCallback(async (skipReminder: boolean) => {
    if (isCreating) return;
    setIsCreating(true);
    try {
      const templates = Array.from(selectedTemplates).map(i => HABIT_TEMPLATES[i]);
      for (const t of templates) {
        await createHabit({
          name: t.name,
          emoji: t.emoji,
          color: t.color,
          frequency: t.frequency,
          targetDays: t.targetDays,
          targetCount: t.targetCount,
        });
      }
      await updateSetting('onboardingCompleted', true);
      if (!skipReminder) {
        await updateSetting('defaultReminderTime', reminderTime);
      }
      await triggerHaptic('success');
      router.replace('/(tabs)');
    } catch (e) {
      console.error('Onboarding error:', e);
    } finally {
      setIsCreating(false);
    }
  }, [selectedTemplates, reminderTime, createHabit, updateSetting, router, isCreating]);

  // Screen 1: Welcome
  if (step === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 }}>
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={{
              width: 80, height: 80, borderRadius: 24,
              backgroundColor: COLORS.primary + '15',
              justifyContent: 'center', alignItems: 'center',
              marginBottom: 32,
              alignSelf: 'center',
            }}>
              <Text style={{ fontSize: 36 }}>{'\uD83D\uDCAB'}</Text>
            </View>
          </Animated.View>

          <Animated.Text
            entering={FadeInDown.delay(200).springify()}
            style={{
              fontFamily: 'Manrope-Bold', fontSize: 32, color: '#1A1A2E',
              textAlign: 'center', marginBottom: 12,
            }}
          >
            Build habits that stick.
          </Animated.Text>

          <Animated.Text
            entering={FadeInDown.delay(300).springify()}
            style={{
              fontFamily: 'Inter', fontSize: 16, color: '#6B7280',
              textAlign: 'center', lineHeight: 24,
            }}
          >
            Pay once. No subscriptions.{'\n'}No account needed.
          </Animated.Text>

          <Animated.View entering={FadeInDown.delay(500).springify()} style={{ marginTop: 48, width: '100%' }}>
            <Pressable
              onPress={() => setStep(1)}
              style={{
                backgroundColor: COLORS.primary,
                paddingVertical: 18,
                borderRadius: 16,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 17, color: '#FFFFFF' }}>
                Get started
              </Text>
            </Pressable>
          </Animated.View>

          {/* Page dots */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 32 }}>
            {[0, 1, 2].map(i => (
              <View key={i} style={{
                width: i === step ? 20 : 8, height: 8, borderRadius: 4,
                backgroundColor: i === step ? COLORS.primary : '#E5E7EB',
              }} />
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Screen 2: Pick habits
  if (step === 1) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <View style={{ paddingHorizontal: 24, paddingTop: 16 }}>
          <Pressable onPress={() => setStep(0)} hitSlop={12} style={{ marginBottom: 16 }}>
            <Ionicons name="arrow-back" size={22} color="#6B7280" />
          </Pressable>
          <Text style={{
            fontFamily: 'Manrope-Bold', fontSize: 28, color: '#1A1A2E', marginBottom: 4,
          }}>
            What do you want to build?
          </Text>
          <Text style={{ fontFamily: 'Inter', fontSize: 15, color: '#6B7280', marginBottom: 20 }}>
            Pick a few to start.
          </Text>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {HABIT_TEMPLATES.map((template, index) => {
              const isSelected = selectedTemplates.has(index);
              return (
                <Pressable
                  key={index}
                  onPress={() => toggleTemplate(index)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: isSelected ? template.color : '#E5E7EB',
                    backgroundColor: isSelected ? template.color + '12' : '#FFFFFF',
                  }}
                >
                  <Text style={{ fontSize: 18 }}>{template.emoji}</Text>
                  <Text style={{
                    fontFamily: 'Inter-Medium', fontSize: 14,
                    color: isSelected ? template.color : '#1A1A2E',
                  }}>
                    {template.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

        </ScrollView>

        {/* Bottom bar */}
        <View style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          paddingHorizontal: 24, paddingBottom: 40, paddingTop: 16,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1, borderTopColor: '#F3F4F6',
        }}>
          <Pressable
            onPress={() => {
              updateSetting('onboardingCompleted', true);
              router.replace('/habit/create');
            }}
            style={{ alignSelf: 'center', marginBottom: 12 }}
          >
            <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: COLORS.primary }}>
              Or create your own
            </Text>
          </Pressable>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ fontFamily: 'Inter', fontSize: 14, color: '#6B7280' }}>
              Selected: {selectedTemplates.size}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[0, 1, 2].map(i => (
                <View key={i} style={{
                  width: i === step ? 20 : 8, height: 8, borderRadius: 4,
                  backgroundColor: i === step ? COLORS.primary : '#E5E7EB',
                }} />
              ))}
            </View>
          </View>
          <Pressable
            onPress={() => setStep(2)}
            disabled={selectedTemplates.size === 0}
            style={{
              backgroundColor: selectedTemplates.size > 0 ? COLORS.primary : '#E5E7EB',
              paddingVertical: 18,
              borderRadius: 16,
              alignItems: 'center',
            }}
          >
            <Text style={{
              fontFamily: 'Manrope-SemiBold', fontSize: 17,
              color: selectedTemplates.size > 0 ? '#FFFFFF' : '#9CA3AF',
            }}>
              Continue
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Screen 3: Reminder
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 16 }}>
        <Pressable onPress={() => setStep(1)} hitSlop={12} style={{ marginBottom: 16 }}>
          <Ionicons name="arrow-back" size={22} color="#6B7280" />
        </Pressable>

        <Text style={{
          fontFamily: 'Manrope-Bold', fontSize: 28, color: '#1A1A2E', marginBottom: 4,
        }}>
          When do you want a reminder?
        </Text>
        <Text style={{ fontFamily: 'Inter', fontSize: 15, color: '#6B7280', marginBottom: 32 }}>
          We'll nudge you at this time each day.
        </Text>

        <View style={{ gap: 10 }}>
          {REMINDER_TIMES.map(time => {
            const isSelected = reminderTime === time;
            const hour = parseInt(time.split(':')[0], 10);
            const label = hour < 12 ? `${hour}:00 AM` : hour === 12 ? '12:00 PM' : `${hour - 12}:00 PM`;
            return (
              <Pressable
                key={time}
                onPress={() => setReminderTime(time)}
                style={{
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  paddingHorizontal: 20, paddingVertical: 16,
                  borderRadius: 14,
                  borderWidth: 2,
                  borderColor: isSelected ? COLORS.primary : '#E5E7EB',
                  backgroundColor: isSelected ? COLORS.primary + '08' : '#FFFFFF',
                }}
              >
                <Text style={{
                  fontFamily: 'Inter-Medium', fontSize: 16,
                  color: isSelected ? COLORS.primary : '#1A1A2E',
                }}>
                  {label}
                </Text>
                {isSelected && (
                  <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
                )}
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => handleFinish(true)}
          style={{ marginTop: 20, alignSelf: 'center' }}
        >
          <Text style={{ fontFamily: 'Inter', fontSize: 14, color: '#6B7280' }}>
            Skip — I'll set this later
          </Text>
        </Pressable>
      </View>

      {/* Bottom bar */}
      <View style={{
        paddingHorizontal: 24, paddingBottom: 40, paddingTop: 16,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1, borderTopColor: '#F3F4F6',
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
          {[0, 1, 2].map(i => (
            <View key={i} style={{
              width: i === step ? 20 : 8, height: 8, borderRadius: 4,
              backgroundColor: i === step ? COLORS.primary : '#E5E7EB',
            }} />
          ))}
        </View>
        <Pressable
          onPress={() => handleFinish(false)}
          disabled={isCreating}
          style={{
            backgroundColor: COLORS.primary,
            paddingVertical: 18,
            borderRadius: 16,
            alignItems: 'center',
            opacity: isCreating ? 0.7 : 1,
          }}
        >
          <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 17, color: '#FFFFFF' }}>
            {isCreating ? 'Setting up...' : 'Start tracking'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
