export const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS habits (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    emoji         TEXT NOT NULL DEFAULT '\u{2B50}',
    color         TEXT NOT NULL DEFAULT '#6C5CE7',
    frequency     TEXT NOT NULL DEFAULT 'daily',
    target_days   TEXT,
    target_count  INTEGER NOT NULL DEFAULT 1,
    sort_order    INTEGER NOT NULL DEFAULT 0,
    is_archived   INTEGER NOT NULL DEFAULT 0,
    reminder_enabled INTEGER NOT NULL DEFAULT 0,
    reminder_time TEXT,
    created_at    TEXT NOT NULL,
    updated_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS completions (
    id            TEXT PRIMARY KEY,
    habit_id      TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    completed_at  TEXT NOT NULL,
    status        TEXT NOT NULL DEFAULT 'done',
    note          TEXT,
    created_at    TEXT NOT NULL,
    UNIQUE(habit_id, completed_at)
  );

  CREATE INDEX IF NOT EXISTS idx_completions_habit_date
    ON completions(habit_id, completed_at);

  CREATE INDEX IF NOT EXISTS idx_completions_date
    ON completions(completed_at);

  CREATE INDEX IF NOT EXISTS idx_habits_archived
    ON habits(is_archived);

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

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

  CREATE TABLE IF NOT EXISTS streak_freezes (
    id              TEXT PRIMARY KEY,
    habit_id        TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    frozen_date     TEXT NOT NULL,
    week_start      TEXT NOT NULL,
    created_at      TEXT NOT NULL,
    UNIQUE(habit_id, frozen_date)
  );

  CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY
  );
`;

export const CURRENT_SCHEMA_VERSION = 4;
