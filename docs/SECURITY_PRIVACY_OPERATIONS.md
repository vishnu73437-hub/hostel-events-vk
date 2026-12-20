# Security, Privacy and Operations

## 1. Security objectives

Protect participant identity and contact information, event eligibility, payment state, QR credentials, attendance records, volunteer/admin capabilities and integration secrets. All authorization and critical state transitions are enforced server-side.

## 2. Authentication and account protection

Approved Primary Owner requirements (20 December 2026):
- Exactly one protected Primary Owner identity; ordinary Admin and account-management operations cannot delete, suspend, downgrade or transfer it.
- Email/password, Google Sign-In and WebAuthn passkeys may be linked to the same EventHub identity. Linking/unlinking requires an authenticated session, fresh TOTP and verification of the new method. Never auto-merge solely by email match.
- **Authenticator-app TOTP is mandatory for the Primary Owner.** It is the selected 2FA method; do not substitute SMS or email codes.
- Require verified TOTP enrollment before the owner can use full privileged access. Require fresh TOTP for sign-in step-up and sensitive identity, privilege, recovery, security, backup/restore and emergency operations.
- Encrypt TOTP secrets at rest; do not log or redisplay them. Rate-limit verification and prevent code replay.
- Issue single-use recovery codes, store only strong hashes, display codes once and invalidate old codes on regeneration. Email-only password reset must not disable or bypass TOTP.
- Provide owner session/device inventory, per-session revocation and logout-all; never expose raw session tokens.
- Record successful/failed authentication, MFA outcomes, factor and identity changes, recovery, session revocation and privileged-account changes with minimal sensitive metadata.
- Require authenticator-app MFA for privileged Admin write accounts before enabling those privileges.
- Protect recovery against permanent lockout while preventing Admin/support bypass of owner identity proof.

Other baseline controls:
- Email verification and secure recovery.
- Password hashing using a modern password KDF with reviewed parameters.
- Secure, HttpOnly, SameSite cookies; Secure in production.
- Session expiry, revocation, session inventory and logout-all.
- OAuth/OIDC state, nonce, PKCE, issuer/audience/signature/expiry validation.
- Bot protection and layered rate limits.
- Suspicious-login detection and user notification.
- Account lockout policy designed to resist denial-of-service abuse.
- Server-side role and resource authorization.

**Current implementation gap from source/schema inspection (20 December 2026):** the inspected repository `cloudflare/auth.js` password-login path creates a session immediately after password verification and contains no TOTP or WebAuthn/passkey flow. Production D1 has `account_totp` and `account_recovery_codes` schema tables, but both have zero rows. The session table exists, but an owner-facing device/session centre was not established by this review. These are approved requirements, not completed features. Verify deployed Worker/source parity before implementation and do not enforce a production MFA gate until enrollment, recovery and isolated acceptance are ready.

## 3. QR and attendance security

- QR payloads contain only opaque, non-guessable credentials.
- Store token hashes where feasible; never expose raw tokens in logs or analytics.
- Verify active credential, event/session, ticket entitlement, payment and registration status server-side.
- Revoke old credentials on cancellation, transfer or admin action.
- Enforce duplicate prevention transactionally across stations.
- Record volunteer, station, event/session and server timestamp.
- Rate-limit manual token attempts and audit failed/invalid scans.
- Offline captures remain pending and untrusted until server verification.
- Protect scanner pages and APIs with short-lived authenticated sessions and event/station permissions.

## 4. Payment security

- Do not store card numbers or sensitive payment authentication data.
- Use hosted/tokenized payment flows from a vetted provider.
- Verify webhook signatures, timestamps and replay protection.
- Make webhook processing idempotent.
- Reconcile provider transactions against internal payment records.
- Separate payment initiation from confirmed payment status.
- Require explicit authorization and audit trails for manual payment verification/refunds.
- Keep preview payments in provider sandbox mode.

## 5. Privacy and data governance

- Collect only data necessary for event operations.
- Publish clear privacy notice, consent purposes and retention periods.
- Separate public event data from participant-only and staff-only data.
- Restrict identifiable feedback responses to authorized reviewers.
- Provide participant data export and deletion-request workflows subject to applicable retention/legal obligations.
- Keep financial, security, audit and attendance records under documented retention rules.
- Redact personal data from logs and analytics.
- Protect backups and exports as sensitive data; QR tokens and participant details must not be exposed in public storage.
- Record consent for optional communications and Telegram/Push channels.

Applicable legal requirements and institutional policies must be confirmed by the project owner before launch; this document is a technical baseline, not legal advice.

## 6. Audit and observability

Record:
- Account/provider linking, successful/failed sign-ins, authenticator enrollment/verification/failure, recovery-code use, factor replacement and session/device events.
- Role/permission grants and revocations.
- Event/session/ticket configuration changes.
- Registration decisions and status changes.
- Payment verification/refund actions.
- Ticket transfers and credential revocation.
- Attendance scans, duplicates, manual corrections and offline sync.
- Certificate issue/reissue/revocation.
- Exports, backup/restore and integration configuration changes.

Audit entries should include actor, scope, action, target, timestamp, result and minimal non-sensitive metadata. Restrict audit access and protect logs from alteration.

Operational monitoring should cover Worker exceptions, D1 errors/latency, queue backlog, scheduled task failures, email/provider delivery, webhook failures, scanner sync backlog and backup job status.

## 7. Backup and disaster recovery

