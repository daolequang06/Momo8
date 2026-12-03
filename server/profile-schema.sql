-- user_profiles is created automatically by Program.cs during server startup.
-- This standalone migration is provided for manual SQLite administration.
CREATE TABLE IF NOT EXISTS user_profiles (
  email TEXT PRIMARY KEY COLLATE NOCASE REFERENCES users(email) ON DELETE CASCADE,
  phone TEXT NOT NULL DEFAULT '',
  shipping_address TEXT NOT NULL DEFAULT '',
  avatar_data TEXT NOT NULL DEFAULT '',
  store_name TEXT NOT NULL DEFAULT '',
  store_description TEXT NOT NULL DEFAULT '',
  contact_name TEXT NOT NULL DEFAULT '',
  warehouse_address TEXT NOT NULL DEFAULT '',
  main_category TEXT NOT NULL DEFAULT '',
  opened_at TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

-- Backfill an empty profile for every account created before this migration.
INSERT OR IGNORE INTO user_profiles(email, updated_at)
SELECT email, created_at FROM users;
