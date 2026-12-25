# KSMU EventHub

**EventHub** is the event discovery, registration and community platform for KSMU Hostel 5. It provides a bilingual public website and PWA, authenticated participant workspaces, volunteer operations and administrator tools.

| Environment | Canonical service |
|---|---|
| Public website | [https://ksmuhostel5.cc.cd](https://ksmuhostel5.cc.cd) |
| Repository | [vishnu73437-hub/hostel-events-vk](https://github.com/vishnu73437-hub/hostel-events-vk) |
| Frontend hosting | GitHub Pages |
| Public Web API | [https://api.ksmuhostel5.cc.cd](https://api.ksmuhostel5.cc.cd) |
| Authentication Worker | [https://eventhub-vk.ksmu.workers.dev](https://eventhub-vk.ksmu.workers.dev) |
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

The mobile review is tracked as issues **V01–V14**. The engineering audit and backlog update were merged in [PR #93](https://github.com/vishnu73437-hub/hostel-events-vk/pull/93) on 25 December 2026. The audit is a source/configuration assessment and implementation plan, not a shipped UI repair.

- The audit covers the global header, My Hub navigation and active state, account-role display, Feedback & surveys, support history, registrations, bottom navigation, account controls, passes, hero loading, responsive height, localization and role navigation.
- E12 currently contains 16 trackable planning tasks, E12.1–E12.16.
- The [mobile decision log](https://github.com/vishnu73437-hub/hostel-events-vk/blob/docs/mobile-myhub-repair-decision-log/docs/decisions/mobile-myhub-repair-decision-log.md) is maintained on its own branch. Its D-series choices are proposed owner decisions and are not, by themselves, authorization to implement or deploy.
- V01–V14 are audit issue IDs; D1–D14 and their lettered entries are decision-log IDs. These are separate identifier systems.

**PR #93 delivered documentation/planning only.** It did not contain application fixes or change production configuration or data. The Pages workflow ran successfully for the merge, but that deployment published documentation—not the planned V01–V14 repairs. Do not mark any V-issue resolved until the corresponding implementation and acceptance evidence is recorded.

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

**Super Admin AI is retired and is not part of the active EventHub product scope.** Do not expose, re-enable, extend or deploy an AI assistant/dashboard as part of this project. The existing migration files `0023_super_admin_ai.sql` and `0024_super_admin_ai_free_neurons.sql` are historical migration records and must not be deleted or replayed. Legacy configuration, alert-outbox and documentation references are being handled as a separate cleanup; this README/PR does not claim that all repository or deployed remnants have already been removed.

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

The legacy Organizer role is retired from the active model. Preserve historical records and compatibility structures unless a separately reviewed retention/migration plan authorizes a change. The backend is the authorization authority; hiding or showing a frontend link never grants permission.

## Repository map

| Path | Purpose |
|---|---|
| `index.html` | GitHub Pages entry point and document metadata |
| `assets/hostel5.js` | Main frontend router, views and client-side application logic |
| `assets/hostel5.css` | Frontend styles and responsive layouts |
| `assets/hostel5-boot.js`, other `assets/` modules | Frontend boot, PWA/VK integration and supporting assets |
| `service-worker.js`, `site.webmanifest`, `offline.html` | PWA lifecycle, install metadata and offline shell |
| `cloudflare/web-api/worker.js` | Web API Worker entry point |
| `cloudflare/web-api/wrangler.toml` | Path-scoped Web API Worker configuration |
| `cloudflare/auth.js` | Account authentication Worker source |
| `cloudflare/wrangler.toml` | Account-auth Worker configuration; its entry point is `auth.js` |
| `cloudflare/worker.js` | Legacy VK Mini App Worker source; not the production account-auth entry point |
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

The legacy `cloudflare/worker.js` must not be deployed over `eventhub-vk`. The production account-auth Worker is configured with `main = "auth.js"`.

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
7. Do not deploy the legacy `cloudflare/worker.js` over the `eventhub-vk` auth Worker.
8. Do not treat a PR, a proposed decision, a passing unit test or a documentation update as production approval.
9. Keep logs free of secrets, raw tokens and unnecessary personal data.
10. Describe deployments, email delivery, backups and recovery as successful only when their evidence is available.

## Release and support documentation

Use the [production reconciliation checkpoint](docs/PRODUCTION_RECONCILIATION_CHECKPOINT_2026-12-20.md) for the latest consolidated production evidence, then inspect current Actions runs and Cloudflare deployment state for anything newer.

For the mobile My Hub workstream, see:
- [Draft PR #93 — V01–V14 mobile My Hub audit and plan](https://github.com/vishnu73437-hub/hostel-events-vk/pull/93)
- [Mobile My Hub engineering audit](docs/audits/MOBILE_MYHUB_REPAIR_AUDIT_2026-12-25.md) (on the PR branch until merged)
- [Implementation backlog E12](docs/IMPLEMENTATION_BACKLOG.md)
- [Original mobile decision log](https://github.com/vishnu73437-hub/hostel-events-vk/blob/docs/mobile-myhub-repair-decision-log/docs/decisions/mobile-myhub-repair-decision-log.md)

---

This README documents repository structure, intended architecture and evidence boundaries. It is not a live monitoring dashboard and must not be used as proof that every listed service, feature or integration is currently healthy or fully accepted.
