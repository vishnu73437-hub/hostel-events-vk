# EventHub Master Decision & Production Progress Handover
**Date:** 20 December 2026  
**Owner-approved scope:** 30 of 30 decisions confirmed  
**Status:** Product decisions finalized; production implementation remains subject to evidence-based acceptance.

> **Authority:** This document records the owner's confirmed decisions 1–30 and supersedes conflicting legacy discovery notes. It does not mark unimplemented features complete. Preserve historical documentation and production data; reconcile conflicts through explicit updates rather than deleting history.

## 1. Canonical architecture

- **Frontend source and hosting:** GitHub repository `vishnu73437-hub/hostel-events-vk`, default branch `main`, deployed through GitHub Pages.
- **Production website:** https://ksmuhostel5.cc.cd/
- **Backend:** Cloudflare Workers and D1.
- **Web API Worker:** `eventhub-web-api` — https://eventhub-web-api.ksmu.workers.dev
- **Authentication Worker:** `eventhub-vk` — https://eventhub-vk.ksmu.workers.dev
- **Production D1:** `eventhub-db`.
- **AI:** Cloudflare AI only. Do not introduce paid OpenAI, Gemini or Claude API dependencies.
- **Hosting boundary:** Vercel is not the frontend host. GitHub Pages remains canonical. Cloudflare Workers/D1 remain backend.
- **Preservation:** Keep existing working integrations, records, bindings and workflows. Audit before replacement. Never reset, reseed or destructively restore production.

## 2. Confirmed decisions — complete register

### 01. Primary Super Admin ownership
Exactly one permanent Primary Super Admin owned by the project owner. Other roles cannot remove, downgrade or transfer primary ownership. Protect ownership changes with strong verification, audit records and secure recovery that avoids irreversible lockout.

### 02. Super Admin authentication
Support email/password, Google Sign-In and passkeys where configured and supported, all linked to the same primary identity. Authenticator-app TOTP is the required second factor for the Primary Owner. Protect method changes and recovery with re-authentication, single-use recovery codes and audit history. Google must never bypass the owner's TOTP requirement or be the only recovery route.

### 03. Super Admin authority
Full authorized operational control across users, roles, events, registrations, website/PWA, Cloudflare Workers/D1/AI, integrations, backups, analytics, security and emergency operations. High-risk/destructive actions require confirmation, re-authentication, audit and verified recovery safeguards.

### 04. Admin role
Advanced event administration: create/edit/publish/cancel events; manage registrations, attendees, capacity, attendance, assigned volunteers, announcements, reports and permitted exports. No primary ownership or protected infrastructure/security authority.

### 05. Volunteer role
Flexible, granular, event-scoped permissions; teams and team leaders; temporary assignments; tasks, authorized QR verification/check-in and necessary attendee information only. Admins can revoke access immediately.

### 06. Guest role
Configurable guest experience for event discovery, registration/cancellation, own registration history/status, tickets/QR, announcements, profile, schedules, feedback, favourites, waitlists, notification preferences and certificates only when actually issued and in scope. Guests can access only their own private records.

### 07. Super Admin Control Centre
Unified enterprise control centre for platform overview, user/role management, events, registrations, volunteers, website/PWA, Cloudflare services, AI, integrations, security, audit, backups, analytics and emergency command. Every control must perform a real authorized operation and show truthful state.

### 08. Navigation
Adaptive role-aware navigation with collapsible sidebar, organized modules, mobile navigation, favorites, quick actions and global search. Hide unauthorized controls and enforce permissions on the backend regardless of UI visibility.

### 09. Dashboard customization
Customizable and persisted widgets/layouts, filters, date ranges, operational activity, Worker/D1 health, security alerts, recent admin actions and shortcuts. No fabricated statistics or simulated production monitoring.

### 10. Notifications and alert centre
In-dashboard and email alerts, priority/categories, real-time critical alerts where supported, rules, escalation, acknowledgement/history and delivery status/retries. Mandatory security alerts cannot be silently disabled. Preserve and audit existing communications before adding anything; avoid duplicate delivery systems.

