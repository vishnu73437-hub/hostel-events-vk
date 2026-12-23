# EventHub platform feature implementation status

Production architecture remains GitHub Pages for the frontend and Cloudflare Workers + D1 for the backend. Vercel is not part of the production architecture.

## Released backend foundation

The additive migration `0005_eventhub_platform_features.sql` creates tables for:
- Event sessions, ticket types and registration ticket ownership (ticket transfers are disabled; the transfer table and records are preserved)
- Event-scoped staff invitations and volunteer shifts
- In-app notification inbox, deduplication and per-account delivery preferences
- Event discussions, comments, polls and surveys
- Certificate records and public verification codes
- Idempotent offline scan synchronization
- Backup job metadata

The public API Worker currently runs version 21 (deployment 100%). It preserves the `AUTH` service binding, `DB` D1 binding, `EVENTHUB_INTERNAL_SECRET` and `PASS_SIGNING_SECRET`.

Implemented API families include:
- Session and ticket-type administration, public session/ticket listing
- Ticket transfer initiation and acceptance, with holder identity stored separately from the registration owner
- Staff invitation creation and acceptance
- Organizer shift creation and volunteer shift listing/responding
- Participant inbox, read state and notification preferences
- Targeted in-app announcements for participants, volunteers, organizers or all active accounts (maximum 500 recipients per request)
- Discussions, polls, survey publishing and responses
- Certificate issuance and public verification
- Idempotent offline attendance sync
- Admin aggregate analytics
- Account session listing and revocation

## Frontend status (feature branch under validation)

- Frontend remains GitHub Pages; backend remains Cloudflare Workers + D1. No Vercel deployment is part of this release.
- PWA manifest and static-shell service worker are present. API/auth responses are deliberately never cached.
- Volunteer scanner uses IndexedDB to queue scans offline and only removes accepted scans after the server verifies them.
- Participant registration now loads session and ticket catalogues, submits multi-session ticket selections and links participants to ticket inventory.
- Participant ticket inventory and transfer initiation/acceptance screens are connected to the API. Ticket transfer backend ownership checks were corrected to validate the registration status.
- Staff invitation creation/acceptance, volunteer shift scheduling/responding, participant certificate inventory and admin aggregate analytics/export screens are connected on the feature branch.
- The latest GitHub Actions runs for the feature branch are validating the GitHub Pages build, preview contract and responsive browser behavior; do not merge until all latest-head checks pass.

## Not yet complete / external dependencies

These are not to be represented as finished production features until the complete UI, workflow and end-to-end tests exist:
- Complete ticket lifecycle testing with real recipient accounts, concurrent capacity contention, cancellation/reissue, and payment/refund policy. The UI/API work is committed on a feature branch but not yet released.
- Automatic staff invitation email delivery. The current workflow generates a one-time token for the admin to deliver through a trusted channel; email dispatch is not connected.
- Media upload and event galleries: a private Backblaze B2 bucket (`eventhub-private`, `eu-central-003`) is provisioned and configured on the production `eventhub-web-api` Worker. Authenticated upload/download/delete routes, MIME/size/purpose allowlists, event role checks, B2 HEAD verification and D1 object metadata are deployed. R2 remains disabled. Current D1 object metadata contains two backup-purpose records and no fresh media-upload acceptance evidence; the authenticated B2 PUT/HEAD/GET/DELETE provider check and real user upload journey are still required before media storage is accepted end-to-end.
- Cloudflare Images was checked as an alternative for photo-only galleries, but the connected Cloudflare account API returned 403 for Images statistics; it is not currently an available verified path. It would also not cover general documents and backup archives.
- Discussion comments, complete community moderation, poll/survey management and results UI
- Branded certificate PDF template generation and direct participant download. Current participant screen can print/save the verification record as PDF, but there is no generated branded certificate document yet.
- Full Excel workbook export. Current analytics export is CSV (Excel-compatible) and PDF is browser print-to-PDF.
- Encrypted backup, verification and isolated restore handlers are deployed on `eventhub-web-api`. The Worker exports production D1 data with BLOB-safe serialization, encrypts with AES-256-GCM and writes to private B2; a verify route checks/decrypts the archive; a restore-test route writes only to the separate `DB_RESTORE_TEST` database. End-to-end acceptance remains outstanding until an admin runs a real production backup, verifies it and completes a schema/row-count-checked restore in the isolated database. Production D1 has not been overwritten for testing.
- Stronger authentication controls beyond existing provider/password auth and session revocation; two-factor authentication is explicitly out of scope in the current master prompt.
- Real Google/Telegram user-consent sign-in and real inbox email-delivery round-trip testing. Automated checks currently validate OAuth redirects/callback relay and email-service wiring, not a human consent-and-inbox receipt.

