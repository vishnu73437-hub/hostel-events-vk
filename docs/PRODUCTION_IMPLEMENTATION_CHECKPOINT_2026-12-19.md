# EventHub Production Implementation Checkpoint — 19 December 2026

**Release status:** The four-role production release has been merged and deployed. Automated post-deploy checks passed. This checkpoint distinguishes verified deployment evidence from real-user acceptance that still needs controlled testing.

## 1. Canonical production architecture

| Layer | Production resource | Verified state |
|---|---|---|
| Frontend source | [GitHub repository](https://github.com/vishnu73437-hub/hostel-events-vk), `main` | PR #18 merged; merge commit `a0fb01ae048bfee21282a327dadeae613533b6d6`. |
| Frontend hosting | GitHub Pages | Deployed successfully; post-deploy custom-domain verification passed. |
| Public URL | https://ksmuhostel5.cc.cd/ | Live frontend verified by the production Pages workflow. |
| Web API | Cloudflare Worker `eventhub-web-api` | Version `dea8335e-4226-47bc-9eb0-4e00be277572`, deployment `f7296554-0890-4641-8f48-309a9b23d3a8`, 100% traffic. |
| Authentication | Cloudflare Worker `eventhub-vk` | Existing auth Worker retained; Web API `AUTH` service binding still targets `eventhub-vk`. |
| Production D1 | `eventhub-db`, ID `87928d1e-9bf6-49ee-9082-0631f9933333` | Four-role migration applied and read-only post-checks passed. |
| Restore-test D1 | `eventhub-restore-rehearsal-20261218`, ID `5edd6b2e-158b-4758-97df-b4ea06b76a44` | Kept isolated; migration rehearsal completed here before production application. |
| Private backup storage | Backblaze B2 `eventhub-private`, EU region `eu-central-003` | Existing configuration and secret bindings preserved. |

The frontend is GitHub Pages. Vercel is not the frontend host or deployment target. The legacy `cloudflare/worker.js` entrypoint was not deployed over the auth Worker.

## 2. Production release changes

PR [#18 — Harden EventHub production roles and retire Organizer access](https://github.com/vishnu73437-hub/hostel-events-vk/pull/18) was merged on 19 December 2026.

- Canonical roles are **Super Admin, Admin, Volunteer and Guest**. Organizer is not an active role.
- Platform-wide Admin permissions require a global Admin or Super Admin grant; event-scoped grants do not silently become platform-wide authority.
- Only Super Admin may assign/revoke Admin privileges. The API protects the last active Super Admin.
- Staff assignments and invitations are Volunteer-only.
- Legacy Organizer endpoints are retired or fail closed.
- The frontend active routes and workspaces align with Guest, Volunteer, Admin and Super Admin.
- Living Titanium styling and the approved Hostel 5 building photograph are included in the deployed GitHub Pages build.
- The Web API backup-verification handler's undeclared `restoreStage` assignment was removed. Its regression test remains in the suite.
- A Cloudflare Worker CI workflow now runs syntax checks and the contract suite for relevant changes.

## 3. Database migration and data integrity

Migration `cloudflare/migrations/0007_four_role_rbac.sql` was first applied to the isolated restore-test D1. The rehearsal preserved event data and passed `PRAGMA foreign_key_check`.

The same migration was then applied to production D1. Post-migration read-only checks confirmed:

- Exactly one active platform Super Admin grant remains.
- No active Organizer grants, staff assignments or staff invitations exist.
- The three historical Organizer archive tables exist; current archived counts are zero because no Organizer records existed to migrate.
- `PRAGMA foreign_key_check` returned zero violations.
- Existing event records remain unchanged:
  - Event 1: archived `Test event`.
  - Event 2: archived `ДИСКОТЕКА «ХИТЫ 80-90-Х»`.
  - Event 3: active `Christmas party 🧑‍🎄🎄`.

No production reset, reseed, restore-to-production, fabricated registration or ticket was performed.

## 4. Backup and restore evidence

Production D1 audit log confirms the encrypted backup:

- Backup object: `f9c5ce04-f76b-4a2d-bd85-7e50ba9b797f`.
- B2 key: `backups/2026-12-19/f9c5ce04-f76b-4a2d-bd85-7e50ba9b797f.ehb`.
- Archive size: 485,623 bytes.
- SHA-256: `6c3c1106e2dcfeb72dffd2dd6159131e62abac96bc3fed49e78df741ea6f8a0b`.
- Audit event: `encrypted_database_backup_created`.
- Isolated restore audit: `encrypted_database_restore_test_passed`.
- Restore result: 64 tables and 602 rows.

The restore test targeted only `DB_RESTORE_TEST`; production D1 was not overwritten. The restore gate is passed.

The deployed Worker now contains the daily backup scheduler, with its existing 15-minute cron checking the scheduled UTC window (02:15, 02:30 and 02:45). The schedule is implemented and deployed; the first successful scheduled run and recurring job history still need to be observed after the next scheduled window. Do not claim recurring automation has completed a successful run until the audit/job records prove it.

## 5. Production deployment and automated verification

| Workflow | Run | Result |
|---|---:|---|
| GitHub Pages build, deploy and production verification | [#227](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520799) | **Passed** |
| Live Web API production smoke tests | [#80](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520925) | **Passed** |
| Responsive Chromium/WebKit browser tests | [#174](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520904) | **Passed** |
| Cloudflare Worker syntax and contract tests | [#397](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503521068) | **Passed** |

The production smoke workflow verified:
- Public Worker health and event catalogue/CORS.
- Google and Telegram OAuth start redirects and callback relay.
- Anonymous requests are rejected by protected APIs.
- New Guest/Volunteer/Organizer/Admin endpoint behavior fails closed as expected.
- Unsigned internal notification requests are rejected.
- Private storage and backup endpoints reject anonymous access.
- Storage-admin CORS preflight.

The Pages workflow verified the deployed custom domain, production API health/catalogue, protected API responses, Google/Telegram OAuth starts and callback relay, and auth CORS/internal email signature checks.

## 6. Production data baseline

Read-only production inventory after deployment:

| Item | Observed value |
|---|---:|
| Accounts | 1 |
| Active platform Super Admin grants | 1 |
| Active events | 1 |
| Archived events | 2 |
| Registrations | 0 |
| Issued ticket records | 0 |
| Staff assignments | 0 |
| Staff invitations | 0 |

The active event is **Christmas party 🧑‍🎄🎄**, scheduled for **3 January 2027 at 19:00**. No registrations or tickets were fabricated for testing.

## 7. Remaining real-user acceptance

Deployment and automated smoke verification are complete. The following workflows are not represented as fully accepted merely because their routes or source code exist:

1. Complete controlled Google sign-in, callback exchange, account linking and session lifecycle.
2. Complete controlled Telegram identity verification and account linking.
3. Perform an actual Maileroo message delivery and confirm provider receipt and inbox delivery.
4. Complete a real Guest signup/verification, event registration, capacity decision, ticket issue, cancellation and notification journey.
5. Test physical-device QR scanning, duplicate-scan handling, offline queue and server reconciliation on supported iOS/Android devices.
6. Complete Admin volunteer assignment, shift management and attendance correction with audit history.
7. Complete the Support Inbox workflow, including private attachments, assignment, response and satisfaction tracking.
8. Verify PWA installation, update and offline behavior on real devices.
9. Observe the first scheduled encrypted backup run and confirm durable job/audit records and alerts.
10. Complete accessibility, performance/Core Web Vitals, SEO, legal and institutional approval reviews.

Online payment gateway functionality remains disabled until a real provider, credentials, webhooks and end-to-end verification are configured. Cloudflare AI is the only permitted AI provider if an AI feature is enabled; no paid OpenAI, Gemini or Claude API dependency should be introduced.

## 8. Safety and rollback

- The previous Worker deployment remains available as the rollback version: `2dc5819e-e445-4d51-8f93-f0956abe12d8` (deployment `7d7da5d7-25ea-4058-a3c9-f53159015b05`).
- The current deployment preserves `AUTH`, `DB`, `DB_RESTORE_TEST`, B2 configuration, secret-text bindings and the existing cron.
- Never restore an archive into production as a test.
- Never reset/reseed production, issue fabricated tickets, expose secret values or deploy the legacy auth entrypoint over the Web API Worker.
- Preserve the active Christmas party event and all genuine user records.

**Current decision:** The four-role release is deployed and automated production checks passed. The application is live, while the real-user acceptance items in Section 7 remain open and must be completed before claiming every master-prompt feature is fully accepted.

## 9. Re-audit after controlled Guest acceptance and mobile pass fix

**Audit timestamp:** 19 December 2026, after the controlled Guest registration was approved.

### Latest frontend release

- Frontend fixes committed to `main`: `00b41978d3aa4366b1c3f7e023c098faff4df44d` (real Download QR click handler) and `a5bb0a30ceb27244551dad3db0e689d2fd531e91` (responsive QR layout and mobile contrast).
- Documentation/acceptance evidence commit: `2ad002b1ee76e1b998f89923694c9bcabdb3a7d7`.
- GitHub Pages run [#233](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50506610778) completed successfully: build, deploy and all post-deploy verification steps passed.
- The pass-download handler fetches the QR image generated from the server-issued signed pass token and downloads it as a PNG. It does not expose a new ticket credential.

### Latest production D1 inventory (aggregate only)

| Item | Observed value |
|---|---:|
| Accounts | 2 |
| Events: active / archived | 1 / 2 |
| Registrations | 1 approved |
| Ticket line-item rows | 0 |
| Attendance rows | 0 |
| Staff assignments | 0 |
| Active ticket types for the active Christmas event | 0 |
| Legacy Organizer role grants / staff / invitations | 0 / 0 / 0 |
| Foreign-key violations | 0 |

The approved registration has a server-generated pass code and a stored QR-token hash; the Guest pass API derives the signed QR token for the account-owned approved registration. The screenshot confirms the pass is rendered in the Guest UI. However, the production ticket line-item table has no row for this registration, and the active event has no active ticket type. Therefore the visible approved QR pass is **not evidence that the full ticket-type/issuance workflow is implemented for this event**. This is a real reconciliation gap to fix without invalidating the existing pass or altering the accepted registration.

### Email evidence boundary

The production email notification table currently contains three records with status `sent`: registration confirmation, approval update and new-registration admin notification. This proves the application recorded those messages as sent. It does **not** by itself prove Maileroo provider delivery receipt, inbox placement, SPF/DKIM/DMARC alignment or bounce/complaint handling. The user's confirmation that email is working is useful real-world acceptance feedback, but provider-level delivery telemetry remains unverified.

### Backend scheduler and backup evidence

- The Web API Worker remains version `dea8335e-4226-47bc-9eb0-4e00be277572` (version number 41), with the existing `*/15 * * * *` cron and expected D1, isolated restore D1, AUTH and B2 bindings.
- The deployed scheduled handler checks the 02:15, 02:30 and 02:45 UTC windows for the daily encrypted backup and retries failed notification jobs/reminders.
- At this audit, `eventhub_web_backup_jobs` has **zero rows**. The latest backup/restore audit events are the manual backup at 15:05:55Z and isolated restore pass at 15:06:07Z. Therefore a successful scheduled backup has not yet been evidenced. Do not label recurring scheduled backup as accepted.
- The production auth Worker retains Maileroo and Google/Telegram OAuth bindings. Its settings also expose a configured Resend secret binding, while the agreed specification says Maileroo remains primary and no secondary provider should be introduced without verified credentials and sender/delivery testing. No Resend dependency was found in the current auth source scan; keep the unused binding under review and do not route mail through it without approval and validation.
- The D1 schema contains an `account_totp` table, but the deployed `cloudflare/auth.js` source has no TOTP/2FA implementation. The unused table is retained pending migration/dependency review; the product must not expose or enable 2FA because the specification explicitly excludes it.

### Material gaps found in this re-audit

| Requirement area | Current status | Evidence / next correction |
|---|---|---|
| Mobile QR pass layout | Implemented and deployed; visual retest on physical device still pending | Pages run #233 passed; QR card now uses a constrained responsive grid and mobile QR sizing. |
| Download pass action | Implemented and deployed; real-device download confirmation pending | Frontend click handler now fetches the signed QR image and downloads PNG. |
| Guest registration and approval | Implemented and exercised once in production | One real approved registration; no test-only data was fabricated. |
| Ticket types / ticket line items | **Partially implemented / not accepted** | Active event has zero active ticket types and production ticket line-item table has zero rows. Add/verify a safe free-ticket configuration and ensure the registration path records ticket line items, without changing the existing approved pass. |
| Attendance / QR check-in | Not yet accepted | No attendance rows; physical Android/iOS scan, duplicate handling and offline reconciliation remain unverified. |
| Waitlist | Partially implemented | Registration status logic and capacity handling exist in Web API source; no waitlist-specific table exists. Test invitation/expiry/atomic acceptance before acceptance. |
| Support Inbox | Not implemented as a complete agreed workflow | No dedicated support tables found in production D1; assignment, SLA, secure attachments, inbound email/Telegram and satisfaction workflow require implementation. |
| Feedback/reviews | Partially implemented / unverified | Survey tables exist; verified-attendance review eligibility, moderation and public approved-review flow need evidence. |
| Four-role acceptance | Backend role model exists; end-to-end role journeys not tested | Production currently has only the platform Super Admin role grant. Admin, Volunteer and Guest authorization must be exercised with controlled isolated accounts. |
| Google / Telegram | OAuth start and callback relay smoke tests passed; identity/session acceptance pending | Real provider consent, token exchange, verified account linking and Telegram bot flows still need user/provider acceptance. |
| Maileroo | App-level message status recorded as sent; provider/inbox acceptance partial | Obtain provider delivery receipts and validate DNS authentication, bounce/suppression and retry paths. |
| Scheduled backup | Implemented but not yet evidenced | Backup job table empty; observe a scheduled UTC window and confirm job + audit + isolated restore. |
| PWA / offline | Partially implemented / unverified | Automated responsive tests passed earlier; installation, offline cache, signed offline manifest and sync reconciliation need physical-device tests. |
| Analytics, settings, emergency controls | Not fully reconciled | Verify each visible control against a real API and real aggregate data; fix dead/demo/placeholder controls. |
| Localization, accessibility, SEO, legal | Not fully audited | Complete route-by-route English/Russian review, WCAG 2.2 AA audit, Core Web Vitals, SEO index policy and legal/institutional review. |

### Important implementation discrepancy

The current frontend source still contains legacy Organizer/demo/preview copy and route-related strings (static source scan: 85 Organizer references, 57 demo references, 42 preview references). This does not establish that all are visible or active, but it contradicts a blanket claim that all unrequested legacy UI has been removed. Audit each occurrence and remove only harmless obsolete UI while preserving test fixtures, compatibility and security-related references.

### Current acceptance decision

The mobile pass bug fix is deployed and Pages post-deploy verification passed. EventHub is **not fully accepted against the master specification**. The ticket-line-item mismatch, Support Inbox, complete four-role journeys, scheduled-backup proof, physical QR/offline acceptance, provider-level email evidence, and remaining analytics/PWA/accessibility/localization/legal audits remain open. No production data was deleted or reset during this re-audit.


## Full production reconciliation update — 19 December 2026, 18:50 UTC

This update supersedes earlier version statements in this checkpoint.

### Verified releases
- Repository branch: `main`; reconciliation HEAD `efbbd0ac3a6d5e24ae76df5e57b86034eb10b978`.
- Frontend: GitHub Pages deployment run [#244](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525846874) succeeded, including build, Pages deploy and all post-deployment checks. The release includes the six allowed categories with English/Russian labels, searchable Help Centre, the Join the Community CTA, the Living Titanium palette, the approved building photograph on About and all brand lockups, and removal of the extra Admin Community interface/certificate issuance control without data deletion.
- Web API: Worker v42 `20b2ff7f-d91d-4912-9fec-825583d67acb`, deployment `a2b268f9-645c-41f8-b035-73ec78e9a9d5`, 100% production traffic. It adds server-side validation for the six event categories. Production/restore D1, AUTH service binding, B2 vars and secret binding names were verified preserved before/after deploy.
- Auth Worker: `eventhub-vk` v142 remains unchanged.
- Worker CI run [#399](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525407959) passed syntax and contract tests including category validation. API live smoke [#81](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525408083) passed before v42 deployment; its timing must not be represented as post-v42 runtime smoke.
- Pages run [#242](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525398392) and Chromium/WebKit run [#184](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525398422) passed. The latest visual/brand release is Pages run #244; responsive browser run #186 was in progress at the time of this update and remains unaccepted until its result is successful.

### Current production data snapshot (aggregate only)
Two accounts; one active role grant; three event records; one approved registration; zero ticket line-items; zero active ticket types; zero attendance records; zero staff assignments/shifts/invitations; zero published web announcements; three inbox notifications; zero backup-job rows; 17 stored objects; three email notification rows; one historic certificate record; zero survey responses, discussion/poll rows, offline scan batches and ticket transfers. There are 67 tables in the production D1 catalog. No production D1 writes or migrations were made during this reconciliation.

### Acceptance boundary
- A real Support Inbox does not exist as the agreed workflow; `eventhub_web_inbox` is notifications, not support tickets.
- Event approval remains incomplete: Admin can publish directly without the required submit/approve lifecycle.
- Ticket issuance is not accepted: ticket-type and registration ticket-line tables are empty despite an existing approved pass.
- Only a Super Admin role grant exists in production; full Admin/Volunteer/Guest role-specific journeys have not been tested with isolated accounts.
- Verified reviews, volunteer shift/hour operations, full announcement delivery, durable email queue/templates, provider-level Maileroo receipt/DNS, Telegram bot, scheduled backup proof, offline signed QR, push, emergency controls, full reports, accessibility/performance/SEO/legal and exhaustive UI-control/API/job mapping remain open.
- No TOTP/2FA has been implemented. Existing legacy table and unused Resend secret were retained to avoid unproven destructive changes.
- Online payment remains disabled. No fake production registrations/tickets/users or statistics were created.

### Removal and preservation
The current Admin menu/renderer no longer presents the unrequested Community/poll/survey workspace or certificate-issuance action. Existing database structures, historical certificate record, APIs and audit/compatibility history remain preserved. The typographic 05 brand monogram was replaced with the approved authentic building photograph; no official KSMU logo was fabricated.

**Decision:** Production frontend and category-validation release are deployed, but EventHub is not fully accepted against the uploaded master specification. Preserve the existing registration and pass and complete the open requirements before declaring acceptance.


## Production release update — 19 December 2026, 22:42 UTC+3

This addendum supersedes older release/version and feature-status statements above. The older records remain as historical checkpoints and must not be used as the current baseline.

### Verified production releases

| Component | Current verified state |
|---|---|
| Repository | `vishnu73437-hub/hostel-events-vk`, branch `main`. The v47 Support-attachment Worker source is commit `f56388452fd9ee34083d868ce7d871d5e14fbb39`; the linked CI/live-smoke runs refer to their respective source/workflow commits. |
| Frontend | GitHub Pages custom domain `https://ksmuhostel5.cc.cd/`; Pages run [#251](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50530839815), commit `17f16e2186c9a45b5d704c1f27f0fcda29054457`, build/deploy and production checks passed. |
| Responsive browser | Run [#192](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50530839800), commit `17f16e2186c9a45b5d704c1f27f0fcda29054457`: Chromium/WebKit, phone/tablet/desktop checks passed. |
| Web API | `eventhub-web-api`, Worker v47, ID `fb3e877a-1248-4bec-831a-b824e5388870`, deployment `ec0312e3-fc27-477f-b132-33255365d1b3`, 100% traffic. |
| Auth | `eventhub-vk`, Worker v143, ID `1f2b3f0e-8b3f-4b65-8a53-9e203dcafe83`, 100% traffic; unchanged during the attachment release. |
| Worker CI | Run [#426](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50531069270), source commit `f56388452fd9ee34083d868ce7d871d5e14fbb39`: Worker syntax, complete source-contract suite and password-only login invariant passed. |
| Live API smoke | Run [#98](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50531230284), workflow commit `bd1f711b57a08b0758d3d88d37ea94648d73833`: all health/catalogue, free-ticket, OAuth relay, anonymous authorization, unsigned signed-Maileroo notification, private storage/backup and CORS checks passed after v47 became active. |
| Production D1 | `eventhub-db`, ID `87928d1e-9bf6-49ee-9082-0631f9933333`. |
| Restore D1 | `DB_RESTORE_TEST`, ID `5edd6b2e-158b-4758-97df-b4ea06b76a44`; isolated from production. |
| Storage | Existing private Backblaze B2 bucket `eventhub-private`, region `eu-central-003`; v47 retained all B2 settings and secrets. |

Before v47 traffic activation, its staged binding inventory was compared with v46. The production/restore D1 IDs, `AUTH` service binding to `eventhub-vk`, B2 variables, encryption key, internal HMAC secret and pass-signing secret names were retained. No secret values were read or changed.

### Support Inbox — implemented, not yet real-user accepted

The dedicated Support workflow is now present in production, separate from the notification inbox:

- Guest-owned requests, history, public replies and single-use satisfaction ratings.
- Admin/Super Admin queue, assignment history, public replies, private internal notes, status/priority changes and audit trail. Guest API queries exclude internal notes and internal-only files.
- Configurable first-response targets, weekday business hours, timezone and closure dates; the SLA pauses only after a public Admin reply that is waiting for the Guest. Due-soon, overdue and unassigned alerts are deduplicated and scheduled.
- Dedicated durable Maileroo outbox and signed Auth Worker v143 bridge; bilingual Support email templates, preference checks and retry handling. The registration email queue remains separate.
- Private Backblaze B2 attachments through authenticated Worker routes. Allowlist: PDF, JPEG, PNG, WebP and UTF-8 plain text; 10 MB per file and 20 files per thread; MIME is checked against file signatures; internal-only attachment access is Admin-only; downloads stream through the Worker with `Content-Disposition: attachment`, private/no-store caching and `X-Content-Type-Options: nosniff`. Metadata stores SHA-256 and object key; bytes remain in the private B2 bucket.
- The UI clearly states that attachments are **not antivirus-scanned**. No antivirus or malware scanning provider is configured; do not describe files as scanned or certified safe.
- A bilingual static Help Centre exists. A managed knowledge-base editor/revision/publishing workflow is not implemented.

Migrations `0008_support_inbox.sql`, `0009_support_business_calendar.sql`, `0011_support_maileroo_outbox.sql` and `0012_support_private_attachments.sql` were each rehearsed on the isolated restore database before additive application to production. The ticket reconciliation is migration `0010_event3_free_general_admission.sql`. Production Support tables currently contain zero threads, zero messages, zero attachments and zero queued Support emails. Therefore no real Support email was sent and no actual authenticated upload/download or two-party conversation has been end-to-end exercised. Live smoke verifies anonymous requests are denied; contract tests verify source-level ownership/privacy/file validation. Real-user acceptance is still required.

### Event 3 ticket reconciliation and approval boundary

Event 3 (`Christmas party`, 3 January 2027, 19:00) is active, registration-open, free and unlimited capacity. An additive, idempotent reconciliation created exactly one active `General Admission · Свободный вход` ticket type at `0 RUB`, unlimited quantity, and one matching line item for the already-approved registration. The existing registration remains `approved`, with its existing pass code, QR-token hash and approval timestamp preserved. No new registration or pass credential was created. The migration recorded `automated_free_ticket_inventory_reconciled` in the audit table. The public free-ticket catalogue check passed in live smoke #98.

New registrations now fail closed unless a valid configured ticket is selected. Separately, the current Worker contains the Draft → Submitted → Super Admin Approved/Rejected → Published workflow and the publish endpoint requires recorded approval. **Event 3’s historical audit predates that gate**: the audit shows `event_created` and `event_published`, but no `event_submitted_for_approval` or `event_approved` entry. Do not retrofit or invent approval history for this already-published event. Use the current submission/approval workflow for future publication.

### Current production data and acceptance boundary

Aggregate-only D1 query results at this checkpoint:

- Active roles: one Super Admin; no production Admin or Volunteer journey has been accepted using isolated test accounts.
- One active event; one previously approved registration; one active free ticket type; one ticket line item.
- The approved registration still has both pass code and QR-token hash.
- Support: zero threads, messages, attachments or queued Support emails.
- Registration email rows: 3; in-app inbox notifications: 3.
- Scheduled backup jobs: 0 rows; scheduled backup execution is therefore not yet evidenced by a durable job record.
- `PRAGMA foreign_key_check`: zero violations.

### Remaining acceptance blockers

1. Run authenticated Guest↔Admin Support conversation and private attachment tests with authorized, non-production test identities; validate B2 upload/download round-trip, content-length enforcement, internal file isolation, retention/deletion policy and error cleanup. Antivirus scanning remains unconfigured.
2. Obtain actual Maileroo provider delivery receipts and sender DNS evidence; inbound email ingestion and Telegram bot/support are not connected. Do not infer mailbox delivery from an outbox status.
3. Exercise Super Admin, Admin, Volunteer and Guest authorization journeys with controlled isolated accounts. Production currently contains only the Super Admin grant.
4. Observe scheduled automated backups generating durable job/audit records and complete a fresh isolated restore rehearsal with integrity verification and failure alerts.
5. Physically test QR camera/manual entry, duplicate handling, signed offline manifest and sync reconciliation on venue Android/iOS devices.
6. Complete Google/Telegram real consent and account-link journeys; Telegram bot token/webhook is external setup.
7. Complete WCAG 2.2 AA, performance/Core Web Vitals, SEO, localization, PWA installation/offline, legal/institutional and exhaustive control→API→D1→audit→test mapping.
8. Re-audit remaining sample/demo/legacy copy and operational controls; never represent a hidden/unavailable control as implemented.

**Acceptance decision:** EventHub is deployed and the current audited releases passed their automated checks, but the project is **not fully accepted against the master specification**. Preserve all existing production registrations, pass credentials and audit history. No production reset, fake account, fake registration or fabricated Support conversation was created.


## Volunteer operations and offline-scan hardening — 19 December 2026, 22:52 UTC+3

This update records the verified GitHub Pages frontend commit `936d0fbff4aa837f8a0fb445c63fcd1a8aad075b` and the matching final contract-test commit `34a50702c8d76b8e9bea4c4efc64ca0e62667013`.

- The active Volunteer dashboard now uses the signed-in account’s live event assignments and real Cloudflare shift list/count; the previous hard-coded sample assignment, date and statistic cards are not used in the active workspace.
- The dashboard exposes the QR scanner, attendance log and My Shifts, with accept/decline actions still handled by the real shift API.
- Each newly queued offline scan is tagged locally with the capturing account ID. On reconnection and when that Volunteer opens their workspace, only records owned by that signed-in Volunteer are submitted to `/api/volunteer/scan/sync`. The account ID is stripped from the API payload; server authorization remains authoritative.
- Captures with no owner (legacy local records) or belonging to another account are retained on-device and are not submitted. Only scan IDs returned as accepted by the server are removed from IndexedDB. Unaccepted records remain pending; a queued capture is never displayed as attendance before server confirmation.
- Worker CI run [#431](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50532239100) passed syntax, the full Worker/contract suite and the password-only login invariant. Pages run [#256](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50532037776) passed build, deployment and production checks. Responsive browser run [#196](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50532037833) passed phone/tablet/desktop routes using Chromium and WebKit.

**Acceptance boundary:** production still has only one active Super Admin grant, and no Volunteer account or real offline check-in was created for testing. The owner-isolation and queue lifecycle are contract-tested, and the frontend is deployed, but authenticated Volunteer shift acceptance, physical camera QR scanning, and a real offline→online scan round-trip still require a real authorized Volunteer on venue hardware. No production attendance record was written during this implementation.
