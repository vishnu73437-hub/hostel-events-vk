-- Reduce D1 row scans for Super Admin operations history and retention.
-- Based on Cloudflare D1 Insights for 2026-12-24:
--   SELECT ... FROM eventhub_ops_runs ORDER BY started_at DESC LIMIT ?
--   DELETE ... WHERE automation_key=? AND completed_at<?
-- The existing (automation_key, started_at) index does not cover the
-- unfiltered global history sort or the completed_at retention predicate.
-- Additive indexes only; no data is modified or deleted by this migration.

CREATE INDEX IF NOT EXISTS idx_eventhub_ops_runs_started
  ON eventhub_ops_runs(started_at DESC);

CREATE INDEX IF NOT EXISTS idx_eventhub_ops_runs_key_completed
  ON eventhub_ops_runs(automation_key, completed_at);
