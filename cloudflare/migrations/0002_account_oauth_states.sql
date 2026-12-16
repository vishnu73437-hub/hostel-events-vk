-- OAuth state and safe Telegram email onboarding.
-- Existing identity rows (including legacy Yandex/VK identities) are preserved.
CREATE TABLE IF NOT EXISTS account_oauth_states (
  state_hash TEXT PRIMARY KEY,
  provider TEXT NOT NULL CHECK (provider IN ('google','telegram')),
  verifier TEXT NOT NULL,
  nonce TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_account_oauth_states_expiry ON account_oauth_states(expires_at);

CREATE TABLE account_identities_new (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK(provider IN ('email','google','yandex','vk','telegram')),
  provider_subject TEXT NOT NULL,
  provider_email TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(provider, provider_subject),
  UNIQUE(account_id, provider)
);
INSERT INTO account_identities_new(id,account_id,provider,provider_subject,provider_email,created_at)
SELECT id,account_id,provider,provider_subject,provider_email,created_at FROM account_identities;
DROP TABLE account_identities;
ALTER TABLE account_identities_new RENAME TO account_identities;

CREATE TABLE IF NOT EXISTS account_oauth_pending (
  token_hash TEXT PRIMARY KEY,
  provider_subject TEXT NOT NULL UNIQUE,
  full_name TEXT,
  phone TEXT,
  phone_verified INTEGER NOT NULL DEFAULT 0 CHECK(phone_verified IN (0,1)),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_account_oauth_pending_expiry ON account_oauth_pending(expires_at);

CREATE TABLE IF NOT EXISTS telegram_email_challenges (
  id TEXT PRIMARY KEY,
  pending_hash TEXT NOT NULL REFERENCES account_oauth_pending(token_hash) ON DELETE CASCADE,
  email TEXT NOT NULL COLLATE NOCASE,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  consumed_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_telegram_email_challenges_pending ON telegram_email_challenges(pending_hash,email,created_at);
