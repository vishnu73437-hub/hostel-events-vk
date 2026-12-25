-- VK Mini App authentication: signed launch replay protection and pending verified registration.
-- No roles are created here. Accounts are activated only after email verification.

CREATE TABLE IF NOT EXISTS account_vk_launch_replays (
  launch_hash TEXT PRIMARY KEY,
  provider_subject TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_account_vk_launch_replays_expiry
  ON account_vk_launch_replays(expires_at);

CREATE TABLE IF NOT EXISTS account_vk_registrations (
  token_hash TEXT PRIMARY KEY,
  provider_subject TEXT NOT NULL UNIQUE,
  suggested_name TEXT,
  email TEXT COLLATE NOCASE,
  full_name TEXT,
  phone TEXT,
  password_hash TEXT,
  code_hash TEXT,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  code_expires_at INTEGER,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 5),
  consumed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_account_vk_registrations_expiry
  ON account_vk_registrations(expires_at, consumed_at);
