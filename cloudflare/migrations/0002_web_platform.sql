PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eventhub_web_roles (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('super_admin','admin','organizer','volunteer')),
  event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  assigned_by TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(account_id, role, event_id)
);
CREATE INDEX IF NOT EXISTS idx_eventhub_web_roles_account ON eventhub_web_roles(account_id, active, role);

CREATE TABLE IF NOT EXISTS eventhub_web_event_content (
  event_id INTEGER PRIMARY KEY REFERENCES events(id) ON DELETE CASCADE,
  title_en TEXT NOT NULL DEFAULT '',
  title_ru TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_ru TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'community',
  capacity INTEGER,
  payment_mode TEXT NOT NULL DEFAULT 'free' CHECK(payment_mode IN ('free','manual','online')),
  payment_instructions_en TEXT NOT NULL DEFAULT '',
  payment_instructions_ru TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS eventhub_web_registrations (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','waitlisted','cancelled')),
  form_data_json TEXT NOT NULL DEFAULT '{}',
  pass_code TEXT UNIQUE,
  qr_token_hash TEXT UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  approved_at TEXT,
  UNIQUE(event_id, account_id)
);
CREATE INDEX IF NOT EXISTS idx_eventhub_web_reg_event ON eventhub_web_registrations(event_id,status,created_at);
CREATE INDEX IF NOT EXISTS idx_eventhub_web_reg_account ON eventhub_web_registrations(account_id,created_at);

CREATE TABLE IF NOT EXISTS eventhub_web_attendance (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL REFERENCES eventhub_web_registrations(id) ON DELETE CASCADE,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  checkpoint TEXT NOT NULL DEFAULT 'entry',
  scanned_by TEXT NOT NULL REFERENCES accounts(id),
  scanned_at TEXT NOT NULL,
  UNIQUE(registration_id, checkpoint)
);

CREATE TABLE IF NOT EXISTS eventhub_web_staff (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('organizer','volunteer')),
  assigned_by TEXT NOT NULL REFERENCES accounts(id),
  created_at TEXT NOT NULL,
  UNIQUE(event_id, account_id, role)
);

CREATE TABLE IF NOT EXISTS eventhub_web_announcements (
  id TEXT PRIMARY KEY,
  event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  created_by TEXT NOT NULL REFERENCES accounts(id),
  title_en TEXT NOT NULL,
  title_ru TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL,
  body_ru TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_web_announcements ON eventhub_web_announcements(active, created_at);

CREATE TABLE IF NOT EXISTS eventhub_web_audit (
  id TEXT PRIMARY KEY,
  actor_account_id TEXT NOT NULL REFERENCES accounts(id),
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_web_audit_created ON eventhub_web_audit(created_at);

-- Grant the existing active owner account super-admin. This is the only account
-- present in the production accounts table at migration time.
INSERT OR IGNORE INTO eventhub_web_roles (id,account_id,role,event_id,active,assigned_by,created_at)
SELECT lower(hex(randomblob(16))), id, 'super_admin', NULL, 1, id, datetime('now')
FROM accounts
WHERE email = 'vishnu73437@gmail.com' AND status = 'active';
