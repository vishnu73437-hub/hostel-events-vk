# EventHub master specification traceability — 19 December 2026

**Scope supersession — 26 December 2026:** AI-specific requirements in the historical source specification are retired by `docs/decisions/RETIRE_SUPER_ADMIN_AI_2026-12-25.md`. The active product has exactly four roles (Super Admin/Primary Owner, Admin, Volunteer and Guest); Organizer is not an active role. This ledger is retained as historical reconciliation evidence and its older snapshots must not override current release evidence.

This is a live reconciliation ledger against `EventHub_Complete_Project_Overview.txt`. Statuses are evidence-based and deliberately conservative. “Implemented” in source is not equivalent to end-to-end acceptance. This ledger records every major requirement subsection C–N; detailed control/API-level mapping remains an execution task where noted.

## Status legend

- **Implemented and tested** — direct production or automated test evidence exists.
- **Implemented, not fully verified** — source/config exists, but required real-world acceptance is missing.
- **Partially implemented** — only part of the specified workflow is evidenced.
- **Missing / broken** — required implementation is absent or known to fail.
- **Blocked** — external credential, provider, device, DNS or human action is required.
- **Not applicable** — specification explicitly excludes the capability or current configuration.

## Architecture and release baseline

| ID | Requirement | Implementation / evidence | Status | Gap / next action |
|---|---|---|---|---|
| A | GitHub Pages frontend; Cloudflare Workers/D1; B2 backups; English/Russian; no AI product features | `index.html`, `assets/hostel5.js`, `assets/hostel5.css`; `cloudflare/web-api/worker.js`, `cloudflare/auth.js`; production D1/B2 bindings | Implemented and tested for deployment | Complete full runtime/API inventory and localization audit. |
| B1–B3 | Full repository/production audit, traceability, extras review, no destructive cleanup | PR #18 and this ledger; D1 inventory and Worker settings inspected | Partially implemented | Continue route/control/API/background-job mapping; source contains legacy Organizer/demo/preview strings requiring occurrence-by-occurrence review. |
| C | Living Titanium identity, approved building photograph, no invented official logo | Frontend assets and Pages build include approved building photo | Implemented, not fully verified | Audit all page/email/PWA crops, contrast and small-icon legibility; official logo remains absent until user supplies it. |
| D | Exactly Super Admin/Admin/Volunteer/Guest; backend RBAC; privilege boundaries; audit; no Organizer role | Migration 0007; Web API RBAC; PR #18; production has one active Super Admin grant and zero Organizer archives | Implemented at source/schema level; role journeys not fully verified | Create controlled non-production role accounts and test all authorization boundaries; only Super Admin role is present in production currently. |
| E | Public navigation/home/events/details/About/Help/footer; no fake content | Public frontend and event catalogue; live production has one active event and two archived events | Partially implemented | Audit public route copy, search/date/category filters, event share URLs, urgent banners, About/Help/legal/contact links and public SEO. |
| F | Google/password/email OTP; Maileroo; secure sessions/recovery; profile; Primary Owner authenticator-app TOTP 2FA and passkeys (approved 20 December 2026); deletion request | `cloudflare/auth.js`; Maileroo/Google/Telegram bindings; sessions/challenges tables; Guest account verification observed | Partially implemented | Complete Google consent/linking, Telegram verified linking, password reset/revocation and Maileroo provider receipt; implement and acceptance-test owner-required authenticator-app TOTP, passkey/WebAuthn flows, recovery-code lifecycle and security/session management; auth source currently lacks TOTP/WebAuthn logic. |
| G | Event approval, questions, registration, atomic capacity, waitlist, cancellation, tickets/PDF/email, QR, offline attendance | `cloudflare/web-api/worker.js`; registrations and signed pass flow; one real approved Guest registration | Partially implemented | Admin ticket-type management UI is now wired to the existing authenticated `/api/admin/ticket-types` GET/POST endpoints and deployed in Pages run #238; responsive browser run #180 passed. No ticket type has been created in production, and the active event remains unchanged until an administrator confirms admission policy. Ticket issuance/PDF, waitlist, cancellation, QR physical scan, duplicate override and offline reconciliation still need tests. |
| H | Guest My Hub/history/preferences/reviews; Volunteer assignments/shifts/hours and privacy | Guest pass/registration/inbox/profile routes; staff/shift tables and role APIs exist | Partially implemented | No staff assignments in production; test volunteer lifecycle, verified hours, Guest attendance history, preference granularity and eligible reviews. |
| I | Announcements, feedback invitations/reviews, in-app/email/Telegram notifications | Announcement/inbox/delivery tables and Web API paths exist | Partially implemented | Validate schedule/audience/dedup/retry, Telegram delivery, verified attendee review/moderation and preference enforcement. |
| J | Maileroo email operations, durable queue, bilingual templates, suppression, DNS, campaign/failover controls | Auth Worker Maileroo integration; Web API notification table; three production notification records have status `sent` | Partially implemented | “Sent” is application status, not provider receipt/inbox delivery. Durable centralized queue, template workflow, SPF/DKIM/DMARC, bounces/complaints, unsubscribe and failover need proof/implementation. |
| K | Support Inbox: web/mail/Telegram, assignment/SLA, secure attachments, satisfaction, KB | No dedicated support tables found in production D1; Web API source has limited support-related references | Missing as a complete workflow | Implement support schema/API/role access, acknowledgement, assignment/SLA/escalation, attachment security, replies, ratings and bilingual KB. |
| L | Real analytics, exports, settings, activity audit, backend scheduler, emergency controls | Audit table, backup scheduler, admin routes and some analytics code exist | Partially implemented | Map every dashboard control to a real endpoint; verify metrics, exports, settings rollback, maintenance/read-only controls, scheduler history/retry/alerts. |
| M | D1/B2 backup and isolated restore, integrations, payments, PWA, performance, WCAG, SEO, media, localization, onboarding, security/privacy/scalability/legal | Production D1 and B2 bindings; encrypted backup and isolated restore audits; RBAC and smoke tests | Partially implemented | Scheduled backup job table still empty; real Google/Telegram acceptance, physical PWA/offline tests, load/accessibility/SEO/legal/media/localization audits remain. Online payments correctly disabled pending provider configuration. |
| N | Re-audit historical gaps rather than assume resolved | Current production inventory and run #233 checked; old checkpoint updated | Partially implemented | Continue retesting each historical gap with current evidence. |

