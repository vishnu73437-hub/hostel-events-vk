# EventHub Production Implementation Checkpoint — 19 December 2026

**Purpose:** Current evidence-based audit against the EventHub Production Implementation Master Prompt.  
**Status:** Audit and first security implementation slice in progress. This document does not declare production acceptance.

## 1. Canonical architecture

| Layer | Verified target / resource | Current evidence |
|---|---|---|
| Frontend source | [`vishnu73437-hub/hostel-events-vk`](https://github.com/vishnu73437-hub/hostel-events-vk) | GitHub repository accessible; default branch is `main`. |
| Frontend hosting | GitHub Pages | Latest observed successful deploy workflow on `main`: run `50397837251`, commit `bc66cfc4914d820fb98a754987c3ac6d435858d8`. |
| Production URL | https://ksmuhostel5.cc.cd/ | Target URL in source/config. Could not independently load it from this audit session; current live-page verification remains open. |
| Public Web API | Cloudflare Worker `eventhub-web-api` | Deployed; production D1 and separate restore D1 bindings present. Latest observed deployment ID `a5ee3495-d57a-4cbf-bccb-27fef6c089f2`, version `788dfd64-1732-4d27-9514-cdbf7d3bba21`, 100% traffic, created 18 December 2026 19:41 UTC. |
| Authentication | Cloudflare Worker `eventhub-vk` | Deployed from the auth-only entrypoint. Latest observed deployment `d21ba4bb-333b-4d65-8206-ef8b3837438c`, version `cc8c9b97-2c8f-4785-b9ee-bca6eaaacd02`, 100% traffic, created 19 December 2026 04:22 UTC. |
| Production database | D1 `eventhub-db`, ID `87928d1e-9bf6-49ee-9082-0631f9933333` | Read-only inventory completed; 64 tables. No data rows were written or deleted in this audit. |
| Isolated restore database | `eventhub-restore-rehearsal-20261218`, ID `5edd6b2e-158b-4758-97df-b4ea06b76a44` | Separate database binding confirmed; current read-only D1 review found 64 application tables plus `_cf_KV`. Its event records are stale relative to current production; it is not accepted as a fresh restore. It was not modified during this audit. |
| Private object/backup storage | Backblaze B2 bucket `eventhub-private`, EU region `eu-central-003` | Existing Worker configuration and secret binding names verified. Secret values were not retrieved. |

The frontend remains GitHub Pages. No Vercel migration or frontend deployment was performed. The legacy `cloudflare/worker.js` entrypoint must not be deployed over `eventhub-vk`; the authentication Worker uses `cloudflare/auth.js`, and the Web API uses `cloudflare/web-api/worker.js`.

## 2. Production data baseline (read-only)

The following counts were read directly from production D1 on 19 December 2026. Queries were aggregate/read-only except for selecting the public active event record; no private account fields, emails, QR credentials or token hashes were extracted for this report.

| Item | Observed value |
|---|---:|
| Accounts | 1 |
| Active Super Admin grants | 1 |
| Organizer role grants (active or inactive) | 0 |
| Staff assignments | 0 |
| Pending staff invitations | 0 |
| Active events | 1 |
| Archived events | 2 |
| Registrations | 0 |
| Issued ticket records | 0 |
| Email notification records | 0 |
| Backup job records | 0 |
| Legacy backup snapshot records | 0 |
| Active D1 storage objects whose purpose is `backup` | 2 |

The existing active event is **“Christmas party 🧑‍🎄🎄”**, scheduled for **3 January 2027 at 19:00**; its production record is active and registration is open. It was already present and was not created or modified by this audit.

No production D1 reset, reseed, migration, restoration, role conversion, account creation, registration creation or ticket creation was performed.

## 3. First implementation slice — four-role RBAC

A review branch, `production/rbac-four-roles`, was created from `main`. It is not merged and none of these code changes have been deployed to production.

### Changes committed to the review branch

- `isAdmin` now requires a platform-wide Admin or Super Admin grant; an event-scoped Admin grant alone no longer qualifies for platform-wide administrative endpoints.
- A separate `isSuperAdmin` predicate is used for Admin privilege changes.
- The Admin role assignment API accepts only Admin and Volunteer grants. Only Super Admin may assign Admin privileges; Volunteer assignments require an event.
- Revoking an Admin or Super Admin grant requires Super Admin authority.
- The API rejects any attempt to deactivate the last active Super Admin.
- Staff invitations are Volunteer-only, and legacy invitations with any other role are rejected when accepted.
- The former Organizer events endpoint returns HTTP 410. Legacy Organizer registration-read/export endpoints now require a platform-wide Admin. The retained legacy shift URL is an Admin-only compatibility alias.
- The Admin shift endpoints require a platform-wide Admin and return data only through the Admin grant scope.
- Organizer is removed from new announcement audiences and storage authorization checks.
- The frontend's active `/me` route is labelled Guest, active workspace sidebar contains Guest / Volunteer / Admin, the Organizer route is no longer routed, and the active Admin page hides Admin privilege controls from non-Super Admins.
- Contract tests have been updated to cover global role scope, Super Admin-only privilege changes, the last-Super-Admin guard, Organizer retirement, and the Admin shift API.
- `docs/ROLES_AND_PERMISSIONS.md` now documents the four-role policy and the safe migration boundary.

**Important:** these are source changes on a review branch. Until GitHub Actions passes, review is complete, the pull request is merged and the Cloudflare Web API is safely deployed, production continues running the previously deployed API/frontend versions.

## 4. Security/configuration finding

The deployed authentication Worker settings previously exposed query strings in observability logs. OAuth callback and handoff requests use query parameters, so this was a meaningful logging/privacy risk.

The Worker settings were changed and read back from Cloudflare:
- Observability enabled.
- Invocation/request logs enabled and persisted.
- Query-string redaction enabled.
- Traces remain disabled.
- Existing Worker binding names, including the production D1 binding, Google, Telegram and Maileroo configuration, and internal service/storage bindings were preserved in the latest settings readback.

The settings API treated an initial partial update as a replacement of settings rather than a merge. That first version temporarily disabled observability; the full prior logging configuration was immediately restored with redaction enabled. The latest Cloudflare deployment is version `cc8c9b97-2c8f-4785-b9ee-bca6eaaacd02` at 100% traffic, and the latest settings readback confirms redaction and logging are enabled. Runtime log redaction behavior has not yet been independently verified with a controlled OAuth callback.

No secret value was read, printed or written to GitHub.

## 5C. Backup acceptance failure diagnosis and production hotfix (19 December 2026)

- Super Admin ran the full acceptance sequence. B2 PUT/HEAD/GET/DELETE passed and the temporary object was removed. Authenticated file upload/download/byte-for-byte/delete passed. A fresh encrypted backup was created: `4cac4802-1b42-4a69-aa4f-00924f10b220`, 64 tables, 584 rows, 476,295 bytes.
- Production D1 confirms the backup metadata row is active and points to `backups/2026-12-19/4cac4802-1b42-4a69-aa4f-00924f10b220.ehb`. The backup is retained; no duplicate backup was created during diagnosis.
- The full sequence failed at the next GET verification request. The deployed Worker source assigned `restoreStage` twice in the backup-verification handler without declaring it in that handler. In module strict mode this throws a `ReferenceError`, which surfaced in the frontend as `Failed to fetch`.
- Fixed the undeclared assignment in GitHub main commit `c9744ab1c61b7ff3bf38b8fc3073b78312023b6c`; added a regression contract test in `c42e187c418ac784e26d4932643cb0b8a60006ad`. Worker CI and the live API smoke workflow passed.
- Deployed the targeted Worker version `2dc5819e-e445-4d51-8f93-f0956abe12d8` to 100% via deployment `7d7da5d7-25ea-4058-a3c9-f53159015b05`. Verified the deployed source no longer assigns undeclared `restoreStage`; the original D1, isolated restore D1, AUTH service, B2 vars/secrets, backup key and 15-minute cron schedule remain configured.
- Next acceptance action: use the existing backup ID above to run **Verify backup**, then **Restore test** separately from the Super Admin storage page. Do not rerun the full acceptance sequence or create another backup unless verification proves this archive unusable.

## 5B. Updated live backup/restore evidence (read-only, 19 December 2026)

- Cloudflare API confirms `eventhub-web-api` has the production bindings for `DB`, `DB_RESTORE_TEST`, B2 credentials and the encryption-key secret. Secret names were inspected; secret values were not read.
- The deployed Worker has a 15-minute cron trigger (`*/15 * * * *`). Its current source scheduled handler performs notification retries and event reminders; it does not create database backups.
- Production D1 contains two active encrypted-backup object metadata rows from 18 December 2026 (468,887 bytes and 464,895 bytes). Their checksums and object keys are recorded. The corresponding `eventhub_web_backup_jobs` table currently has zero rows, so backup history is not durably linked to these objects.
- The isolated restore D1 currently contains 64 application tables plus Cloudflare's `_cf_KV` table. Its restored `events` table contains two older archived test events, not the current production Christmas party. The isolated database is therefore stale and does not prove a current restore. Its role table has one active Super Admin; registration and ticket tables are empty.
- A fresh B2 download/decryption/integrity verification and a new isolated restore have not been performed in this session because the authenticated Super Admin browser session required by the production API is not available here. Do not treat the two object metadata rows or the stale restore database as current recovery acceptance.
- The review branch now contains an idempotent daily backup scheduler implementation that writes durable D1 job history, uploads encrypted archives to B2, checks HEAD size, downloads the object again, verifies exact payload equality, decrypts AES-GCM, validates the manifest and row counts, and records the result. All four latest-head GitHub Actions checks passed on review commit `0fd5f35`: Worker syntax/contracts, preview/PWA validation, Pages build artifact, and responsive Chromium/WebKit smoke tests. The Admin storage navigation and page guard now expose backup controls only to Super Admin; the backend independently enforces the same role. The Pages deploy and production-verification jobs were correctly skipped because this is a pull-request event. It has not been deployed or completed a real B2 run. It is not production-active.

## 5A. Four-role database migration and backup authorization (review branch)

- Added `cloudflare/migrations/0007_four_role_rbac.sql`. It snapshots historical Organizer grants, staff assignments and every Organizer invitation status into three legacy archive tables before rebuilding active grants to `super_admin/admin/volunteer` and active staff/invitations to `volunteer` only. Guest remains implicit (no privileged grant).
- The migration was executed against a local in-memory SQLite fixture with sample active/inactive role grants and accepted/pending/revoked invitations. It preserved Organizer rows in the three archive tables, retained Super Admin/Volunteer rows, passed `PRAGMA foreign_key_check`, and rejected new Organizer inserts. This is not a D1 migration test or a production restore rehearsal.
- A read-only schema review found no other tables with foreign-key references to the three active role/staff tables. The migration is still not applied to production.
- In the review branch, backup creation, verification, isolated restore test and B2 provider diagnostics now require a platform-wide Super Admin. Backup-purpose objects are inaccessible to other roles even if they otherwise have global Admin or owner access.
- The currently deployed Worker handler is not a backup scheduler. It retries failed notification jobs and sends event reminders. The review branch now implements daily backup execution at 02:15 UTC with retry windows at 02:30/02:45, but it has not been deployed.

## 5. Backup and restore evidence reconciliation

The repository's earlier production compatibility record dated 18 December 2026 documents a successful B2 object round-trip and encrypted AES-256-GCM backup/isolated restore rehearsal (64 tables, 568 rows), with backup ID `255f31d0-c9ca-4220-9143-87f6932aaad3`. That record is retained as historical evidence.

The current D1 inventory on 19 December shows:
- Two active backup-purpose storage-object metadata records.
- Zero rows in the current backup-job table.
- Zero rows in the legacy backup-snapshot table.
- The isolated restore database is separately configured and currently contains 64 application tables plus `_cf_KV`, but its event data is stale and does not match production.

Therefore, the earlier restore rehearsal is not being represented as proof of a currently populated restore-test database or a demonstrably recurring automated backup schedule. A fresh backup, byte/integrity verification and isolated restore rehearsal should be performed before production acceptance, with the production database never used as the restore target.

## 6. Feature inventory against the master prompt

| Area | Classification | Evidence / open acceptance |
|---|---|---|
| GitHub Pages source and build | **Implemented and tested** | GitHub Pages workflow and responsive browser smoke workflow last passed on `main` (18 December). The current review branch is not yet published. |
| Custom production URL | **Implemented but not fully verified** | URL is configured/documented; could not independently load from this audit session. |
| Cloudflare Worker topology and D1 binding | **Implemented and tested** | Worker deployments and binding names read from Cloudflare. This is deployment/config evidence, not complete user-journey acceptance. |
| Production D1 data protection | **Implemented and tested** | Read-only inventory; no D1 writes or destructive actions in this audit. |
| Four-role RBAC | **Partially implemented** | Corrective source changes on review branch; Actions and deployment acceptance still pending. No legacy Organizer grants were found in current production D1. |
| Google OAuth | **Implemented but not fully verified** | Source and secret binding names exist; human consent, callback exchange, linking and session journey not performed in this audit. |
| Telegram OAuth/linking | **Implemented but not fully verified** | Source and secret binding names exist; live identity-linking and notification journey not performed in this audit. Telegram username alone must not be treated as proof of identity. |
| Email/password, signup verification and recovery | **Implemented but not fully verified** | Auth source includes Maileroo verification/recovery. Real signup, verification, recovery and session-revocation journeys need controlled-account tests. |
| Maileroo email delivery | **Implemented but not fully verified** | Maileroo is preserved in source/config; no production notification rows and no new real delivery receipt in this audit. |
| Registration, capacity, waitlists and tickets | **Implemented but not fully verified** | API and UI routes/tests exist. Current active event has zero registrations and tickets; no external guest registration or concurrency test was performed. |
| QR attendance and offline sync | **Partially implemented** | Volunteer scanner/API and local offline queue are present. Physical Android/iOS camera, multi-scanner duplicate behavior and reconciliation have not been accepted end-to-end. |
| Volunteer management | **Partially implemented** | Assignment, shifts and own attendance routes exist. Admin/Volunteer user journey and shift/hour correction with audit need acceptance. |
| Announcements/community/feedback | **Partially implemented** | Several announcement, discussion, poll and survey routes exist. Full moderation, feedback lifecycle, delivery, preference and localization workflows need acceptance. |
| Support Inbox and official Telegram support | **Not implemented / not verified** | No complete unified support-thread, SLA, assignment, private attachment and satisfaction workflow was accepted during this audit. |
| Admin and platform settings, audit | **Partially implemented** | Some roles, audit, analytics and operational APIs exist; full Settings Centre, immutable audit guarantees and per-permission admin scope remain open. |
| Durable email campaign/queue management | **Partially implemented** | Maileroo transactional sending and notification retry code exist. The production email-notification table is empty; durable queue scheduling, delivery state, suppression, campaign controls and quotas are not accepted end-to-end. |
| Backup automation and recovery | **Partially implemented** | Manual encrypted B2 backup, verify and isolated restore-test endpoints exist and are Super Admin-only in the review branch; backup storage objects are private and non-Super Admins cannot read/delete backup objects. The archive-first four-role D1 migration is staged and passed a local SQLite fixture test, but is not applied. The currently deployed scheduled handler retries email jobs and sends event reminders only. The review branch adds daily encrypted B2 backup scheduling with D1 job history and download/decryption verification; it is not yet deployed or exercised against live B2. A read-only production D1 review found two encrypted backup-object metadata records from 18 December and no backup-job rows. The isolated restore D1 currently has 64 application tables plus Cloudflare's `_cf_KV` table, but its event rows are two older archived test events rather than the current production Christmas party; therefore it is stale and not accepted as a current production restore. A fresh authenticated backup and a verified isolated restore remain mandatory release blockers. |
| PWA installation/offline shell | **Implemented but not fully verified** | Manifest and service worker exist. Installability, mobile offline UX, update flow and push support need device acceptance. |
| Cloudflare Workers AI | **Blocked by external configuration / not integrated** | AI binding exists on the auth Worker; no production AI feature is verified. Only Cloudflare AI is permitted by the project prompt if later used. |
| Online payments | **Blocked by external configuration** | No verified payment provider, credentials or webhook. Keep online gateway disabled; do not imply payment success. |
| Accessibility, performance, SEO, legal | **Partially implemented / not fully verified** | Existing responsive/browser checks are not a WCAG 2.2 AA, Core Web Vitals, search indexing or legal compliance audit. |
| Living Titanium design and approved building photo | **Partially implemented** | Review branch now applies the dark Obsidian/Gunmetal/Silver/Platinum palette and uses an optimized 320×320 WebP derivative of the user-supplied Hostel 5 photograph in the homepage hero. The original source image is unchanged; the derivative is reconstructed and integrity-checked during GitHub Pages builds. This is not live until the branch is merged and deployed. The official logo has not been supplied; do not invent one. |

## 7. Priority implementation plan

1. **P0 — Verify branch code and tests.** Fix Worker syntax/contract failures, add regression tests for Admin escalation and role scope, inspect frontend script syntax and run GitHub Pages/browser tests.
2. **P0 — Review and release RBAC safely.** Merge only after required checks pass; deploy only `cloudflare/web-api/worker.js` through the production Web API Worker path with rollback evidence. Do not deploy the legacy auth entrypoint.
3. **P0 — Establish current recovery proof.** Run an authenticated backup using the existing encryption key; verify the object and restore to the isolated D1 only; add durable scheduled backup-job evidence and alerts.
4. **P1 — Complete the real identity and event journey.** Run controlled Google/Telegram/email authentication, verified Guest account, registration, ticket, cancellation/waitlist and Maileroo delivery tests.
5. **P1 — Complete volunteer and attendance acceptance.** Test Admin assignment, shifts, QR check-in, duplicate blocking, offline queue and server reconciliation on supported devices.
6. **P1/P2 — Complete support, notifications and administration.** Add/finish Support Inbox, durable email queue, granular notification preferences, analytics, scheduler, Platform Settings, emergency controls and audit coverage.
7. **P2 — Complete the public product and PWA.** Complete the Living Titanium bilingual interface, verify the approved photo on deployed Pages, improve accessibility/performance/SEO, complete legal review and device installation tests.
8. **Release acceptance.** Verify GitHub Pages production URL, active Worker versions, D1 migrations, backup/restore, real user journeys and rollback after deployment.

## 8. Production release blockers and safety

- The current RBAC source changes are not merged or deployed.
- A new real user journey for Google, Telegram, Maileroo, registration, ticket issue, QR attendance or support was not completed in this audit.
- The public URL could not be independently loaded from this session.
- The current automated backup schedule and live isolated restore state require a fresh proof.
- Online payment gateway remains disabled until a real provider is configured and tested.
- No official KSMU Hostel 5 logo has been supplied; the approved building photograph must not be misrepresented as an institutional emblem.
- Preserve D1 `eventhub-db`, B2 `eventhub-private`, Worker bindings/secrets, existing OAuth settings, and the active Christmas party event.
- Never reset or reseed production, restore to production, issue fabricated tickets, expose secret values, or deploy legacy `cloudflare/worker.js` over `eventhub-vk`.

## 9. Current release decision

**Not accepted for final production launch yet.** The current repository and Cloudflare foundation exist, several workflows and previous automated checks have passed, and a focused RBAC/security implementation is in review. The master prompt's end-to-end acceptance criteria are materially broader than the currently verified evidence. Continue implementation and release only after the open blockers and acceptance tests above are addressed.
