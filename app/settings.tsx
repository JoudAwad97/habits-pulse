import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Switch, Alert, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useSettingsStore } from '@/stores/settingsStore';
import { useHabitStore } from '@/stores/habitStore';
import { useCompletionStore } from '@/stores/completionStore';
import { exportAndShare } from '@/utils/exportData';
import * as queries from '@/db/queries';
import { seedDemoData } from '@/utils/demoData';
import { triggerHaptic } from '@/utils/haptics';
import { APP_VERSION } from '@/utils/constants';
import * as StoreReview from 'expo-store-review';
import type { ThemeMode } from '@/types';

export default function SettingsScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const settings = useSettingsStore((s) => s.settings);
  const updateSetting = useSettingsStore((s) => s.updateSetting);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const loadCompletions = useCompletionStore((s) => s.loadTodayCompletions);
  const [isExporting, setIsExporting] = useState(false);

  const themeOptions: { label: string; value: ThemeMode; icon: string }[] = [
    { label: 'System', value: 'system', icon: 'phone-portrait-outline' },
    { label: 'Light', value: 'light', icon: 'sunny-outline' },
    { label: 'Dark', value: 'dark', icon: 'moon-outline' },
  ];

  async function handleExport() {
    setIsExporting(true);
    try {
      await exportAndShare();
      await triggerHaptic('success');
    } catch (e) {
      console.error('Export failed:', e);
      Alert.alert('Export Failed', 'Could not export data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }

  function handleResetAll() {
    Alert.alert(
      'Reset All Progress',
      'This will permanently delete ALL habits, completions, and settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you absolutely sure?',
              'All your habit data will be lost forever.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Yes, Reset',
                  style: 'destructive',
                  onPress: async () => {
                    await queries.resetAllData();
                    await Promise.all([loadHabits(), loadCompletions(), loadSettings()]);
                    await triggerHaptic('warning');
                    router.back();
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.background : '#FFFFFF' }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16 }}>
        <View>
          <Text style={{ fontFamily: 'Manrope-Bold', fontSize: 28, color: colors.text }}>Settings</Text>
          <Text style={{ fontFamily: 'Inter', fontSize: 14, color: colors.textSecondary, marginTop: 4 }}>
            Refine your digital ritual.
          </Text>
        </View>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="close" size={24} color={colors.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* PREFERENCES */}
        <SectionHeader label="Preferences" colors={colors} />

        {/* Appearance / Theme Selector */}
        <View style={{ marginBottom: 8 }}>
          <SettingRow
            icon="color-palette-outline"
            label="Appearance"
            sublabel={settings.theme === 'system' ? 'System' : settings.theme === 'light' ? 'Light' : 'Dark'}
            colors={colors}
            isDark={isDark}
          >
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {themeOptions.map((option) => (
                <Pressable
                  key={option.value}
                  onPress={() => updateSetting('theme', option.value)}
                  style={{
                    width: 32, height: 32, borderRadius: 16,
                    backgroundColor: settings.theme === option.value
                      ? colors.primary
                      : (isDark ? colors.surface : '#F3F4F6'),
                    justifyContent: 'center', alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name={option.icon as any}
                    size={15}
                    color={settings.theme === option.value ? '#FFFFFF' : colors.textSecondary}
                  />
                </Pressable>
              ))}
            </View>
          </SettingRow>
        </View>

        {/* Haptic Feedback */}
        <SettingRow
          icon="hand-left-outline"
          label="Haptic Feedback"
          sublabel={settings.hapticFeedback ? 'Enabled' : 'Disabled'}
          colors={colors}
          isDark={isDark}
        >
          <Switch
            value={settings.hapticFeedback}
            onValueChange={(val) => updateSetting('hapticFeedback', val)}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </SettingRow>

        {/* Week Starts On */}
        <SettingRow
          icon="calendar-outline"
          label="Week Starts On"
          sublabel={settings.weekStartsOn === 1 ? 'Monday' : 'Sunday'}
          colors={colors}
          isDark={isDark}
          onPress={() => updateSetting('weekStartsOn', settings.weekStartsOn === 1 ? 0 : 1)}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </SettingRow>

        {/* STREAK FREEZE */}
        <SectionHeader label="Streak Protection" colors={colors} />

        <SettingRow
          icon="snow-outline"
          label="Streak Freeze"
          sublabel={settings.streakFreezeEnabled ? 'Saves streak once/week' : 'Disabled'}
          colors={colors}
          isDark={isDark}
        >
          <Switch
            value={settings.streakFreezeEnabled}
            onValueChange={(val) => updateSetting('streakFreezeEnabled', val)}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </SettingRow>

        {settings.streakFreezeEnabled && (
          <Text style={{
            fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary,
            marginTop: -4, marginBottom: 8, paddingLeft: 50,
          }}>
            Automatically save your streak once per week when you miss a day.
          </Text>
        )}

        {/* DATA & LEGAL */}
        <SectionHeader label="Data & Legal" colors={colors} />

        {/* Data Export */}
        <SettingRow
          icon="download-outline"
          label="Data Export"
          sublabel="JSON format"
          colors={colors}
          isDark={isDark}
          onPress={handleExport}
        >
          {isExporting ? (
            <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.primary }}>Exporting...</Text>
          ) : (
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          )}
        </SettingRow>

        {/* Privacy Policy */}
        <SettingRow
          icon="shield-checkmark-outline"
          label="Privacy Policy"
          sublabel="Terms of service"
          colors={colors}
          isDark={isDark}
          onPress={() => Linking.openURL('https://pulse-habits.app/privacy')}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </SettingRow>

        {/* FEEDBACK */}
        <SectionHeader label="Feedback" colors={colors} />

        {/* Rate App */}
        <SettingRow
          icon="star-outline"
          label="Rate Pulse"
          sublabel="Leave a review on the store"
          colors={colors}
          isDark={isDark}
          onPress={async () => {
            if (await StoreReview.hasAction()) {
              await StoreReview.requestReview();
            } else {
              Alert.alert('Not Available', 'In-app review is not available on this device.');
            }
          }}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </SettingRow>

        {/* Report a Bug */}
        <SettingRow
          icon="bug-outline"
          label="Report a Bug"
          sublabel="Send us an email"
          colors={colors}
          isDark={isDark}
          onPress={() => {
            const subject = encodeURIComponent(`Pulse Bug Report — v${APP_VERSION}`);
            const body = encodeURIComponent(
              `\n\n--- Device Info ---\nApp Version: ${APP_VERSION}\nPlatform: ${Platform.OS} ${Platform.Version}\n`
            );
            Linking.openURL(`mailto:thejoud1997@gmail.com?subject=${subject}&body=${body}`);
          }}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </SettingRow>

        {/* DEVELOPER */}
        <SectionHeader label="Developer" colors={colors} />

        {/* Test Notifications */}
        <SettingRow
          icon="notifications-outline"
          label="Test Notifications"
          sublabel="Preview all milestones & badges"
          colors={colors}
          isDark={isDark}
          onPress={() => router.push('/debug-notifications')}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </SettingRow>

        {/* Demo Data (DEV) */}
        <Pressable
          onPress={() => {
            Alert.alert('Load Demo Data', 'This will reset all data and load 6 demo habits with 45 days of history.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Load Demo',
                onPress: async () => {
                  await queries.resetAllData();
                  await seedDemoData();
                  await Promise.all([loadHabits(), loadCompletions(), loadSettings()]);
                  await triggerHaptic('success');
                  router.back();
                },
              },
            ]);
          }}
          style={{
            alignItems: 'center', marginTop: 32, paddingVertical: 14, borderRadius: 12,
            backgroundColor: isDark ? colors.surface : '#F0EDFF',
          }}
        >
          <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: colors.primary }}>
            Load Demo Data
          </Text>
        </Pressable>

        {/* Reset */}
        <Pressable onPress={handleResetAll} style={{ alignItems: 'center', marginTop: 16 }}>
          <Text style={{ fontFamily: 'Inter-Medium', fontSize: 14, color: '#FF4757' }}>
            Reset All Progress
          </Text>
        </Pressable>

        {/* Version */}
        <View style={{ alignItems: 'center', marginTop: 24 }}>
          <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary }}>
            Version {APP_VERSION}
          </Text>
          <Text style={{ fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary + '80', marginTop: 4 }}>
            Made with care for your wellbeing
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ label, colors }: { label: string; colors: any }) {
  return (
    <Text style={{
      fontFamily: 'Inter', fontSize: 11, color: colors.textSecondary,
      letterSpacing: 1, textTransform: 'uppercase',
      marginTop: 32, marginBottom: 16,
    }}>
      {label}
    </Text>
  );
}

function SettingRow({
  icon, label, sublabel, children, colors, isDark, onPress,
}: {
  icon: string;
  label: string;
  sublabel: string;
  children: React.ReactNode;
  colors: any;
  isDark: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingVertical: 16,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{
          width: 36, height: 36, borderRadius: 10,
          backgroundColor: isDark ? colors.surface : '#F8F9FA',
          justifyContent: 'center', alignItems: 'center',
        }}>
          <Ionicons name={icon as any} size={18} color={colors.primary} />
        </View>
        <View>
          <Text style={{ fontFamily: 'Inter-Medium', fontSize: 15, color: colors.text }}>{label}</Text>
          <Text style={{ fontFamily: 'Inter', fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{sublabel}</Text>
        </View>
      </View>
      {children}
    </Pressable>
  );
}
