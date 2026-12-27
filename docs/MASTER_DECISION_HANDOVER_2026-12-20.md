# EventHub Master Decision & Production Progress Handover
**Date:** 20 December 2026  
**Owner-approved scope:** 30 of 30 decisions confirmed  
**Status:** Product decisions finalized; production implementation remains subject to evidence-based acceptance.

> **Authority:** This document records the owner's confirmed decisions 1–30 and supersedes conflicting legacy discovery notes. It does not mark unimplemented features complete. Preserve historical documentation and production data; reconcile conflicts through explicit updates rather than deleting history.

> **Superseding owner direction — 25 December 2026:** Super Admin AI has been retired from active EventHub scope. This historical handover remains intact as a record of the 20 December decisions; AI-specific requirements in section 15 and section 9.6 are superseded by [the retirement decision](decisions/RETIRE_SUPER_ADMIN_AI_2026-12-25.md). Do not implement or deploy AI features. Preserve already-applied migrations and historical data.

## 1. Canonical architecture

- **Frontend source and hosting:** GitHub repository `vishnu73437-hub/hostel-events-vk`, default branch `main`, deployed through GitHub Pages.
- **Production website:** https://ksmuhostel5.cc.cd/
- **Backend:** Cloudflare Workers and D1.
- **Web API Worker:** `eventhub-web-api` — https://api.ksmuhostel5.cc.cd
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


## 9. Platform & Infrastructure Control Centre — owner-approved scope, 20 December 2026

The owner approved proceeding with the recommended Platform & Infrastructure Control Centre. This is a product and authorization requirement; it does not claim that these controls are already implemented or that every provider API is currently available.

### 9.1 GitHub source and CI/CD
- Show the canonical repository, default branch, current commit, recent commits, workflow status, failed jobs, test summaries, artifacts and release history.
- Permit the Primary Owner to inspect workflow runs, rerun eligible workflows, review build/deploy logs and initiate approved releases through the existing GitHub Actions path.
- Keep source edits/reviews traceable to commits and pull requests. Protect the default branch and production workflow permissions.
- Do not expose GitHub tokens, installation credentials or secret values. Never treat a successful build as proof of production acceptance.

### 9.2 GitHub Pages and frontend release control
- Show current production URL, custom-domain/CNAME and HTTPS status, latest deployed commit, deployment timestamp/status and post-deploy verification.
- Provide safe release history and rollback to a previously verified frontend artifact/commit through the existing GitHub Pages workflow.
- Before rollback, show the target commit, changes being reversed, expected impact and verification plan. Preserve domain configuration and workflow settings.
- GitHub Pages remains the only approved frontend hosting path. Do not migrate the frontend to Vercel, Render or Workers as part of this control-centre work.

### 9.3 Cloudflare Workers
- Inventory the approved production Workers, deployed versions, traffic percentages, deployment history, health/error indicators, bindings by name/type and available logs/metrics.
- Allow the owner to inspect source/version metadata, compare releases, view runtime errors and initiate a verified rollback or staged deployment where the Cloudflare API and existing release process support it.
- Treat code rollback and connected-resource/data rollback as separate operations; a Worker rollback does not reverse D1 writes or restore prior secret/configuration values.
- Preserve production bindings, routes, domains, service bindings, compatibility settings, secrets and scheduled triggers. Show configuration names and status, never secret contents.

### 9.4 Cloudflare D1
- Provide read-only database health, schema/table inventory, migration history, row-count summaries and safe query/inspection tools.
- Any write-capable SQL console must be owner-only, clearly identify the target environment/database, use parameterized statements where applicable, preview the operation/affected rows and require explicit confirmation plus fresh TOTP.
- Block or separately gate destructive SQL, schema drops, bulk deletion, production restore and irreversible operations. Record actor, target, reason, query/migration identifier, result and timestamp without logging sensitive values.
- Require backup verification and isolated restore rehearsal before production migrations or destructive recovery. Never reset, reseed or rehearse restore against production.

