-- EventHub verified-attendee feedback and public review moderation.
-- Additive migration: preserves existing survey, registration, attendance and account records.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eventhub_web_event_feedback (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  registration_id TEXT NOT NULL REFERENCES eventhub_web_registrations(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  suggestion TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'private' CHECK(visibility IN ('private','public')),
  anonymous INTEGER NOT NULL DEFAULT 0 CHECK(anonymous IN (0,1)),
  status TEXT NOT NULL DEFAULT 'private' CHECK(status IN ('private','pending','published','hidden','withdrawn')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(event_id,account_id),
  CHECK(length(comment)<=2000),
  CHECK(length(suggestion)<=2000),
  CHECK(length(comment)>0 OR length(suggestion)>0)
);

CREATE INDEX IF NOT EXISTS idx_eventhub_event_feedback_event
  ON eventhub_web_event_feedback(event_id,status,visibility,created_at DESC);

CREATE INDEX IF NOT EXISTS idx_eventhub_event_feedback_account
  ON eventhub_web_event_feedback(account_id,event_id,created_at DESC);

-- Idempotent schedule for one invitation and one 24-hour reminder per verified attendee.
CREATE TABLE IF NOT EXISTS eventhub_web_feedback_schedule (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  registration_id TEXT NOT NULL REFERENCES eventhub_web_registrations(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  invite_sent_at TEXT,
  reminder_sent_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(event_id,account_id)
);

CREATE INDEX IF NOT EXISTS idx_eventhub_feedback_schedule_due
  ON eventhub_web_feedback_schedule(invite_sent_at,reminder_sent_at,updated_at);
