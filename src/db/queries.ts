import { getDatabase } from './database';
import { randomUUID } from 'expo-crypto';
import type {
  Habit, CreateHabitInput, UpdateHabitInput,
  Completion, CompletionStatus
} from '@/types';
import type { MilestoneAchieved, BadgeEarned } from '@/utils/milestones';

// --- Habit queries ---

export async function getAllHabits(includeArchived = false): Promise<Habit[]> {
  const db = await getDatabase();
  const query = includeArchived
    ? 'SELECT * FROM habits ORDER BY sort_order ASC'
    : 'SELECT * FROM habits WHERE is_archived = 0 ORDER BY sort_order ASC';
  const rows = await db.getAllAsync<any>(query);
  return rows.map(mapRowToHabit);
}

export async function getHabitById(id: string): Promise<Habit | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>(
    'SELECT * FROM habits WHERE id = ?', id
  );
  return row ? mapRowToHabit(row) : null;
}

export async function createHabit(input: CreateHabitInput): Promise<Habit> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const id = randomUUID();

  const maxOrder = await db.getFirstAsync<{ max_order: number | null }>(
    'SELECT MAX(sort_order) as max_order FROM habits'
  );
  const sortOrder = (maxOrder?.max_order ?? -1) + 1;

  await db.runAsync(
    `INSERT INTO habits (id, name, emoji, color, frequency, target_days, target_count, sort_order, is_archived, reminder_enabled, reminder_time, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, NULL, ?, ?)`,
    id, input.name, input.emoji, input.color, input.frequency,
    input.targetDays ? JSON.stringify(input.targetDays) : null,
    input.targetCount, sortOrder, now, now
  );

  return (await getHabitById(id))!;
}

export async function updateHabit(input: UpdateHabitInput): Promise<Habit> {
  const db = await getDatabase();
  const existing = await getHabitById(input.id);
  if (!existing) throw new Error(`Habit ${input.id} not found`);

  const updated = {
    ...existing,
    ...input,
    updatedAt: new Date().toISOString(),
  };

  await db.runAsync(
    `UPDATE habits SET name=?, emoji=?, color=?, frequency=?, target_days=?,
     target_count=?, sort_order=?, is_archived=?, reminder_enabled=?, reminder_time=?, updated_at=? WHERE id=?`,
    updated.name, updated.emoji, updated.color, updated.frequency,
    updated.targetDays ? JSON.stringify(updated.targetDays) : null,
    updated.targetCount, updated.sortOrder, updated.isArchived ? 1 : 0,
    updated.reminderEnabled ? 1 : 0, updated.reminderTime ?? null,
    updated.updatedAt, updated.id
  );

  return (await getHabitById(input.id))!;
}

export async function deleteHabit(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM habits WHERE id = ?', id);
}

export async function reorderHabits(orderedIds: string[]): Promise<void> {
  const db = await getDatabase();
  for (let i = 0; i < orderedIds.length; i++) {
    await db.runAsync(
      'UPDATE habits SET sort_order = ?, updated_at = ? WHERE id = ?',
      i, new Date().toISOString(), orderedIds[i]
    );
  }
}

// --- Completion queries ---

export async function getCompletionsForDate(date: string): Promise<Completion[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM completions WHERE completed_at = ?', date
  );
  return rows.map(mapRowToCompletion);
}

export async function getCompletionsForHabit(
  habitId: string,
  startDate: string,
  endDate: string
): Promise<Completion[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM completions
     WHERE habit_id = ? AND completed_at >= ? AND completed_at <= ?
     ORDER BY completed_at DESC`,
    habitId, startDate, endDate
  );
  return rows.map(mapRowToCompletion);
}

export async function getCompletionsForHabitAll(habitId: string): Promise<Completion[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM completions WHERE habit_id = ? ORDER BY completed_at DESC',
    habitId
  );
  return rows.map(mapRowToCompletion);
}

export async function toggleCompletion(
  habitId: string,
  date: string,
  status: CompletionStatus = 'done'
): Promise<{ action: 'created' | 'deleted'; completion?: Completion }> {
  const db = await getDatabase();

  const existing = await db.getFirstAsync<any>(
    'SELECT * FROM completions WHERE habit_id = ? AND completed_at = ?',
    habitId, date
  );

  if (existing) {
    await db.runAsync('DELETE FROM completions WHERE id = ?', existing.id);
    return { action: 'deleted' };
  } else {
    const id = randomUUID();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO completions (id, habit_id, completed_at, status, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      id, habitId, date, status, now
    );
    const completion = await db.getFirstAsync<any>(
      'SELECT * FROM completions WHERE id = ?', id
    );
    return { action: 'created', completion: mapRowToCompletion(completion!) };
  }
}

export async function skipHabit(habitId: string, date: string): Promise<Completion> {
  const db = await getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT OR REPLACE INTO completions (id, habit_id, completed_at, status, created_at)
     VALUES (?, ?, ?, 'skipped', ?)`,
    id, habitId, date, now
  );

  const row = await db.getFirstAsync<any>(
    'SELECT * FROM completions WHERE habit_id = ? AND completed_at = ?',
    habitId, date
  );
  return mapRowToCompletion(row!);
}

