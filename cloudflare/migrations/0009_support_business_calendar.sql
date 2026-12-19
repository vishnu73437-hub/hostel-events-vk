-- EventHub Support Inbox business hours, holiday closures and due-soon alert deduplication.
-- Apply to DB_RESTORE_TEST and validate first; then apply once to production D1.

ALTER TABLE eventhub_support_settings
  ADD COLUMN business_hours_json TEXT NOT NULL DEFAULT '{"1":{"open":"09:00","close":"18:00"},"2":{"open":"09:00","close":"18:00"},"3":{"open":"09:00","close":"18:00"},"4":{"open":"09:00","close":"18:00"},"5":{"open":"09:00","close":"18:00"},"6":null,"7":null}';

ALTER TABLE eventhub_support_settings
  ADD COLUMN closures_json TEXT NOT NULL DEFAULT '[]';

CREATE TABLE IF NOT EXISTS eventhub_support_prealerts (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES eventhub_support_threads(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK(alert_type='due_soon'),
  due_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(thread_id,due_at)
);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_prealerts_created
  ON eventhub_support_prealerts(created_at DESC);
