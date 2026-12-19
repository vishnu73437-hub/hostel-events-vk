# Data Model and Migration Strategy

## 1. Data safety statement

The existing D1 database is authoritative for the live EventHub records. Preserve all existing users, events, pending registrations, approved guests, QR identities, checkpoint scans, volunteer assignments, audit history, announcement delivery history and Sheets outbox state.

**Never reset, recreate, truncate or replace the production database to implement the redesign.** Any schema change must be additive where possible, reviewed against the actual live schema and rehearsed against a copy.

## 2. Existing data inventory observed in Worker SQL

The Worker source references the following existing tables. This is a source-derived inventory, **not** a complete authoritative DDL export; the production D1 schema must be introspected before designing migrations.

| Area | Observed tables |
|---|---|
| Users and administration | `app_users`, `app_admins`, `event_app_users` |
| Events and configuration | `events`, `event_app_settings`, `pass_design`, `brandbook` |
| Registration and passes | `pending_registrations`, `guests`, `eventhub_pass_downloads` |
| Volunteers and stations | `event_volunteers`, `event_checkpoints`, `event_checkpoint_assignments`, `event_checkpoint_scans` |
| Attendance/workflow | `event_exit_records`, `proof_storage`, `proof_not_collected`, `scans` |
| Communications | `event_notices`, `event_announcements`, `announcement_deliveries` |
| Operations and integrations | `audit_log`, `event_backup_snapshots`, `event_storage_configs`, `sheets_outbox` |

The repository does not include a complete baseline schema migration for all production tables. Do not reconstruct production DDL solely from query references.

## 3. Account-auth schema present on staging

The staging branch includes these proposed/additive tables:
- `accounts`
- `account_identities`
- `account_challenges`
- `account_sessions`
- `account_recovery_codes`
- `account_totp`
- `account_auth_attempts`
- `account_oauth_states`
- `account_oauth_pending`
- `telegram_email_challenges`

It also adds profile fields to `accounts` via `0003_account_profile.sql`.

These migrations are not proof that the schema is present in production. The branch setup notes state that the auth migration has not been applied to the live D1 database.

## 4. Migration naming issue

Two files share the `0002_` prefix:
- `0002_account_auth.sql`
- `0002_account_oauth_states.sql`

Before adopting a formal migration runner, consolidate/rename the sequence into unique ordered migration identifiers and verify dependency order. The OAuth-state migration expects the account/identity tables to exist and rebuilds `account_identities` while copying existing identity rows. Do not run these files in arbitrary order.

## 5. Target logical entities

The target product will likely require the following entities (names are conceptual; final physical schema is subject to live-schema inspection and normalization):

- `accounts`, `account_identities`, `account_sessions`, `account_verifications`, `account_consents`
- `platform_roles`, `permissions`, `role_permissions`, `account_role_grants`
- `events`, `event_translations`, `event_categories`, `event_media`, `event_visibility_rules`
- `event_organizers`, `organizer_tasks`
- `event_sessions`, `session_venues`
- `registration_forms`, `registration_fields`, `registrations`, `registration_answers`, `registration_status_history`, `waitlist_entries`
- `ticket_types`, `ticket_inventory`, `ticket_entitlements`, `ticket_transfers`
- `payment_transactions`, `payment_webhook_events`, `refunds`, `payment_reconciliation`
- `qr_credentials`, `qr_credential_history`
- `checkin_stations`, `station_assignments`, `attendance_records`, `scan_attempts`, `offline_sync_batches`
- `notifications`, `notification_preferences`, `notification_deliveries`, `reminder_schedules`
- `community_threads`, `community_posts`, `community_reactions`, `community_polls`, `moderation_reports`
- `certificate_templates`, `certificates`, `certificate_revocations`
- `surveys`, `survey_questions`, `survey_responses`
- `audit_log`, `integration_configs`, `webhook_deliveries`, `backup_jobs`