### 9.5 Secrets and credentials
- Display a name-only inventory of required/optional secrets, binding location, environment, last-rotation metadata when available, and missing/expired/healthy status where verifiable.
- Support controlled set/rotate/revoke workflows only where provider APIs permit them. Never read back, reveal, export, copy, log or place secret values in frontend code or Git.
- Require fresh owner TOTP, reason, confirmation and audit for production credential changes. Verify dependent service health after rotation and provide a safe rollback/recovery plan without revealing old values.
- Keep development, test and production credentials separated; rotate suspected exposures promptly.

### 9.6 Cloudflare AI
- Show the configured Cloudflare AI provider/model bindings, availability, usage/limits and error/latency information only where supported by actual telemetry.
- Permit owner-approved configuration changes with validation and version history. Cloudflare AI remains the only approved AI provider dependency; do not add paid OpenAI, Gemini or Claude API keys.
- Label estimates and AI-generated operational recommendations clearly. AI must not silently deploy code, change permissions, run destructive SQL, rotate secrets or execute emergency actions.

### 9.7 Backups and disaster recovery
- Show backup schedule/configuration, last attempt, last verified success, age, size, integrity result, retention, storage destination and restore-test history where real evidence exists.
- Distinguish configured, attempted, completed, integrity-verified and restore-verified states. Never display a green “protected” status based only on a configured cron or an uploaded object.
- Allow owner-triggered backup and isolated restore rehearsal through existing supported mechanisms. Production restore must be a separate emergency workflow with explicit target/database identification, fresh TOTP, typed confirmation, pre-restore backup, impact preview, audit and post-restore validation.
- Preserve independent recovery material and keep encryption recovery keys outside the same failure domain as the backup. Never expose recovery key material in the UI.

### 9.8 Monitoring and operational health
- Present real GitHub workflow, Pages, Worker, D1, backup, integration and Cloudflare AI status with timestamps, freshness and source attribution.
- Show outages, elevated errors, latency, quota/resource warnings and failed scheduled jobs only when supported by real metrics/logs. Clearly label unavailable telemetry rather than inventing health scores.
- Support alert acknowledgement, incident notes, owner notifications and links to relevant evidence. Routine checks may be automated only when a real schedule/monitor is configured and observed working.

### 9.9 Emergency operations
- Provide owner-only controls for maintenance banner/mode, supported service isolation, privileged session revocation, compromised credential response, feature disablement and incident recovery.
- Every emergency action must show exact scope, user impact, dependencies, reversibility and recovery path before execution. Require fresh authenticator-app TOTP, explicit confirmation and a reason.
- Keep an independently protected owner recovery path available during lockdown. Do not disable the only owner authentication/recovery method or lock the owner out.
- Emergency actions must be idempotent where possible and generate immutable audit events plus a post-action health check.

### 9.10 Authorization and usability rules
- The Primary Owner receives full authorized control of all listed modules.
- Admins receive no GitHub, Cloudflare account, production secrets, production D1 console, deployment, backup restore or emergency infrastructure authority by default.
- Any future delegated infrastructure operator must be a separately approved, narrowly scoped capability with expiry, step-up authentication and complete audit; delegation never grants Primary Owner ownership.
- Use one coherent module with simple status summaries, clear labels, guided safe actions and an advanced-details area. Hide unavailable actions, explain why they are unavailable and never render inert/demo controls as operational.
- Backend authorization is mandatory for every action. Hiding a button in the frontend is not security.

### 9.11 Required implementation and acceptance gates
1. Inventory the actual GitHub repository/workflows and live Cloudflare resources, API permissions, bindings, schedules and telemetry before implementation.
2. Map each displayed control to its provider operation/API, owner authorization check, TOTP/confirmation requirement, audit event, error handling and automated test.
3. Implement read-only inventory and monitoring first; do not begin with production write controls.
4. Implement safe reversible actions next, then separately gated destructive/emergency workflows.
5. Test against mocks and isolated resources; verify provider API permission boundaries and failure handling.
6. Verify that no secret values, session tokens, recovery material or unnecessary personal data appear in UI, logs or audit payloads.
7. Test GitHub Pages rollback and Worker rollback without implying that D1 data/configuration is rolled back with code.
8. Complete a fresh backup integrity check and isolated restore rehearsal before enabling production database recovery controls.
9. Complete owner TOTP enrollment and recovery acceptance before enabling high-risk production operations.
10. Deploy in stages, verify every control against the live provider and update the production checkpoint with commit, deployment and test evidence.

