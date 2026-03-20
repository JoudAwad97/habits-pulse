import { useColorScheme } from 'react-native';
import { useSettingsStore } from '@/stores/settingsStore';
import { COLORS } from '@/utils/constants';

export function useTheme() {
  const systemScheme = useColorScheme();
  const themeSetting = useSettingsStore((s) => s.settings.theme);

  const isDark =
    themeSetting === 'dark' ||
    (themeSetting === 'system' && systemScheme === 'dark');

  const colors = isDark ? COLORS.dark : COLORS.light;

  return {
    isDark,
    colors: {
      ...colors,
      primary: COLORS.primary,
      primaryDark: COLORS.primaryDark,
      success: COLORS.success,
      successContainer: COLORS.successContainer,
      warning: COLORS.warning,
      danger: COLORS.danger,
    },
  };
}