## Current production evidence

| Check | Result |
|---|---|
| Repository | `vishnu73437-hub/hostel-events-vk`, default branch `main` |
| Latest frontend code fix commits | `00b41978d3aa4366b1c3f7e023c098faff4df44d`, `a5bb0a30ceb27244551dad3db0e689d2fd531e91` |
| Pages deployment and post-deploy verification | Run #233, ID `50506610778` — build, deploy and all production verification jobs passed |
| Latest ticket management frontend release | Commit `a794722d4d704691b49f79aa40750ba3315936db`; Pages run #238, ID `50514555186` — build, deployment and all 6 production verification checks passed; responsive browser run #180, ID `50514555132` — passed Chromium/WebKit phone, tablet and desktop checks |
| Responsive browser smoke | Run #176, ID `50506605551` — passed for Chromium/WebKit |
| Web API Worker | Version `dea8335e-4226-47bc-9eb0-4e00be277572`, version 41 |
| Auth Worker | Current version ID `cc8c9b97-2c8f-4785-b9ee-bca6eaaacd02`, version 142 |
| Production D1 | 2 accounts; 1 active event; 2 archived events; 1 approved registration; 0 ticket line-item rows; 0 attendance rows; 0 staff assignments |
| D1 integrity | `PRAGMA foreign_key_check` returned zero violations |
| Organizer migration | 0 active legacy Organizer grants, staff rows and invitations |
| Email | 3 application notification records marked `sent`; provider delivery receipts not inspected |
| Backup | Manual encrypted backup and isolated restore have audit evidence; `eventhub_web_backup_jobs` currently has 0 rows |
| QR pass | Approved registration has pass code and QR token hash; pass API derives signed QR token. Physical scanning remains untested. |

## Required control/API/background-job inventory still to complete

The source contains a large single-file frontend router and a large Cloudflare Worker router. A full control-by-control inventory must be generated from the current deployed source rather than inferred from menu labels. At minimum, every `data-action`, `data-form`, `data-route`, API route branch and scheduled handler must be mapped to: owner role, endpoint, D1 mutation/read, audit event, error/empty/loading state, and test. Do not mark a control as functional solely because it renders.