**Status:** scope approved; implementation, provider-operation mapping and end-to-end acceptance remain open. No GitHub workflow, production Worker, D1 record, secret, backup or production configuration was changed by this documentation update.


## 10. User Management & Permissions — owner-approved boundary, 20 December 2026

The owner explicitly approved this authority boundary:

- Only the Primary Owner may create/invite, activate, promote, demote, change permissions for, suspend, restore or revoke an Admin account.
- Admins cannot create or promote other Admins, change their own privileges, manage the Primary Owner, or alter global/platform-level roles.
- Admins may manage Volunteers only within events to which those Admins are assigned and only for the volunteer-management actions explicitly granted to their Admin role.
- Admins cannot manage Volunteers assigned exclusively to another Admin's events or make a Volunteer a global Admin.
- The Primary Owner retains global authority over all accounts, roles, event assignments and access reviews.
- Guest accounts may manage their own profile and permitted account settings; they cannot view or modify another user's private records.
- Enforce every permission on the backend, scoped by event and action. Frontend visibility is not authorization.
- Record invitations, role/permission changes, event assignments, suspension/restoration and revocations in the audit trail, including actor, target, scope, reason and timestamp.
- Require fresh authenticator-app TOTP and explicit confirmation for privileged Admin authority changes and other sensitive account-security actions. Never allow self-elevation.
- Use least privilege, clear role descriptions and simple controls. Temporary/event-scoped access should expire or be revoked when the assignment ends.

**Status:** authority boundary approved; implementation and end-to-end authorization tests remain open. This documentation update does not claim that the controls are implemented and does not change production accounts or grants.


## 11. Registration, ticket and capacity integrity — owner-confirmed requirement, 20 December 2026

The owner confirmed that registration must remain correct under duplicate submissions and high concurrency.

- Every successful/approved registration that satisfies event rules and any payment requirement receives one unique ticket/pass and an opaque, securely generated QR credential.
- Enforce event capacity and ticket-type capacity atomically on the server/database. Concurrent requests must never overbook the configured capacity.
- Make registration creation idempotent: retries, double-clicks, refreshes, network timeouts and duplicate webhook deliveries must not create duplicate registrations, ticket line items, passes or notifications.
- Apply duplicate-registration rules using the authenticated account and event eligibility policy; do not rely on browser-side checks.
- Ticket issuance must be transactional with the approved registration and ticket selection. Never issue a valid ticket for a rejected, cancelled or unpaid paid-event registration.
- QR credentials must be unguessable and validated server-side against the current ticket/registration state. Prevent replay and duplicate check-in; do not encode sensitive personal data in the QR.
- A failed or uncertain request must return a truthful pending/retry state and allow safe idempotent retry; never tell the user they are registered until the server confirms the committed result.
- Capacity release after cancellation/expiry must follow explicit event policy and be safe under concurrency. Waitlist promotion must also be atomic and auditable.
- Preserve existing registration, ticket, QR and attendance records during implementation and migrations.

**Status:** requirement confirmed; the repository already contains registration/capacity/ticket safeguards, but full concurrency, retry, ticket-issuance and physical QR acceptance must be evidenced by tests. This decision update does not modify production registrations or ticket data.


## 12. Backup and disaster recovery — owner-confirmed mandatory requirement, 20 December 2026

The owner confirmed that production backups and recoverability are mandatory, not optional.

