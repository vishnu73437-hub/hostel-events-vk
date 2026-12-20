-- Granular, event-scoped Volunteer permissions and temporary assignments.
-- Existing Volunteer assignments keep their already-working capabilities by default.
-- New grants are constrained and validated by the Worker API before they are stored.

ALTER TABLE eventhub_web_staff
  ADD COLUMN permissions_json TEXT NOT NULL
  DEFAULT '["attendance.view","qr.entry","qr.proof","qr.exit","shift.view"]';

ALTER TABLE eventhub_web_staff ADD COLUMN starts_at TEXT;
ALTER TABLE eventhub_web_staff ADD COLUMN expires_at TEXT;
ALTER TABLE eventhub_web_staff ADD COLUMN updated_at TEXT;

CREATE INDEX IF NOT EXISTS eventhub_web_staff_active_window
  ON eventhub_web_staff(event_id, account_id, starts_at, expires_at);

CREATE TRIGGER IF NOT EXISTS eventhub_web_staff_permissions_insert
BEFORE INSERT ON eventhub_web_staff
WHEN json_valid(NEW.permissions_json)=0
  OR EXISTS (
    SELECT 1 FROM json_each(NEW.permissions_json)
    WHERE type<>'text'
       OR value NOT IN (
         'attendance.view',
         'qr.entry',
         'qr.proof',
         'qr.exit',
         'shift.view'
       )
  )
  OR (NEW.starts_at IS NOT NULL AND NEW.expires_at IS NOT NULL
      AND julianday(NEW.expires_at)<=julianday(NEW.starts_at))
BEGIN
  SELECT RAISE(ABORT, 'Invalid Volunteer permissions or assignment window');
END;

CREATE TRIGGER IF NOT EXISTS eventhub_web_staff_permissions_update
BEFORE UPDATE OF permissions_json, starts_at, expires_at ON eventhub_web_staff
WHEN json_valid(NEW.permissions_json)=0
  OR EXISTS (
    SELECT 1 FROM json_each(NEW.permissions_json)
    WHERE type<>'text'
       OR value NOT IN (
         'attendance.view',
         'qr.entry',
         'qr.proof',
         'qr.exit',
         'shift.view'
       )
  )
  OR (NEW.starts_at IS NOT NULL AND NEW.expires_at IS NOT NULL
      AND julianday(NEW.expires_at)<=julianday(NEW.starts_at))
BEGIN
  SELECT RAISE(ABORT, 'Invalid Volunteer permissions or assignment window');
END;


-- Pending staff and Owner-issued invitations carry the same bounded Volunteer grant.
-- Legacy pending invitations that lack these fields receive a 30-day grant at acceptance.
ALTER TABLE eventhub_web_staff_invitations
  ADD COLUMN volunteer_permissions_json TEXT NOT NULL
  DEFAULT '["attendance.view","qr.entry","qr.proof","qr.exit","shift.view"]';
ALTER TABLE eventhub_web_staff_invitations ADD COLUMN volunteer_starts_at TEXT;
ALTER TABLE eventhub_web_staff_invitations ADD COLUMN volunteer_expires_at TEXT;

ALTER TABLE eventhub_admin_invitations
  ADD COLUMN volunteer_permissions_json TEXT NOT NULL
  DEFAULT '["attendance.view","qr.entry","qr.proof","qr.exit","shift.view"]';
ALTER TABLE eventhub_admin_invitations ADD COLUMN volunteer_starts_at TEXT;
ALTER TABLE eventhub_admin_invitations ADD COLUMN volunteer_expires_at TEXT;

CREATE TRIGGER IF NOT EXISTS eventhub_web_staff_invitation_permissions_insert
BEFORE INSERT ON eventhub_web_staff_invitations
WHEN json_valid(NEW.volunteer_permissions_json)=0
  OR EXISTS (
    SELECT 1 FROM json_each(NEW.volunteer_permissions_json)
    WHERE type<>'text'
       OR value NOT IN (
         'attendance.view',
         'qr.entry',
         'qr.proof',
         'qr.exit',
         'shift.view'
       )
  )
  OR (NEW.volunteer_starts_at IS NOT NULL AND NEW.volunteer_expires_at IS NOT NULL
      AND julianday(NEW.volunteer_expires_at)<=julianday(NEW.volunteer_starts_at))
BEGIN
  SELECT RAISE(ABORT, 'Invalid Volunteer invitation permissions or assignment window');
END;

CREATE TRIGGER IF NOT EXISTS eventhub_web_staff_invitation_permissions_update
BEFORE UPDATE OF volunteer_permissions_json,volunteer_starts_at,volunteer_expires_at ON eventhub_web_staff_invitations
WHEN json_valid(NEW.volunteer_permissions_json)=0
  OR EXISTS (
    SELECT 1 FROM json_each(NEW.volunteer_permissions_json)
    WHERE type<>'text'
       OR value NOT IN (
         'attendance.view',
         'qr.entry',
         'qr.proof',
         'qr.exit',
         'shift.view'
       )
  )
  OR (NEW.volunteer_starts_at IS NOT NULL AND NEW.volunteer_expires_at IS NOT NULL
      AND julianday(NEW.volunteer_expires_at)<=julianday(NEW.volunteer_starts_at))
BEGIN
  SELECT RAISE(ABORT, 'Invalid Volunteer invitation permissions or assignment window');
END;

CREATE TRIGGER IF NOT EXISTS eventhub_admin_invitation_permissions_insert
BEFORE INSERT ON eventhub_admin_invitations
WHEN json_valid(NEW.volunteer_permissions_json)=0
  OR EXISTS (
    SELECT 1 FROM json_each(NEW.volunteer_permissions_json)
    WHERE type<>'text'
       OR value NOT IN (
         'attendance.view',
         'qr.entry',
         'qr.proof',
         'qr.exit',
         'shift.view'
       )
  )
  OR (NEW.volunteer_starts_at IS NOT NULL AND NEW.volunteer_expires_at IS NOT NULL
      AND julianday(NEW.volunteer_expires_at)<=julianday(NEW.volunteer_starts_at))
BEGIN
  SELECT RAISE(ABORT, 'Invalid Volunteer invitation permissions or assignment window');
END;

CREATE TRIGGER IF NOT EXISTS eventhub_admin_invitation_permissions_update
BEFORE UPDATE OF volunteer_permissions_json,volunteer_starts_at,volunteer_expires_at ON eventhub_admin_invitations
WHEN json_valid(NEW.volunteer_permissions_json)=0
  OR EXISTS (
    SELECT 1 FROM json_each(NEW.volunteer_permissions_json)
    WHERE type<>'text'
       OR value NOT IN (
         'attendance.view',
         'qr.entry',
         'qr.proof',
         'qr.exit',
         'shift.view'
       )
  )
  OR (NEW.volunteer_starts_at IS NOT NULL AND NEW.volunteer_expires_at IS NOT NULL
      AND julianday(NEW.volunteer_expires_at)<=julianday(NEW.volunteer_starts_at))
BEGIN
  SELECT RAISE(ABORT, 'Invalid Volunteer invitation permissions or assignment window');
END;
