import { create } from 'zustand';
import type { AppSettings, ThemeMode } from '@/types';
import { DEFAULT_SETTINGS } from '@/types';
import * as queries from '@/db/queries';

interface SettingsStore {
  settings: AppSettings;
  isLoaded: boolean;

  loadSettings: () => Promise<void>;
  updateSetting: <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoaded: false,

  loadSettings: async () => {
    const stored: Partial<AppSettings> = {};
    for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof AppSettings)[]) {
      const value = await queries.getSetting(key);
      if (value !== null) {
        try {
          (stored as any)[key] = JSON.parse(value);
        } catch {
          (stored as any)[key] = value;
        }
      }
    }
    set({
      settings: { ...DEFAULT_SETTINGS, ...stored },
      isLoaded: true,
    });
  },

  updateSetting: async (key, value) => {
    await queries.setSetting(key, JSON.stringify(value));
    set((state) => ({
      settings: { ...state.settings, [key]: value },
    }));
  },
}));