- Run automated encrypted backups daily at a documented schedule, with an owner-configurable retention policy and monitored execution.
- Store backup copies independently from the primary production database and protect them with encryption and access controls. Keep encryption recovery material separately, offline and outside the backup failure domain.
- Back up the full set of required recovery data: D1 database and schema/migration context, required private object storage, configuration metadata and recovery documentation. Never include secret values in ordinary backup manifests.
- Record every backup attempt and result durably: started, completed, failed, integrity-verified and restore-verified are distinct states.
- Verify backup integrity after creation; alert the owner on missed schedules, failures, stale backups, integrity errors or insufficient retention.
- Perform regular isolated restore rehearsals (at least monthly) using a separate non-production database/storage target. Verify schema, row counts, foreign keys, critical application invariants and required private objects before marking a restore successful.
- Provide an owner-triggered backup and restore-rehearsal action. A production restore is a separate emergency operation requiring a pre-restore backup, explicit target confirmation, impact preview, fresh authenticator-app TOTP, typed confirmation, immutable audit and post-restore validation.
- Never restore a rehearsal backup into production. Never use a production restore as a test. Preserve existing registrations, accounts, tickets, attendance and audit history.
- Define and publish measurable recovery point objective (RPO) and recovery time objective (RTO) only after backup frequency, storage, restore duration and data coverage have been measured. Do not promise zero data loss or instant recovery without evidence.
- Backup monitoring must verify actual backup objects and restore outcomes; a configured cron trigger or “success” log alone is insufficient.

**Status:** mandatory requirement confirmed; production backup schedule/job evidence and fresh isolated restore acceptance remain open. The earlier live audit observed zero scheduled backup-job rows, so do not mark production as protected until real scheduled runs and a successful isolated restore are evidenced. This decision update does not modify production data or backup configuration.


## 13. Emergency protection and service recovery — owner-confirmed requirement, 20 December 2026

The owner approved an emergency control system for the Primary Owner.

- Provide a clear emergency control centre with separate actions to pause new registrations, enable website maintenance mode, revoke selected or all active sessions, suspend a confirmed compromised account and restore normal service after checks.
- Every action must show its exact scope, expected user impact, dependencies, reversibility and recovery path before execution. Prefer narrow containment over broad shutdown.
- Emergency controls must be owner-only and enforced by the backend, not merely hidden in the frontend.
- Require fresh authenticator-app TOTP, explicit confirmation and a recorded reason for high-impact actions. For an active compromise, provide a carefully designed owner recovery path that does not depend on the compromised session or disable the only safe owner authentication method.
- Session revocation must invalidate credentials server-side. Account suspension must not delete account data or ownership history.
- Pausing registrations must prevent new registration commits atomically while preserving existing registrations, tickets, payments and check-in records. Clearly communicate the paused state to users.
- Maintenance mode must preserve a secure owner access path and essential health/incident endpoints; do not expose private admin interfaces or sensitive data through a maintenance page.
- Support controlled restoration: verify account security, Worker/D1 health, registration integrity, pending jobs and integrations before reopening. Reopening must be a separate owner-confirmed action.
- Record every emergency action and result in an immutable audit trail with actor, target/scope, reason, timestamp, outcome and follow-up validation. Notify the owner through available verified channels.
- Do not claim an emergency action succeeded until the backend confirms it and a post-action health check passes. Provide safe failure handling and idempotent retries.

**Status:** emergency protection approved as a requirement; controls, owner TOTP readiness, recovery path, tests and production acceptance remain open. No production service, registration, account or session was changed by this documentation update.


## 14. Security monitoring, anomaly detection and owner alerts — approved 20 December 2026

The owner approved proactive security monitoring for suspicious activity, with alerts and carefully bounded automatic containment.

Monitor, with privacy-minimizing signals and configurable thresholds:
- Repeated failed sign-ins, credential-stuffing patterns, unusual login velocity and suspicious recovery attempts.
- New or unusual device/session activity, impossible or anomalous access patterns where reliable signals exist, and unexpected session/token behavior.
- Repeated QR validation, replay attempts, suspicious check-in patterns and unusual ticket-validation failures.
- Admin privilege changes, role/permission changes, event-scope changes, owner identity/authentication changes and other privileged actions.
- Unexpected changes to security settings, integrations, Worker configuration, backup health or production operational state.