Prefer stable internal IDs, explicit foreign keys, unique constraints for idempotency, timestamps with a consistent UTC policy, and indexes designed from measured query patterns.

## 6. Key invariants

1. One internal account may link multiple verified identity providers, but one provider subject maps to only one account.
2. Matching email alone never silently merges accounts.
3. A participant cannot register twice for the same unique event/session entitlement unless the event explicitly supports multiple ticket quantities.
4. Ticket inventory cannot oversell unless the event's explicit policy allows it.
5. Registration approval and payment requirements gate QR credential issuance.
6. A QR credential is revocable and is not a bearer of personal details.
7. A participant cannot be checked in twice for the same attendance scope; cross-station uniqueness must be enforced in the database transaction.
8. Offline scan data is a pending client capture until server verification; local data is not authoritative attendance.
9. Every station check-in records event/session, station, volunteer, server timestamp and decision.
10. Archived events retain historical registrations, passes, attendance and audit records.
11. Payment webhook processing is authenticated and idempotent.
12. Refunds, transfers, role grants and certificate revocations are auditable.

## 7. Safe migration workflow

1. Read the actual production D1 schema and migration history without changing it.
2. Export a protected backup and record row counts/checksums for critical tables.
3. Design a migration that is additive and compatible with the current Worker version.
4. Test migration and rollback/recovery on an isolated database copy.
5. Test old and new application versions against the migrated schema.
6. Validate foreign keys, indexes, unique constraints and representative data.
7. Apply to staging first; verify data preservation and application behavior.
8. Obtain explicit production approval before production migration.
9. Monitor errors and key row counts after release.
10. Keep a documented forward-fix/restore plan; a D1 Time Travel restore rewinds the whole database and is not a routine per-table rollback.

## 8. Required schema discovery before implementation

- Obtain the complete D1 `sqlite_master` inventory and table definitions.
- Inspect indexes, foreign keys, triggers and migration history.
- Determine actual production schema version and whether any auth tables already exist.
- Reconcile `app_users`/VK identity with the new `accounts` model without breaking legacy sessions.
- Confirm retention and deletion obligations for personal data, payments, attendance and backups.


## 9. Production Support additions — 19 December 2026

The following additive migrations were rehearsed on the isolated `DB_RESTORE_TEST` database before application to production D1:

- `0008_support_inbox.sql`: `eventhub_support_threads`, `eventhub_support_messages`, `eventhub_support_assignment_history`, `eventhub_support_alerts`, `eventhub_support_settings`.
- `0009_support_business_calendar.sql`: weekday business-hours and closure JSON settings plus deduplicated due-soon prealerts.
- `0010_event3_free_general_admission.sql`: idempotent Event 3 free General Admission ticket reconciliation and a line item only for the existing approved registration; no new registration or pass credential.
- `0011_support_maileroo_outbox.sql`: separate durable Support Maileroo outbox; it is not the registration-linked email delivery table.
- `0012_support_private_attachments.sql`: attachment metadata only. File bytes are kept in the existing private B2 bucket; the table stores SHA-256, safe object key, visibility and `not_scanned` status.

Production D1 now includes these tables. At the 19 December 2026 v47 checkpoint, Support thread/message/attachment/outbox row counts were all zero and `PRAGMA foreign_key_check` returned zero violations. The production ticket catalogue contains one active zero-price unlimited General Admission type and one ticket line item tied to the preserved approved pass. No production reset/reseed was used.

Attachment policy currently enforced in the Web API: PDF, JPEG, PNG, WebP and UTF-8 plain text only; maximum 10 MB/file and 20 attachments/thread; byte signatures validated; Guest queries/downloads are account-owned and exclude internal-only files; Admin access is role-gated; downloads stream through the Worker as octet-stream with `nosniff` and private/no-store headers. Antivirus scanning, attachment deletion/retention automation and real authenticated upload/download acceptance are still open.
