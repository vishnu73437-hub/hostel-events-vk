-- Retire the Super Admin AI feature while preserving owner-alert email delivery.
-- This is an additive, data-preserving rename: existing outbox rows and foreign keys
-- remain intact. Historical AI settings/conversation/usage tables are deliberately
-- retained; this migration does not delete production data.
ALTER TABLE eventhub_ai_alert_email_outbox
  RENAME TO eventhub_ops_alert_email_outbox;

DROP INDEX IF EXISTS idx_eventhub_ai_alert_email_outbox_due;
CREATE INDEX IF NOT EXISTS idx_eventhub_ops_alert_email_outbox_due
  ON eventhub_ops_alert_email_outbox(status,next_attempt_at,created_at);
