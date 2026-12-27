# EventHub Super Admin — Eight-Phase Production Implementation Tracker

> **Retirement update — 25 December 2026:** Super Admin AI is out of active EventHub scope. This tracker is retained for historical delivery evidence; AI-specific rows, probes, provider requirements and sections below are superseded by [the retirement decision](decisions/RETIRE_SUPER_ADMIN_AI_2026-12-25.md). Do not build, expose, enable or deploy AI features. The deterministic monitor, ordinary owner alerts, GitHub/B2 checks and Super Admin security/operations remain in scope.

**Started:** 20 December 2026  
**Authority:** Owner-approved decisions 1–30 and detailed Super Admin requirements in `MASTER_DECISION_HANDOVER_2026-12-20.md`, sections 8–9.  
**Architecture:** GitHub Pages frontend; Cloudflare Workers and D1 backend; no AI provider or AI inference feature.  
**Rule:** A phase is not complete because its UI exists, its code is committed, or a deployment succeeds. Completion requires backend authorization, tests, production evidence and documented acceptance.

## Phase status

| Phase | Scope | Status |
|---|---|---|
| 1 | Primary Owner identity, authentication, MFA, recovery and sessions | **In progress — owner TOTP enrollment/login and one-time recovery are implemented; fresh five-minute, session-bound TOTP/recovery step-up now guards sensitive Super Admin mutations in source with automatic UI challenge; migration 0021, fresh restore, MFA secret configuration, deployment and live Owner enrollment remain** |
| 2 | User directory, Admin invitations, permissions, account lifecycle and access reviews | **In progress — owner-only user directory, account status/session revocation and access reviews exist; one-time emailed Admin and event-scoped Volunteer invitations, verified-email acceptance and revocation are in source; PR #35 merged to main; five event-scoped Volunteer permissions with scheduled start/expiry and server enforcement passed 158/158 Worker tests, contract checks and responsive browser tests; migration 0022 is rehearsed only in the isolated restore database; production migration and Worker rollout remain gated on a freshly verified backup and coordinated deployment** |
| 3 | Unified Super Admin Control Centre, adaptive navigation, dashboard and global search | **In progress — Control Centre now includes owner-only identity, invitations, security, operations, settings, provider readiness and global search across accounts/events/registrations/incidents; the global Super Admin navigation entry is now role-gated; broader adaptive navigation and production acceptance remain** |
| 4 | GitHub, Pages, Workers, D1, secrets and integration controls | **In progress — merged owner-only inventory checks D1, live B2 HEAD/size, GitHub repository/Pages/main protection and recent Actions; former GLM inference probe retired; no AI inference is in active scope; main branch is currently unprotected and account-level GitHub/Cloudflare write controls remain external** |
| 5 | Daily encrypted backups, independent storage, integrity, isolated restore and disaster recovery | **In progress — scheduled encrypted B2 backups, checksum/size/AES-GCM/manifest verification, Owner-triggered restore and daily 03:15 UTC automated isolated restore rehearsal are implemented in source; backup freshness alerts also run; successful runtime restore evidence after deployment remains required** |
| 6 | Security centre, anomaly monitoring, emergency lockdown, session revocation and incident recovery | **In progress — owner-only security events/incidents and session revocation foundations exist; scheduled privacy-safe detection for login/recovery/registration failure bursts, 36-hour backup freshness alerts, and an audited emergency write lockdown are implemented in source with tests; coordinated migration/deployment and incident drill remain** |
| 7 | Operations centre, monitoring, alerts, analytics, configuration, bounded automation and owner reporting | **In progress — scheduled security/backup monitoring and owner alerts are merged in source; Web API persisted logs are now enabled at 10% sampling with query redaction and traces off; Auth Worker logs remain at 100% sample with query redaction; B2/GitHub probes are source-merged but not active until Web API deploy; integration SLOs and bounded automation remain** |
| 8 | End-to-end testing, staged deployment, mobile/accessibility acceptance, rollback and operational handover | **In progress — main Worker CI passes 156/156 tests; latest live Web API smoke run passes; latest Pages deploy and responsive browser runs pass; all merged source changes still require coordinated production D1 migrations, Auth/Web API release, fresh isolated restore, live Owner enrollment, full authenticated E2E, security/rollback drills and final acceptance** |

## Verified implementation checkpoint — 20 December 2026

### Primary Owner protection work

