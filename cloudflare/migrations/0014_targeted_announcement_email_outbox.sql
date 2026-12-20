-- Durable, bilingual targeted announcement campaigns and Maileroo email delivery.
-- Separate from public announcements so private audience targeting is never published publicly.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eventhub_web_targeted_announcements (
  id TEXT PRIMARY KEY,
  event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
  created_by TEXT NOT NULL REFERENCES accounts(id),
  audience TEXT NOT NULL CHECK(audience IN ('participants','volunteers','all')),
  title_en TEXT NOT NULL,
  title_ru TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_ru TEXT NOT NULL,
  recipient_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  CHECK(length(title_en) BETWEEN 3 AND 160),
  CHECK(length(title_ru) BETWEEN 3 AND 160),
  CHECK(length(body_en) BETWEEN 2 AND 3000),
  CHECK(length(body_ru) BETWEEN 2 AND 3000)
);

CREATE TABLE IF NOT EXISTS eventhub_web_targeted_announcement_email_outbox (
  id TEXT PRIMARY KEY,
  announcement_id TEXT NOT NULL REFERENCES eventhub_web_targeted_announcements(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','failed','skipped')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 5),
  last_error TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(announcement_id,account_id)
);

CREATE INDEX IF NOT EXISTS idx_eventhub_targeted_email_retry
  ON eventhub_web_targeted_announcement_email_outbox(status,updated_at,created_at);

CREATE INDEX IF NOT EXISTS idx_eventhub_targeted_email_campaign
  ON eventhub_web_targeted_announcement_email_outbox(announcement_id,status);
