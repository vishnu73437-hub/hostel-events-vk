-- Owner MFA challenge and TOTP replay protection.
-- Additive only. Apply to isolated restore rehearsal first; production rollout
-- remains blocked until a fresh backup restore and full password/OAuth tests pass.

ALTER TABLE account_totp ADD COLUMN last_counter INTEGER;

CREATE TABLE account_mfa_challenges (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('login', 'step_up')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  consumed_at INTEGER
);

CREATE INDEX account_mfa_challenges_expiry
  ON account_mfa_challenges(expires_at, consumed_at);
