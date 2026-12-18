-- Durable, idempotent delivery tracking for EventHub transactional email.
CREATE TABLE IF NOT EXISTS eventhub_web_email_notifications (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL REFERENCES eventhub_web_registrations(id) ON DELETE CASCADE,
  recipient_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(registration_id, recipient_account_id, notification_type)
);
CREATE INDEX IF NOT EXISTS idx_eventhub_web_email_pending
  ON eventhub_web_email_notifications(status, updated_at);
