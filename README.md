# KSMU EventHub — Production website

EventHub is the public event-registration platform for KSMU Hostel 5. The frontend source and production hosting are GitHub and GitHub Pages. Backend services, account authentication and persistence run on Cloudflare Workers and D1.

## Production addresses and services

| Layer | Production service |
|---|---|
| Public website | [https://ksmuhostel5.cc.cd](https://ksmuhostel5.cc.cd) |
| Frontend source | [GitHub repository](https://github.com/vishnu73437-hub/hostel-events-vk), `main` |
| Static hosting | GitHub Pages |
| Website API | `eventhub-web-api` — https://eventhub-web-api.ksmu.workers.dev |
| Account-auth service | `eventhub-vk` — https://eventhub-vk.ksmu.workers.dev |
| Auth service binding | `eventhub-web-api` → `AUTH` → `eventhub-vk` |
| Production database | Cloudflare D1 `eventhub-db` — `87928d1e-9bf6-49ee-9082-0631f9933333` |
| Restore rehearsal database | Separate D1 `DB_RESTORE_TEST` — `5edd6b2e-158b-4758-97df-b4ea06b76a44` |
| Private object storage | Backblaze B2 bucket `eventhub-private`, EU region `eu-central-003` |

Vercel is not the frontend host and is not part of the current OAuth request path. Cloudflare R2 is intentionally disabled.

## Current production state — 18 December 2026

- GitHub Pages build/deploy and custom-domain verification passed.
- Responsive Chromium and WebKit viewport smoke tests passed for mobile, tablet and desktop profiles.
- Live Web API/OAuth/CORS/authorization smoke tests passed.
- Cloudflare Worker syntax and source-contract CI passed before the latest config-contract test change; see the Actions tab for the current run.
- Storage acceptance is complete (4/4): B2 provider round trip, authenticated object lifecycle, AES-256-GCM backup creation/verification, and isolated D1 restore rehearsal.
- Production D1 currently contains two archived events, zero published events and zero drafts. No fake events, registrations or test accounts were inserted. The public catalogue therefore correctly shows no upcoming published events until a real administrator-created event is published.
- A global super-administrator role is present in production.

The latest verified acceptance evidence and remaining limits are in [`docs/PRODUCTION_BACKEND_COMPATIBILITY.md`](docs/PRODUCTION_BACKEND_COMPATIBILITY.md).

## Application capabilities

The production website and Worker source include the following account and event workflows:

- Public event catalogue, event detail pages, search/category filters, calendar links and announcements.
- Email/password account flows, email verification, password recovery, Google and Telegram OAuth routing.
- Participant profiles, registrations, registration status, cancellation, notification inbox and preferences.
- Event sessions and ticket types, capacity checks, waitlist handling, participant ticket ownership and transfers.
- Admin event creation/editing/publishing/archival, role assignment, registration decisions, audit history and exports.
- Organizer and volunteer workspaces with scoped permissions and server-verified QR/attendance APIs.
- Private B2 object storage with owner/event authorization and encrypted database backup/restore-test tooling.

Implementation and source-contract coverage does not mean every external integration has completed a real user journey. The exact acceptance boundaries are listed below.

## Production limitations and safety boundaries

- **No published events yet.** The current catalogue is empty because existing production events are archived. The administrator must create and publish accurate event information before participants can register.
- **Payments are not configured.** Do not imply that online payment or refunds are available.
- **OAuth:** the live Google and Telegram authorization starts, callback routing, PKCE and provider error checks pass. Real user consent, token exchange and account/session creation have not been completed as part of this release.
- **Auth source drift:** the currently uploaded production `eventhub-vk/auth.js` module is not byte-for-byte identical to the GitHub `cloudflare/auth.js` file. The Wrangler entrypoint has been aligned to `auth.js`, but the newer repository source has not been rolled out. Keep that as a separate release requiring real email/password, consent/callback/session/recovery and email acceptance.
- **Email:** Maileroo configuration/secret bindings exist and signed notification delivery is implemented; a real message to a safe test recipient has not been verified in this release.
- **Camera acceptance:** real QR scanning still needs physical Android/iOS device testing. Offline captures remain pending until the server verifies them; they are not attendance records when first captured offline.
- **Legacy VK announcements:** the older VK group announcement path requires the `VK_GROUP_TOKEN` secret, which is not present in the current production binding inventory.
- Optional payments, certificates, media, surveys and advanced reporting must be enabled and acceptance-tested separately before they are advertised as production-ready.

## Deployment source map and critical safeguards

- `index.html`, `assets/hostel5.js`, `assets/hostel5.css` — GitHub Pages frontend.
- `cloudflare/web-api/worker.js` — public website API Worker.
- `cloudflare/web-api/wrangler.toml` — actual Web API config; includes production `DB`, isolated `DB_RESTORE_TEST` and `AUTH` service binding.
- `cloudflare/auth.js` — account-auth Worker source.
- `cloudflare/wrangler.toml` — account-auth Worker config with `main = "auth.js"`.
- `cloudflare/wrangler-web-api.toml` — alternate Web API config; keep aligned with `cloudflare/web-api/wrangler.toml`.
- `cloudflare/worker.js` and `cloudflare/qrcode.mjs` — legacy VK Mini App Worker source. Do **not** deploy `cloudflare/worker.js` over the auth-only production Worker `eventhub-vk`.
- `cloudflare/test/` — Node-based syntax/contract tests.
- `.github/workflows/deploy-github-pages.yml` — GitHub Pages production workflow.
- `.github/workflows/eventhub-browser-smoke.yml` — responsive browser smoke tests.
- `.github/workflows/web-api-live-check.yml` — live Cloudflare API/auth/CORS/security checks.
- `.github/workflows/eventhub-worker-ci.yml` — Worker syntax and source-contract CI.

**Never** reset or seed production D1, restore a rehearsal archive to production `DB`, commit Cloudflare secrets, or deploy the legacy `worker.js` over the live auth service. Keep the B2 encryption recovery key stored offline and separately from Cloudflare.

## Local validation

From the `cloudflare/` directory, with Node.js 22 or newer:

```sh
npm run check
npm test
```

GitHub Pages is the frontend production target. Cloudflare Workers are the backend. Do not use the legacy Render/FastAPI files or Vercel configuration as production deployment targets.
