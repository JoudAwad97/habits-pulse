import * as queries from '@/db/queries';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export interface ExportData {
  appName: string;
  exportVersion: number;
  exportDate: string;
  habits: {
    id: string;
    name: string;
    emoji: string;
    color: string;
    frequency: string;
    targetDays: number[] | null;
    targetCount: number;
    createdAt: string;
    completions: { date: string; status: string }[];
  }[];
  settings: Record<string, any>;
}

export async function generateExportData(): Promise<ExportData> {
  const habits = await queries.getAllHabits(true);
  const exportHabits = [];

  for (const habit of habits) {
    const completions = await queries.getCompletionsForHabitAll(habit.id);
    exportHabits.push({
      id: habit.id,
      name: habit.name,
      emoji: habit.emoji,
      color: habit.color,
      frequency: habit.frequency,
      targetDays: habit.targetDays,
      targetCount: habit.targetCount,
      createdAt: habit.createdAt,
      completions: completions.map(c => ({
        date: c.completedAt,
        status: c.status,
      })),
    });
  }

  // Gather settings
  const settingKeys = ['theme', 'hapticFeedback', 'weekStartsOn', 'showCompletedHabits'];
  const settings: Record<string, any> = {};
  for (const key of settingKeys) {
    const val = await queries.getSetting(key);
    if (val !== null) {
      try { settings[key] = JSON.parse(val); } catch { settings[key] = val; }
    }
  }

  return {
    appName: 'Habits Pulse',
    exportVersion: 1,
    exportDate: new Date().toISOString(),
    habits: exportHabits,
    settings,
  };
}

export function exportToJSON(data: ExportData): string {
  return JSON.stringify(data, null, 2);
}

export async function exportAndShare(): Promise<void> {
  const data = await generateExportData();
  const json = exportToJSON(data);

  const file = new File(Paths.document, 'pulse-export.json');
  file.write(json);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Export Pulse Data',
      UTI: 'public.json',
    });
  }
}
