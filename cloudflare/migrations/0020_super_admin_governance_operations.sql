-- Super Admin governance, security and operations foundations.
-- Additive only. Apply to production only after a fresh backup and release gate.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eventhub_admin_invitations (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE,
  role TEXT NOT NULL CHECK(role IN ('admin','organizer','volunteer')),
  event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  invited_by TEXT NOT NULL REFERENCES accounts(id),
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  accepted_at TEXT,
  accepted_by TEXT REFERENCES accounts(id),
  revoked_at TEXT,
  CHECK((role='admin' AND event_id IS NULL) OR (role IN ('organizer','volunteer') AND event_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_eventhub_admin_invites_email ON eventhub_admin_invitations(email,expires_at);
CREATE INDEX IF NOT EXISTS idx_eventhub_admin_invites_active ON eventhub_admin_invitations(revoked_at,accepted_at,expires_at);

CREATE TABLE IF NOT EXISTS eventhub_access_reviews (
  id TEXT PRIMARY KEY,
  review_period TEXT NOT NULL,
  subject_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  reviewer_account_id TEXT NOT NULL REFERENCES accounts(id),
  decision TEXT NOT NULL CHECK(decision IN ('retain','modify','revoke','pending')),
  reviewed_roles_json TEXT NOT NULL DEFAULT '[]',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  reviewed_at TEXT,
  UNIQUE(review_period,subject_account_id)
);
CREATE INDEX IF NOT EXISTS idx_eventhub_access_reviews_period ON eventhub_access_reviews(review_period,decision);

CREATE TABLE IF NOT EXISTS eventhub_security_events (
  id TEXT PRIMARY KEY,
  actor_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  subject_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  severity TEXT NOT NULL CHECK(severity IN ('info','low','medium','high','critical')),
  source TEXT NOT NULL DEFAULT 'eventhub',
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  acknowledged_by TEXT REFERENCES accounts(id),
  acknowledged_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_eventhub_security_events_time ON eventhub_security_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_eventhub_security_events_severity ON eventhub_security_events(severity,acknowledged_at);

CREATE TABLE IF NOT EXISTS eventhub_security_incidents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  severity TEXT NOT NULL CHECK(severity IN ('low','medium','high','critical')),
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','investigating','contained','resolved','closed')),
  opened_by TEXT REFERENCES accounts(id),
  assigned_to TEXT REFERENCES accounts(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  resolved_at TEXT,
  resolution TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_eventhub_incidents_status ON eventhub_security_incidents(status,severity,updated_at DESC);

CREATE TABLE IF NOT EXISTS eventhub_ops_alerts (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  severity TEXT NOT NULL CHECK(severity IN ('info','warning','error','critical')),
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','acknowledged','resolved','suppressed')),
  title TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  acknowledged_by TEXT REFERENCES accounts(id),
  resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ops_alerts_status ON eventhub_ops_alerts(status,severity,updated_at DESC);

CREATE TABLE IF NOT EXISTS eventhub_ops_runs (
  id TEXT PRIMARY KEY,
  automation_key TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('queued','running','succeeded','failed','cancelled')),
  requested_by TEXT REFERENCES accounts(id),
  started_at TEXT,
  completed_at TEXT,
  summary TEXT NOT NULL DEFAULT '',
  details_json TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ops_runs_key ON eventhub_ops_runs(automation_key,started_at DESC);

CREATE TABLE IF NOT EXISTS eventhub_platform_settings (
  setting_key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
  updated_by TEXT REFERENCES accounts(id),
  updated_at TEXT NOT NULL
);

CREATE TRIGGER IF NOT EXISTS eventhub_security_events_no_update
BEFORE UPDATE ON eventhub_security_events
BEGIN
  SELECT RAISE(ABORT,'Security event history is append-only');
END;
CREATE TRIGGER IF NOT EXISTS eventhub_security_events_no_delete
BEFORE DELETE ON eventhub_security_events
BEGIN
  SELECT RAISE(ABORT,'Security event history is append-only');
END;