Requirements:
- Use server-side event sources and correlation; do not rely on frontend-only signals. Distinguish observed facts from risk scores or inferred anomalies.
- Alert the Primary Owner promptly for high-severity events through verified available channels and the in-dashboard security centre. Include event type, time, affected account/resource, evidence summary, severity, recommended response and a safe link to investigate.
- Avoid exposing passwords, session tokens, TOTP secrets, recovery codes, full QR credentials or unnecessary personal data in alerts or logs.
- Apply rate limits, deduplication, alert grouping and escalation to avoid alert floods. Record delivery state honestly; provider acceptance is not proof of inbox delivery.
- Automatic containment must be narrow, reversible and risk-based: for example, rate-limit abusive sign-in attempts, temporarily challenge a suspicious session, or flag a QR credential for review. Do not automatically delete accounts, cancel registrations, revoke all users' sessions, suspend the Primary Owner or alter event/ticket records based only on an anomaly score.
- High-impact account suspension, global session revocation, maintenance mode and registration lockdown remain explicit Primary Owner actions through the emergency controls, with fresh TOTP, impact preview, confirmation, reason and audit.
- Preserve evidence with bounded retention, access controls and immutable audit records. Provide owner review, false-positive handling and a documented recovery path.
- Monitoring must fail visibly: show source, freshness, coverage and last successful processing time; never display fabricated green/healthy status when signals are missing or stale.
- Test detection, false positives, alert delivery failures, rate limits, containment rollback and incident audit before production acceptance.

**Status:** monitoring and alerting approved; detection coverage, integrations, thresholds, containment rules, tests and production acceptance remain open.


## 15. Event photos and email templates — implementation decisions, 20 December 2026

The project owner delegated the remaining product/technical decisions for event photos and email templates to implementation ownership. The authoritative detailed specification is docs/EVENT_MEDIA_AND_EMAIL_TEMPLATES_SPEC.md.

**Event photos:** use the existing private Backblaze B2 bucket and Cloudflare Worker authorization boundary; R2 stays disabled. Deliver one event cover plus an ordered multi-photo gallery with localized captions/alt text. Only Primary Owner/Super Admin and assigned event Admins can manage photos. Public visitors can view only media linked to published active events through a controlled Worker streaming route. JPEG/PNG/WebP only, 10 MiB per image, 20 images per event, client-side optimization with independent server signature/size checks, SHA-256 verification, audit, safe removal and mobile/accessibility support. Never expose B2 credentials or make the bucket public.

**Email templates:** retain Maileroo through the existing auth Worker. Build a bilingual EN/RU template catalogue for registration, event, volunteer, feedback, support, announcement and approved security notifications. Use structured text fields rendered in a code-controlled accessible HTML shell, strict escaped placeholder allowlists, plain-text alternatives, versioning, preview, owner-verified test send, publish and rollback. Authentication verification/password-reset templates remain locked code-managed templates. Global templates are Primary Owner-only; assigned Admins may manage only allowed event-specific overrides. Bulk sends require audience/count preview, explicit confirmation, idempotent outbox, suppression and rate limits. Track provider acceptance separately from actual delivery; never label an accepted message as inbox-delivered without verified provider evidence.

**Current gap:** existing B2 upload routes and Maileroo code/templates are foundations, not proof of completed photo galleries or an editable template-management workflow. Implementation and end-to-end production acceptance remain open. No production service, data, object or email was changed by this decision record.

### 15.1. Implementation and production deployment checkpoint

The initial event media and email-template implementation is deployed. The detailed implementation evidence and remaining acceptance checks are recorded in docs/EVENT_MEDIA_AND_EMAIL_TEMPLATES_SPEC.md section 4.

- Production D1 migrations 0015 and 0016 applied; seven bilingual global templates seeded as drafts only.
- Event photo upload/gallery APIs, public published-event image streaming, admin photo manager, and public cover/gallery rendering deployed.
- Owner-managed bilingual template editor, versioned draft/publish/rollback, and test send restricted to the verified Primary Owner address deployed.
- Workers deployed at 100%: eventhub-web-api version 2689eaba-4a50-4fdd-a5a6-12a2d28cfe62; eventhub-vk version 54b8ed7b-39be-4eec-9289-f494f0039789.
- GitHub Pages deployment commit: fdf8c30402e7d582b6331efa34a82332ed12cfe9.
- Worker CI, responsive browser smoke and post-deployment API live smoke passed.
- Existing records preserved; current production counts: 2 accounts, 3 events, 1 registration, 0 attendance, 0 event-media associations, 7 draft templates.
- No event photo was uploaded and no test email was sent during deployment. Existing code-managed emails remain active until a custom template is tested and published. Full acceptance still requires authenticated owner/admin journeys and real media/provider verification.



