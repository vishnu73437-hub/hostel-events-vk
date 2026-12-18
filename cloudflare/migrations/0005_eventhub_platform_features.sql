-- EventHub production feature foundation.
-- Additive only: does not rewrite or delete existing registrations, accounts or events.
PRAGMA foreign_keys = ON;

-- Multiple independently bookable sessions belonging to one event.
CREATE TABLE IF NOT EXISTS eventhub_web_sessions (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  capacity INTEGER CHECK(capacity IS NULL OR capacity >= 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','cancelled')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK(ends_at > starts_at)
);
CREATE INDEX IF NOT EXISTS idx_eventhub_sessions_event_time ON eventhub_web_sessions(event_id,status,starts_at);

CREATE TABLE IF NOT EXISTS eventhub_web_ticket_types (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  session_id TEXT REFERENCES eventhub_web_sessions(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_minor INTEGER NOT NULL DEFAULT 0 CHECK(price_minor >= 0),
  currency TEXT NOT NULL DEFAULT 'RUB',
  quantity INTEGER CHECK(quantity IS NULL OR quantity >= 0),
  sales_start TEXT,
  sales_end TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ticket_types_event ON eventhub_web_ticket_types(event_id,active);

CREATE TABLE IF NOT EXISTS eventhub_web_registration_tickets (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL REFERENCES eventhub_web_registrations(id) ON DELETE CASCADE,
  ticket_type_id TEXT NOT NULL REFERENCES eventhub_web_ticket_types(id),
  session_id TEXT REFERENCES eventhub_web_sessions(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity > 0),
  unit_price_minor INTEGER NOT NULL DEFAULT 0 CHECK(unit_price_minor >= 0),
  currency TEXT NOT NULL DEFAULT 'RUB',
  holder_account_id TEXT REFERENCES accounts(id),
  created_at TEXT NOT NULL,
  UNIQUE(registration_id,session_id)
);
CREATE INDEX IF NOT EXISTS idx_eventhub_registration_tickets_type ON eventhub_web_registration_tickets(ticket_type_id);

CREATE TABLE IF NOT EXISTS eventhub_web_ticket_transfers (
  id TEXT PRIMARY KEY,
  registration_ticket_id TEXT NOT NULL REFERENCES eventhub_web_registration_tickets(id) ON DELETE CASCADE,
  from_account_id TEXT NOT NULL REFERENCES accounts(id),
  to_email TEXT NOT NULL,
  to_account_id TEXT REFERENCES accounts(id),
  token_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','cancelled','expired')),
  expires_at TEXT NOT NULL,
  accepted_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ticket_transfer_email ON eventhub_web_ticket_transfers(to_email,status);

-- Staff invitations are single-use, hashed and event/role scoped.
CREATE TABLE IF NOT EXISTS eventhub_web_staff_invitations (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  invited_email TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('organizer','volunteer')),
  token_hash TEXT NOT NULL UNIQUE,
  invited_by TEXT NOT NULL REFERENCES accounts(id),
  expires_at TEXT NOT NULL,
  accepted_by TEXT REFERENCES accounts(id),
  accepted_at TEXT,
  revoked_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_staff_invite_email ON eventhub_web_staff_invitations(invited_email,expires_at);

CREATE TABLE IF NOT EXISTS eventhub_web_volunteer_shifts (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  volunteer_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  station TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'assigned' CHECK(status IN ('assigned','accepted','declined','completed','cancelled')),
  created_by TEXT NOT NULL REFERENCES accounts(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK(ends_at > starts_at)
);
CREATE INDEX IF NOT EXISTS idx_eventhub_shifts_volunteer ON eventhub_web_volunteer_shifts(volunteer_account_id,starts_at);

-- Durable in-app inbox and per-account delivery preferences.
CREATE TABLE IF NOT EXISTS eventhub_web_inbox (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  target_url TEXT,
  dedupe_key TEXT UNIQUE,
  read_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_inbox_account ON eventhub_web_inbox(account_id,created_at DESC);
CREATE TABLE IF NOT EXISTS eventhub_web_notification_preferences (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  email_enabled INTEGER NOT NULL DEFAULT 1 CHECK(email_enabled IN (0,1)),
  inbox_enabled INTEGER NOT NULL DEFAULT 1 CHECK(inbox_enabled IN (0,1)),
  reminders_enabled INTEGER NOT NULL DEFAULT 1 CHECK(reminders_enabled IN (0,1)),
  updated_at TEXT NOT NULL
);

-- Community threads, comments, polls and surveys.
CREATE TABLE IF NOT EXISTS eventhub_web_discussions (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','hidden','deleted')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_discussions_event ON eventhub_web_discussions(event_id,status,created_at DESC);
CREATE TABLE IF NOT EXISTS eventhub_web_discussion_comments (
  id TEXT PRIMARY KEY,
  discussion_id TEXT NOT NULL REFERENCES eventhub_web_discussions(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','hidden','deleted')),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS eventhub_web_surveys (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_by TEXT NOT NULL REFERENCES accounts(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  questions_json TEXT NOT NULL,
  opens_at TEXT,
  closes_at TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS eventhub_web_survey_responses (
  id TEXT PRIMARY KEY,
  survey_id TEXT NOT NULL REFERENCES eventhub_web_surveys(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  answers_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(survey_id,account_id)
);
CREATE TABLE IF NOT EXISTS eventhub_web_polls (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_by TEXT NOT NULL REFERENCES accounts(id),
  question TEXT NOT NULL,
  options_json TEXT NOT NULL,
  closes_at TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS eventhub_web_poll_votes (
  id TEXT PRIMARY KEY,
  poll_id TEXT NOT NULL REFERENCES eventhub_web_polls(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  option_index INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(poll_id,account_id)
);

-- Certificates use opaque verification codes; public verification reveals no participant email.
CREATE TABLE IF NOT EXISTS eventhub_web_certificates (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL UNIQUE REFERENCES eventhub_web_registrations(id) ON DELETE CASCADE,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  verification_code TEXT NOT NULL UNIQUE,
  issued_by TEXT NOT NULL REFERENCES accounts(id),
  issued_at TEXT NOT NULL,
  revoked_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_eventhub_cert_verify ON eventhub_web_certificates(verification_code,revoked_at);

-- Client-generated IDs make offline attendance sync idempotent.
CREATE TABLE IF NOT EXISTS eventhub_web_offline_scan_batches (
  client_scan_id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  registration_id TEXT NOT NULL REFERENCES eventhub_web_registrations(id) ON DELETE CASCADE,
  volunteer_account_id TEXT NOT NULL REFERENCES accounts(id),
  checkpoint TEXT NOT NULL CHECK(checkpoint IN ('entry','proof','exit')),
  scanned_at TEXT NOT NULL,
  synced_at TEXT NOT NULL,
  server_attendance_id TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_offline_scan_event ON eventhub_web_offline_scan_batches(event_id,synced_at);

-- Audit backup metadata only. Actual encrypted backup bytes live in a separately configured R2 bucket.
CREATE TABLE IF NOT EXISTS eventhub_web_backup_jobs (
  id TEXT PRIMARY KEY,
  requested_by TEXT NOT NULL REFERENCES accounts(id),
  status TEXT NOT NULL CHECK(status IN ('requested','running','completed','failed','restoring')),
  object_key TEXT,
  checksum_sha256 TEXT,
  size_bytes INTEGER,
  created_at TEXT NOT NULL,
  completed_at TEXT,
  error_message TEXT
);