- Added `cloudflare/migrations/0017_primary_owner_protection.sql`.
- Added `cloudflare/migrations/0018_single_primary_super_admin.sql` to close a duplicate-grant edge case discovered during isolated testing.
- Applied both migrations to the isolated D1 restore-rehearsal database only.
- Bound the existing active global Super Admin to one immutable `eventhub_primary_owner` record. No new account or role was created.
- Database triggers reject deletion, downgrade or deactivation of the Primary Owner grant; suspension or deletion of the Primary Owner account; and any second active global Super Admin grant.
- Isolated D1 tests attempted owner role downgrade, another account's promotion, duplicate owner grant, owner suspension and owner deletion. All five were rejected. A final read confirmed exactly one active global Super Admin grant remained.
- Updated `cloudflare/web-api/worker.js` so privileged Super Admin operations and Admin privilege assignment/revocation require the Primary Owner identity. While the additive migration is staged, a compatibility fallback recognizes only the sole active global Super Admin.
- Added source-contract tests. Worker syntax checks passed and the latest Worker CI run passed: [run 50606422001](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50606422001).
- These changes are committed on `main`, but the Primary Owner migrations have **not** been applied to production and the Worker change has **not** been deployed.

### Authentication gaps still open

The current Auth Worker source does not implement TOTP, WebAuthn/passkeys, MFA login challenges or recovery-code verification. The production database has `account_totp` and `account_recovery_codes` tables, but both were empty at the previous read-only check. Existing email/password and Google login paths can issue a normal session without an owner TOTP challenge. Do not mark Phase 1 complete or enable privileged production operations until the MFA enrollment, verification, step-up and recovery lifecycle is implemented and tested.

### Backup evidence update

The production D1 backup ledger now contains `daily-2026-12-20` with status `completed`, created at `2026-12-20T02:15:26Z` and completed at `2026-12-20T02:15:49.418Z`. The deployed scheduled backup routine performs B2 upload, HEAD size verification, GET byte-for-byte comparison, AES-GCM decrypt round-trip and archive manifest/table/row-count checks before marking the job complete. This supersedes older snapshots that reported zero scheduled backup-job rows.

**Still open:** restore this exact fresh production backup into the isolated `DB_RESTORE_TEST` database and verify foreign keys, schema and row counts. The currently bound restore database was previously found to contain stale test data; the existence of the backup job alone is not proof of disaster-recovery readiness. Production restore remains disabled as an implementation target until all safeguards are verified.


### Production-state recheck — 20 December 2026

A direct Cloudflare API and production D1 recheck confirms the rollout gate is still closed:

- Production D1 has exactly one active global `super_admin` grant, but `eventhub_primary_owner` does not yet exist there. The owner-protection migrations therefore remain isolated-test-only.
- The isolated restore-rehearsal D1 has `eventhub_primary_owner` and exactly one owner row, confirming the staged migration state.
- The deployed Auth Worker is still version `54b8ed7b-39be-4eec-9289-f494f0039789` (deployment `003a42e1-0067-4686-b626-c30bd9edc9b9`); the deployed Web API Worker is still version `2689eaba-4a50-4fdd-a5a6-12a2d28cfe62` (deployment `a2daca2b-e71a-4539-8798-dc605df01014`). The latest owner-guard source has not been released to production.
- A fresh production backup ledger read confirms `daily-2026-12-20` remains `completed`; no fresh isolated restore of that exact backup was evidenced by this recheck.
- Source inspection confirms the Auth Worker still issues ordinary sessions from the password login path and does not yet implement owner TOTP/MFA. OAuth callbacks also need to be brought under the same owner MFA gate before any release.

This recheck deliberately made no production D1 writes, Worker deployments, secret changes or user/session changes.


### Owner MFA schema foundation — 20 December 2026

- Added `cloudflare/migrations/0019_owner_mfa_challenges.sql` on GitHub main.
- Applied the migration statements only to the isolated restore-rehearsal D1 database. It adds a TOTP replay-counter column and short-lived, rate-limited MFA challenge records. Schema verification confirmed the new column and table.
- Production D1 was not modified. No MFA login flow is yet implemented or deployed; the migration alone does not provide MFA protection.
- Auth source review mapped both sign-in paths: password login currently issues a session directly, while Google/Telegram OAuth uses a one-time handoff that is exchanged for a session. Both paths must enforce the same owner MFA gate. The frontend currently has no MFA challenge form, so backend-only enforcement would strand the owner; coordinated frontend and backend implementation is required.


### Control Centre and API inventory — source audit, 20 December 2026

The existing platform has a meaningful Admin workspace and several real management APIs, but it is not yet the approved unified Super Admin Control Centre:

- Existing backend route groups include Admin summary, roles, events, registrations, announcements, support/settings, audit, attendance, CSV exports, sessions, ticket types, analytics, staff invitations, shifts, targeted announcements, polls, surveys, community moderation/results, feedback moderation, certificate issuance and storage/backups/provider checks.
- The current frontend exposes Admin pages for overview, events, registrations, team, analytics, communications, shifts, attendance, feedback, tickets, support, payments, media, email templates, storage and audit.
- The source audit did not find dedicated user-directory, security-centre or operations-centre APIs/pages. The existing `/api/admin/roles` route and staff invitation route are not a substitute for complete user lifecycle, scoped permissions, MFA security operations or infrastructure governance.
- Existing audit and backup tables are real foundations, but a full control plane still needs authenticated, audited provider inventory, configuration, policy checks, monitoring and owner-only action boundaries.

This inventory is source evidence only; it does not prove each route's production acceptance or end-to-end usability. Phase 2–8 remain open until each capability is implemented, tested and verified against deployed services.


### Production deployment and backup gate recheck — 20 December 2026, 09:25 UTC

Live Cloudflare API evidence confirms the production Web API Worker is still deployed at version `2689eaba-4a50-4fdd-a5a6-12a2d28cfe62` (deployment `a2daca2b-e71a-4539-8798-dc605df01014`) and Auth Worker at version `54b8ed7b-39be-4eec-9289-f494f0039789` (deployment `003a42e1-0067-4686-b626-c30bd9edc9b9`). Neither contains the staged Primary Owner / MFA changes described above.

A read-only production D1 schema check confirms `eventhub_primary_owner` and `account_mfa_challenges` are not present in production. Do not deploy the changed Web API source or enforce owner-only guards until the matching production migration and owner authentication lifecycle are tested together. The latest known completed scheduled backup remains `daily-2026-12-20`, created `2026-12-20T02:15:26Z`, completed `2026-12-20T02:15:49.418Z`, size 560,327 bytes; its ledger checksum is recorded in D1. A fresh restore through the authenticated restore-test workflow is still not evidenced.

GitHub Actions CI for migration 0019 commit `c90d05288f96bdbed8c2d383eab3f7b4eca8276e` passed (run [50607091816](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50607091816)). This validates the repository CI checks, not a production deployment or MFA end-to-end acceptance.

## Deployment and safety gates

1. Preserve all existing accounts, events, registrations, tickets, attendance, support history, audit history, bindings, secrets and scheduled triggers.
2. Keep the Primary Owner identity stable and immutable. No alternate account may self-promote.
3. Require verified authenticator-app TOTP for owner sign-in and sensitive operations; Google and passkeys must not bypass it.
4. Never reveal secrets, session tokens, TOTP seeds after enrollment or recovery codes after their one-time display.
5. Apply additive migrations only after a fresh verified backup and a successful isolated restore rehearsal.
6. Implement read-only provider inventory before write-capable infrastructure controls.
7. Require impact preview, fresh TOTP, explicit confirmation, reason and audit for protected changes.
8. Keep GitHub Pages as frontend host and Cloudflare Workers/D1 as backend. Do not add an AI provider or AI inference feature; Super Admin AI is retired.
9. Deploy only after CI passes; verify deployed Worker bindings, versions, traffic and live API behavior.
10. Keep each phase's status truthful: planned, implemented, tested, deployed and accepted are separate states.

## Next implementation order

1. Complete Phase 1 TOTP enrollment/login/step-up/recovery and immutable owner identity checks.
2. Add protected Admin invitations, granular permission scopes, account lifecycle and audit/access review.
3. Build the actual unified Control Centre from real APIs, not sample/demo cards.
4. Add read-only GitHub/Cloudflare inventory and observability, then gated operations.
5. Complete scheduled backup and fresh isolated restore evidence.
6. Add security monitoring and emergency command workflows.
7. Connect real operations, alerting, analytics and bounded automation.
8. Complete cross-role, mobile, accessibility, security, failure and rollback acceptance.

**Current overall status: implementation in progress; not production-accepted.**
### Coordinated MFA and Super Admin platform foundations — 20 December 2026, 10:25 UTC