### 11. Event management
Real event lifecycle management, templates/duplication, recurring schedules, custom registration forms, capacity/deadlines, approvals, cancellation/waitlists, QR tickets/check-in, staff assignments, reminders/announcements, feedback, reporting, exports, workflows and audit.

### 12. Registration
Automatic/manual/restricted modes, eligibility, duplicate detection, approval/rejection, capacity, waitlists, deadlines, cancellation, unique tickets, history and audit. Enforce concurrency-safe capacity and idempotency server-side. Issue tickets only when registration and payment conditions are satisfied.

### 13. QR tickets and attendance
Unique opaque QR credentials, server-side verification, multi-device scanning, manual lookup, duplicate prevention, live attendance, reports and audit. Offline capture must be visibly pending until server synchronization confirms it; handle conflicts safely.

### 14. Website and PWA
Manage content/pages/navigation, branding/themes, SEO metadata, approvals/version history, banners, PWA identity/install/offline health, feature flags, maintenance and GitHub Pages build/deploy/release/rollback evidence. GitHub Pages remains frontend hosting.

### 15. AI
Cloudflare AI only. Planned assistant, event/content drafting, analytics insights, suspicious-pattern assistance, guest support, workflow recommendations and reports. Clearly distinguish AI suggestions from facts/actions. Sensitive operations require authorization and approval; AI must not invent system facts.

### 16. Security and privacy
Zero-trust approach: backend authorization on every protected operation, least privilege, authentication/session controls, privileged-action re-authentication, suspicious-activity monitoring, detailed audit, incident response, privacy and retention. Frontend controls are not a security boundary.

### 17. Backup and disaster recovery
Automated D1 backups, independent copies, retention, integrity verification, RPO/RTO, point-in-time recovery where supported, isolated restore rehearsals, emergency recovery and audit. Verify actual backup and restore evidence; do not assume cron configuration proves successful execution.

### 18. Integrations
Centralized integration health and permission management for GitHub, Cloudflare Workers/D1/AI, email/notifications, calendar, analytics, webhooks and APIs. Protect secrets server-side, validate webhook signatures, use idempotency/bounded retries and audit sensitive changes.

### 19. Communications — audit first
Owner reports email/notification functionality already exists. Audit providers, templates, registration confirmation/QR delivery, announcements/reminders, PWA push, preferences, retries, failures and delivery logs. Preserve working implementation and repair real gaps; do not rebuild or duplicate. A provider “sent” state is not proof of inbox delivery.

### 20. Analytics
Real event/registration/attendance analytics, comparisons, filters, KPIs, custom reports, exports, automated reporting and Cloudflare AI insights. Clearly label predictions; never mix predictions with actual records or fabricate metrics.

### 21. User management
Directory, invitations, roles/custom permissions, activation/suspension/restoration, authentication/recovery/session controls, account activity, bulk operations, approvals and access reviews. Protect primary ownership from delegated/bulk operations and enforce changes server-side.

### 22. System configuration
General settings, language/timezone, role/permission defaults, event/registration defaults, website/PWA, security/auth, feature flags, automation, environment separation, configuration validation/history and safe rollback. Protect secrets and audit changes.

### 23. Maintenance and emergency response
Maintenance/lockdown, service isolation where supported, compromised-account suspension, session revocation, incident detection/escalation, recovery verification and post-incident reporting. Preview disruptive actions, require strong auth and preserve owner recovery.

### 24. Performance and scalability
Frontend/API and D1 monitoring, mobile optimization, concurrency, rate limiting, capacity/resource visibility, graceful degradation, observability and resilience testing. No availability/capacity guarantees without measured evidence.

### 25. Accessibility and device compatibility
Responsive desktop/tablet/mobile, installable PWA, touch-friendly workflows and WCAG 2.2 AA target. Keyboard, screen reader, contrast, scalable text, accessible forms and reduced motion. Validate real registration/ticket/QR/admin workflows across browsers and devices.

### 26. Documentation and help
Role guides, tutorials, FAQ, troubleshooting, architecture/API/DB/deployment/recovery docs, release notes, searchable help and AI-assisted guidance. GitHub is the authoritative home for permanent project docs. Track decisions, evidence, status and handovers; distinguish confirmed from pending.

