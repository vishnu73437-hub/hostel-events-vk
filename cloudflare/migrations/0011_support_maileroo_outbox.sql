-- Durable Maileroo outbox for Guest and Admin Support Inbox email notifications.
-- Outbound only. Existing registration email records remain unchanged.

CREATE TABLE IF NOT EXISTS eventhub_support_email_deliveries (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES eventhub_support_threads(id) ON DELETE CASCADE,
  message_id TEXT REFERENCES eventhub_support_messages(id) ON DELETE SET NULL,
  recipient_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK(notification_type IN ('request_received','new_request','guest_reply','admin_reply','assigned','status_changed')),
  dedupe_key TEXT NOT NULL UNIQUE,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  next_attempt_at TEXT NOT NULL,
  sent_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_email_outbox
  ON eventhub_support_email_deliveries(status,next_attempt_at,created_at);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_email_thread
  ON eventhub_support_email_deliveries(thread_id,created_at DESC);
