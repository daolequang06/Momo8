CREATE TABLE IF NOT EXISTS users (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('buyer', 'seller')),
  password_salt BLOB NOT NULL,
  password_hash BLOB NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE REFERENCES users(email) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspace_state (
  email TEXT PRIMARY KEY COLLATE NOCASE REFERENCES users(email) ON DELETE CASCADE,
  state_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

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

CREATE TABLE IF NOT EXISTS phone_users (
  phone_e164 TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('buyer', 'seller')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS phone_rate_limits (
  rate_key TEXT PRIMARY KEY,
  sent_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ai_rate_limits (
  account_key TEXT PRIMARY KEY COLLATE NOCASE,
  hit_at TEXT NOT NULL
);

-- A failed optimistic update aborts its surrounding D1 batch, like a lost SQLite write lock.
CREATE TABLE IF NOT EXISTS worker_assertions (
  must_be_zero INTEGER NOT NULL CHECK (must_be_zero = 0)
);

CREATE TABLE IF NOT EXISTS scan_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_key TEXT NOT NULL,
  input_type TEXT NOT NULL,
  risk_score INTEGER NOT NULL,
  result_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_scan_history_account_created ON scan_history(account_key, id DESC);

CREATE TABLE IF NOT EXISTS demo_orders (
  id TEXT PRIMARY KEY,
  account_email TEXT NOT NULL COLLATE NOCASE REFERENCES users(email) ON DELETE CASCADE,
  buyer_email TEXT,
  seller_email TEXT,
  status TEXT NOT NULL,
  payment_status TEXT NOT NULL,
  payment_provider TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  items_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_demo_orders_account_created ON demo_orders(account_email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_demo_orders_buyer_created ON demo_orders(buyer_email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_demo_orders_seller_created ON demo_orders(seller_email, created_at DESC);

CREATE TABLE IF NOT EXISTS demo_order_reviews (
  order_id TEXT NOT NULL REFERENCES demo_orders(id) ON DELETE CASCADE,
  buyer_email TEXT NOT NULL COLLATE NOCASE REFERENCES users(email) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(order_id, buyer_email)
);
