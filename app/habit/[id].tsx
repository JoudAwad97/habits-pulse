import { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, Alert, KeyboardAvoidingView, Platform, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useHabitStore } from '@/stores/habitStore';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { IconPicker } from '@/components/ui/IconPicker';
import { FrequencyPicker } from '@/components/habits/FrequencyPicker';
import { Button } from '@/components/ui/Button';
import { triggerHaptic } from '@/utils/haptics';
import { MAX_HABIT_NAME_LENGTH } from '@/utils/constants';
import { getPermissionStatus } from '@/hooks/useNotifications';
import { Ionicons } from '@expo/vector-icons';
import type { HabitColor, HabitFrequency } from '@/types';

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}

export default function EditHabitScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isDark, colors } = useTheme();
  const habits = useHabitStore((s) => s.habits);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);

  const habit = habits.find((h) => h.id === id);

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('\u{2B50}');
  const [color, setColor] = useState<HabitColor>('#6C5CE7');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [targetDays, setTargetDays] = useState<number[] | null>(null);
  const [targetCount, setTargetCount] = useState(1);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [notifPermission, setNotifPermission] = useState<string>('undetermined');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getPermissionStatus().then(setNotifPermission);
  }, []);

  useEffect(() => {
    if (habit) {
      setName(habit.name);
      setEmoji(habit.emoji);
      setColor(habit.color);
      setFrequency(habit.frequency);
      setTargetDays(habit.targetDays);
      setTargetCount(habit.targetCount);
      setReminderEnabled(habit.reminderEnabled);
      setReminderTime(habit.reminderTime ?? '09:00');
    }
  }, [habit]);

  if (!habit) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontFamily: 'Inter', color: colors.textSecondary }}>Habit not found</Text>
      </SafeAreaView>
    );
  }

  const canSave = name.trim().length > 0;

  async function handleSave() {
    if (!canSave || isSaving) return;
    setIsSaving(true);
    try {
      await updateHabit({
        id: id!,
        name: name.trim(),
        emoji,
        color,
        frequency,
        targetDays,
        targetCount,
        reminderEnabled,
        reminderTime: reminderEnabled ? reminderTime : null,
      });
      await triggerHaptic('success');
      router.back();
    } catch (e) {
      console.error('Failed to update habit:', e);
      await triggerHaptic('error');
    } finally {
      setIsSaving(false);
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${name}"? This will remove all history.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteHabit(id!);
            await triggerHaptic('warning');
            router.back();
          },
        },
      ]
    );
  }

  function handleArchive() {
    updateHabit({ id: id!, isArchived: true });
    triggerHaptic('light');
    router.back();
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16 }}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text style={{ fontFamily: 'Inter', fontSize: 16, color: colors.textSecondary }}>Cancel</Text>
          </Pressable>
          <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text }}>Edit Habit</Text>
          <Button
            title="Save"
            onPress={handleSave}
            variant="primary"
            size="sm"
            disabled={!canSave}
            loading={isSaving}
          />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Emoji Display */}
          <View style={{ alignItems: 'center', marginTop: 16, marginBottom: 24 }}>
            <View style={{
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: isDark ? colors.surfaceContainer : colors.surfaceContainer,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ fontSize: 36 }}>{emoji}</Text>
            </View>
          </View>

          {/* Icon Picker */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text, marginBottom: 16 }}>
              Pick an icon
            </Text>
            <IconPicker selectedEmoji={emoji} onEmojiChange={setEmoji} />
          </View>

          {/* Name Input */}
          <View>
            <Text style={{ fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
              Habit Name
            </Text>
            <TextInput
              value={name}
              onChangeText={(text) => setName(text.slice(0, MAX_HABIT_NAME_LENGTH))}
              style={{
                fontFamily: 'Manrope-SemiBold',
                fontSize: 22,
                color: colors.text,
                borderBottomWidth: 2,
                borderBottomColor: isDark ? colors.border : '#E5E7EB',
                paddingBottom: 12,
              }}
            />
          </View>

          {/* Color Picker */}
          <View style={{ marginTop: 32 }}>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text, marginBottom: 16 }}>
              Choose Color
            </Text>
            <ColorPicker selectedColor={color} onColorChange={setColor} />
          </View>

          {/* Frequency */}
          <View style={{ marginTop: 32 }}>
            <FrequencyPicker
              frequency={frequency}
              targetDays={targetDays}
              targetCount={targetCount}
              onFrequencyChange={setFrequency}
              onTargetDaysChange={setTargetDays}
              onTargetCountChange={setTargetCount}
            />
          </View>

          {/* Reminder */}
          <View style={{ marginTop: 32 }}>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text, marginBottom: 16 }}>
              Reminder
            </Text>

            {notifPermission === 'denied' ? (
              <View style={{
                padding: 20, borderRadius: 16,
                backgroundColor: isDark ? '#2D1A1A' : '#FEF2F2',
                alignItems: 'center', gap: 8,
              }}>
                <Ionicons name="notifications-off-outline" size={28} color="#FF4757" />
                <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: '#FF4757', textAlign: 'center' }}>
                  Notifications are disabled
                </Text>
                <Text style={{ fontFamily: 'Inter', fontSize: 12, color: isDark ? '#9CA3AF' : '#6B7280', textAlign: 'center' }}>
                  Enable them in your device settings to get reminders
                </Text>
              </View>
            ) : (
              <View style={{
                borderRadius: 16, overflow: 'hidden',
                backgroundColor: isDark ? colors.surface : '#F8F9FA',
              }}>
                {/* Toggle row */}
                <Pressable
                  onPress={() => setReminderEnabled(!reminderEnabled)}
                  style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    padding: 16,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={{
                      width: 36, height: 36, borderRadius: 10,
                      backgroundColor: reminderEnabled ? colors.primary + '20' : (isDark ? colors.surfaceContainer : '#EEEEF0'),
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      <Ionicons
                        name={reminderEnabled ? 'notifications' : 'notifications-outline'}
                        size={18}
                        color={reminderEnabled ? colors.primary : colors.textSecondary}
                      />
                    </View>
                    <View>
                      <Text style={{ fontFamily: 'Inter-Medium', fontSize: 15, color: colors.text }}>
                        Daily Reminder
                      </Text>
                      <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary, marginTop: 1 }}>
                        {reminderEnabled ? `Every day at ${formatTime(reminderTime)}` : 'Off'}
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={reminderEnabled}
                    onValueChange={setReminderEnabled}
                    trackColor={{ false: isDark ? '#3A3A3C' : '#D1D5DB', true: colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </Pressable>

                {/* Time picker */}
                {reminderEnabled && (
                  <View style={{
                    borderTopWidth: 1,
                    borderTopColor: isDark ? colors.border : '#E5E7EB',
                    padding: 16,
                  }}>
                    <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary, marginBottom: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                      Reminder Time
                    </Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {[
                        { time: '07:00', label: '7:00 AM', icon: 'sunny-outline' },
                        { time: '08:00', label: '8:00 AM', icon: 'sunny-outline' },
                        { time: '09:00', label: '9:00 AM', icon: 'sunny-outline' },
                        { time: '12:00', label: '12:00 PM', icon: 'partly-sunny-outline' },
                        { time: '18:00', label: '6:00 PM', icon: 'moon-outline' },
                        { time: '21:00', label: '9:00 PM', icon: 'moon-outline' },
                      ].map(({ time, label, icon }) => {
                        const isSelected = reminderTime === time;
                        return (
                          <Pressable
                            key={time}
                            onPress={() => { setReminderTime(time); triggerHaptic('light'); }}
                            style={{
                              flexDirection: 'row', alignItems: 'center', gap: 6,
                              paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
                              backgroundColor: isSelected ? colors.primary : (isDark ? colors.surfaceContainer : '#EEEEF0'),
                            }}
                          >
                            <Ionicons
                              name={icon as any}
                              size={14}
                              color={isSelected ? '#FFFFFF' : colors.textSecondary}
                            />
                            <Text style={{
                              fontFamily: isSelected ? 'Inter-Medium' : 'Inter', fontSize: 13,
                              color: isSelected ? '#FFFFFF' : colors.text,
                            }}>
                              {label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Share Streak */}
          {habit.streak.current > 0 && (
            <Pressable
              onPress={() => router.push({
                pathname: '/habit/share',
                params: { habitId: id },
              })}
              style={{
                marginTop: 32,
                paddingVertical: 14,
                borderRadius: 12,
                backgroundColor: isDark ? colors.surfaceContainer : '#F5F2FF',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Ionicons name="share-outline" size={18} color={colors.primary} />
              <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: colors.primary }}>
                Share streak ({habit.streak.current} days)
              </Text>
            </Pressable>
          )}

          {/* Archive & Delete */}
          <View style={{ marginTop: 40, flexDirection: 'row', gap: 12 }}>
            <Pressable
              onPress={handleArchive}
              style={{
                flex: 1, paddingVertical: 14, borderRadius: 12,
                backgroundColor: isDark ? colors.surface : colors.surface,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: colors.textSecondary }}>
                Archive
              </Text>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={{
                flex: 1, paddingVertical: 14, borderRadius: 12,
                backgroundColor: isDark ? '#2D1A1A' : '#FEF2F2',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: '#FF4757' }}>
                Delete
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
