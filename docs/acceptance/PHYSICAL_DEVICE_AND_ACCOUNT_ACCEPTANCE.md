# EventHub physical-device and real-account acceptance

**Status:** Manual acceptance required. Automated CI does not replace these checks.
**Production target:** https://ksmuhostel5.cc.cd/
**Roles:** Primary Owner/Super Admin, Admin, Volunteer, Guest.

## Safety and test data

- Use designated test accounts and a non-sensitive test event.
- Do not share passwords, recovery codes, OTPs, session cookies or participant personal data in screenshots, logs or issue comments.
- Do not create real paid registrations or perform refunds during this acceptance.
- Record device model, OS/browser version, PWA install state, network type, timestamp and result.
- Use only accounts explicitly provisioned for acceptance; do not change production roles to make a test pass.

## Android (Chrome) — browser and installed PWA

- [ ] Public homepage loads and navigation remains usable at 320/360/390/430 CSS px.
- [ ] EN/RU switching preserves layout, accessible names and form validation.
- [ ] Install PWA; launch from home screen; verify standalone display and safe-area spacing.
- [ ] Update the deployed shell; verify update notice, refresh and preserved authentication state.
- [ ] Go offline after shell installation; public shell opens and clearly indicates unavailable network-dependent data.
- [ ] Restore connectivity; verify fresh public catalogue and session state.
- [ ] Guest: sign in, open a published event, select an available ticket/session and complete a test registration.
- [ ] Guest: verify confirmation and pass status from server response; verify expired/cancelled passes are not usable.
- [ ] Volunteer: open assigned event scanner, grant camera permission, scan a valid test QR, then test duplicate/invalid/expired QR.
- [ ] Verify offline scan capture is marked pending and only server-accepted scan IDs are removed from the local queue.
- [ ] Admin: open event, registration, ticket, communications and feedback workflows; verify loading/error/empty/retry states.
- [ ] Primary Owner: verify MFA challenge, one-time recovery flow only with a dedicated test code, and step-up on privileged actions. Never record the code.

## iOS (Safari) — browser and installed PWA

- [ ] Repeat responsive layout, EN/RU, public navigation and form checks in Safari.
- [ ] Add to Home Screen; launch standalone; verify status bar, safe-area and bottom navigation.
- [ ] Verify PWA update behavior after a new shell release.
- [ ] Test offline shell and recovery after reconnect.
- [ ] Test camera permission and QR scanner in Safari and installed PWA; confirm fallback behavior when BarcodeDetector is unavailable.
- [ ] Repeat Guest registration/pass, Volunteer scan and Admin feedback checks using test data.
- [ ] Verify keyboard, VoiceOver focus order, 200% text scaling and modal focus restoration.

## Real-account end-to-end acceptance

| Role | Required evidence | Pass condition |
|---|---|---|
| Guest | Registration request/response, selected ticket/session, pass page | Server-authoritative confirmation; no duplicate ticket; status/expiry correct |
| Volunteer | Assigned event, permission scope, scan result | Only authorized event scans accepted; duplicate/invalid QR rejected |
| Admin | Event/registration/feedback operations | Role and resource ownership enforced by API; failures distinguishable from empty results |
| Primary Owner | TOTP login, session-bound step-up, protected action | MFA and fresh step-up enforced; recovery codes single-use |

## Evidence record

For each test, record: date/time with timezone, tester, role, device/OS/browser, network (Wi-Fi/mobile and provider), build/commit, route, expected result, actual result, pass/fail, sanitized screenshot or trace reference, and linked defect.

**Do not mark this runbook complete until both Android and iOS checks and all four role journeys have been performed by a human with authorized test accounts.**
