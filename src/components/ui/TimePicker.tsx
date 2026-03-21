import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { triggerHaptic } from '@/utils/haptics';

interface TimePickerProps {
  value: string; // "HH:mm" 24h format
  onChange: (time: string) => void;
}

function parse24(time: string): { hour: number; minute: number } {
  const [h, m] = time.split(':').map(Number);
  return { hour: h, minute: m };
}

function to12(hour24: number): { hour12: number; isAM: boolean } {
  const isAM = hour24 < 12;
  const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
  return { hour12, isAM };
}

function to24(hour12: number, isAM: boolean): number {
  if (isAM) return hour12 === 12 ? 0 : hour12;
  return hour12 === 12 ? 12 : hour12 + 12;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Returns an icon name and label based on time of day */
function getTimeOfDay(hour24: number): { icon: string; label: string } {
  if (hour24 >= 5 && hour24 < 12) return { icon: 'sunny-outline', label: 'Morning' };
  if (hour24 >= 12 && hour24 < 17) return { icon: 'partly-sunny-outline', label: 'Afternoon' };
  if (hour24 >= 17 && hour24 < 21) return { icon: 'moon-outline', label: 'Evening' };
  return { icon: 'cloudy-night-outline', label: 'Night' };
}

export function TimePicker({ value, onChange }: TimePickerProps) {
  const { isDark, colors } = useTheme();
  const parsed = parse24(value);
  const { hour12, isAM } = to12(parsed.hour);
  const [hour, setHour] = useState(hour12);
  const [minute, setMinute] = useState(parsed.minute);
  const [am, setAm] = useState(isAM);

  useEffect(() => {
    const p = parse24(value);
    const c = to12(p.hour);
    setHour(c.hour12);
    setMinute(p.minute);
    setAm(c.isAM);
  }, [value]);

  function emit(h: number, m: number, a: boolean) {
    const h24 = to24(h, a);
    onChange(`${pad(h24)}:${pad(m)}`);
  }

  function incHour() {
    const next = hour === 12 ? 1 : hour + 1;
    setHour(next);
    triggerHaptic('light');
    emit(next, minute, am);
  }
  function decHour() {
    const next = hour === 1 ? 12 : hour - 1;
    setHour(next);
    triggerHaptic('light');
    emit(next, minute, am);
  }
  function incMinute() {
    const next = minute >= 55 ? 0 : minute + 5;
    setMinute(next);
    triggerHaptic('light');
    emit(hour, next, am);
  }
  function decMinute() {
    const next = minute <= 0 ? 55 : minute - 5;
    setMinute(next);
    triggerHaptic('light');
    emit(hour, next, am);
  }
  function toggleAmPm() {
    const next = !am;
    setAm(next);
    triggerHaptic('light');
    emit(hour, minute, next);
  }

  const btnBg = isDark ? colors.surfaceContainer : '#F3F4F6';
  const valueBg = isDark ? colors.surface : '#FFFFFF';
  const hour24 = to24(hour, am);
  const { icon, label } = getTimeOfDay(hour24);

  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      {/* Time of day indicator */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: isDark ? colors.surfaceContainer : colors.primary + '10',
        paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
      }}>
        <Ionicons name={icon as any} size={18} color={colors.primary} />
        <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: colors.primary }}>
          {label}
        </Text>
      </View>

      {/* Picker row */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        {/* Hour */}
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Pressable onPress={incHour} hitSlop={8} style={{
            width: 48, height: 34, borderRadius: 10, backgroundColor: btnBg,
            justifyContent: 'center', alignItems: 'center',
          }}>
            <Ionicons name="chevron-up" size={18} color={colors.textSecondary} />
          </Pressable>
          <View style={{
            width: 60, height: 52, borderRadius: 14, backgroundColor: valueBg,
            justifyContent: 'center', alignItems: 'center',
            borderWidth: 1.5, borderColor: colors.primary + '40',
          }}>
            <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 24, color: colors.text }}>
              {pad(hour)}
            </Text>
          </View>
          <Pressable onPress={decHour} hitSlop={8} style={{
            width: 48, height: 34, borderRadius: 10, backgroundColor: btnBg,
            justifyContent: 'center', alignItems: 'center',
          }}>
            <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
          </Pressable>
        </View>

        {/* Colon */}
        <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 26, color: colors.textSecondary, marginTop: -2 }}>:</Text>

        {/* Minute */}
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Pressable onPress={incMinute} hitSlop={8} style={{
            width: 48, height: 34, borderRadius: 10, backgroundColor: btnBg,
            justifyContent: 'center', alignItems: 'center',
          }}>
            <Ionicons name="chevron-up" size={18} color={colors.textSecondary} />
          </Pressable>
          <View style={{
            width: 60, height: 52, borderRadius: 14, backgroundColor: valueBg,
            justifyContent: 'center', alignItems: 'center',
            borderWidth: 1.5, borderColor: colors.primary + '40',
          }}>
            <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 24, color: colors.text }}>
              {pad(minute)}
            </Text>
          </View>
          <Pressable onPress={decMinute} hitSlop={8} style={{
            width: 48, height: 34, borderRadius: 10, backgroundColor: btnBg,
            justifyContent: 'center', alignItems: 'center',
          }}>
            <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
          </Pressable>
        </View>

        {/* AM/PM */}
        <Pressable onPress={toggleAmPm} style={{
          marginLeft: 8, borderRadius: 14, overflow: 'hidden',
          borderWidth: 1.5, borderColor: colors.primary + '40',
        }}>
          <View style={{
            width: 52, height: 52,
            justifyContent: 'center', alignItems: 'center',
            backgroundColor: am ? colors.primary : valueBg,
          }}>
            <Text style={{
              fontFamily: 'Inter-SemiBold', fontSize: 14,
              color: am ? '#FFFFFF' : colors.textSecondary,
            }}>AM</Text>
          </View>
          <View style={{
            width: 52, height: 52,
            justifyContent: 'center', alignItems: 'center',
            backgroundColor: !am ? colors.primary : valueBg,
          }}>
            <Text style={{
              fontFamily: 'Inter-SemiBold', fontSize: 14,
              color: !am ? '#FFFFFF' : colors.textSecondary,
            }}>PM</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}
