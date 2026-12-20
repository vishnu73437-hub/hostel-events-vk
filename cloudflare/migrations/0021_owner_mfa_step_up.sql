-- Bind privileged MFA step-up challenges to one live session and record freshness.
-- Additive only. Apply to the isolated restore rehearsal before any production rollout.

ALTER TABLE account_mfa_challenges ADD COLUMN session_id TEXT REFERENCES account_sessions(id) ON DELETE CASCADE;
CREATE INDEX account_mfa_challenges_session
  ON account_mfa_challenges(session_id, purpose, expires_at, consumed_at);

ALTER TABLE account_sessions ADD COLUMN mfa_step_up_at INTEGER NOT NULL DEFAULT 0;