## Release gate

PR #17 has been merged. The static frontend is published from GitHub `main` through GitHub Pages; Cloudflare Workers + D1 provide the backend. The production `eventhub-web-api` Worker is deployed separately from the Pages workflow. GitHub Actions has passed the current frontend publication workflow and the storage-related Worker syntax/contract and anonymous live-smoke checks. Authenticated B2 and encrypted backup/restore acceptance remains open until those operations are actually performed and verified. Do not claim a feature is production-ready solely because a route or UI exists.

## Data safety

The production migration and additive inbox columns/index were applied without deleting existing rows. No dummy registrations, events, tickets or users were inserted. No restore was run against production data.


## Release-state correction — 18 December 2026

This addendum supersedes the earlier statement that PR #17 is awaiting merge: **PR #17 has been merged into `main`**. The registration/ticket/transfer, staff invitation, volunteer shift, participant certificate inventory, community moderation/results and admin analytics UI/API changes are integrated in the repository. This does not mean every external workflow has passed live acceptance.

The frontend is published through the GitHub Pages workflow on `main`; Cloudflare Workers + D1 remain the backend. Vercel is not used as the frontend host.

Backblaze B2 is provisioned as the private object store, its configuration is deployed on `eventhub-web-api`, and migration 0006 is applied to production D1. R2 remains disabled. Encrypted backup, verification and isolated restore-test handlers are deployed. **Still not accepted end-to-end:** administrator-authenticated B2 object round-trip and a real encrypted production-D1 backup followed by verification and restore into the isolated D1 database. Do not equate anonymous route-denial checks with successful storage/restore acceptance.


## Current audit correction — 19 December 2026

This dated addendum supersedes the older role catalog and legacy Organizer feature references above where they conflict with the current authoritative Production Implementation Master Prompt. Historical source notes are retained for audit history; they do not authorize an Organizer role in the current product.

- Exactly four roles are approved: **Super Admin, Admin, Volunteer and Guest**. Organizer, Custom Admin, Event Manager and Participant are not separate current application roles.
- The production/rbac-four-roles review branch updates server-side global Admin scoping, Super Admin-only Admin privilege changes, last-Super-Admin protection, Volunteer-only staff invitations, Organizer API retirement, event storage authorization and the matching frontend workspaces. It also adds a daily encrypted B2 backup scheduler with D1 job history and download/decryption/manifest checks. These changes have **not** been merged or deployed.
- The production D1 read-only inventory on 19 December 2026 found one account with one active Super Admin grant, zero Organizer role grants, zero staff assignments, zero pending staff invitations, zero registrations and zero issued tickets. No role migration or D1 write was performed.
- The current production D1 inventory found one active event, two archived events, two active backup-purpose storage-object metadata records, zero rows in eventhub_web_backup_jobs and zero legacy backup snapshots. The isolated DB_RESTORE_TEST D1 currently lists zero tables. The successful 18 December B2/restore record above is historical evidence, not proof that a scheduled backup job is currently running or that the isolated database is presently populated.
- The latest auth Worker settings readback (19 December 2026) confirms observability and invocation logs enabled, query-string redaction enabled, traces disabled, and the existing binding names retained. Google, Telegram and Maileroo secret binding names are present; secret values were not read. The deployed Web API cron runs every 15 minutes but its current scheduled handler only retries notification jobs and sends event reminders; it does not create database backups.
- On review branch commit `a43849b`, Worker syntax/contracts, preview/PWA validation, Pages build artifact and Chromium/WebKit responsive smoke tests all passed. A later documentation-only commit is being rechecked. The Pages deploy and production-verification jobs are skipped for pull requests; no review-branch release occurred.
- Current production acceptance remains open for real OAuth consent/token/session journeys, actual Maileroo inbox receipt, real guest registration/ticket/QR journeys, mobile camera/offline scanner acceptance, a fresh verified B2 backup plus isolated restore, and the full support/notification/administration requirements in the master prompt.

See docs/PRODUCTION_IMPLEMENTATION_CHECKPOINT_2026-12-19.md for the complete current inventory, feature classifications, release blockers and priority plan.