export async function getCompletionsForDateRange(
  startDate: string,
  endDate: string,
): Promise<Completion[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM completions
     WHERE completed_at >= ? AND completed_at <= ?
     ORDER BY completed_at ASC`,
    startDate, endDate,
  );
  return rows.map(mapRowToCompletion);
}

// --- Settings queries ---

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?', key
  );
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    key, value
  );
}

export async function resetAllData(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM completions;
    DELETE FROM milestones_achieved;
    DELETE FROM badges_earned;
    DELETE FROM streak_freezes;
    DELETE FROM habits;
    DELETE FROM settings;
  `);
}

// --- Milestone queries ---

export async function getMilestonesForHabit(habitId: string): Promise<MilestoneAchieved[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM milestones_achieved WHERE habit_id = ? ORDER BY milestone ASC',
    habitId
  );
  return rows.map(mapRowToMilestone);
}

export async function hasMilestoneBeenAchieved(habitId: string, milestone: number): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>(
    'SELECT id FROM milestones_achieved WHERE habit_id = ? AND milestone = ?',
    habitId, milestone
  );
  return !!row;
}

export async function recordMilestone(habitId: string, milestone: number): Promise<MilestoneAchieved> {
  const db = await getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT OR IGNORE INTO milestones_achieved (id, habit_id, milestone, achieved_at, shared)
     VALUES (?, ?, ?, ?, 0)`,
    id, habitId, milestone, now
  );
  const row = await db.getFirstAsync<any>(
    'SELECT * FROM milestones_achieved WHERE habit_id = ? AND milestone = ?',
    habitId, milestone
  );
  return mapRowToMilestone(row!);
}

export async function markMilestoneShared(habitId: string, milestone: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE milestones_achieved SET shared = 1 WHERE habit_id = ? AND milestone = ?',
    habitId, milestone
  );
}

// --- Badge queries ---

export async function getAllBadgesEarned(): Promise<BadgeEarned[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM badges_earned ORDER BY earned_at ASC'
  );
  return rows.map(mapRowToBadge);
}

export async function hasBadgeBeenEarned(badgeId: string): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>(
    'SELECT id FROM badges_earned WHERE badge_id = ?',
    badgeId
  );
  return !!row;
}

export async function recordBadge(badgeId: string, habitId: string | null): Promise<BadgeEarned> {
  const db = await getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT OR IGNORE INTO badges_earned (id, badge_id, habit_id, earned_at)
     VALUES (?, ?, ?, ?)`,
    id, badgeId, habitId, now
  );
  const row = await db.getFirstAsync<any>(
    'SELECT * FROM badges_earned WHERE badge_id = ?',
    badgeId
  );
  return mapRowToBadge(row!);
}

export async function getTotalCompletionsCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM completions WHERE status = 'done'"
  );
  return row?.cnt ?? 0;
}

export async function getActiveHabitsCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM habits WHERE is_archived = 0'
  );
  return row?.cnt ?? 0;
}

// --- Streak freeze queries ---

export interface StreakFreeze {
  id: string;
  habitId: string;
  frozenDate: string;
  weekStart: string;
  createdAt: string;
}

export async function getFrozenDatesForHabit(habitId: string): Promise<string[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ frozen_date: string }>(
    'SELECT frozen_date FROM streak_freezes WHERE habit_id = ? ORDER BY frozen_date ASC',
    habitId
  );
  return rows.map(r => r.frozen_date);
}

export async function hasFreezeBeenUsedThisWeek(
  habitId: string,
  weekStart: string
): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>(
    'SELECT id FROM streak_freezes WHERE habit_id = ? AND week_start = ?',
    habitId, weekStart
  );
  return !!row;
}

export async function applyStreakFreeze(
  habitId: string,
  frozenDate: string,
  weekStart: string
): Promise<void> {
  const db = await getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT OR IGNORE INTO streak_freezes (id, habit_id, frozen_date, week_start, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    id, habitId, frozenDate, weekStart, now
  );
}

export async function getFreezesCountThisWeek(
  habitId: string,
  weekStart: string
): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM streak_freezes WHERE habit_id = ? AND week_start = ?',
    habitId, weekStart
  );
  return row?.cnt ?? 0;
}

// --- Row mappers ---

function mapRowToHabit(row: any): Habit {
  return {
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    color: row.color,
    frequency: row.frequency,
    targetDays: row.target_days ? JSON.parse(row.target_days) : null,
    targetCount: row.target_count,
    sortOrder: row.sort_order,
    isArchived: row.is_archived === 1,
    reminderEnabled: row.reminder_enabled === 1,
    reminderTime: row.reminder_time ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRowToCompletion(row: any): Completion {
  return {
    id: row.id,
    habitId: row.habit_id,
    completedAt: row.completed_at,
    status: row.status,
    note: row.note,
    createdAt: row.created_at,
  };
}

function mapRowToMilestone(row: any): MilestoneAchieved {
  return {
    id: row.id,
    habitId: row.habit_id,
    milestone: row.milestone,
    achievedAt: row.achieved_at,
    shared: row.shared === 1,
  };
}

function mapRowToBadge(row: any): BadgeEarned {
  return {
    id: row.id,
    badgeId: row.badge_id,
    habitId: row.habit_id,
    earnedAt: row.earned_at,
  };
}
