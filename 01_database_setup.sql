-- BuddyHub Hybrid — run once in the D1 Console.
CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id=1), rev INTEGER NOT NULL, doc TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE, role TEXT NOT NULL CHECK(role IN ('admin','buddy')), salt TEXT NOT NULL, hash TEXT NOT NULL, force_change INTEGER NOT NULL DEFAULT 1, enabled INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account_id);
CREATE TABLE IF NOT EXISTS throttle (key TEXT PRIMARY KEY, bucket INTEGER NOT NULL, count INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS subscriptions (endpoint TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), subscription TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS subs_account ON subscriptions(account_id);
CREATE TABLE IF NOT EXISTS deliveries (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, endpoint TEXT NOT NULL, payload TEXT NOT NULL, due INTEGER NOT NULL, expiry INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'pending');
CREATE INDEX IF NOT EXISTS deliveries_due ON deliveries(status,due);
