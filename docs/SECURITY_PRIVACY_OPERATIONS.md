# Security, Privacy and Operations

## 1. Security objectives

Protect participant identity and contact information, event eligibility, payment state, QR credentials, attendance records, volunteer/admin capabilities and integration secrets. All authorization and critical state transitions are enforced server-side.

## 2. Authentication and account protection

Target controls:
- Email verification and secure recovery.
- Password hashing using a modern password KDF with reviewed parameters.
- Secure, HttpOnly, SameSite cookies; Secure in production.
- Session expiry, revocation, session inventory and logout-all.
- Optional TOTP or other MFA with one-time recovery codes.
- OAuth/OIDC state, nonce, PKCE, issuer/audience/signature/expiry validation.
- Explicit account linking; never auto-merge solely by email match.
- Bot protection and layered rate limits.
- Suspicious-login detection and user notification.
- Account lockout policy designed to resist denial-of-service abuse.
- Server-side role and resource authorization.

The current staging auth code is a scaffold. Repository notes identify incomplete bot verification, robust throttling/detection, provider callback coverage, MFA lifecycle and end-to-end security review. Do not enable it for real users until those release gates pass.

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
- Account/provider linking and security events.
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
