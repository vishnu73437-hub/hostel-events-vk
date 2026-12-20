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
