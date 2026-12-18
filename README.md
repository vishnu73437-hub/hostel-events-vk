# KSMU EventHub — Public Website & VK Mini App

KSMU EventHub provides a public event-registration website and a legacy VK Mini App codebase for event operations, guest QR passes, volunteer roles, checkpoint scanning and Google Sheets synchronization.

> **Production architecture:** the frontend is built from this repository and hosted on **GitHub Pages** at https://ksmuhostel5.cc.cd. The website API and account-auth service run on **Cloudflare Workers**, with Cloudflare D1 as the authoritative database. Backups and private objects use Backblaze B2; Cloudflare R2 is disabled. Vercel is not the frontend host or part of the current OAuth request path.

## Verified production snapshot — 18 December 2026

- **Frontend:** GitHub Pages; production domain https://ksmuhostel5.cc.cd.
- **Website API:** Cloudflare Worker `eventhub-web-api`, backed by production D1.
- **Account authentication:** Cloudflare Worker `eventhub-vk`, deployed as an auth-only `auth.js` entrypoint and reached through the API Worker's `AUTH` service binding.
- **Deployment safety:** `cloudflare/wrangler.toml` targets `auth.js`; `cloudflare/worker.js` is legacy VK Mini App code and must not be deployed over the auth-only production Worker.
- **Restore safety:** the API Worker's `DB_RESTORE_TEST` binding points to a separate D1 database. Restore rehearsals must never target production `DB`.
- **Storage acceptance:** Backblaze B2 provider test, authenticated object lifecycle, AES-256-GCM backup creation/verification and isolated restore rehearsal all passed (4/4). R2 remains disabled.
- **Release verification:** GitHub Pages deploy, responsive Chromium/WebKit smoke test, live API/OAuth/security smoke test and Worker CI are automated. See `docs/PRODUCTION_BACKEND_COMPATIBILITY.md` for current run IDs and limits.
- **Current catalogue:** production D1 currently contains two archived events and no published events or drafts. No synthetic event, registration or account has been inserted to make the site look populated.
- **Limitations:** online payments are not configured. OAuth start and provider authorization-page checks pass, but a real user-consent/token/session journey has not been run in this release. Real Maileroo delivery and physical-device camera acceptance also remain unverified.

See [`docs/README.md`](docs/README.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/PRODUCTION_BACKEND_COMPATIBILITY.md`](docs/PRODUCTION_BACKEND_COMPATIBILITY.md) for implementation and verification details.

## Current production architecture

The live production runtime is **Cloudflare Workers + D1**, not the older Render/FastAPI prototype.

| Component | Production configuration |
|---|---|
| Frontend | GitHub Pages — https://ksmuhostel5.cc.cd |
| Website API | `eventhub-web-api.ksmu.workers.dev` |
| Account-auth service | `eventhub-vk.ksmu.workers.dev` — `auth.js` entrypoint |
| D1 database | `eventhub-db` |
| Restore rehearsal | Isolated D1 — `DB_RESTORE_TEST` |
| Private storage | Backblaze B2 — `eventhub-private` |
| Encryption | AES-256-GCM backup envelope |

The production `eventhub-vk` script currently serves account-auth through `auth.js`. The GitHub copy is the reviewed deployment source, but the currently uploaded production module is not byte-for-byte identical to it; do not redeploy the auth Worker until its planned source update has passed a real consent, callback, session and email acceptance test. `cloudflare/worker.js` is the legacy VK Mini App Worker source, not the current `eventhub-vk` production entrypoint.

## Repository layout

- `cloudflare/worker.js` – deployed Worker backend and embedded Mini App frontend.
- `cloudflare/qrcode.mjs` – QR code module imported by the Worker.
- `cloudflare/wrangler.toml` – non-secret Worker, D1, AI and Cron configuration reference.
- `cloudflare/test/` – automated source-contract tests.
- `.github/workflows/eventhub-worker-ci.yml` – syntax checks and contract tests; no production deployment.
- `app.py`, `render.yaml` – retained legacy Render/FastAPI prototype and migration reference. They are not the current production runtime.

## Implemented production capabilities

The current Cloudflare Worker includes VK launch parameter signature verification, event-scoped registration, admin approval/rejection, QR pass generation and revocation, event-specific volunteer roles, checkpoint assignments and scans, event operations, audit history, per-event Google Sheets outbox delivery, pass image downloads, bilingual UI strings, and manual event backup export.

Google Sheets synchronization is configured as a recurring one-minute Worker Cron job. The outbox uses bounded batches and event-tab setup before guest upserts.

## Important operational limitations

- Offline QR captures are held in the local device queue. They are **not attendance records** until a volunteer reconnects, verifies each pass and records the action online.
- VK announcement delivery requires the Worker secret `VK_GROUP_TOKEN`. That secret is not currently configured in the production Worker. Do not attempt announcement delivery until it is added securely in Cloudflare.
- The event backup button creates a manual event-scoped JSON export containing personal data and QR pass tokens. Store downloaded files securely.
- D1 Time Travel is the database-level recovery mechanism. A point-in-time restore rewinds the entire D1 database and must not be tested destructively against production.
- Source-contract tests and CI do not replace Android/iOS/VK browser camera testing, multi-device acceptance testing or a production-scale load test.

## Secrets

Set secret values only in Cloudflare Worker secret bindings. Never commit them to GitHub or include them in CI output.

- `VK_APP_SECRET` – required for VK launch signature verification.
- `SHEETS_SYNC_SECRET` – required for the Sheets receiver.
- `VK_GROUP_TOKEN` – required for VK group announcement delivery; currently absent from production bindings.

The Worker also uses the non-secret `VK_APP_ID` and `VK_ADMIN_IDS` settings. The reference configuration is in `cloudflare/wrangler.toml`.

## CI and local checks

The GitHub Actions workflow checks Worker JavaScript syntax and runs contract tests using Node.js 22. It intentionally does **not** deploy to production.

From the Cloudflare directory:

```sh
npm run check
npm test
```

## Deployment safety

Do not use the legacy Render files to deploy the current production system. Do not recreate, reset or migrate the production D1 database as part of a Worker code update. Before any manual production deployment, compare all existing Worker bindings, secrets, database association and Cron schedules with the live Cloudflare settings.

All production changes must preserve existing events, guest registrations, QR tokens, scan history, volunteer assignments, audit records and settings.


## Public event catalogue API

The redesign frontend reads the public, read-only event catalogue from `https://eventhub-public-api.ksmu.workers.dev/api/public/events`. The isolated Cloudflare Worker exposes only active, non-archived event fields and uses the existing `eventhub-db` D1 database. It does not modify the legacy VK event API.

The production website uses the Cloudflare `eventhub-web-api` Worker as its public API and OAuth callback relay. Google and Telegram callback URIs are documented in `docs/IDENTITY_PROVIDER_DECISION.md`; the relay forwards callbacks to the existing `eventhub-vk` authentication Worker. Vercel is not part of the production frontend or authentication request path.


Frontend hosting is GitHub Pages. The redesign frontend now calls the Cloudflare authentication Workers directly; Vercel API proxy routes are not part of the frontend runtime.

Latest frontend auth routing is maintained on the redesign branch and validated by the GitHub Pages workflow.