### 27. Payments
Support free events and optional paid events. Paid functionality may include ticket pricing/categories, discounts, payment status, transaction records, refunds, receipts, reports and reconciliation. Free events must work without a provider. No gateway is active until selected, configured and tested; confirm paid registrations only after verified payment.

### 28. Data governance
Classification/access, retention, export/deletion, anonymization, consent, privacy monitoring, legal holds and audit. Apply legally appropriate retention, preserve legal holds and enforce access on the backend.

### 29. Testing and release quality
Automated frontend/backend/API/DB/security/authz/end-to-end/QR/mobile/PWA/accessibility/performance/load tests, migration verification, GitHub CI/CD gates, smoke tests, staged releases and rollback. Critical failures block release. Frontend CI/publishing is GitHub; backend deployment is Cloudflare.

### 30. Long-term production operations
**Autonomous Enterprise Operations with Owner Control.** Provide automated monitoring, scheduled checks, issue detection, routine reporting, backup/release monitoring, recovery recommendations and bounded routine automation. The owner retains final control of ownership, destructive, critical production, security-sensitive and other protected actions. Do not claim continuous monitoring unless monitoring services are actually configured and operating.

## 3. Global engineering rules

1. No demo-only actions presented as production features.
2. No decorative controls pretending to change backend state.
3. No fake production metrics or sample data in live operational dashboards.
4. Enforce authorization on the backend for every protected operation.
5. Protect registration capacity, idempotency and QR replay/duplicate handling.
6. Never expose secrets, QR tokens or unnecessary personal data in frontend code/logs.
7. Do not apply a production migration without schema review, backup, isolated rehearsal and verification.
8. Preserve registrations, accounts, tickets, attendance, support and audit history.
9. Do not claim deploy, delivery, backup or recovery success without evidence.
10. Audit existing functionality before rebuilding or removing it.
11. Keep GitHub Pages + Cloudflare Workers/D1 architecture.
12. Keep Cloudflare AI as the only AI provider dependency.

## 4. Live repository and production baseline — read-only audit, 20 December 2026

### GitHub
- Repository exists and is accessible: `vishnu73437-hub/hostel-events-vk`.
- Default branch: `main`.
- Main HEAD observed during this audit: `049a513b5589fddb5435bc770908a2feb546b9a9`.
- Current Pages workflow run #263 (ID `50558460795`) completed successfully; 600-client read-only edge smoke run #263 (ID `50558460792`) completed successfully. These runs used application commit `1c7e853cbb199c3708211b64134e9a8734768ac0`; subsequent HEAD change was documentation-only.
- Existing workflows include Pages build/deploy/post-deploy verification, responsive browser smoke, Worker CI/contracts, API live smoke and read-only edge load testing.
- `CNAME` contains `ksmuhostel5.cc.cd`.
- Root README and older discovery documents contain historical status snapshots. Use the dated 20 December reconciliation checkpoint and this handover for current context; do not treat older notes as current runtime evidence.
- Repository metadata still has a legacy Vercel homepage reference and `vercel.json`; this does not change the approved hosting architecture. Audit and remove obsolete deployment metadata/config only after checking dependencies.

### Cloudflare
- Account connection exposes one account for this project.
- Live Worker inventory includes `eventhub-web-api` and `eventhub-vk`; both have latest production deployments dated 20 December 2026 at 100% traffic.
- Latest observed `eventhub-web-api` version: `ef18f2b3-960f-4e65-ade0-c5fb16eb3190`, deployment `d0a88dba-9d11-44c5-a07d-6524dcf5bf91`.
- Latest observed `eventhub-vk` version: `dd0c845b-ceb2-497e-8c69-ee60bca8d784`, deployment `2e48e8f0-0dc8-41f0-8435-dfcfc4501bac`.
- Production D1: `eventhub-db`, UUID `87928d1e-9bf6-49ee-9082-0631f9933333`; isolated restore DB is `eventhub-restore-rehearsal-20261218`, UUID `5edd6b2e-158b-4758-97df-b4ea06b76a44`.
- Live D1 read-only inventory returned 80 user tables. Aggregate counts observed: 2 accounts, 1 registration, 0 verified attendance rows, 0 scheduled backup-job rows, 1 Support thread and 4 email-notification rows marked `sent`.
- Active role grants observed: 1 `super_admin` and 1 event-scoped `volunteer`; no active `admin` grant was observed. This is not a full role acceptance test.
- The email rows marked `sent` do not establish provider-confirmed inbox delivery.
- No production data was written during this read-only inventory. One exploratory query used a non-existent column and was rejected by D1; it made no changes.

