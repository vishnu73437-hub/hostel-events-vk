-- Tighten the single-Primary-Super-Admin invariant.
-- 0017 prevented another account from becoming Super Admin but allowed the
-- owner account to receive a duplicate global grant. This migration closes
-- that duplicate-grant edge case without changing existing role data.

DROP TRIGGER IF EXISTS eventhub_single_primary_super_admin_insert;
DROP TRIGGER IF EXISTS eventhub_single_primary_super_admin_update;

CREATE TRIGGER eventhub_single_primary_super_admin_insert
BEFORE INSERT ON eventhub_web_roles
WHEN NEW.role = 'super_admin'
 AND NEW.event_id IS NULL
 AND (
   NEW.account_id <> (SELECT account_id FROM eventhub_primary_owner WHERE singleton = 1)
   OR EXISTS (
     SELECT 1 FROM eventhub_web_roles
     WHERE role = 'super_admin' AND event_id IS NULL AND active = 1
   )
 )
BEGIN
  SELECT RAISE(ABORT, 'Exactly one active global Primary Super Admin is permitted');
END;

CREATE TRIGGER eventhub_single_primary_super_admin_update
BEFORE UPDATE OF account_id, role, event_id, active ON eventhub_web_roles
WHEN NEW.role = 'super_admin'
 AND NEW.event_id IS NULL
 AND (
   NEW.account_id <> (SELECT account_id FROM eventhub_primary_owner WHERE singleton = 1)
   OR EXISTS (
     SELECT 1 FROM eventhub_web_roles
     WHERE role = 'super_admin' AND event_id IS NULL AND active = 1 AND id <> OLD.id
   )
 )
BEGIN
  SELECT RAISE(ABORT, 'Exactly one active global Primary Super Admin is permitted');
END;
