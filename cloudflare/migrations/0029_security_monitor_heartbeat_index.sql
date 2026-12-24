-- Reduce D1 scans for the deterministic security-monitor heartbeat lookup.
-- D1 Insights on 2026-12-24 showed repeated reads for:
--   automation_key='security-anomaly-monitor' AND status='succeeded'
--   ORDER BY completed_at DESC LIMIT 1
-- The existing (automation_key, completed_at) index cannot seek by status.
-- Additive index only; no rows are modified or deleted.

CREATE INDEX IF NOT EXISTS idx_eventhub_ops_runs_key_status_completed
  ON eventhub_ops_runs(automation_key, status, completed_at DESC);