## Extras and removal decisions

- **Organizer role:** retired by migration 0007 and PR #18. Historical archive tables and compatibility references remain intentionally for safe retention/rollback. Production active Organizer counts are zero.
- **TOTP/2FA:** excluded by the specification. Current auth source has no TOTP implementation. A legacy `account_totp` D1 table exists; retain until schema dependency/retention review proves safe removal. Do not expose or enable 2FA.
- **Resend secret binding:** an auth Worker secret binding is configured, but the inspected auth source has no Resend call path. Maileroo remains the specified primary provider. Do not route messages through Resend; investigate and remove the unused secret binding only through a separately tested reversible configuration change.
- **Certificates, polls, discussions, legacy checkpoint/food/proof tables and other historical schema:** not deleted. Determine whether each is required by existing legitimate data, compatibility or security before any removal.
- **Frontend legacy Organizer/demo/preview strings:** source scan found 85 Organizer, 57 demo and 42 preview occurrences. This count does not prove each is visible or active. Audit individually; remove harmless unrequested user-facing routes/copy while preserving tests and compatibility logic.

## Acceptance blockers / next implementation order

1. Correct the active event ticket configuration and make registration-to-ticket line items consistent without invalidating the existing approved pass.
2. Implement the complete Support Inbox and secure Help Centre workflows.
3. Exercise Super Admin, Admin, Volunteer and Guest backend permissions with controlled isolated accounts.
4. Verify scheduled backup creates a durable job and isolated restore result at the next UTC window; add failure alerting and job history if absent.
5. Verify provider-level Maileroo delivery, DNS authentication, suppression, retry and template behavior.
6. Test Google and Telegram identity linking with real user consent and provider callbacks.
7. Test QR scanning, duplicate handling, offline manifest/signature/queue/reconciliation on physical Android and iOS devices.
8. Complete announcements, reviews, volunteer shifts/hours, analytics, reports, settings, emergency controls and scheduler acceptance.
9. Complete English/Russian route/email audit, WCAG 2.2 AA, Core Web Vitals, SEO, PWA and legal/institutional review.
10. Generate final exhaustive inventory of all visible controls, routes, APIs and scheduled jobs, then retest after fixes.

## Safety decisions

No production reset, reseed, destructive restore, ticket deletion, user deletion, secret disclosure or role escalation was performed during this reconciliation. The existing Guest registration and signed pass remain intact. Do not declare EventHub complete until the open rows above have evidence and live production acceptance.


## Additional frontend source audit — after the initial ledger

### Preview-role switch removal

- Commit `2feab81200f10e04f771511ff22bb4257123919e` removes the client-side “Preview workspace” role-switch bar and its `set-role` click action. A user can no longer switch Guest/Volunteer/Admin workspace appearance by changing only browser-side role state.
- The explicit `DEMO VIEW` / `sampleOnly` warnings are intentionally retained on workspace pages because several underlying workspace routes still contain sample content. Removing those warnings before replacing the content would mislead users.
- GitHub Pages run #235 (ID `50507940176`) has built and deployed this change; post-deploy verification steps have completed successfully and the job was finishing at the time of this ledger update.
- Chromium/WebKit browser run #177 (ID `50507940110`) is testing phone/tablet/desktop routes for this commit; the browser test step was still running at the time of this ledger update. Do not mark this test passed until its final conclusion is success.

### Confirmed mock-data / dead-action defect

A direct source inspection found hard-coded sample people/events and fake controls in the workspace renderer, including sample analytics figures, sample registration rows, sample team/station/payment data and buttons using `data-action="fake-action"`. The generic handler only displays a demo notice; it does not call a backend API. This contradicts the no-fake-statistics/no-demo-control requirements.

Affected route areas found in source include Admin overview/reporting, Admin registrations, Team & roles, Stations, payment review, and media upload. These routes must be converted to real API-backed data/actions or clearly withheld from production navigation until implemented. The current DEMO VIEW warning remains in place as a safety disclosure. No sample content was represented as production data in this ledger.

### Control inventory scan