## 5. Verified implementation versus remaining acceptance

### Existing implementation/evidence
- GitHub Pages build, deploy and post-deploy verification workflow exists and has successful run evidence.
- Cloudflare Workers are deployed at 100% traffic.
- D1 contains the existing account, role, registration, ticket, attendance, feedback, announcement, notification, Support and backup-related schema.
- The current repository includes 14 numbered migration files, Worker tests and multiple GitHub Actions workflows.
- Existing Support Inbox, Maileroo outbox, feedback/review and targeted announcement code/schema are present according to the current reconciliation record.
- Production release and automated smoke/browser/Worker checks are recorded in `docs/PRODUCTION_RECONCILIATION_CHECKPOINT_2026-12-20.md`.

### Acceptance gaps that remain open
1. Observe scheduled encrypted backups creating durable job records; create a fresh post-release backup, verify integrity and complete an isolated restore rehearsal. Current backup-job table count is zero.
2. Complete authenticated Super Admin/Admin/Volunteer/Guest role journeys using controlled test identities; current active grants observed are Super Admin and Volunteer only.
3. Complete a real Guest registration and physical QR check-in on Android/iOS, including duplicate and offline synchronization behavior. Current aggregate attendance count is zero.
4. Verify Maileroo provider receipts, real inbox delivery, sender DNS authentication, bounces/suppression and retry/failure handling. Do not equate `sent` database state with inbox delivery.
5. Complete real Google and Telegram consent/account-link journeys. OAuth redirect smoke checks alone are insufficient.
6. Verify Support Inbox end-to-end replies, assignment/SLA/escalation, B2 attachment round-trip and file safety. Existing attachments are not antivirus-scanned.
7. Finish control → route/API → authorization → D1 → audit → test inventory for every visible operational control.
8. Complete accessibility, localization, SEO, mobile/PWA/offline, performance, legal/institutional and analytics/export acceptance.
9. Reconcile legacy docs and stale claims; preserve historical records and clearly mark superseded material.
10. Audit obsolete Vercel/Render metadata/configuration without switching hosting or deleting files still referenced by workflows.

## 6. Safe implementation order

1. Reconcile the current main branch, existing production checkpoint and traceability ledger.
2. Inspect exact frontend controls, Worker routes, scheduled handlers, D1 schema and bindings.
3. Prioritize security, owner protection, registration integrity, backups and role authorization.
4. Fix genuine gaps while preserving functioning communications and existing records.
5. Use isolated tests and migrations before production changes.
6. Deploy only the affected GitHub Pages frontend and/or Cloudflare Worker using the established workflows and preserved bindings/secrets/crons.
7. Run production smoke checks and controlled authenticated/device acceptance.
8. Update the checkpoint, traceability ledger and release notes with commit IDs, deployment IDs and test evidence.

## 7. Handover status

- **Decision approval:** 30/30 confirmed.
- **Architecture:** confirmed.
- **Repository and Cloudflare discovery:** started and partially evidenced by this read-only audit.
- **Production implementation:** substantial existing functionality; not fully accepted against the approved scope.
- **Production deployment:** current Pages and Worker deployment evidence exists; do not infer full feature acceptance.
- **Next product discussion:** after the handover and audit checkpoint, continue the remaining detailed Super Admin access requirements. Do not treat the broad full-access decision as a completed control-by-control permission design.

