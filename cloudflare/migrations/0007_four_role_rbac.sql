-- EventHub canonical four-role schema.
-- Guest is an implicit account state and does not receive an administrative role grant.
-- Organizer records are copied into read-only archive tables before active tables are rebuilt.
-- Apply only after a fresh encrypted B2 backup has been verified and a full isolated restore
-- has passed. Never run this migration against DB_RESTORE_TEST as a substitute for restoring
-- the full current production archive first.

-- Preserve every historical Organizer grant, including inactive grants.
CREATE TABLE IF NOT EXISTS eventhub_web_legacy_organizer_role_grants AS
SELECT *, datetime('now') AS archived_at
FROM eventhub_web_roles
WHERE role = 'organizer';

-- Preserve every historical Organizer event assignment.
CREATE TABLE IF NOT EXISTS eventhub_web_legacy_organizer_staff AS
SELECT *, datetime('now') AS archived_at
FROM eventhub_web_staff
WHERE role = 'organizer';

-- Preserve all Organizer invitations: pending, expired, accepted and revoked.
CREATE TABLE IF NOT EXISTS eventhub_web_legacy_organizer_invitations AS
SELECT *, datetime('now') AS archived_at
FROM eventhub_web_staff_invitations
WHERE role = 'organizer';

-- Role grants contain only platform-managed roles. Guest is represented by the absence
-- of a privileged role grant, not by an additional row.
CREATE TABLE eventhub_web_roles_four_role_new (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('super_admin','admin','volunteer')),
  event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  assigned_by TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(account_id, role, event_id)
);
INSERT INTO eventhub_web_roles_four_role_new
  (id,account_id,role,event_id,active,assigned_by,created_at)
SELECT id,account_id,role,event_id,active,assigned_by,created_at
FROM eventhub_web_roles
WHERE role IN ('super_admin','admin','volunteer');
DROP TABLE eventhub_web_roles;
ALTER TABLE eventhub_web_roles_four_role_new RENAME TO eventhub_web_roles;
CREATE INDEX idx_eventhub_web_roles_account
  ON eventhub_web_roles(account_id,active,role);

-- Staff assignments are Volunteer-only. Preserve the existing column shape and history.
CREATE TABLE eventhub_web_staff_four_role_new (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('volunteer')),
  assigned_by TEXT NOT NULL REFERENCES accounts(id),
  created_at TEXT NOT NULL,
  UNIQUE(event_id, account_id, role)
);
INSERT INTO eventhub_web_staff_four_role_new
  (id,event_id,account_id,role,assigned_by,created_at)
SELECT id,event_id,account_id,role,assigned_by,created_at
FROM eventhub_web_staff
WHERE role='volunteer';
DROP TABLE eventhub_web_staff;
ALTER TABLE eventhub_web_staff_four_role_new RENAME TO eventhub_web_staff;

-- Staff invitations are Volunteer-only. Organizer invites are retained in the archive above.
CREATE TABLE eventhub_web_staff_invitations_four_role_new (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  invited_email TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('volunteer')),
  token_hash TEXT NOT NULL UNIQUE,
  invited_by TEXT NOT NULL REFERENCES accounts(id),
  expires_at TEXT NOT NULL,
  accepted_by TEXT REFERENCES accounts(id),
  accepted_at TEXT,
  revoked_at TEXT,
  created_at TEXT NOT NULL
);
INSERT INTO eventhub_web_staff_invitations_four_role_new
  (id,event_id,invited_email,role,token_hash,invited_by,expires_at,accepted_by,accepted_at,revoked_at,created_at)
SELECT id,event_id,invited_email,role,token_hash,invited_by,expires_at,accepted_by,accepted_at,revoked_at,created_at
FROM eventhub_web_staff_invitations
WHERE role='volunteer';
DROP TABLE eventhub_web_staff_invitations;
ALTER TABLE eventhub_web_staff_invitations_four_role_new RENAME TO eventhub_web_staff_invitations;
CREATE INDEX idx_eventhub_staff_invite_email
  ON eventhub_web_staff_invitations(invited_email,expires_at);

-- Post-migration verification (run read-only after the migration):
-- SELECT role, COUNT(*) FROM eventhub_web_roles GROUP BY role;
-- SELECT role, COUNT(*) FROM eventhub_web_staff GROUP BY role;
-- SELECT role, COUNT(*) FROM eventhub_web_staff_invitations GROUP BY role;
-- SELECT COUNT(*) FROM eventhub_web_legacy_organizer_role_grants;
-- SELECT COUNT(*) FROM eventhub_web_legacy_organizer_staff;
-- SELECT COUNT(*) FROM eventhub_web_legacy_organizer_invitations;
