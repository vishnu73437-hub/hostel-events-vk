# EventHub Production Release Checkpoint — 20 December 2026

## Release status

**Production frontend release deployed and verified.** The GitHub Pages deployment workflow completed its build, Worker contract validation, Chromium/WebKit browser validation, deployment and post-deployment checks.

- Production URL: https://ksmuhostel5.cc.cd/
- Frontend repository: `vishnu73437-hub/hostel-events-vk`
- Production API Worker: `eventhub-web-api`
- Authentication Worker: `eventhub-vk`
- Production D1 database: `eventhub-db`

This checkpoint supersedes earlier progress notes where they conflict with the evidence below. It does not claim that every real-user acceptance action has been completed.

## Release changes now on main

- **PR #40 — Event 4 ticket inventory smoke coverage:** corrected the live check to verify the active Event 4 free General Admission ticket instead of archived Event 3.
- **PR #41 — Super Admin and MFA authorization checks:** added anonymous fail-closed checks for Super Admin data surfaces, invitation/access-review mutations and TOTP enrollment/login/step-up endpoints.
- **PR #42 — Security and operations monitoring:** added weekly Dependabot checks, scheduled CodeQL analysis, a 15-minute external website/PWA/API probe and a daily read-only edge health load test.
- **PR #55 — Super Admin rendering and release pipeline:** defined the missing locale-aware number formatter used by Admin/Super Admin metric cards; moved slow external provider readiness checks off the blocking dashboard load; bumped the frontend cache key and PWA shell cache; and gated Pages deployment on Worker contracts and browser acceptance.

## Verified production evidence

### Frontend and PWA

- Pages workflow run **50657133924** completed successfully, including deployment and post-deployment verification.
- Production HTML serves the refreshed frontend script key `20261220-9`.
- Production service worker reports PWA shell cache version `v6`.
- The production verification checked the public site, manifest, service worker, required icons/assets and API health/catalogue.
- The browser suite passed **12/12 checks** across Chromium and WebKit, covering responsive layouts, PWA offline lifecycle, QR decoder operation, cache isolation and the mocked Primary Owner Control Centre.
- With the provider endpoint deliberately delayed by six seconds, the core Owner dashboard rendered in approximately **1.13 seconds in Chromium** and **1.36 seconds in WebKit**. The provider status then populated independently. No browser page errors were reported.

### Backend and data

- The production Auth and Web API Workers remain deployed at 100% traffic on their verified production versions. The release changed frontend assets and release checks; it did not replace the Cloudflare backend architecture.
- Production D1 and the isolated restore-test D1 each contain **92 application tables** and report **zero foreign-key violations**.
- The production backup ledger and Backblaze B2 storage metadata agree on the latest backup object's recorded size and checksum.
- The isolated restore-test database contains a populated snapshot associated with the 20 December backup. It predates the later Event 4 ticket configuration, so it must not be described as a current production snapshot.
- The production operations ledger showed **36 successful scheduled-operation runs**, with zero open operations alerts, zero open security incidents and zero failed backup jobs at this checkpoint.
- Event 4's active free General Admission inventory was verified by the production live-check workflow. No synthetic attendee registration was created in production.

### Security, reliability and performance

- Worker syntax and contract/security tests passed in the release pipeline.
- CodeQL analysis passed on the release pull request; weekly CodeQL analysis is configured.
- Dependabot weekly update checks are configured for GitHub Actions and the Cloudflare npm workspace.
- The anonymous-access live checks confirmed that Super Admin control-plane routes and TOTP protected routes fail closed.
- The independent GitHub-hosted uptime probe completed successfully and is scheduled every 15 minutes. It checks the public website, PWA manifest/service worker/icons, API health and public event catalogue.
- The read-only edge load test completed **1,800 requests** at **600 concurrent clients**: approximately **621.5 requests/second**, p50 **220.5 ms**, p95 **1,705.9 ms**, p99 **1,813.9 ms**. It passed the configured 5-second p95 threshold.

## Remaining sign-off items

These require an owner action, an external account, or the next scheduled operational cycle. They are intentionally not represented as already completed.

1. **Real Primary Owner sign-in:** sign in with the configured authenticator and confirm the live Control Centre loads. The automated browser test uses a mocked owner session; it does not use real credentials.
2. **Recovery codes:** recovery codes are not retrievable in plaintext after creation. If the original set was not saved, regenerate a new set after signing in and store it securely outside the repository.
3. **Real OAuth completion:** Google/Telegram start and callback handling are covered by automated checks, but a real provider sign-in still requires completing the provider's consent/login flow.
4. **Real email delivery:** verify a transactional message reaches an owner-controlled inbox and check SPF/DKIM/DMARC and bounce handling. Automated contract tests do not prove inbox delivery.
5. **Real attendee journey:** do not create test registrations or attendance records in production. Complete a controlled acceptance journey in a dedicated test environment before relying on live registrations/check-in.
6. **Physical-device PWA acceptance:** confirm installation and offline behaviour on an actual Android device and iPhone/iPad. Chromium/WebKit automation is not a substitute for device acceptance.
7. **Restore rehearsal:** the isolated restore database is structurally healthy, but the next scheduled daily isolated restore rehearsal must produce a fresh successful operations-ledger record. Do not mark disaster-recovery sign-off complete until that evidence exists.
8. **GitHub main branch protection:** the repository reports `main.protected = false` and no required status checks. The available GitHub integration can inspect this setting but cannot create/update branch protection. Enable a main-branch ruleset in GitHub Settings and require the release validation checks before merging.
9. **External alerting accounts:** the GitHub-hosted uptime workflow provides independent probes, but UptimeRobot/Healthchecks.io accounts and notification destinations have not been connected. Add them only if an external pager/status page is required.

## Operating rule

Keep the existing architecture: GitHub Pages frontend; Cloudflare Workers, D1 and bindings for backend/auth; Backblaze B2 for object storage; Maileroo for email. Do not introduce duplicate hosting, database, authentication or storage providers without a measured need.

A production release is verified; operational sign-off remains conditional on the owner and recovery, restore, deliverability and device checks above.