- Frontend source contains 113 `data-action` occurrences across 52 distinct action names. Every distinct action string had an explicit handler branch in the static scan; this is only a syntax-level mapping, not proof the underlying action works.
- Frontend source contains 20 distinct `data-form` names; each has a submit-handler path in the static scan, again not proof of successful backend completion.
- A full per-control inventory and runtime test of every handler remains outstanding. The fake-action controls are known exceptions: their handler is explicitly nonfunctional by design.


## Live Admin workspace correction — 19 December 2026

### Changes committed

- Commit `0a0a61284bf1c28d31d22595f0ea5b3789279cbf` replaces fabricated Admin overview, event list, registration list, team/role list and analytics charts with values loaded from the production Cloudflare APIs.
- The Admin overview now reads `/api/admin/summary`, `/api/admin/events` and `/api/admin/registrations`; it renders real event and pending-registration records and genuine summary counts, including truthful empty states.
- Event management now lists production event records. Registration management lists real registrations and exposes approve/reject actions only for pending/waitlisted records, using the existing backend decision endpoint.
- Team/roles displays active role grants from `/api/admin/roles`; volunteer invitation form uses the existing real staff-invitation endpoint.
- Analytics now uses `/api/admin/analytics` and renders actual registrations, distinct participants, attendance scans, daily activity and status breakdown. No illustrative totals or chart percentages remain.
- Sections without verified production endpoints now show an explicit unavailable state rather than invented rows or clickable demo actions.
- Commit `638e430cc8c56b1cb394a97e764db524c5b0265d` aligns the new-event form with the existing Worker contract: datetime-local field, ISO date/time split, valid empty registration schema, free/manual payment policy field, and default entry settings. Online payment is not offered as active.
- GitHub Actions for commit `638e430cc8c56b1cb394a97e764db524c5b0265d`: Pages run #237 (ID `50508463468`) completed successfully: build, deploy and all seven post-deploy verification steps passed. Responsive browser run #179 (ID `50508463430`) completed successfully: Chromium/WebKit installation, artifact assembly, and phone/tablet/desktop route tests passed.

### Remaining Admin workspace gaps

Stations, payment review, media library, certificates, feedback moderation, platform-wide settings/integration health, complete Support Inbox and several emergency controls do not yet have end-to-end verified production workflows. They are no longer populated with fabricated sample data in the Admin renderer. Their APIs and controls still need implementation/reconciliation; the unavailable-state display is a safety measure, not completion.


## Production reconciliation update — 19 December 2026, 18:50 UTC

This addendum supersedes older release/version statements above where they conflict. It records work performed during the full reconciliation against `EventHub_Complete_Project_Overview.txt`. A successful deployment or a route in source is not treated as full feature acceptance.

### Fixed architecture and deployed versions