- Added `cloudflare/mfa-crypto.js`: RFC 6238 TOTP (HMAC-SHA1), Base32, ±1 time-step verification, replay-counter support and AES-GCM encryption bound to the account ID. The encryption key is a separate `MFA_ENCRYPTION_KEY`, not the backup encryption key.
- Added crypto tests for the RFC 6238 known-answer vector, Base32 round-trip, clock skew/replay rejection, account-bound encryption and wrong-key rejection.
- Updated `cloudflare/auth.js` so the Primary Owner is gated after password login, Google/Telegram OAuth handoff exchange and Telegram email-verification session creation. The owner gets a limited MFA-enrolment challenge before the first session; subsequent sign-ins require TOTP or one-time recovery code. Recovery codes are stored as hashes and shown only once in the frontend.
- Updated the frontend with owner enrolment, TOTP challenge and one-time recovery-code screens. The existing Google/Telegram flow now routes MFA challenge responses into the same UI.
- Updated the Web API auth proxy to allow only the three explicit MFA endpoints. Added Primary Owner MFA-protected APIs for overview, user directory, account status/session revocation, access reviews, security event history, incident management, operations/backup visibility and allow-listed platform settings.
- Added an owner-only Control Centre UI that consumes these APIs. Its sidebar entry is intentionally withheld until the matching backend and database release is deployed.
- Added `cloudflare/migrations/0020_super_admin_governance_operations.sql` with additive tables for Admin invitations, access reviews, append-only security events, incidents, operations alerts/runs and versioned platform settings. The registration-pause setting is enforced at the registration API boundary.
- Applied migration 0020 only to the isolated restore-rehearsal D1 and verified all seven new tables. No production D1 data was changed.
- Worker CI passed after the auth-proxy, user lifecycle, security and operations API changes: [run 50612728213](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50612728213). This is source/contract CI evidence, not proof of a production release.

**Production gate remains closed:** migrations 0017–0020 are not applied to production; `MFA_ENCRYPTION_KEY` has not been configured; neither Worker contains these new source changes; owner MFA has not been enrolled or tested against production. The Control Centre navigation is therefore hidden. Do not deploy the Web API MFA gate before the matching Auth Worker, production schema and separate encryption secret are ready together.

**Remaining Phase 1 work:** verify the complete owner step-up lifecycle for sensitive operations, ensure safe MFA reset/recovery and session revocation, test concurrent/replayed challenge behavior against D1, configure the separate secret, take a fresh backup and complete the staged production rollout with the owner present to enrol. WebAuthn/passkeys and independent break-glass recovery remain future work unless explicitly added to the acceptance scope.

**Remaining Phase 2–3 work:** invitation creation and trusted delivery/acceptance, full role/scope matrix and expiry/review workflows, global search, adaptive navigation, mobile usability and complete owner-only UI actions.

**Remaining Phase 6–7 work:** real anomaly signals, security alerts, emergency lockdown/recovery workflow, provider health/latency monitoring, operational alert ingestion, bounded automation with approval limits, and owner reporting. The new schema alone does not provide these services.


### Provider readiness inventory — 20 December 2026

- Added an owner-MFA-gated `GET /api/super-admin/providers` endpoint to the Web API source.
- The endpoint runs read-only `SELECT 1` checks against production D1 and the restore-rehearsal D1 and reports response latency without reading or changing application data.
- It reports presence-only readiness for the Auth Worker service binding, B2 credentials/configuration, backup encryption key, pass-signing secret and internal service-signing secret. Secret values are never serialized.
- GitHub repository controls and Cloudflare account-level controls are explicitly labelled external because no runtime management credential is configured for those services.
- Added the provider readiness panel to the Super Admin Control Centre and contract tests for the owner gate, provider inventory entries and secret-safe response construction.
- This is a staged source change. It has not yet been merged, deployed or verified against the production owner session. It does not claim that external provider control is complete.


### Super Admin invitation lifecycle — 20 December 2026

- Added Primary Owner MFA-protected invitation listing, creation and revocation APIs using the additive `eventhub_admin_invitations` table.
- Invitations are single-use, hashed at rest, expire after seven days and are delivered through the authenticated Worker-to-Worker notification channel. The raw invitation token is only placed in the recipient email and is never returned to the Control Centre.
- Acceptance is tied to an active account with a verified email matching the invitation address. Consumption and role grant are performed in one D1 batch, guarded against replay and concurrent acceptance.
- Supported grants are global `admin` and event-scoped `volunteer`. No `super_admin` role is ever issued by invitation. Organizer grants are explicitly excluded until the production role/scope model supports them.
- Volunteer grants preserve inviter attribution in both the role record and staff record. The legacy volunteer invitation path was also corrected to populate the existing required `assigned_by` column.
- Added the invitation email template to the Auth Worker internal notification allow-list, with HTML escaping and a one-time acceptance URL.
- Added Control Centre invite, list, status and revoke UI plus contract tests for Owner gating, verified email, role restrictions, replay prevention and secret/token handling.
- Preserved the one-time token through the unauthenticated invitee sign-in round trip, while allowing only a valid `/invite?token=` return URL. Tests cover token retention and reject malformed paths.
- These source changes are on a review branch. They are not yet merged, deployed or tested against production D1. The invitation table is in migration 0020, which is currently present only in the isolated restore-rehearsal D1. Do not expose the new routes in production until migration 0020 is safely applied as part of the coordinated release.


