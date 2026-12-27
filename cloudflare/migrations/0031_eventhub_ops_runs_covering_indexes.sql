-- Cover the exact operations history projection and bounded retention selector.
-- These indexes replace the narrower migration 0028 indexes to avoid duplicate
-- write amplification while keeping the same leading search/order columns.
-- Additive schema change; no application rows are modified.

DROP INDEX IF EXISTS idx_eventhub_ops_runs_started;
CREATE INDEX IF NOT EXISTS idx_eventhub_ops_runs_started_cover
  ON eventhub_ops_runs(started_at DESC, automation_key, status, completed_at, summary);

DROP INDEX IF EXISTS idx_eventhub_ops_runs_key_completed;
CREATE INDEX IF NOT EXISTS idx_eventhub_ops_runs_key_completed_id
  ON eventhub_ops_runs(automation_key, completed_at, id);