## Super Admin eight-phase implementation checkpoint — 20 December 2026

The owner authorized implementation of the complete eight-phase Super Admin programme. The authoritative live tracker is [SUPER_ADMIN_IMPLEMENTATION_TRACKER.md](SUPER_ADMIN_IMPLEMENTATION_TRACKER.md). This is an implementation checkpoint, not a declaration of completion.

- Phase 1 has begun. Migrations 0017 and 0018 establish an immutable Primary Owner identity and enforce one active global Primary Super Admin. They have been applied and tested on the isolated restore-test D1 database only.
- Isolated database tests confirmed that owner role downgrade, promotion of another account, duplicate owner grant, owner suspension and owner deletion are rejected. The final isolated role inventory retained exactly one active global Super Admin.
- The Web API source now uses a Primary Owner check for privileged Super Admin operations and Admin privilege assignment/revocation. A safe compatibility fallback recognizes only the sole active global Super Admin while the additive production migration remains staged.
- Worker syntax and contract tests passed in [GitHub Actions run 50606422001](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50606422001). The source is committed on main; this checkpoint does not claim that the Worker update is deployed or that migrations 0017/0018 are applied to production.
- TOTP, passkey/WebAuthn, MFA step-up, recovery-code lifecycle and owner session protections remain unimplemented. Phase 1 is therefore not complete.
- Production backup evidence has advanced: `daily-2026-12-20` is recorded as completed. The scheduled Worker routine verified B2 upload size, downloaded bytes, AES-GCM decryption and archive manifest counts before recording completion. A fresh isolated restore of that exact backup is still required; backup completion is not equivalent to restore acceptance.
- Phases 2–4 and 6 remain implementation work. Existing role, event, registration, support, media, template and storage functionality is a foundation, not a complete owner management or infrastructure control centre.
- Phases 5 and 7 have partial existing foundations but remain open. Phase 8 is the final acceptance gate.

**Overall status:** Super Admin implementation in progress; not production-accepted. Preserve all production records and existing provider bindings. Do not apply production owner-protection migrations or enable high-risk owner operations until a fresh backup and isolated restore are verified and the MFA/recovery workflow is complete.


## Live continuation checkpoint — owner MFA and Super Admin control plane

**20 December 2026.** The ongoing eight-phase implementation has added migration `0019_owner_mfa_challenges.sql` to GitHub main and applied its additive schema changes only to the isolated restore-rehearsal D1 database. It adds a TOTP replay counter and short-lived MFA challenge table. Production D1 has not been changed by this migration. No TOTP enrollment, login challenge, OAuth MFA enforcement, recovery-code lifecycle or owner step-up flow is yet active.

A further source inventory confirms that the current Admin workspace already has real APIs/pages for events, registrations, roles, staff invitations, support, attendance, analytics, communications, media, templates, storage/backups and audit. Dedicated user-directory, security-centre and operations-centre pages/APIs were not found in the inspected source. The unified Super Admin Control Centre is therefore not complete.

Tracker: `docs/SUPER_ADMIN_IMPLEMENTATION_TRACKER.md`. Production release remains gated on full MFA across password and OAuth sign-in, a fresh isolated restore of the latest production backup, migration verification, CI, staged Worker deployment and end-to-end acceptance. No production secrets or sessions were changed in this checkpoint.


### Production rollout gate recheck — 20 December 2026, 09:25 UTC

Live Cloudflare inspection confirms the production Web API and Auth Workers are still on their previously deployed versions; the staged owner protection and MFA code/schema are not live. Production D1 does not yet contain `eventhub_primary_owner` or `account_mfa_challenges`. The latest scheduled backup ledger entry is completed (`daily-2026-12-20`, 560,327 bytes), but a fresh isolated restore has not been demonstrated through the authenticated restore-test workflow. GitHub CI for migration 0019 passed (run 50607091816). These checks do not constitute production release acceptance. Keep the owner migrations and Worker deployment gated until owner enrollment/login and both OAuth and password MFA paths pass end-to-end, and the fresh restore rehearsal is evidenced.
