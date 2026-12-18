-- Additive identity foundation for the standalone EventHub website.
-- REVIEW ONLY: do not apply to production until the Worker implementation,
-- backup/restore test, and migration approval are complete.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eventhub_accounts (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  email TEXT,
  email_verified INTEGER NOT NULL DEFAULT 0 CHECK (email_verified IN (0,1)),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','closed')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS eventhub_external_identities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL REFERENCES eventhub_accounts(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('google','telegram','vk')),
  provider_subject TEXT NOT NULL,
  provider_email TEXT,
  provider_email_verified INTEGER NOT NULL DEFAULT 0 CHECK (provider_email_verified IN (0,1)),
  created_at INTEGER NOT NULL,
  last_authenticated_at INTEGER,
  UNIQUE(provider, provider_subject),
  UNIQUE(account_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_eventhub_external_identities_account
  ON eventhub_external_identities(account_id);

CREATE TABLE IF NOT EXISTS eventhub_web_sessions (
  id_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES eventhub_accounts(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  revoked_at INTEGER,
  user_agent_hash TEXT,
  ip_prefix_hash TEXT
);

CREATE INDEX IF NOT EXISTS idx_eventhub_web_sessions_account
  ON eventhub_web_sessions(account_id, expires_at);

CREATE INDEX IF NOT EXISTS idx_eventhub_web_sessions_expiry
  ON eventhub_web_sessions(expires_at);

CREATE TABLE IF NOT EXISTS eventhub_oauth_transactions (
  state_hash TEXT PRIMARY KEY,
  provider TEXT NOT NULL CHECK (provider IN ('google','telegram')),
  nonce_hash TEXT NOT NULL,
  pkce_verifier_ciphertext TEXT,
  redirect_uri TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_eventhub_oauth_transactions_expiry
  ON eventhub_oauth_transactions(expires_at);

CREATE TABLE IF NOT EXISTS eventhub_identity_link_challenges (
  id_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES eventhub_accounts(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('google','telegram','vk')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_eventhub_identity_link_account
  ON eventhub_identity_link_challenges(account_id, expires_at);