### Unified Control Centre global search — 20 December 2026

- Added `GET /api/super-admin/search?q=...`, protected by Primary Owner MFA.
- Search covers account name/email/status, active event name/ID, registration participant/event/status, and security incident title/severity/status.
- Each result category is capped at eight records. SQL values are parameterized and wildcard characters are normalized. Arbitrary registration form JSON is deliberately excluded.
- Search queries are audited using a SHA-256 digest of the normalized query; the raw search text is not stored in the audit record.
- Added the global-search form and categorized result tables to the Super Admin Control Centre.
- Contract tests cover Owner gating, result limits, parameterization, audit behavior and data-minimization boundaries.
- This change is staged on the Phase 3 branch and awaits complete CI and merge. The endpoint must not be deployed before migration 0020 and the owner-MFA release gate.


### Security monitoring and emergency write lockdown — 20 December 2026

- Added `monitorSecurityAndOperations`, invoked on each quarter-hour scheduled tick through the operations run tracker.
- The monitor requires the governance schema to exist and otherwise returns a safe `governance_schema_not_ready` result without attempting writes against missing migration tables.
- It evaluates failed login, account recovery and registration-attempt aggregates over a 15-minute window. The Auth Worker stores two rows per attempt (subject/IP digests); the monitor estimates unique attempts by halving the aggregate row count and never selects, serializes or emits either digest.
- Thresholds are 20 failed logins, 8 failed recovery attempts and 30 failed registrations in 15 minutes. Alerts are deduplicated by signal source; security events are rate-limited to one per signal per hour. Alerts auto-resolve when the relevant window falls below threshold.
- It checks the latest completed encrypted backup and raises a high-severity security event plus operations alert when the last verified backup is missing or older than 36 hours. The alert is resolved when a fresh completed backup appears.
- Added the owner-only `emergency_lockdown` platform setting. When enabled, it blocks non-owner API write operations with HTTP 423, but leaves authentication/sign-in, Primary Owner Control Centre routes and isolated backup restore tests available. Read requests remain available.
- Enabling/disabling the write freeze is audited and appends a security event; the UI requires explicit browser confirmation and explains which capabilities remain available.
- Contract tests check quarter-hour scheduling, aggregate-only telemetry, supported alert severities, bounded signal categories, backup age threshold and the lockdown allow-list.
- These source changes are on a review branch. They depend on migration 0020 and have not yet been merged or deployed to production. No production settings or user data were changed.


### Daily automated isolated restore rehearsal — 20 December 2026

- Extracted the existing authenticated restore-test logic into a shared `restoreBackupToIsolatedDatabase` routine. Both the Owner-triggered restore endpoint and the scheduled restore job use the same routine.
- The routine verifies downloaded archive byte size and SHA-256 checksum against the storage object record before decrypting; it then checks AES-GCM integrity, archive format/manifest, table schemas, dependency order, restored row counts and `PRAGMA foreign_key_check`.
- All destructive DDL and data writes in the routine are issued only through `env.DB_RESTORE_TEST`. It never uses the production `env.DB` binding for restoration.
- Added a daily scheduled rehearsal at 03:15 UTC, after the 02:15/02:30/02:45 UTC backup window. It selects the latest completed backup whose object remains active, requires a completion time within the previous 12 hours, restores to the isolated database and writes a production audit record attributed to the existing global Super Admin.
- Scheduled rehearsal results are recorded in the existing operations tracker when migration 0020 is available; before that migration, the restore itself can still run and its audit is recorded through the existing web audit table.
- Added contract coverage for backup selection, checksum/size checks, freshness bounds, shared restore routine, isolated DB usage and scheduled cadence.
- The code has not been merged/deployed yet. It does not itself prove a restore. Runtime evidence will only be recorded after the scheduled job runs on the deployed Worker against a real completed production backup.


### Primary Owner adaptive navigation — 20 December 2026

