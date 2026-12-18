# Testing and Release Strategy

## 1. Test layers

### Static and unit
- JavaScript syntax and lint/type checks for all maintained modules.
- Unit tests for validation, localization, ticket eligibility, capacity calculations, permission checks, state transitions and idempotency.
- Migration syntax and schema-diff checks.

### API and integration
- Auth flows, provider callback validation, session revocation and identity linking.
- Registration, approval, waitlist, ticket inventory and payment state.
- QR issue/revoke/verify and duplicate attendance across stations.
- Volunteer event/station scope.
- Email, VK, Sheets, payment, calendar and webhook adapters with test doubles.
- Retry, timeout, malformed provider payload and duplicate webhook behavior.

### Browser and device
- Desktop Chrome/Firefox/Safari where supported.
- Android Chrome and iOS Safari.
- VK in-app browser.
- Camera permission denied, unavailable camera, manual token entry and photo fallback.
- Offline capture, reconnect, retry and multi-device conflict.
- EN/RU language switching and browser auto-detection.
- PWA installation/update and service-worker cache behavior.

### Accessibility and visual
- Keyboard-only navigation and focus order.
- Screen-reader labels, status announcements and error summaries.
- WCAG 2.2 AA-oriented contrast and reflow checks.
- Reduced motion, text scaling and high-contrast preferences.
- Visual regression for mobile/tablet/desktop, light/dark and EN/RU.
- Glass fallback where backdrop filters are unsupported.

### Security
- Authorization bypass and insecure direct object reference tests.
- CSRF/origin and cookie tests.
- XSS/content sanitization in event content, community and form labels.
- Rate limits, enumeration, brute force and replay tests.
- OAuth state/nonce/PKCE and JWT validation.
- Payment webhook signature/replay/idempotency tests.
- QR guessing, replay, revoked/expired pass and duplicate scan tests.
- Export privacy and backup access controls.

### Load and resilience
- Event listing and registration spikes.
- Contended ticket capacity.
- Check-in burst across multiple stations.
- Queue backlog and provider outages.
- D1 latency/error handling and graceful degradation.

## 2. Existing automated checks

The inspected repository includes:
- `cloudflare/package.json` with `npm run check` and `npm test`.
- Worker syntax checks and source-contract tests.
- Browser layout/health smoke scripts.
- A load-test workflow.

The current Worker contract suite validates source structure and selected invariants. It is not a full end-to-end, security certification or proof of mobile camera compatibility.

## 3. Critical acceptance scenarios

1. Public visitor can browse public events without signing in.
2. Private/unlisted events are not leaked by search, API or calendar.
3. Participant can register only for eligible event/session/ticket combinations.
4. Capacity remains correct under concurrent registrations.
5. Pending/unpaid registrations do not receive usable QR passes.
6. Approval and required payment produce exactly one active pass.
7. Transfer invalidates the previous holder's credential.
8. Refund/cancellation updates ticket entitlement and pass validity according to policy.
9. Volunteer sees only assigned events and stations.
10. Two stations cannot check in the same entitlement twice.
11. Offline scan is clearly pending until server verification.
12. Replayed/duplicate offline batches do not create duplicate attendance.
13. VK Mini App legacy login and event operations remain functional.
14. Historical registrations, QR IDs, scans, volunteers and audit records remain intact.
15. EN/RU content, forms, emails and notifications remain complete.
16. Certificate verification reveals only intended public fields.
17. Admin exports respect permission scope and privacy.
18. Backup restore succeeds in an isolated rehearsal and passes integrity checks.

## 4. Release stages

### Stage 0 — Documentation and discovery
- Approve requirements and resolve documented contradictions.
- Inventory production schema, Worker bindings, secrets by name, hosting routes and branch state.
- Agree the canonical public domain and preview topology.

### Stage 1 — Private preview
- Implement on a dedicated branch and isolated preview.
- Use test data and sandbox providers.
- No production D1 writes or real payment/email/VK messaging.
- Review every page with the owner.

### Stage 2 — Internal testing
- Run full API, browser, device, security and accessibility suites.
- Validate VK Mini App compatibility and data-preservation strategy.
- Rehearse migrations and rollback/restore on an isolated copy.

### Stage 3 — Limited public beta
- Invite a small test cohort.
- Enable limited features with flags and monitoring.
- Collect defects and usage feedback.
- Confirm support and incident response readiness.

### Stage 4 — Full public launch
- Requires explicit owner approval.
- Confirm backup, monitoring, provider configuration, migration state and rollback plan.
- Deploy in a controlled window and verify health/critical journeys.

### Stage 5 — Post-launch
- Monitor error rates, registrations, payment reconciliation, attendance and queue backlog.
- Keep a documented rollback/forward-fix decision process.
- Review incidents and user feedback.

## 5. Production release gate

Production release is blocked unless all are true:
- [ ] Owner explicitly approves the exact release and target.
- [ ] Preview acceptance checklist is signed off.
- [ ] Existing D1 schema and records are inventoried.
- [ ] Additive migrations are reviewed, rehearsed and backed up.
- [ ] No secret or production binding is changed without approval.
- [ ] VK Mini App regression suite passes.
- [ ] Registration, payment, QR and attendance critical paths pass.
- [ ] Mobile camera/manual/offline scanner tests pass.
- [ ] EN/RU and accessibility checks pass.
- [ ] Monitoring, backup and incident runbooks are ready.
- [ ] Rollback/restore approach is tested and understood.

## 6. Defect severity

- **Blocker:** data loss, unauthorized access, duplicate/incorrect payment, invalid attendance, broken VK Mini App, production outage.
- **Critical:** authentication bypass, private event leakage, pass misuse, broken registration.
- **Major:** key workflow unavailable with no safe workaround, severe mobile/layout/accessibility issue.
- **Minor:** cosmetic issue or low-impact inconsistency.

No blocker or critical defect may ship.