| Component | Current verified state |
|---|---|
| Frontend | GitHub Pages; custom domain `https://ksmuhostel5.cc.cd/`; CNAME file is `ksmuhostel5.cc.cd`. |
| Repository | `vishnu73437-hub/hostel-events-vk`, branch `main`; reconciliation HEAD `efbbd0ac3a6d5e24ae76df5e57b86034eb10b978`. |
| Pages release | Run [#244](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525846874), commit `efbbd0ac3a6d5e24ae76df5e57b86034eb10b978`: build, deployment and all post-deploy verification steps passed. |
| Web API | `eventhub-web-api`, Worker version 42, version ID `20b2ff7f-d91d-4912-9fec-825583d67acb`, deployment `a2b268f9-645c-41f8-b035-73ec78e9a9d5`, 100% traffic. |
| Auth | `eventhub-vk`, version 142; unchanged during this reconciliation. |
| Production D1 | `eventhub-db`, `87928d1e-9bf6-49ee-9082-0631f9933333`; no migration or data write was made during this reconciliation. |
| Restore D1 | `DB_RESTORE_TEST`, `5edd6b2e-158b-4758-97df-b4ea06b76a44`; preserved. |
| B2 | Existing private bucket configuration `eventhub-private` and all B2 settings/secrets retained. Secret values were not read or exposed. |

### Changes implemented and verified

- Frontend commit `f8a1dbeca3fd8edcacd93b66983f2dafe7b54a7a` adds a searchable, bilingual (English/Russian) Help Centre and a public Help route, removes the Admin Community/poll/survey interface from navigation and its Admin renderer, and removes the Admin control that issued unrequested certificates. Existing API compatibility paths and database rows/tables were retained; this was a UI-scope correction, not a destructive data cleanup.
- Frontend CSS commit `aa5b830d4d8b2ef75df1b9657bd0674b96e41246` applies the approved Living Titanium colour tokens.
- Frontend commit `59bbddcbf0f0218a3c5ee151135635d5444af817` adds bilingual translations for the six approved event categories and the logged-out Join the Community CTA.
- Frontend commit `976bad2d4fada92b7f81d6d7cdb7dcd11962420e` normalizes unsupported legacy event categories to Other in the editor and public category filter.
- Frontend commits `a39d6a81d4a407dab36f39f9c86edbb59da4972f` and `efbbd0ac3a6d5e24ae76df5e57b86034eb10b978` replace the textual 05 monogram in all four existing brand lockups with the approved building photograph and add the contained/cropped photographic mark styles. No official institutional logo was invented.
- Web API commit `0bea00c607113e45a829dfba5e8832fb63570acd` enforces the six allowed event categories on both create and update endpoints, safely maps unsupported legacy categories to Other when updating an event without a new category, and rejects explicit unsupported categories.
- Contract test `event categories are restricted to the six approved Hostel 5 categories` was added. Worker CI run [#399](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525407959) passed syntax, contract and password-only authentication checks.
- Staged Worker v42 was inspected before the traffic switch. It retained the AUTH service binding, production D1, isolated restore D1, all B2 text settings and all secret-text binding names. No secret values were accessed. After deployment, Cloudflare confirmed version 42 at 100% traffic and the binding set unchanged.
- Pages run [#242](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525398392) passed the custom-domain deployment and all post-deploy checks for the public API, anonymous protections, OAuth initiation/callback relay and signed internal email request gate. Its matching Chromium/WebKit run [#184](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525398422) passed phone/tablet/desktop route tests. The later photo-lockup release is run #244 above; its dedicated browser run #186 was still running when this addendum was drafted and must not be marked passed until GitHub reports success.
- Live API smoke run [#81](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525408083) passed before Worker v42 was switched to traffic. Post-deployment evidence for v42 is Cloudflare's active-version/deployment/binding inspection; do not describe #81 as a post-v42 request test.

### Production D1 read-only snapshot

The latest aggregate query performed for this reconciliation found 2 accounts, 1 active platform role grant, 3 event records, 1 event-content row, 1 approved registration, 0 registration ticket-line records, 0 active ticket types, 0 attendance records, 0 volunteer/staff assignments, 0 volunteer shifts, 0 staff invitations, 0 published web-announcement rows, 3 in-app inbox notifications, 0 backup-job rows, 17 storage-object records, 3 email-notification records, 0 survey responses, 1 existing certificate record, 0 discussions, 0 polls, 0 offline scan batches, 0 ticket transfers and 0 active legacy Organizer grants. The database catalog contains 67 tables.

These are aggregate counts only; no personal records were copied into the report. The notification inbox is not a Support Inbox. An email-notification row marked sent does not prove provider acceptance or inbox delivery. The approved registration has a signed-pass credential path, but empty ticket line-items and zero active ticket types mean the complete ticket-type/issuance journey is not accepted. No data rows were created or changed for this audit.

### Requirement status — current evidence boundary

| Requirement group | Current status | Evidence / remaining work |
|---|---|---|
| A — fixed architecture | Implemented and tested for deployment | GitHub Pages and both Cloudflare Workers remain the production architecture; Worker v42/ auth v142 and D1 IDs confirmed. GitHub repository homepage metadata still references a Vercel preview; this is metadata only in the inspected repository and the actual current frontend workflow deploys GitHub Pages. Repository metadata could not be edited through the available GitHub write action. |
| B — full audit and traceability | Partially implemented | Repository, two Workers, D1 aggregate state, bindings, Pages workflow, CI and a selection of controls/routes inspected. Exhaustive line-by-line inventory of every control, route, endpoint, job, integration and every unrequested feature remains incomplete. |
| C — branding | Implemented for the released frontend; full visual acceptance outstanding | Living Titanium palette and approved photo applied. Official KSMU logo has not been supplied. Physical small-icon legibility, all email/PWA surfaces and complete accessibility checks remain open. |
| D — four roles | Backend RBAC implemented; all role journeys not tested | Existing RBAC migration/API and Super Admin protection retained. Production has only one active role grant, so Admin and Volunteer end-to-end live journeys were not tested. No test accounts/role escalation were fabricated. |
| E — public website | Partially implemented | Pages release, navigation, bilingual Help, categories and CTA deployed; published catalogue verified by workflow. Need full event date filters, search/share URL, urgent announcement and all page/empty/error states acceptance. |
| F — authentication | Partially implemented | Maileroo-backed auth, password flows, Google/Telegram OAuth start and callback relay exist. Provider consent, actual identity link/unlink, session revocation/recovery, actual Maileroo inbox receipts and suspicious login journey remain unverified. No 2FA is implemented; legacy table retained pending schema review. |
| G — event/registration/ticket/QR | Partially implemented | API category validation deployed; registration and approved signed pass are present. Approval lifecycle is incomplete: Admin publish endpoint can publish directly. Ticket types and ticket-line records are empty; capacity/waitlist/cancel atomicity, PDF/email ticket, physical QR, duplicate override reason and offline sync remain unaccepted. |
| H — Guest/Volunteer | Partially implemented | Guest registration/pass/profile/inbox routes exist. No shifts/assignments or verified volunteer hours exist in production. Verified attendance history, reviews and granular preferences require tests. |
| I — announcements/reviews/notifications | Partially implemented | Announcement/inbox/delivery structures and APIs exist. No published web announcements or review-response records; no verified review/moderation path. Telegram bot-based delivery not confirmed. |
| J — email | Partially implemented | Maileroo remains auth email provider; three app notification records show status sent. Dedicated durable mail queue, templates, provider receipts, bounce/complaint suppression, SPF/DKIM/DMARC and failover remain unverified. No Resend sending path was introduced; unused Resend secret binding retained. |
| K — Support Inbox | Missing as an agreed complete workflow | No dedicated support-ticket/thread/assignment/SLA/attachment/satisfaction schema found; notification inbox is not support. Must implement actual D1/API/RBAC/guest tracking/replies/alerts/KB before acceptance. |
| L — analytics/settings/scheduler/emergency | Partially implemented | Some real Admin summary/analytics/audit and 15-minute backend cron exist. Full real filters/exports, settings rollback, maintenance/read-only/emergency controls and scheduler job history/retry/alerts require reconciliation. Backup-job table has zero rows. |
| M — database/backups/integrations/payments/PWA/security/legal | Partially implemented | D1 and B2 bindings preserved; existing previous encrypted backup/isolated restore evidence is historical and was not freshly re-run in this reconciliation. Online payment stays disabled without provider. Google/Telegram real linking, bot, physical PWA/offline, push, load/WCAG, SEO, media-consent and legal review remain open. |
| N — historical findings | Re-audited selectively | Current release state and aggregate D1 counts checked. Historical API smoke results distinguished from v42 metadata-only verification. Not every historical finding has been retested. |

### Removal decisions

- Removed from the current Admin UI: the Community/polls/surveys workspace and Admin certificate issuance action because those are outside the approved product scope. No associated tables, rows, certificates, APIs or migration history were deleted.
- Replaced the stylized 05 in brand lockups with the authentic building photograph; no official institutional logo was created.
- Retained legacy Organizer archive structures, historical certificate data, TOTP table (no 2FA implementation), unused Resend secret binding, legacy API compatibility and other historical tables pending proof of non-dependence. No unknown production structures or records were dropped.
- No production users, events, registrations, tickets, attendance, audit rows, backups or secrets were altered or removed.

### Remaining blockers and acceptance decision

EventHub is **not accepted as complete** against the master specification. The next implementation priorities are: implement a real event approval workflow; implement Support Inbox end-to-end; reconcile ticket-type/line-item issuance while preserving the existing approved pass; test all four role boundaries with isolated accounts; complete reviews and volunteer operations; prove scheduled backups and isolated restore; verify Maileroo provider/DNS evidence and Telegram bot linking; and complete physical QR/PWA/offline, accessibility, SEO, legal and full control-to-API inventory tests.

External evidence/action still needed: real Google/Telegram provider-consent and account-link journeys; official Telegram bot token/webhook for bot notifications/support; Maileroo delivery receipts and sender DNS control; physical Android/iOS devices and venue scanner testing; institutional/legal approval and official logo if one is to be displayed. DNS zone was not present in the accessible Cloudflare account, so SPF/DKIM/DMARC were not asserted.

No destructive changes were made to production D1. No database migration was deployed during this reconciliation. Do not mark the project complete until the open rows have real acceptance evidence.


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


## Addendum — Primary Owner identity security decision, 20 December 2026

The owner approved all eight Account & Identity Security areas and selected authenticator-app TOTP for 2FA. This decision supersedes any earlier discovery/traceability wording that excluded 2FA, including the historical F-row wording above. The authoritative requirements and evidence baseline are in [MASTER_DECISION_HANDOVER_2026-12-20.md](MASTER_DECISION_HANDOVER_2026-12-20.md), section 8.

**Source evidence:** the inspected repository `cloudflare/auth.js` password login creates a session after password verification; no TOTP or WebAuthn/passkey logic was found in that file. Production D1 schema contains `account_totp` and `account_recovery_codes`, but read-only counts were zero for both. The `account_sessions` table had 19 rows, with 18 unrevoked and unexpired at inspection. These counts do not prove an owner-facing session manager or a deployed MFA feature. Confirm deployed Worker/source parity before implementation.

**Status:** approved requirement; partially prepared database schema; implementation and owner acceptance remain open. No authentication code or production data was changed for this decision.


## Addendum — Platform & Infrastructure Control Centre decision, 20 December 2026

The owner approved the recommended Platform & Infrastructure Control Centre scope. The authoritative specification is [MASTER_DECISION_HANDOVER_2026-12-20.md](MASTER_DECISION_HANDOVER_2026-12-20.md), section 9.

**Approved scope:** GitHub source/CI and workflow controls; GitHub Pages deployment/domain/verified frontend rollback; Cloudflare Worker inventory, deployment/version/observability/rollback; D1 inspection and separately gated production writes/migrations; name-only secret inventory and controlled rotation/revocation; Cloudflare AI configuration/usage; backup status, integrity and isolated restore rehearsal; real monitoring/alerts; and owner-only emergency operations.

**Security model:** Primary Owner only for infrastructure authority. Admin receives no provider-account, deployment, production D1, secret, restore or emergency permissions by default. Every privileged operation requires backend authorization, fresh authenticator-app TOTP, clear impact preview, explicit confirmation, reason and immutable audit. Secret values and recovery keys must never be displayed or logged. A Worker rollback is not a D1 data rollback.

**Implementation status:** approved scope only. Provider-operation mapping, implementation, automated tests and production acceptance remain open. This documentation decision did not modify workflows, Workers, D1, secrets, backups or production configuration.


## Addendum — User Management & Permissions authority decision, 20 December 2026

The owner approved the following boundary: only the Primary Owner may create/invite, promote, demote, change permissions for, suspend, restore or revoke Admin accounts. Admins may manage Volunteers only within events to which those Admins are assigned and within explicitly granted volunteer-management permissions. Admins cannot self-elevate, manage other Admin accounts, change Primary Owner authority, or manage Volunteers outside their event scope.

All role and event-scope checks must be enforced server-side. Guest private data remains self-only. Invitations, role changes, event assignments and access revocations require audit records; privileged Admin changes require owner step-up authentication with authenticator-app TOTP.

**Status:** decision approved; implementation and authenticated cross-role acceptance tests remain open. No production account, role grant or D1 record was changed by this documentation update.


## Addendum — Registration and ticket integrity confirmation, 20 December 2026

The owner confirmed mandatory unique ticket/QR issuance for successful eligible registrations, server-side atomic capacity enforcement, idempotency across retries/double submissions/webhooks, duplicate-registration prevention, transactional ticket issuance, server-side QR validation and duplicate check-in prevention. Paid-event tickets must not become valid before verified payment. Cancellation and waitlist capacity changes must remain concurrency-safe and audited.

**Status:** approved requirement; existing implementation must be audited and tested for concurrent requests, retries, payment state, cancellation/waitlist races and QR replay. No production registration, ticket or attendance data was changed by this documentation update.


## Addendum — Mandatory backup and disaster-recovery confirmation, 20 December 2026

The owner confirmed mandatory daily encrypted production backups, independent protected storage, integrity verification, owner alerts on failures/staleness, durable backup attempt/result history and at least monthly isolated restore rehearsals. Backup state must distinguish configured, attempted, completed, integrity-verified and restore-verified. Production restoration is a separately gated emergency operation with a pre-restore backup, explicit target/impact preview, fresh authenticator-app TOTP, typed confirmation, audit and post-restore validation. Encryption recovery material must be held separately from backups. RPO/RTO claims require measured evidence.

**Acceptance blocker:** the prior live audit observed zero scheduled backup-job rows. The feature remains unaccepted until actual scheduled backups and a fresh isolated restore are demonstrated. No production backup, database or configuration was changed by this documentation update.


## Addendum — Emergency protection approval, 20 December 2026

The owner approved an owner-only emergency control system to pause new registrations, enable website maintenance mode, revoke compromised sessions, suspend compromised accounts without deleting their data, and restore service after security checks. Every action requires backend enforcement, scope/impact preview, fresh authenticator-app TOTP, explicit confirmation and reason/audit; session invalidation must occur server-side. Maintenance must preserve a secure owner recovery path and essential health endpoints. Reopening service is a separate owner-confirmed action after health and data-integrity checks.

**Status:** requirement approved; implementation, owner recovery readiness, automated tests and production acceptance remain open. No production service or user data was changed by this documentation update.


## Addendum — Security monitoring and anomaly alerting approval, 20 December 2026

The owner approved proactive detection of suspicious sign-in/recovery activity, unusual sessions, QR replay or repeated validation, unexpected Admin/role/scope changes, and security/production configuration changes. Alerts should reach the in-dashboard security centre and verified owner notification channels, with severity, evidence summary, affected resource and recommended response. Logs and alerts must never expose credentials, tokens, TOTP secrets or recovery codes.

Automatic containment is limited to narrow, reversible actions such as rate limiting, additional verification or flagging a credential. Do not automatically delete accounts, cancel registrations, revoke all sessions, suspend the owner or change ticket/event records based only on anomaly scoring. High-impact actions remain explicit owner-authorized emergency operations with fresh TOTP, preview, confirmation, reason and audit. Monitoring must expose stale/missing coverage and truthful delivery status.

**Status:** approved requirement; implementation, tuning, tests and production acceptance remain open.


## Addendum — Event photos and email templates, 20 December 2026

The project owner delegated product/technical decisions to implementation ownership. The detailed approved specification is docs/EVENT_MEDIA_AND_EMAIL_TEMPLATES_SPEC.md.

- Event photos: private Backblaze B2 only (R2 remains disabled), event cover plus ordered gallery, bilingual captions/alt text, event-scoped Admin/Super Admin permissions, public delivery only for published active events through an authorized Worker route, JPEG/PNG/WebP, 10 MiB per image, maximum 20 images/event, server signature and checksum verification, audit and safe deletion.
- Email: Maileroo via the existing auth Worker; bilingual EN/RU structured templates and fixed safe HTML shell; strict escaped placeholders; locked authentication templates; owner-only global template administration; event-scoped Admin overrides; draft/preview/owner-verified test/publish/version rollback; audience confirmation, outbox idempotency, rate limits and suppression. Distinguish provider acceptance from confirmed delivery.
- Existing B2 and Maileroo code are foundations only. Complete UI/API journeys and end-to-end acceptance remain open.

No production services, records, objects or email deliveries were changed by this decision record.

## Implementation status addendum — event photos and email templates, 20 December 2026

Initial implementation is deployed to production. See docs/EVENT_MEDIA_AND_EMAIL_TEMPLATES_SPEC.md section 4 for detailed evidence and remaining acceptance work.

- Migrations 0015 and 0016 applied to production and isolated restore-test D1.
- Event media APIs and UI, private B2 storage, published-event image streaming, cover/gallery rendering and image validation deployed.
- Bilingual email template editor, seven seeded draft templates, versioning, publish/rollback and verified-owner-only test sends deployed.
- Workers at 100%: web API version 2689eaba-4a50-4fdd-a5a6-12a2d28cfe62; auth version 54b8ed7b-39be-4eec-9289-f494f0039789.
- GitHub Pages deployment commit fdf8c30402e7d582b6331efa34a82332ed12cfe9; Worker CI, browser smoke and post-deployment API live smoke passed.
- Existing records preserved. No photo upload or test email was performed; all seven seeded templates remain drafts pending owner review. Full authenticated acceptance remains open.