- Added a dedicated Super Admin Control Centre entry to the active Admin sidebar.
- The item is added only when the current account has the global `super_admin` role. Ordinary Admin and Volunteer sidebars do not receive the owner-control entry.
- Existing storage navigation remains global-Super-Admin-only.
- Added a Worker contract test for the role-based sidebar gate.
- The Control Centre route continues to enforce a server-side Primary Owner/MFA check; hiding a link is not treated as an authorization control.


### Session-bound Owner MFA step-up — 20 December 2026

- Added additive migration `0021_owner_mfa_step_up.sql`: stores the session ID on an MFA challenge and adds `account_sessions.mfa_step_up_at` (epoch seconds) for freshness.
- Auth Worker now accepts the existing bearer session token (and cookie fallback) for authenticated MFA step-up requests.
- Added `POST /auth/mfa/step-up/start` and `POST /auth/mfa/step-up/verify`. Start requires an active Primary Owner session and enabled TOTP. Challenges are bound to that exact session and expire after five minutes.
- Verification accepts a fresh RFC 6238 TOTP code or a single-use hashed recovery code. It enforces the existing five-attempt limit, TOTP replay counter, single-use challenge consumption, session ownership and active-session/expiry checks.
- Successful Primary Owner MFA login marks the newly issued session as freshly verified. Step-up verification refreshes the timestamp for five minutes.
- Web API auth proxy now forwards only a syntactically valid bearer token/cookie to the Auth Worker and explicitly allow-lists the two new step-up routes.
- Web API sensitive mutations now return HTTP 428 with `MFA_STEP_UP_REQUIRED` when the Owner's MFA verification is older than five minutes. This applies to invitations, account status, access-review decisions, incident changes, operations alerts, platform settings, manual restore rehearsals, backup creation and B2 provider probes. Read-only Control Centre actions remain available without repeated prompts.
- Dashboard requests automatically prompt for authenticator or recovery code when a protected action needs step-up, then retry the original action once. Cancelled or invalid verification does not perform the requested mutation.
- Contract tests cover schema, challenge/session binding, expiry, attempt limit, TOTP/recovery validation, auth-proxy bearer forwarding, guarded mutations and frontend retry behaviour.
- Source-only until merge/deploy. Migration 0021 has not been applied to production. Fresh restore of the latest production backup, production `MFA_ENCRYPTION_KEY`, coordinated migrations 0017–0021, deployment and live Owner enrollment remain mandatory.


### Live provider and release health checks — 20 December 2026

- Extended the owner-only provider readiness endpoint with a read-only B2 S3-compatible `HEAD` check against the latest active backup object recorded in D1.
- The check validates that the object is reachable and that its returned `Content-Length` exactly matches the D1 storage record. It reports `verified`, `size_mismatch`, `unavailable` or `no_backup_object` and never returns a signed URL or credential value.
- Added read-only GitHub REST checks for the canonical public repository, the `main` branch's current protection flag, GitHub Pages enablement and the latest main-branch Worker CI, Pages build/deployment, responsive browser and live API smoke-test statuses.
- GitHub account-level write capabilities (branch protection/rulesets, Actions dispatch, repository secrets and deployments) and Cloudflare account-level write controls remain explicitly labelled external. The Worker does not pretend to have credentials or permission to mutate those provider settings.
- Contract tests check B2 HEAD/size validation, GitHub API calls, branch protection reporting, Pages state, workflow status and the secret-safe boundary.
- These additions are on a review branch and have not yet been merged or deployed to the Web API Worker. The current main branch remains unprotected according to the last GitHub read. No GitHub protection setting, Cloudflare account setting or production Worker was changed by this inventory.


### Repository and Worker rollout controls — 20 December 2026

- GitHub reports the `main` branch as **not protected**. The repository currently has no verified required-review/required-status-check enforcement on main. This remains a Phase 4 security gap; the available GitHub integration is read-only for branch-protection writes.
- The production Auth Worker secret inventory does **not** contain `MFA_ENCRYPTION_KEY`. The Web API Worker does contain `BACKUP_ENCRYPTION_KEY`; these are separate keys and must not be conflated.
- Production Worker versions remain on the pre-governance runtime. The latest Auth deployment records at 11:12 UTC are secret-configuration version events, not evidence that the merged Auth MFA source was deployed. The Web API production deployment remains the 02:16 UTC version.
- No production migration or new Auth/Web API source deployment was performed during this checkpoint. The new Owner MFA, security monitor, lockdown, restore rehearsal and live provider checks are merged in GitHub but remain gated from production runtime by schema/restore/secret/branch-protection readiness.

