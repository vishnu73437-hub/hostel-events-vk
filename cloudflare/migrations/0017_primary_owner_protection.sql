-- EventHub Primary Owner protection.
-- This migration binds the existing single active global Super Admin to a stable,
-- immutable Primary Owner identity. It does not create, promote or modify accounts.
-- Apply to production only after a fresh encrypted backup and isolated rehearsal.

CREATE TABLE IF NOT EXISTS eventhub_primary_owner (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  account_id TEXT NOT NULL UNIQUE REFERENCES accounts(id) ON DELETE RESTRICT,
  established_at TEXT NOT NULL,
  established_by TEXT NOT NULL DEFAULT 'migration'
);

INSERT OR IGNORE INTO eventhub_primary_owner(singleton, account_id, established_at, established_by)
SELECT 1, account_id, datetime('now'), 'migration:existing_global_super_admin'
FROM eventhub_web_roles
WHERE role = 'super_admin' AND event_id IS NULL AND active = 1
ORDER BY created_at ASC
LIMIT 1;

-- Refuse silent replacement or removal of the Primary Owner identity.
CREATE TRIGGER IF NOT EXISTS eventhub_primary_owner_no_update
BEFORE UPDATE ON eventhub_primary_owner
BEGIN
  SELECT RAISE(ABORT, 'Primary Owner identity is immutable');
END;

CREATE TRIGGER IF NOT EXISTS eventhub_primary_owner_no_delete
BEFORE DELETE ON eventhub_primary_owner
BEGIN
  SELECT RAISE(ABORT, 'Primary Owner identity cannot be deleted');
END;

-- The Primary Owner must retain an active global Super Admin grant.
CREATE TRIGGER IF NOT EXISTS eventhub_primary_owner_role_no_delete
BEFORE DELETE ON eventhub_web_roles
WHEN OLD.account_id = (SELECT account_id FROM eventhub_primary_owner WHERE singleton = 1)
 AND OLD.role = 'super_admin'
 AND OLD.event_id IS NULL
BEGIN
  SELECT RAISE(ABORT, 'Primary Owner role cannot be deleted');
END;

CREATE TRIGGER IF NOT EXISTS eventhub_primary_owner_role_no_downgrade
BEFORE UPDATE OF account_id, role, event_id, active ON eventhub_web_roles
WHEN OLD.account_id = (SELECT account_id FROM eventhub_primary_owner WHERE singleton = 1)
 AND OLD.role = 'super_admin'
 AND OLD.event_id IS NULL
 AND (NEW.account_id <> OLD.account_id OR NEW.role <> 'super_admin' OR NEW.event_id IS NOT NULL OR NEW.active <> 1)
BEGIN
  SELECT RAISE(ABORT, 'Primary Owner role cannot be downgraded or deactivated');
END;

-- Do not allow another account to acquire a second global Super Admin grant.
CREATE TRIGGER IF NOT EXISTS eventhub_single_primary_super_admin_insert
BEFORE INSERT ON eventhub_web_roles
WHEN NEW.role = 'super_admin'
 AND NEW.event_id IS NULL
 AND NEW.account_id <> (SELECT account_id FROM eventhub_primary_owner WHERE singleton = 1)
BEGIN
  SELECT RAISE(ABORT, 'A second global Super Admin is not permitted');
END;

CREATE TRIGGER IF NOT EXISTS eventhub_single_primary_super_admin_update
BEFORE UPDATE OF account_id, role, event_id ON eventhub_web_roles
WHEN NEW.role = 'super_admin'
 AND NEW.event_id IS NULL
 AND NEW.account_id <> (SELECT account_id FROM eventhub_primary_owner WHERE singleton = 1)
BEGIN
  SELECT RAISE(ABORT, 'A second global Super Admin is not permitted');
END;

-- Protect the account itself from suspension, disabling or deletion.
CREATE TRIGGER IF NOT EXISTS eventhub_primary_owner_account_no_delete
BEFORE DELETE ON accounts
WHEN OLD.id = (SELECT account_id FROM eventhub_primary_owner WHERE singleton = 1)
BEGIN
  SELECT RAISE(ABORT, 'Primary Owner account cannot be deleted');
END;

CREATE TRIGGER IF NOT EXISTS eventhub_primary_owner_account_no_suspend
BEFORE UPDATE OF status ON accounts
WHEN OLD.id = (SELECT account_id FROM eventhub_primary_owner WHERE singleton = 1)
 AND NEW.status <> 'active'
BEGIN
  SELECT RAISE(ABORT, 'Primary Owner account cannot be suspended or disabled');
END;

-- Post-migration verification:
-- SELECT * FROM eventhub_primary_owner;
-- SELECT role, event_id, active, COUNT(*) FROM eventhub_web_roles GROUP BY role, event_id, active;
