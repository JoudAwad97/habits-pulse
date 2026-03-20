import type { SQLiteDatabase } from 'expo-sqlite';
import { CREATE_TABLES_SQL, CURRENT_SCHEMA_VERSION } from './schema';

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(
    'CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY);'
  );
  const result = await db.getFirstAsync<{ version: number }>(
    'SELECT version FROM schema_version ORDER BY version DESC LIMIT 1'
  );
  const currentVersion = result?.version ?? 0;

  if (currentVersion === 0) {
    await db.execAsync(CREATE_TABLES_SQL);
    await db.runAsync(
      'INSERT INTO schema_version (version) VALUES (?)',
      CURRENT_SCHEMA_VERSION
    );
    return;
  }

  if (currentVersion < 2) {
    await db.execAsync(`
      ALTER TABLE habits ADD COLUMN reminder_enabled INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE habits ADD COLUMN reminder_time TEXT;
    `);
    await db.runAsync('INSERT OR REPLACE INTO schema_version (version) VALUES (?)', 2);
  }

  if (currentVersion < 3) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS milestones_achieved (
        id          TEXT PRIMARY KEY,
        habit_id    TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        milestone   INTEGER NOT NULL,
        achieved_at TEXT NOT NULL,
        shared      INTEGER NOT NULL DEFAULT 0,
        UNIQUE(habit_id, milestone)
      );
      CREATE TABLE IF NOT EXISTS badges_earned (
        id          TEXT PRIMARY KEY,
        badge_id    TEXT NOT NULL UNIQUE,
        habit_id    TEXT REFERENCES habits(id) ON DELETE SET NULL,
        earned_at   TEXT NOT NULL
      );
    `);
    await db.runAsync('INSERT OR REPLACE INTO schema_version (version) VALUES (?)', 3);
  }

  if (currentVersion < 4) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS streak_freezes (
        id              TEXT PRIMARY KEY,
        habit_id        TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        frozen_date     TEXT NOT NULL,
        week_start      TEXT NOT NULL,
        created_at      TEXT NOT NULL,
        UNIQUE(habit_id, frozen_date)
      );
    `);
    await db.runAsync('INSERT OR REPLACE INTO schema_version (version) VALUES (?)', 4);
  }
}
