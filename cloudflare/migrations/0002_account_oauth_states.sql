-- One-time OAuth authorization state and PKCE verifier storage.
-- Rows expire after ten minutes and are consumed on callback.
CREATE TABLE IF NOT EXISTS account_oauth_states (
  state_hash TEXT PRIMARY KEY,
  provider TEXT NOT NULL CHECK (provider IN ('google','yandex','vk')),
  verifier TEXT NOT NULL,
  nonce TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_account_oauth_states_expiry ON account_oauth_states(expires_at);