**Owner principle:** The owner retains primary ownership and final authority over protected operations.  
**Delivery principle:** Audit → preserve → fix → test → deploy → verify → document.  
**Truthfulness principle:** A decision, code change, passing unit test or deployment alone is not proof of end-to-end production acceptance.


## 8. Detailed Super Admin Account & Identity Security — approved 20 December 2026

The owner approved all eight recommended areas. This section turns that approval into the implementation baseline. It is a requirement, not a claim that the controls are already implemented.

### 8.1 Primary owner protection
- Exactly one designated Primary Owner identity must be protected by a stable internal account identifier, not by an email address that can change.
- No Admin, Volunteer, Guest, secondary operational role or ordinary account-management API can delete, suspend, downgrade, replace or transfer the Primary Owner.
- No user can grant themselves Primary Owner status or promote another account to it.
- Owner email/provider changes, factor resets and ownership-sensitive changes require fresh authenticator-app TOTP, confirmation and an immutable security audit event.
- Recovery must preserve the same owner identity and avoid permanent lockout. Do not rely on a single Google account, phone number or email inbox.

### 8.2 Sign-in methods and identity linking
- Support email/password, Google Sign-In and passkeys (WebAuthn) as approved sign-in methods, subject to provider and browser support.
- All methods for the owner must resolve to the same EventHub account and the same protected owner grant.
- Linking or unlinking a method requires an already authenticated session, fresh TOTP and a verification of the method being added.
- Never auto-merge accounts solely because email strings match. Require verified identity and an explicit authenticated linking flow.
- Google Sign-In and passkey login must not bypass the owner's required TOTP step-up.
- Removing the final usable sign-in method must be blocked.

### 8.3 Authenticator-app 2FA — mandatory for Primary Owner
- Use standards-based TOTP supported by common authenticator applications. Do not substitute SMS or email codes for the second factor.
- Require enrollment before enabling the Primary Owner's full privileged access. Enrollment is not complete until a code generated by the newly scanned authenticator setup has been verified.
- Store the TOTP secret encrypted at rest using a protected server-side key. Never return the secret after enrollment or write it to logs.
- Verify short-lived codes with a narrow clock-drift window, rate limiting, constant-time comparison where applicable and replay prevention.
- Require TOTP for owner sign-in after the primary authentication method and again for sensitive actions such as changing authentication methods, recovery settings, owner identity, Admin privileges, security policy, backups/restores and emergency operations.
- Provide a deliberate factor-replacement process. TOTP cannot be silently disabled by another Admin or reset using email-only password recovery.
- Passkeys remain an additional phishing-resistant sign-in option, not a reason to remove the owner's chosen authenticator-app 2FA.

### 8.4 Recovery and emergency recovery
- Generate a set of single-use recovery codes after successful TOTP enrollment. Display them once, explain safe offline storage and store only strong hashes server-side.
- Each code can be used once; consumption must be atomic and audited. Generating a replacement set invalidates the previous unused set.
- Password reset and TOTP-factor recovery are separate processes. A password-reset email code must never disable or bypass TOTP.
- Losing the authenticator and all recovery codes requires a separately documented owner identity-recovery procedure with independent evidence, notifications and audit. Admin support staff cannot bypass this process.
- Recovery must revoke or step-up verify affected sessions and notify the owner through available verified channels.

### 8.5 Active sessions and trusted devices
- Provide a protected session inventory showing current/other sessions, created time, last activity and useful device/browser information.
- Allow the owner to revoke one selected session or all other sessions; allow emergency logout-all.
- Do not expose raw session tokens. Store only token hashes and keep cookies HttpOnly, Secure and SameSite.
- Require fresh TOTP for logout-all, trust-device changes and session-security policy changes.
- Record session creation/revocation and notify the owner of new or suspicious sessions. Device recognition must not become a permanent MFA bypass.

### 8.6 Login history and suspicious activity
- Record successful and failed login attempts, authentication method, TOTP success/failure, recovery events, identity linking/unlinking, factor enrollment/replacement and session revocations.
- Detect bursts of failures, unusual new-device sign-ins, repeated recovery attempts and suspicious privilege changes; rate-limit and alert without creating an easy account-lockout denial-of-service.
- Minimize personal data: do not store precise location tracking. Use appropriately protected IP-derived indicators and bounded retention.
- Make the history searchable by the owner and preserve security audit entries against ordinary alteration/deletion.

