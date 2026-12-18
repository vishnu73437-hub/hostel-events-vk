-- Single-use handoff between the Cloudflare OIDC callback and the GitHub Pages frontend.
-- Stores only a SHA-256 hash of the short-lived random handoff code.
CREATE TABLE IF NOT EXISTS account_oauth_handoffs (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_account_oauth_handoffs_expiry
  ON account_oauth_handoffs(expires_at);
