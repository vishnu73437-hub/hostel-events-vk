-- Reduce D1 row reads for the security monitor and rate-limit checks by
-- indexing the columns used in their WHERE clauses.
CREATE INDEX IF NOT EXISTS idx_account_auth_attempts_action_success_created
  ON account_auth_attempts(action, success, created_at);
CREATE INDEX IF NOT EXISTS idx_account_auth_attempts_subject_action_created
  ON account_auth_attempts(subject_hash, action, created_at);