### 8.7 Admin account creation and privilege management
- Only the Primary Owner can invite, activate, suspend, revoke or change another Admin's permissions.
- Use invitation-based onboarding, verified account ownership, explicit permission scopes and least privilege. Admin cannot self-elevate or create another Admin.
- Separate event-scoped operational permissions from platform-wide authority. Admin access must not confer Cloudflare account ownership, primary ownership, protected recovery or unrestricted infrastructure control.
- Require authenticator-app MFA for accounts granted privileged Admin write access before enabling those privileges.
- Support immediate revocation, session invalidation, permission review/expiry where appropriate and audit of every grant, change and removal.
- Preserve the Primary Owner and protect against bulk operations affecting the owner.

### 8.8 Owner-only security and emergency controls
- Provide owner-only controls for authentication policy, MFA enrollment/replacement, recovery-code regeneration, identity linking, privileged-account suspension, session revocation, security alerts, emergency lockdown and authorized recovery workflows.
- Sensitive controls require fresh TOTP, explicit confirmation, a reason where appropriate and immutable audit history.
- Destructive or recovery actions require a verified current backup or an explicit safe exception where backup itself is the broken component.
- Emergency actions must preserve evidence, report exactly what changed and verify recovery. They must not silently erase records or disable the owner's only recovery path.
- Routine monitoring and bounded automation may assist, but ownership-sensitive and critical production actions remain under the owner's final control.

## 9. Identity-security implementation evidence and current gap

### Repository source review
- The current GitHub `cloudflare/auth.js` login handler verifies email/password and creates a session immediately after password verification; the inspected file contains no TOTP verification or WebAuthn/passkey enrollment/sign-in implementation.
- The same source currently has password-reset email challenges and logout of the current session. A complete owner session inventory/revocation centre and security-event history UI were not established by this source review.
- This is a source review finding. Do not assume it proves the deployed Worker byte-for-byte matches the current branch until deployed-source parity is checked.

### Production D1 schema inventory
Read-only inspection of production `eventhub-db` on 20 December 2026 found:
- `account_totp` exists with an encrypted-secret column, but contains zero rows.
- `account_recovery_codes` exists with code-hash and single-use tracking columns, but contains zero rows.
- `account_sessions` exists. Aggregate read-only count at inspection: 19 total rows, 18 unrevoked and unexpired sessions.
- `account_auth_attempts` exists with subject-hash, action, timestamp and success fields.
- No passkey/WebAuthn implementation or matching credential-store table was established by this inspection.

These schema foundations and counts do not prove working MFA, passkeys, session-management UI or security notifications. Do not expose session identifiers, account identifiers, codes or secrets in documentation.

### Required implementation gates
1. Inspect deployed Worker source/version and confirm parity with GitHub before changing authentication.
2. Design and review additive D1 migrations for TOTP enrollment state, encrypted factor secrets, recovery-code lifecycle, WebAuthn credentials, login/security events and session metadata as needed; reuse existing tables where safe.
3. Implement TOTP enrollment, challenge, verification, replay prevention, rate limiting, recovery and step-up; test all sign-in methods against the MFA gate.
4. Implement WebAuthn/passkey registration, assertion, credential revocation and account-linking protections.
5. Implement owner session/device inventory, per-session and logout-all revocation, login history and alerting.
6. Implement owner-only Admin invitation/permission and emergency security controls with backend enforcement.
7. Test with isolated accounts and test database first. Preserve existing production accounts and sessions; do not force a production MFA migration or lockout without an owner-ready enrollment/recovery path.
8. Deploy only after automated security tests and explicit controlled acceptance; verify the live owner can sign in, enroll TOTP, use recovery safely and revoke sessions.

**Current status:** requirements approved; existing schema has partial foundations; authenticator-app 2FA, passkeys and complete owner security workflows are not yet verified as implemented. No production authentication code, account, session or D1 record was changed by this decision update.
