# EventHub master specification traceability — 19 December 2026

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
| A | GitHub Pages frontend; Cloudflare Workers/D1; B2 backups; English/Russian; Cloudflare AI only | `index.html`, `assets/hostel5.js`, `assets/hostel5.css`; `cloudflare/web-api/worker.js`, `cloudflare/auth.js`; production D1/B2 bindings | Implemented and tested for deployment | Complete full runtime/API inventory and localization audit. |
| B1–B3 | Full repository/production audit, traceability, extras review, no destructive cleanup | PR #18 and this ledger; D1 inventory and Worker settings inspected | Partially implemented | Continue route/control/API/background-job mapping; source contains legacy Organizer/demo/preview strings requiring occurrence-by-occurrence review. |
| C | Living Titanium identity, approved building photograph, no invented official logo | Frontend assets and Pages build include approved building photo | Implemented, not fully verified | Audit all page/email/PWA crops, contrast and small-icon legibility; official logo remains absent until user supplies it. |
| D | Exactly Super Admin/Admin/Volunteer/Guest; backend RBAC; privilege boundaries; audit | Migration 0007; Web API RBAC; PR #18; production has one active Super Admin grant and zero Organizer archives | Implemented at source/schema level; role journeys not fully verified | Create controlled non-production role accounts and test all authorization boundaries; only Super Admin role is present in production currently. |
| E | Public navigation/home/events/details/About/Help/footer; no fake content | Public frontend and event catalogue; live production has one active event and two archived events | Partially implemented | Audit public route copy, search/date/category filters, event share URLs, urgent banners, About/Help/legal/contact links and public SEO. |
| F | Google/password/email OTP; Maileroo; secure sessions/recovery; profile; no 2FA; deletion request | `cloudflare/auth.js`; Maileroo/Google/Telegram bindings; sessions/challenges tables; Guest account verification observed | Partially implemented | Complete Google consent/linking, Telegram verified linking, password reset/revocation and Maileroo provider receipt; ensure no 2FA UI (auth source contains no TOTP implementation). |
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
