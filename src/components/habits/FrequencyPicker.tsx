import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { triggerHaptic } from '@/utils/haptics';
import { DAY_NAMES_SHORT } from '@/utils/constants';
import type { HabitFrequency } from '@/types';

interface FrequencyPickerProps {
  frequency: HabitFrequency;
  targetDays: number[] | null;
  targetCount: number;
  onFrequencyChange: (frequency: HabitFrequency) => void;
  onTargetDaysChange: (days: number[] | null) => void;
  onTargetCountChange: (count: number) => void;
}

const FREQUENCY_OPTIONS: { label: string; value: HabitFrequency }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Specific Days', value: 'specific_days' },
  { label: 'X/week', value: 'times_per_week' },
];

export function FrequencyPicker({
  frequency, targetDays, targetCount,
  onFrequencyChange, onTargetDaysChange, onTargetCountChange,
}: FrequencyPickerProps) {
  const { isDark, colors } = useTheme();

  function handleFrequencyChange(f: HabitFrequency) {
    triggerHaptic('light');
    onFrequencyChange(f);
    if (f === 'daily') {
      onTargetDaysChange(null);
    } else if (f === 'specific_days' && !targetDays) {
      onTargetDaysChange([1, 2, 3, 4, 5]); // Mon-Fri default
    }
  }

  function toggleDay(dayIndex: number) {
    triggerHaptic('light');
    const current = targetDays ?? [];
    if (current.includes(dayIndex)) {
      const next = current.filter(d => d !== dayIndex);
      onTargetDaysChange(next.length > 0 ? next : [dayIndex]); // Prevent empty
    } else {
      onTargetDaysChange([...current, dayIndex].sort());
    }
  }

  return (
    <View>
      <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 16, color: colors.text, marginBottom: 16 }}>
        Frequency
      </Text>

      {/* Frequency Tabs */}
      <View style={{
        flexDirection: 'row', gap: 4,
        padding: 4, borderRadius: 12,
        backgroundColor: isDark ? colors.surface : colors.surface,
      }}>
        {FREQUENCY_OPTIONS.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => handleFrequencyChange(option.value)}
            style={{
              flex: 1, paddingVertical: 10, borderRadius: 8,
              backgroundColor: frequency === option.value
                ? (isDark ? colors.surfaceContainer : '#FFFFFF')
                : 'transparent',
              alignItems: 'center',
            }}
          >
            <Text style={{
              fontFamily: 'Inter-Medium', fontSize: 13,
              color: frequency === option.value ? colors.text : colors.textSecondary,
            }}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Day Selector */}
      {frequency === 'specific_days' && (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, justifyContent: 'center' }}>
          {DAY_NAMES_SHORT.map((dayName, index) => {
            const isSelected = targetDays?.includes(index) ?? false;
            return (
              <Pressable
                key={dayName}
                onPress={() => toggleDay(index)}
                style={{
                  width: 40, height: 40, borderRadius: 20,
                  backgroundColor: isSelected ? colors.primary : (isDark ? colors.surface : colors.surface),
                  justifyContent: 'center', alignItems: 'center',
                }}
              >
                <Text style={{
                  fontFamily: 'Inter-Medium', fontSize: 12,
                  color: isSelected ? '#FFFFFF' : colors.textSecondary,
                }}>
                  {dayName.charAt(0)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Weekly Target */}
      {frequency === 'times_per_week' && (
        <View style={{ marginTop: 16, padding: 20, borderRadius: 16, backgroundColor: isDark ? colors.surface : colors.surface }}>
          <Text style={{ fontFamily: 'Manrope-SemiBold', fontSize: 14, color: colors.text, marginBottom: 12 }}>
            Weekly Target
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <Pressable
              onPress={() => {
                if (targetCount > 1) {
                  triggerHaptic('light');
                  onTargetCountChange(targetCount - 1);
                }
              }}
              style={{
                width: 40, height: 40, borderRadius: 20,
                backgroundColor: isDark ? colors.surfaceContainer : '#F0F0F0',
                justifyContent: 'center', alignItems: 'center',
              }}
            >
              <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 20, color: colors.primary }}>-</Text>
            </Pressable>

            <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 32, color: colors.text, minWidth: 40, textAlign: 'center' }}>
              {targetCount}
            </Text>

            <Pressable
              onPress={() => {
                if (targetCount < 7) {
                  triggerHaptic('light');
                  onTargetCountChange(targetCount + 1);
                }
              }}
              style={{
                width: 40, height: 40, borderRadius: 20,
                backgroundColor: isDark ? colors.surfaceContainer : '#F0F0F0',
                justifyContent: 'center', alignItems: 'center',
              }}
            >
              <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 20, color: colors.primary }}>+</Text>
            </Pressable>
          </View>
          <Text style={{ fontFamily: 'Inter', fontSize: 13, color: colors.textSecondary, textAlign: 'center', marginTop: 8 }}>
            times per week
          </Text>
        </View>
      )}
    </View>
  );
}
