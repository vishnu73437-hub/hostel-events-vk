-- Event 3 is explicitly configured as free admission with unlimited capacity and no sessions.
-- Reconcile its missing General Admission ticket type without creating registrations or changing passes.
-- Backfill only existing approved registrations with an already-issued pass and QR hash.
-- The INSERTs are idempotent; historical registration state and pass credentials are untouched.

INSERT INTO eventhub_web_ticket_types
  (id,event_id,session_id,name,description,price_minor,currency,quantity,sales_start,sales_end,active,created_at,updated_at)
SELECT
  'eventhub-event-3-general-admission-free',
  e.id,
  NULL,
  'General Admission · Свободный вход',
  'Free admission / Бесплатный вход. One admission ticket is attached to each approved registration.',
  0,
  'RUB',
  NULL,
  NULL,
  NULL,
  1,
  datetime('now'),
  datetime('now')
FROM events e
JOIN eventhub_web_event_content c ON c.event_id=e.id
WHERE e.id=3
  AND e.status='active'
  AND e.active=1
  AND e.archived_at IS NULL
  AND e.registration_open=1
  AND c.payment_mode='free'
  AND c.capacity IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM eventhub_web_sessions s
    WHERE s.event_id=e.id AND s.status='active'
  )
  AND NOT EXISTS (
    SELECT 1 FROM eventhub_web_ticket_types existing
    WHERE existing.event_id=e.id AND existing.active=1
  );

UPDATE eventhub_web_event_content
SET category='cultural',updated_at=datetime('now')
WHERE event_id=3 AND category='culture';

INSERT INTO eventhub_web_registration_tickets
  (id,registration_id,ticket_type_id,session_id,quantity,unit_price_minor,currency,created_at,holder_account_id)
SELECT
  lower(hex(randomblob(16))),
  r.id,
  t.id,
  NULL,
  1,
  0,
  'RUB',
  COALESCE(r.approved_at,r.created_at,datetime('now')),
  r.account_id
FROM eventhub_web_registrations r
JOIN eventhub_web_ticket_types t
  ON t.event_id=r.event_id
 AND t.id='eventhub-event-3-general-admission-free'
 AND t.active=1
WHERE r.event_id=3
  AND r.status='approved'
  AND r.pass_code IS NOT NULL
  AND r.qr_token_hash IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM eventhub_web_registration_tickets existing
    WHERE existing.registration_id=r.id AND existing.session_id IS NULL
  );

INSERT INTO eventhub_web_audit
  (id,actor_account_id,action,target_type,target_id,details_json,created_at)
SELECT
  'eventhub-event-3-free-ticket-reconciliation-20261219',
  sr.account_id,
  'automated_free_ticket_inventory_reconciled',
  'event',
  '3',
  json_object(
    'actor_kind','automated_reconciliation',
    'authorization','explicit_project_owner_authorization',
    'ticket_type_id','eventhub-event-3-general-admission-free',
    'price_minor',0,
    'currency','RUB',
    'quantity',NULL,
    'existing_approved_registrations_backfilled',
      (SELECT COUNT(*) FROM eventhub_web_registration_tickets rt
       JOIN eventhub_web_registrations r ON r.id=rt.registration_id
       WHERE r.event_id=3 AND rt.ticket_type_id='eventhub-event-3-general-admission-free')
  ),
  datetime('now')
FROM eventhub_web_roles sr
WHERE sr.role='super_admin'
  AND sr.event_id IS NULL
  AND sr.active=1
  AND NOT EXISTS (
    SELECT 1 FROM eventhub_web_audit
    WHERE id='eventhub-event-3-free-ticket-reconciliation-20261219'
  )
  AND EXISTS (
    SELECT 1 FROM eventhub_web_ticket_types
    WHERE id='eventhub-event-3-general-admission-free'
  )
LIMIT 1;
