import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useHabitStore } from '@/stores/habitStore';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { IconPicker } from '@/components/ui/IconPicker';
import { FrequencyPicker } from '@/components/habits/FrequencyPicker';
import { Button } from '@/components/ui/Button';
import { triggerHaptic } from '@/utils/haptics';
import { MAX_HABIT_NAME_LENGTH } from '@/utils/constants';
import type { HabitColor, HabitFrequency } from '@/types';

export default function CreateHabitScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const createHabit = useHabitStore((s) => s.createHabit);

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('\u{2B50}');
  const [color, setColor] = useState<HabitColor>('#6C5CE7');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [targetDays, setTargetDays] = useState<number[] | null>(null);
  const [targetCount, setTargetCount] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  const canSave = name.trim().length > 0;
  const isDirty = name.trim().length > 0 || emoji !== '\u{2B50}' || color !== '#6C5CE7' || frequency !== 'daily';

  function handleCancel() {
    if (isDirty) {
      Alert.alert('Discard changes?', 'You have unsaved changes.', [
        { text: 'Keep Editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => router.back() },
      ]);
    } else {
      router.back();
    }
  }

  async function handleSave() {
    if (!canSave || isSaving) return;
    setIsSaving(true);
    try {
      await createHabit({
        name: name.trim(),
        emoji,
        color,
        frequency,
        targetDays,
        targetCount,
      });
      await triggerHaptic('success');
      router.back();
    } catch (e) {
      console.error('Failed to create habit:', e);
      await triggerHaptic('error');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16 }}>
          <Pressable onPress={handleCancel} hitSlop={12}>
            <Text style={{ fontFamily: 'Inter', fontSize: 16, color: colors.textSecondary }}>Cancel</Text>
          </Pressable>
          <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 18, color: colors.text }}>New Habit</Text>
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
          {/* Name Input */}
          <View style={{ marginTop: 16 }}>
            <Text style={{ fontFamily: 'Inter', fontSize: 14, color: colors.textSecondary, marginBottom: 12 }}>
              What do you want to start doing?
            </Text>
            <TextInput
              value={name}
              onChangeText={(text) => setName(text.slice(0, MAX_HABIT_NAME_LENGTH))}
              placeholder="Drink more water, Read daily..."
              placeholderTextColor={colors.textSecondary}
              style={{
                fontFamily: 'Inter',
                fontSize: 18,
                color: colors.text,
                borderBottomWidth: 2,
                borderBottomColor: name ? colors.primary : (isDark ? colors.border : '#E5E7EB'),
                paddingBottom: 12,
              }}
              autoFocus
            />
          </View>

          {/* Icon Picker */}
          <View style={{ marginTop: 32 }}>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text, marginBottom: 16 }}>
              Pick an icon
            </Text>
            <IconPicker selectedEmoji={emoji} onEmojiChange={setEmoji} />
          </View>

          {/* Color Picker */}
          <View style={{ marginTop: 32 }}>
            <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text, marginBottom: 16 }}>
              Theme color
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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
