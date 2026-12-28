# KSMU EventHub

**EventHub** is the event discovery, registration and community platform for KSMU Hostel 5. It provides a bilingual public website and PWA, authenticated participant workspaces, volunteer operations and administrator tools.

| Environment | Canonical service |
|---|---|
| Public website | [https://ksmuhostel5.cc.cd](https://ksmuhostel5.cc.cd) |
| Repository | [vishnu73437-hub/hostel-events-vk](https://github.com/vishnu73437-hub/hostel-events-vk) |
| Frontend hosting | GitHub Pages |
| Public Web API | [https://api.ksmuhostel5.cc.cd](https://api.ksmuhostel5.cc.cd) |
| Authentication Worker | `eventhub-vk` — private Worker; reachable through `eventhub-web-api` Service Binding only (workers.dev disabled) |
| Backend platform | Cloudflare Workers + D1 |
| Private object storage | Backblaze B2, EU Central |

> **Architecture rule:** GitHub Pages is the frontend host. Cloudflare Workers and D1 are the backend. Vercel, Netlify and Render are not production hosting targets for this application.

## Project status and source of truth

**Documentation review: 25 December 2026.** The most recent consolidated production reconciliation linked below is dated 20 December 2026. It is the reference for production release evidence, not a guarantee that every feature has passed end-to-end acceptance today. Verify current GitHub Actions and Cloudflare deployment state before quoting live versions or declaring an operational feature healthy.

- [Master decision and production handover](docs/MASTER_DECISION_HANDOVER_2026-12-20.md) — the owner's 30 approved platform decisions and canonical architecture.
- [Production reconciliation checkpoint](docs/PRODUCTION_RECONCILIATION_CHECKPOINT_2026-12-20.md) — dated deployment evidence, database inventory, completed changes and remaining acceptance.
- [Master requirements traceability](docs/MASTER_REQUIREMENTS_TRACEABILITY_2026-12-19.md) — requirement-by-requirement implementation and acceptance ledger.
- [Implementation backlog](docs/IMPLEMENTATION_BACKLOG.md) — engineering work packages and delivery status.

### Current mobile My Hub repair workstream

The mobile review was captured as issues **V01–V14** in [PR #93](https://github.com/vishnu73437-hub/hostel-events-vk/pull/93), merged on 25 December 2026. PR #93 delivered the audit and plan; it did not itself ship application repairs.

The implementation was consolidated in [PR #100](https://github.com/vishnu73437-hub/hostel-events-vk/pull/100), merged on **26 December 2026**. Related E12 fixes were kept in one PR rather than split into separate PRs for individual tasks.

**Implemented and deployed in the 26 December release:**
- Ticketed passes now use the selected session's authoritative `starts_at` and `ends_at` (earliest selected start/latest selected end), interpreted with the event timezone and daylight-saving transitions. Legacy registrations with no selected session expire at 23:59 on the event's local date; cancelled-only sessions are unavailable. Active, Upcoming, Expired, Cancelled and unavailable states are separated. Signed QR validation is preserved.
- Mobile registration cards include expandable reference, submission date and status details; desktop table behavior and existing participant actions remain.
- Playwright My Hub acceptance covers 320/360/390/430px phones, tablet and desktop, role-gated navigation, active-route visibility, EN/RU accessible labels, single sign-out, Support/participant/Admin Feedback error-versus-empty handling and retry, and a mocked Admin moderation action. axe-core scans cover the public homepage, participant registrations and Admin Feedback for WCAG 2.0 A/AA, 2.1 A/AA and 2.2 AA; keyboard focus and 200%-zoom-equivalent narrow viewport checks are included.
- Existing grouped Personal/Volunteer/Administrator navigation, dynamic bottom-navigation clearance, responsive header, compact EN/RU labels, retryable Support/Feedback states and hero preload were verified and retained.
- Product scope is exactly Super Admin (Primary Owner), Admin, Volunteer and Guest. No Organizer role/workspace, and no Super Admin AI assistant/inference/dashboard are active.

**Release evidence:**
- Merge commit: `d50324ce85c071e59c2014a1d4f9eb854987043a`.
- [GitHub Pages deployment and post-deployment verification](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51883754981) — passed.
- [Chromium/WebKit responsive and My Hub acceptance](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51883754983) — passed.
- [Live API smoke test after the Web API Worker release](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51883754961) — passed on retry after deployment.
- [Follow-up PR #101](https://github.com/vishnu73437-hub/hostel-events-vk/pull/101) corrected pass expiry to use session end times; its Worker CI, contract, preview, live API, Chromium/WebKit, CodeQL, Pages deploy and production verification checks passed.
- Web API Worker version 92, ID `6fec0cb3-0e15-4f53-b4e1-f4eaef126a29`, active at 100%; Smart Placement is `mode = "smart"`.

**Still open and not represented as complete:** reproduction of the exact affected production account for V04; authenticated participant/Admin Feedback journey acceptance beyond isolated fixtures; physical iOS/Android camera/offline and installed-PWA testing; further LCP optimization and field Core Web Vitals (after PR #104, three-run Lighthouse measured median LCP 4.96 s, CLS 0.00, FCP 3.20 s, TBT 23 ms, Performance 73/76/75 and Accessibility 100/100/100; LCP improved about 340 ms, but remains poor with 88% render delay, and FCP regressed); manual screen-reader/keyboard/200% text-scaling acceptance beyond automated axe checks; refunded-pass status (online refunds are not enabled); Worker logs/traces configuration; and GitHub branch-protection/required-check settings. These require real accounts/devices, measured evidence or repository settings access.

- [Mobile decision log](https://github.com/vishnu73437-hub/hostel-events-vk/blob/docs/mobile-myhub-repair-decision-log/docs/decisions/mobile-myhub-repair-decision-log.md): D-series entries remain proposed wherever the log says proposed; this release does not silently approve them.
- V01–V14 are audit issue IDs; D1–D14 and their lettered entries are decision-log IDs. These are separate identifier systems.
- No D1 migration or production data write was part of this E12 release. The pass fix reads existing session/ticket rows only.

## Architecture

```text
Visitor / Guest / Volunteer / Admin / Super Admin
                    |
                    v
        GitHub Pages: static website + PWA
          index.html / assets / service worker
                    |
                    | HTTPS API requests
                    v
       Cloudflare Worker: eventhub-web-api
             |             |
             | AUTH        | DB / storage
             v             v
       Cloudflare       Cloudflare D1
       Worker           eventhub-db
       eventhub-vk           |
                             v
                    Backblaze B2 private
                    object storage
```

- **Frontend:** static HTML, CSS and JavaScript. GitHub Pages serves the production website on the custom domain.
- **PWA:** the repository includes a web manifest, service worker, offline page and install assets. Browser/PWA functionality must be tested separately from native-device camera behaviour.
- **Web API:** `eventhub-web-api` handles public catalogue and authenticated application APIs.
- **Authentication:** `eventhub-vk` is the account-authentication Worker. The Web API calls it through the `AUTH` service binding.
- **Database:** `eventhub-db` is the production D1 database. `DB_RESTORE_TEST` is a separate rehearsal database and must never be confused with production.
- **Private files and backups:** the configured private object-storage integration uses the `eventhub-private` Backblaze B2 bucket in `eu-central-003`.

## Retired product scope

**AI assistants, inference, AI dashboards and AI-specific operations are excluded from EventHub.** The old migrations and database records remain immutable historical data; they are not active features and must not be replayed. The Primary Owner Control Centre, deterministic monitoring and ordinary operational alerts remain active.

## Application areas

The repository contains source for these platform areas. Source or API presence is not equivalent to full production acceptance; consult the dated checkpoints for the evidence and gaps.

- **Public experience:** home page, event catalogue, event details, announcements, About, Help and legal pages.
- **Language and presentation:** English and Russian content, responsive layouts, theme and PWA assets. Verify translation completeness and accessibility across actual routes.
- **Identity:** account registration/login and provider-authentication paths, email verification, account/profile and session-related controls.
- **Participant (Guest) workspace:** own registrations and status, passes, notifications, profile, support and eligible feedback.
- **Volunteer workspace:** assigned event operations, authorized QR scanning and attendance workflows. Offline captures remain pending until accepted by the server.
- **Admin workspace:** event and registration management, role/permission operations, communications, feedback moderation, support operations and audit/reporting features.
- **Super Admin:** protected platform and infrastructure operations, owner security, monitoring, backup and recovery controls.
- **Feedback and communications:** verified-attendee review/survey paths and targeted announcement workflows have implementation and release history documented in the production checkpoint.
- **Storage and recovery:** private object storage and encrypted backup/restore tooling exist in source. A configured scheduler or an outbox status alone is not proof of a completed backup or inbox delivery.

### Role model

The approved application roles are:

1. **Super Admin** — protected platform-wide authority reserved for the Primary Owner and explicitly controlled owner-level operations.
2. **Admin** — event and operational administration within granted permissions.
3. **Volunteer** — limited, event-scoped operational permissions.
4. **Guest** — an authenticated participant account with access only to its own private records and permitted public content.

EventHub has exactly four active roles: Super Admin (Primary Owner), Admin, Volunteer and Guest. There is no Organizer role, route, workspace, invitation option or permission grant. Historical compatibility records are retained; they do not confer access. The backend is the authorization authority.

## Repository map

| Path | Purpose |
|---|---|
| `index.html` | GitHub Pages entry point and document metadata |
| `src/frontend/hostel5.js`, `src/frontend/hostel5-workspace.js` | Readable frontend source: core app and the on-demand workspace/admin module |
| `src/frontend/hostel5.css`, `src/frontend/hostel5-workspace.css` | Readable frontend styles: core styles and workspace/admin styles |
| `assets/hostel5.js`, `assets/hostel5-workspace.js`, `assets/hostel5.css`, `assets/hostel5-workspace.css` | Minified production assets generated by `npm run build:frontend` |
| `assets/hostel5-boot.js`, other `assets/` modules | Frontend boot, PWA/VK integration and supporting assets |
| `service-worker.js`, `site.webmanifest`, `offline.html` | PWA lifecycle, install metadata and offline shell |
| `cloudflare/web-api/worker.js` | Web API Worker entry point |
| `cloudflare/web-api/wrangler.toml` | Path-scoped Web API Worker configuration |
| `cloudflare/auth.js` | Account authentication Worker source |
| `cloudflare/wrangler.toml` | Account-auth Worker configuration; its entry point is `auth.js` |
| `legacy/vk-mini-app/worker.js` | Legacy VK Mini App Worker source; kept outside `cloudflare/` so it cannot be deployed by accident |
| `cloudflare/migrations/` | Ordered D1 SQL migrations |
| `cloudflare/test/` | Node.js Worker/API/security contract tests |
| `cloudflare/loadtest/` | Browser and service smoke-test scripts |
| `docs/` | Decisions, handovers, checkpoints, audit and implementation records |
| `.github/workflows/` | CI, Pages build/deploy, browser checks, live checks and monitoring workflows |

## Production service configuration

The primary configuration files describe these service bindings:

| Worker | Repository config | Main entry point | Key bindings |
|---|---|---|---|
| `eventhub-web-api` | `cloudflare/web-api/wrangler.toml` | `worker.js` | `DB`, `DB_RESTORE_TEST`, `AUTH` service binding |
| `eventhub-vk` | `cloudflare/wrangler.toml` | `auth.js` | `DB` and configured runtime variables |

The Web API also has a root-level alternate config at `cloudflare/wrangler-web-api.toml`. **These two Web API config files are not identical**: they specify different relative `main` paths and different cron expressions. Do not switch between them or deploy from the alternate file until the intended entry point, schedule, bindings and live Worker configuration have been reconciled. Treat `cloudflare/web-api/wrangler.toml` as the path-scoped configuration associated with the Web API source directory; verify it against the deployed Worker before any release.

The legacy VK Mini App source is stored at `legacy/vk-mini-app/worker.js`, outside the deployable `cloudflare/` directory. Do not deploy it over `eventhub-vk`. The production account-auth Worker is configured with `main = "auth.js"`. Use the guarded deploy scripts from `cloudflare/` (`npm run deploy:auth`, `deploy:web-api`, `deploy:monitor`); they reject unknown configs, extra flags and legacy entry points.

## CI, validation and release

Important workflows include:

| Workflow | Purpose |
|---|---|
| `.github/workflows/deploy-github-pages.yml` | Worker syntax/contracts, static-site build, Chromium/WebKit browser validation, GitHub Pages deployment on eligible `main` pushes, then production verification |
| `.github/workflows/eventhub-browser-smoke.yml` | Responsive Chromium/WebKit browser tests and authenticated workspace route smoke tests |
| `.github/workflows/eventhub-worker-ci.yml` | Cloudflare Worker syntax and source-contract CI |
| `.github/workflows/eventhub-cloudflare-contracts.yml` | Cloudflare contract validation |
| `.github/workflows/web-api-live-check.yml` | Live Web API, authentication boundary, CORS and related checks |
| `.github/workflows/hostel5-preview-validation.yml` | Preview validation |
| `.github/workflows/eventhub-external-uptime.yml` | External availability checks |
| `.github/workflows/eventhub-load-test.yml` | Read-only load/edge checks |
| `.github/workflows/codeql.yml` | Code security analysis |

### Pull requests versus production

- Pull requests to `main` run applicable validation/build/browser checks.
- The GitHub Pages deploy job is guarded so a pull-request run does **not** publish the site.
- GitHub Pages production publishing is tied to eligible pushes to `main` after required workflow dependencies succeed.
- Cloudflare Worker CI validates code; it is not a substitute for a reviewed Worker deployment and post-deployment check. Worker deployment is a separate controlled release operation.
- A green build does not prove OAuth provider consent, email inbox delivery, real-device camera access, offline reconciliation, backup restore or all role journeys.

### Local validation

Use **Node.js 22 or newer**.

Worker syntax checks and contract tests:

```sh
cd cloudflare
npm run check
npm test
```

To serve the static frontend shell locally from the repository root:

```sh
python3 -m http.server 4173
```

Then open `http://localhost:4173/`. This serves static files only; it does not create local Cloudflare bindings, authentication credentials, production database access or a local API. Use isolated fixtures and the repository's documented test harness for integration/browser validation.

Follow the workflow definitions for the complete reproducible Pages build and Playwright setup rather than inventing a separate build process.

## Production acceptance boundaries

The production checkpoint records successful deployments and automated checks, alongside important end-to-end gaps. Re-check the dated evidence before making claims; do not infer acceptance from UI availability or source code alone.

- **Payments:** no online payment provider is considered active until integration, signed callbacks, reconciliation and real test transactions are verified. Free-event registration must remain usable without a payment provider.
- **OAuth:** an OAuth start redirect or callback relay is not proof of a real user consent, token exchange, account linking and session-creation journey.
- **Email:** an application/provider `sent` status is not proof of mailbox delivery. Verify provider receipts, sender authentication, bounce/suppression handling and retries.
- **QR and offline attendance:** a locally queued scan is not attendance. Only server-accepted scan records count. Test camera permissions and scanning on physical Android and iOS devices.
- **Backups:** verify an encrypted backup object, checksum/integrity and an isolated restore rehearsal. A cron expression or configured secret alone is not evidence of recovery.
- **Support attachments:** private access controls do not imply antivirus/malware scanning. The production checkpoint records that uploaded attachment content is not antivirus-scanned.
- **Owner security:** Primary Owner TOTP, passkeys, recovery, session revocation and owner-only step-up controls are security requirements in the master handover. Do not infer completion from a schema migration; require implementation, automated tests and authenticated acceptance evidence.
- **Accessibility, localization and performance:** validate real user flows, English/Russian layouts, keyboard and screen-reader operation, text scaling, mobile safe areas, browser/PWA differences and measured loading performance.
- **Role authorization:** test each role with controlled accounts. Server-side checks must protect every API and mutation regardless of frontend visibility.

## Non-negotiable safety rules

1. Never commit Cloudflare secrets, API keys, session tokens, OTPs, QR credentials or encryption recovery keys.
2. Never reset, reseed, overwrite or destructively restore production D1.
3. Keep `DB_RESTORE_TEST` isolated from production `DB`; rehearse migrations and restores against the isolated database first.
4. Before a production D1 migration: review the SQL, verify a current backup, rehearse on the isolated database, record the result and obtain the required release approval.
5. Preserve accounts, registrations, tickets, attendance, support threads, audit history and historical compatibility data.
6. Do not weaken MFA, session validation, role checks, QR validation, replay protection or server-side authorization to solve a UI problem.
7. Do not deploy the legacy `legacy/vk-mini-app/worker.js` over the `eventhub-vk` auth Worker.
8. Do not treat a PR, a proposed decision, a passing unit test or a documentation update as production approval.
9. Keep logs free of secrets, raw tokens and unnecessary personal data.
10. Describe deployments, email delivery, backups and recovery as successful only when their evidence is available.

## Release and support documentation

Use the [production reconciliation checkpoint](docs/PRODUCTION_RECONCILIATION_CHECKPOINT_2026-12-20.md) for the latest consolidated production evidence, then inspect current Actions runs and Cloudflare deployment state for anything newer.

For the mobile My Hub workstream, see:
- [PR #93 — V01–V14 mobile My Hub audit and plan (merged)](https://github.com/vishnu73437-hub/hostel-events-vk/pull/93)
- [Mobile My Hub engineering audit and 26 December implementation reconciliation](docs/audits/MOBILE_MYHUB_REPAIR_AUDIT_2026-12-25.md)
- [Implementation backlog E12](docs/IMPLEMENTATION_BACKLOG.md)
- [Consolidated E12 implementation PR #100](https://github.com/vishnu73437-hub/hostel-events-vk/pull/100) (merged and deployed 26 December 2026)
- [Original mobile decision log](https://github.com/vishnu73437-hub/hostel-events-vk/blob/docs/mobile-myhub-repair-decision-log/docs/decisions/mobile-myhub-repair-decision-log.md)

---

This README documents repository structure, intended architecture and evidence boundaries. It is not a live monitoring dashboard and must not be used as proof that every listed service, feature or integration is currently healthy or fully accepted.