### Production gate evidence refresh — 20 December 2026

**Verified live main-branch checks**
- GitHub Actions Worker CI run `50617535482`: completed successfully; 156 Worker/API contract tests passed, zero failed.
- Live Web API smoke run `50617535342`: completed successfully, including public health/catalogue, active ticket, auth bridge, OAuth start/callback relay, protected-route fail-closed checks, private storage/backup fail-closed checks and CORS.
- GitHub Pages build/deploy run `50617143007`: completed successfully after the Owner MFA and navigation frontend merges.
- Responsive browser run `50617143013`: completed successfully after the Owner MFA and navigation frontend merges.
- Provider-readiness PR 29 is merged to main. It performs a read-only B2 HEAD check against the latest active backup object and compares content length with D1 metadata; it also reports GitHub repository, Pages, main branch protection and recent Actions status without exposing secret values.

**Live production D1 evidence**
- The latest completed backup job is `daily-2026-12-20`, completed at `2026-12-20T02:15:49.418Z`.
- Its B2 object is active, recorded size is 560,327 bytes, and the backup-job and storage-object SHA-256 values match: `9e7553f69e81d7b267925a5dac8b0711fc4b5adf394b5b15acc3d649aa315f5a`.
- Production D1 still does **not** contain the Primary Owner/governance tables present in the isolated restore database: `eventhub_primary_owner`, `eventhub_admin_invitations`, `eventhub_access_reviews`, `eventhub_security_events`, `eventhub_security_incidents`, `eventhub_ops_alerts`, `eventhub_ops_runs` and `eventhub_platform_settings` are absent in production.
- Production D1 also does not yet contain `account_mfa_challenges`; migration 0021's `session_id` and `mfa_step_up_at` columns have only been applied and verified on the isolated restore-test D1.
- The 20 Dec production backup is verified in D1 metadata, but a fresh restore of that exact object into the isolated D1 has not yet been evidenced. D1 table presence on the restore-test database is not sufficient proof that this exact production backup was restored.
- Therefore migrations 0017–0021, Auth/Web API Worker rollout, production MFA key configuration, Primary Owner authenticator enrollment and final production acceptance remain gated. Do not mark the eight phases complete until these runtime gates and rollback drills pass.


### [ARCHIVED — RETIRED] Former Cloudflare Workers AI inference health probe — 20 December 2026

> Historical implementation note only. This probe and the AI feature it supported are retired; do not restore or deploy them. See the 25 December retirement decision.

- Added a live Workers AI probe to the Primary Owner-only provider inventory.
- Uses the currently documented Cloudflare-hosted model `@cf/zai-org/glm-4.7-flash` with a fixed, non-user-specific prompt and a four-token completion limit. The result text is not stored, returned or logged; the panel reports only response status and latency.
- This distinguishes an attached `AI` binding from a successful model inference. A failed request reports `unavailable`; an unexpected response schema reports `unexpected_response`.
- The endpoint also fetches up to 100 recent `main` branch Actions runs so it can reliably locate all four current workflow types rather than missing one behind a short page.
- Current model docs list the GLM-4.7-Flash model ID, its chat completion usage and current pricing. The probe sends no EventHub personal data or registration data to the model.
- Merged to GitHub main in PR #33 after Worker CI, contract validation, preview and Pages build passed. It remains source-only at runtime until the Web API Worker is updated and deployed.


### Production observability and deployment gate recheck — 20 December 2026, 11:16 UTC

**Production Web API Worker settings**
- Enabled Cloudflare Workers observability for `eventhub-web-api`.
- Persisted Worker logs and invocation metadata are enabled at 10% request/log sampling. Query strings are redacted. Traces remain disabled and non-persisted.
- Settings were read back from Cloudflare after the update and match the intended configuration.
- The Auth Worker currently has observability enabled, persisted logs and invocation logs at 100% sampling, query-string redaction enabled, and traces disabled. Review this sample rate against traffic and log costs before increasing any collection.

