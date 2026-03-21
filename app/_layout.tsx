import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { getDatabase } from '@/db/database';
import { runMigrations } from '@/db/migrations';
import { useHabitStore } from '@/stores/habitStore';
import { useCompletionStore } from '@/stores/completionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useTheme } from '@/hooks/useTheme';
import { getTodayString } from '@/utils/dateUtils';
import { incrementSessionCount } from '@/utils/reviewService';
import '../global.css';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const router = useRouter();
  const [dbReady, setDbReady] = useState(false);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const loadCompletions = useCompletionStore((s) => s.loadTodayCompletions);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const isSettingsLoaded = useSettingsStore((s) => s.isLoaded);
  const onboardingCompleted = useSettingsStore((s) => s.settings.onboardingCompleted);

  const [fontsLoaded] = useFonts({
    'Manrope': require('@expo-google-fonts/manrope/400Regular/Manrope_400Regular.ttf'),
    'Manrope-Medium': require('@expo-google-fonts/manrope/500Medium/Manrope_500Medium.ttf'),
    'Manrope-SemiBold': require('@expo-google-fonts/manrope/600SemiBold/Manrope_600SemiBold.ttf'),
    'Manrope-Bold': require('@expo-google-fonts/manrope/700Bold/Manrope_700Bold.ttf'),
    'Inter': require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
    'Inter-Medium': require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
    'Inter-SemiBold': require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
  });

  useEffect(() => {
    async function init() {
      try {
        const db = await getDatabase();
        await runMigrations(db);
        setDbReady(true);
        await Promise.all([loadHabits(), loadCompletions(), loadSettings()]);
        await incrementSessionCount();
      } catch (e) {
        console.error('Failed to initialize:', e);
      }
    }
    init();
  }, []);

  // Midnight rollover: refresh data when day changes or app comes back to foreground
  const lastDateRef = useRef(getTodayString());
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        const currentDate = getTodayString();
        if (currentDate !== lastDateRef.current) {
          lastDateRef.current = currentDate;
          loadHabits();
          loadCompletions();
        }
      }
    });
    return () => subscription.remove();
  }, [loadHabits, loadCompletions]);

  useEffect(() => {
    if (fontsLoaded && isSettingsLoaded && dbReady) {
      SplashScreen.hideAsync();
      if (!onboardingCompleted) {
        router.replace('/onboarding');
      }
    }
  }, [fontsLoaded, isSettingsLoaded, dbReady, onboardingCompleted]);

  if (!fontsLoaded || !isSettingsLoaded || !dbReady) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const { isDark } = useTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="habit/create"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen
          name="habit/[id]"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen
          name="calendar/[date]"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="habit/share"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen
          name="settings"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="onboarding"
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="year-review"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen
          name="month-review"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen
          name="debug-notifications"
          options={{ presentation: 'modal', headerShown: false }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}
