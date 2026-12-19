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
