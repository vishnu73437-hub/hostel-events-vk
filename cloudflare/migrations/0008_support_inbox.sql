-- EventHub Support Inbox: isolated, account-owned conversations with role-scoped operations.
-- Apply to DB_RESTORE_TEST first, validate the schema, and only then apply to production D1.
-- Existing notification inbox rows are not migrated or rewritten.

CREATE TABLE IF NOT EXISTS eventhub_support_threads (
  id TEXT PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
  channel TEXT NOT NULL DEFAULT 'web' CHECK(channel IN ('web','email','telegram')),
  subject TEXT NOT NULL CHECK(length(subject) BETWEEN 3 AND 160),
  category TEXT NOT NULL DEFAULT 'general' CHECK(category IN ('account','registration','ticket','attendance','event','privacy','technical','other')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('normal','important','urgent')),
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_progress','waiting_guest','resolved','closed')),
  assigned_to TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  first_response_at TEXT,
  sla_due_at TEXT NOT NULL,
  sla_paused_at TEXT,
  sla_remaining_ms INTEGER,
  resolved_at TEXT,
  closed_at TEXT,
  guest_rating INTEGER CHECK(guest_rating IS NULL OR guest_rating BETWEEN 1 AND 5),
  guest_feedback TEXT NOT NULL DEFAULT '',
  rated_at TEXT,
  last_message_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_guest
  ON eventhub_support_threads(account_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_queue
  ON eventhub_support_threads(status, priority, sla_due_at, created_at);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_assignee
  ON eventhub_support_threads(assigned_to, status, updated_at DESC);

CREATE TABLE IF NOT EXISTS eventhub_support_messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES eventhub_support_threads(id) ON DELETE CASCADE,
  sender_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  sender_kind TEXT NOT NULL CHECK(sender_kind IN ('guest','admin','system')),
  body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 5000),
  internal_only INTEGER NOT NULL DEFAULT 0 CHECK(internal_only IN (0,1)),
  channel TEXT NOT NULL DEFAULT 'web' CHECK(channel IN ('web','email','telegram')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_messages_thread
  ON eventhub_support_messages(thread_id, created_at, id);

CREATE TABLE IF NOT EXISTS eventhub_support_assignment_history (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES eventhub_support_threads(id) ON DELETE CASCADE,
  previous_assignee TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  new_assignee TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  changed_by TEXT NOT NULL REFERENCES accounts(id),
  reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_assignment_history_thread
  ON eventhub_support_assignment_history(thread_id, created_at DESC);

CREATE TABLE IF NOT EXISTS eventhub_support_alerts (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES eventhub_support_threads(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK(alert_type IN ('unassigned','sla_overdue','urgent_escalation')),
  window_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(thread_id, alert_type, window_key)
);

CREATE TABLE IF NOT EXISTS eventhub_support_settings (
  id TEXT PRIMARY KEY CHECK(id='default'),
  normal_sla_hours INTEGER NOT NULL DEFAULT 24 CHECK(normal_sla_hours BETWEEN 1 AND 720),
  important_sla_hours INTEGER NOT NULL DEFAULT 8 CHECK(important_sla_hours BETWEEN 1 AND 720),
  urgent_sla_hours INTEGER NOT NULL DEFAULT 1 CHECK(urgent_sla_hours BETWEEN 1 AND 720),
  support_timezone TEXT NOT NULL DEFAULT 'Europe/Moscow',
  updated_by TEXT REFERENCES accounts(id),
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO eventhub_support_settings
  (id,normal_sla_hours,important_sla_hours,urgent_sla_hours,support_timezone,updated_at)
VALUES ('default',24,8,1,'Europe/Moscow',datetime('now'));