Target capabilities:
- Scheduled automated backups and encrypted storage.
- Documented retention and deletion policies.
- Integrity checks and backup completion alerts.
- Restore rehearsals on isolated databases.
- Recovery-point and recovery-time objectives agreed with the owner.
- Admin-controlled restore with dual confirmation and audit.
- Recovery logs and post-restore validation.

Current repository documentation identifies D1 Time Travel as the database-level recovery mechanism and warns that a point-in-time restore rewinds the entire D1 database. The current event backup is a manual event-scoped JSON export containing personal data and QR tokens; it is not a complete automated disaster-recovery system.

Never test destructive restore on production. Never imply that a backup is restorable until a test restore has succeeded.

## 8. Secrets and environment separation

- Keep Worker secrets in Cloudflare secret bindings.
- Keep provider credentials out of Git, CI output, logs, screenshots and browser bundles.
- Use separate credentials for local, preview, beta and production.
- Inventory required secrets by name only; do not retrieve or print values.
- Rotate credentials after suspected exposure.
- Restrict GitHub and Cloudflare permissions to least privilege.

Existing documented secret names include `VK_APP_SECRET`, `SHEETS_SYNC_SECRET`, optional `VK_GROUP_TOKEN`, and staging auth/email/OAuth variables. Confirm actual live bindings before deployment; repository configuration is not proof of deployed state.

## 9. Incident response

Maintain runbooks for:
- Account compromise and session revocation.
- Exposed QR credential or mass credential revocation.
- Unauthorized admin/volunteer access.
- Payment webhook or refund anomaly.
- Email/VK/provider outage.
- D1 corruption or accidental migration.
- Backup restore.
- Offline scanner backlog and reconciliation.

Every incident runbook should specify detection, containment, evidence preservation, owner notification, recovery, validation and post-incident review.


## 10. Owner-only Platform & Infrastructure Control Centre

The approved control-centre scope is recorded in [MASTER_DECISION_HANDOVER_2026-12-20.md](MASTER_DECISION_HANDOVER_2026-12-20.md), section 9. It covers GitHub source/CI, GitHub Pages releases, Cloudflare Workers, D1, secret lifecycle, Cloudflare AI, backups/restore, monitoring and emergency operations.

- Primary Owner only: production deployments/rollbacks, production D1 writes/migrations, secret rotation/revocation, production restore and emergency lockdown.
- Admin has no infrastructure or provider-account authority by default.
- Require backend authorization, fresh authenticator-app TOTP, impact preview, explicit confirmation, reason and immutable audit for privileged operations.
- Never reveal secret values, recovery keys, access tokens or raw session credentials. Show secret inventory by name/status only.
- Read-only inventory and truthful monitoring precede write controls. Distinguish configured, attempted, completed, integrity-verified and restore-verified backups.
- Worker code rollback does not roll back D1 data or restore previous secrets/configuration. Production restore must be separately gated and rehearsed against an isolated database first.
- Keep GitHub Pages as frontend host, Cloudflare Workers/D1 as backend and Cloudflare AI as the sole AI provider dependency.

This is an approved specification, not evidence that these controls exist in production. Implementation requires a live resource/API inventory, explicit control-to-provider mapping, isolated tests, owner MFA acceptance and verified production evidence.


## 11. Mandatory backup and recovery controls

The owner requires daily encrypted backups, independent protected copies, integrity checks, owner alerts for failed or stale backups and at least monthly isolated restore rehearsals. Track configured, attempted, completed, integrity-verified and restore-verified as separate states. Store encryption recovery material separately from backup data.

Production restore is an emergency-only, owner-authorized operation: create a pre-restore backup, show the exact database and impact, require fresh authenticator-app TOTP and typed confirmation, write an immutable audit record, then validate the restored service and data. Never rehearse against production. Define RPO/RTO only from measured evidence.

**Acceptance status:** pending actual scheduled backup evidence and a successful isolated restore rehearsal. A cron configuration alone is not proof of recoverability.


## 12. Emergency protection controls

Provide the Primary Owner with separate emergency actions to pause new registrations, enable maintenance mode, revoke sessions and suspend compromised accounts without deleting their records. Require backend authorization, fresh authenticator-app TOTP, impact/scope preview, explicit confirmation and reason. Preserve a secure owner recovery path and essential health endpoints during maintenance. Reopening registrations/service must be a separate owner-confirmed action after security, Worker/D1 and data-integrity checks.

Emergency actions must be idempotent where possible, server-confirmed, audited and followed by health verification. Never claim success based only on a frontend response. Do not lock out the owner or destroy existing registration/ticket/attendance data.

**Acceptance status:** approved requirement; implementation and production acceptance remain open.


## 13. Security monitoring and anomaly response

Monitor server-side authentication, session, recovery, QR validation/check-in, role/permission, event-scope, security-setting and infrastructure-change signals. Alert the Primary Owner in the security centre and through verified available channels. Alerts must include severity, timestamp, affected resource, concise evidence and recommended response while excluding secrets, credentials and unnecessary personal data.

Use rate limiting, deduplication and escalation to prevent alert floods. Distinguish observed facts from inferred risk. Show monitoring source, freshness and coverage; stale or missing telemetry must not appear healthy.

Automatic containment is restricted to narrow, reversible measures such as rate limiting, step-up verification or flagging a credential. Never automatically delete accounts, cancel registrations, globally revoke sessions, suspend the Primary Owner or modify ticket/event records solely from an anomaly score. High-impact actions require explicit owner authorization, fresh TOTP, impact preview, confirmation, reason and immutable audit.

Test detection quality, false positives, notification failures, rollback and evidence retention before production acceptance.

**Acceptance status:** approved requirement; implementation and production acceptance remain open.