**Current production rollout remains blocked**
- The deployed Web API Worker still uses the 2:16 UTC deployment/version `a2daca2b-e71a-4539-8798-dc605df01014` / `2689eaba-4a50-4fdd-a5a6-12a2d28cfe62`; it does not yet include the merged governance, invitation, global search, security monitor, restore scheduler, B2/GitHub/AI health or step-up routes.
- The Auth Worker has new secret-triggered deployment records at 11:12 UTC, but its secret inventory still does not include `MFA_ENCRYPTION_KEY`. Those version records are not proof that the merged Auth MFA source is deployed or functional.
- A secure creation attempt for `MFA_ENCRYPTION_KEY` through the available Cloudflare secret-write connector was blocked. No key was returned into chat and no alternate plaintext-secret path was used. This remains an owner-controlled release gate.
- A production D1 recheck confirms that none of `eventhub_primary_owner`, `account_mfa_challenges`, `eventhub_admin_invitations`, `eventhub_access_reviews`, `eventhub_security_events`, `eventhub_security_incidents`, `eventhub_ops_alerts`, `eventhub_ops_runs` or `eventhub_platform_settings` exist in production. `account_sessions.mfa_step_up_at` is absent as well. Migrations 0017–0021 have not been applied to production.
- Production still has exactly one active global `super_admin` grant. No second super-admin was created.

**Backup evidence**
- The latest production backup job is `daily-2026-12-20`, completed at `2026-12-20T02:15:49.418Z`.
- The active encrypted B2 object is `backups/2026-12-20/9e68209c-5a0a-42a5-b12c-c4bc8963e912.ehb`, size 560,327 bytes. The D1 backup-job and storage-object SHA-256 values match: `9e7553f69e81d7b267925a5dac8b0711fc4b5adf394b5b15acc3d649aa315f5a`.
- The exact backup has still not been freshly restored into the isolated D1 and verified. Do not treat object checksum/size metadata as restore evidence.

**Latest main-branch automated checks**
- Worker CI run `50618073110`: 156 tests passed, zero failed.
- Live Web API smoke run `50618073077`: succeeded across public health/catalogue, active ticket, auth bridge, OAuth relays, fail-closed privileged routes, storage and CORS.
- Prior Pages deployment run `50617143007` and responsive browser run `50617143013`: both succeeded after the MFA/navigation changes.
- These checks validate source/Pages and the currently deployed Web API's smoke surface; they do not prove that new Worker source is deployed or that authenticated Primary Owner E2E is complete.

No production D1 migrations, Worker source deployments, account/session changes or registration writes were made during this checkpoint. The Web API observability configuration change was the only production Worker setting change.


### Granular Volunteer permissions — 20 December 2026

- Added source migration `0022_event_staff_permissions.sql`: constrained JSON permission list, optional start, mandatory expiry enforced by the API, update timestamp, lookup index and insert/update validation triggers.
- Supported permission keys are `attendance.view`, `qr.entry`, `qr.proof`, `qr.exit` and `shift.view`. No unsupported Organizer role or imaginary team/task capabilities were introduced.
- Existing Volunteer assignments receive a compatibility default preserving current capabilities until an Admin or Primary Owner explicitly changes them.
- API authorization now checks the active event-scoped Volunteer role, permission key and assignment window for attendance reads, each QR checkpoint, offline scan sync and shift visibility. Offline replay rechecks current permission before returning an idempotent success.
- Volunteer attendance response no longer returns attendee email addresses.
- Event Admins can manage only their event's Volunteers. Primary Owner permission changes require MFA enrollment and a fresh session-bound step-up. All changes require a reason and a valid expiry no more than 366 days away.
- Admin Team now includes a permission editor connected to the existing workspace form handler.
- Migration 0022 was applied only to the isolated restore database during rehearsal. It has not been applied to production. Existing deployed Worker and frontend do not yet include this branch.
- Contract tests: 157 passed, 0 failed on the latest Worker CI run. Preview validation and worker-contract checks passed. Browser checks and a clean Pages build are still running/rechecking; do not merge until all required checks are green.
- PR: `#35` — `feat: add event-scoped temporary Volunteer permissions`.


### Volunteer permissions release checkpoint — 20 December 2026

- PR #35 merged to `main` at `ddbd64adf76fbc837d294b91939bbb2bf11b8e12`.
- Latest pre-merge Worker CI: 158 tests passed, zero failed. Cloudflare contract validation, preview validation and Chromium/WebKit responsive browser tests passed.
- The production Pages workflow was triggered by the merge; verify its completed deployment before considering the frontend live.
- Production D1 still does not contain migration 0022 columns. The isolated restore database does contain the complete migration schema.
- Production Web API Worker is still on the previously verified deployment/version; the new source has not yet been deployed to Cloudflare.
- A production backup job is recorded as completed on 20 December 2026, but the backup has not yet been decrypted and restore-tested against the isolated database in this release sequence. Do not apply migration 0022 or deploy the new Worker until the backup verification and isolated restore rehearsal pass.
