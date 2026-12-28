# Architecture — Current State and Target State

> **Scope update — 25 December 2026:** Super Admin AI and Workers AI inference are retired from active EventHub scope. See [the retirement decision](decisions/RETIRE_SUPER_ADMIN_AI_2026-12-25.md). Keep the deterministic platform monitor and ordinary owner alerts; do not restore AI bindings or inference paths.

## Authoritative production snapshot — 18 December 2026

This snapshot supersedes older baseline/status paragraphs and dated notes below wherever they conflict. The older sections are retained as implementation history, not as the current release status.

### Live topology

- **Frontend:** GitHub Pages from this repository's `main` branch, custom domain https://ksmuhostel5.cc.cd.
- **Public website API:** Cloudflare Worker `eventhub-web-api`, using the production D1 database and service binding `AUTH` to `eventhub-vk`.
- **Account-auth service:** Cloudflare Worker `eventhub-vk`, deployed as an auth-only `auth.js` entrypoint.
- **Data:** production D1 `eventhub-db` (`87928d1e-9bf6-49ee-9082-0631f9933333`).
- **Restore rehearsal:** separate D1 `DB_RESTORE_TEST` (`5edd6b2e-158b-4758-97df-b4ea06b76a44`). It is never a synonym for production `DB`.
- **Private object and backup storage:** Backblaze B2 bucket `eventhub-private`, EU endpoint `eu-central-003`. Cloudflare R2 remains disabled.
- **Hosting boundary:** Vercel is not the frontend host and is not part of the current OAuth request path.

### Deployment safeguards

- `cloudflare/wrangler.toml` now declares `main = "auth.js"` for the live auth-only `eventhub-vk` service. The legacy VK Mini App source lives at `legacy/vk-mini-app/worker.js`, outside `cloudflare/`, and must not be deployed over that auth service. Deployments use the guarded wrapper (`cloudflare/scripts/deploy-worker.mjs` or npm `deploy:*` scripts).
- `cloudflare/wrangler-web-api.toml` and `cloudflare/web-api/wrangler.toml` both include the dedicated `DB_RESTORE_TEST` binding.
- The production `eventhub-vk` uploaded `auth.js` module was fetched and SHA-256 compared with GitHub `cloudflare/auth.js`; the complete files match byte-for-byte. The Wrangler entrypoint in `cloudflare/wrangler.toml` is aligned to `auth.js`.
- Preserve all current secret values and production D1 bindings on every Worker release. Never copy secrets into GitHub, logs or frontend code.

### Verified release evidence

- GitHub Pages deployment run `50373223704` (#163) passed build, deployment and custom-domain verification.
- Responsive Chromium/WebKit browser smoke run `50373223612` (#115) passed the configured mobile, tablet and desktop viewport profiles.
- Live Web API/OAuth/CORS/authorization smoke run `50373999467` (#78) passed.
- Cloudflare Worker syntax/source-contract CI run `50374021941` (#336) passed.
- These checks verify the deployment and tested API/security boundaries. They do not prove a real user completed provider consent/token exchange/session creation, a real transactional email reached an inbox, or camera scanning was accepted on a physical phone.

### Data and capability boundaries

- A read-only aggregate check of production D1 found two existing events, both archived; there are zero published events and zero drafts. One active global `super_admin` role exists. No fake events, test registrations or synthetic accounts were inserted.
- The production registration API includes server-side event publication checks, schema validation, duplicate protection, capacity/waitlist handling and ticket/session capacity checks. Real participant registration remains contingent on an administrator publishing a truthful event.
- Online payment processing is not configured. Do not represent a payment as accepted.
- Maileroo secret bindings are present, but a real delivery to a safe test recipient was not verified in this release. The legacy VK group announcement feature still requires `VK_GROUP_TOKEN`, which is not present.
- Volunteer attendance is server-verified. Offline scan captures remain pending until the server verifies them; they are not attendance records when first captured offline.
- Physical-device camera acceptance and the optional certificate/media/survey/reporting workflows require separate feature-specific tests before being advertised as complete.

### Storage acceptance — complete (4/4)

The production administrator completed all four storage acceptance stages:

1. Backblaze B2 provider PUT/HEAD/GET/DELETE round trip and temporary object cleanup passed.
2. Authenticated object upload/download byte-for-byte verification/delete passed; the 68-byte test object was removed.
3. AES-256-GCM encrypted backup creation passed: backup `255f31d0-c9ca-4220-9143-87f6932aaad3`, key version `v1`, 64 tables, 568 rows, 468,887 bytes.
4. Backup verification and isolated restore rehearsal passed: `ok=true`, `restoreTest=true`, `verified=true`, `isolated=true`, 64 tables and 568 rows verified.

The restore test used only `DB_RESTORE_TEST`; production `DB` was not restored or overwritten. The encrypted backup remains in private B2. Retain the recovery key offline and repeat isolated restore rehearsals periodically.


## 1. Architecture principles

1. Preserve the existing production Cloudflare Worker and D1 database.
2. Keep the public website and VK Mini App as clients of shared business services.
3. Separate public event discovery, account identity, role-based workspaces and operational APIs.
4. Treat the server as the authority for identity, authorization, ticket inventory, payment state and attendance.
5. Build new capabilities behind additive, reversible migrations and feature flags.
6. Keep integrations behind adapters so providers can be replaced without rewriting event workflows.

## 2. Inspected current architecture

### Production runtime (repository documentation)
- Cloudflare Worker: `eventhub-vk`
- Origin: private Worker, reachable only through the `eventhub-web-api` Service Binding
- D1 database: `eventhub-db`
- D1 binding: `DB`
- Workers AI binding: `AI`
- Cron: every minute; processes a bounded Google Sheets outbox batch.
- VK Mini App ID: `54902627`

### Public website API runtime (production)
- Cloudflare Worker: `eventhub-web-api` at `https://api.ksmuhostel5.cc.cd` (deployed version at 100% traffic).
- Service binding: `AUTH` → `eventhub-vk` in production.
- D1 `DB`: production database `87928d1e-9bf6-49ee-9082-0631f9933333`.
- D1 `DB_RESTORE_TEST`: isolated rehearsal database `5edd6b2e-158b-4758-97df-b4ea06b76a44`; backup restore tests must target only this binding.
- Private object storage: Backblaze B2 bucket `eventhub-private`, EU endpoint/region `eu-central-003`. B2 and backup-encryption keys remain Cloudflare secrets; R2 is disabled.
- API Worker source, B2 signer, AES-GCM backup helper and migration 0006 are checked into `cloudflare/web-api/`, `cloudflare/b2-storage.js`, `cloudflare/backup-crypto.js` and `cloudflare/migrations/` respectively.
- Admin-only storage operations include provider round-trip diagnostics, encrypted backup, verification and isolated restore rehearsal. Their existence is not the same as end-to-end acceptance; the authenticated B2 round-trip and backup/restore rehearsal still need to pass.
- Legacy Worker source: `legacy/vk-mini-app/worker.js`
- Legacy QR module: `legacy/vk-mini-app/qrcode.mjs`

### Current Worker responsibilities
- VK launch parameter validation and request identity.
- Event and registration APIs.
- Admin and event-scoped volunteer role checks.
- QR pass generation/revocation and checkpoint scanning.
- Event notices, announcements and audit history.
- Google Sheets outbox delivery.
- Manual event backup export and pass download.
- Service worker/offline shell and QR decoder asset delivery.

### Current Worker API surface
- `GET /api/health`
- `POST /api/platform_status`
- `POST /api/role`
- `POST /api/admin` (action-based)
- `POST /api/event_details`
- `POST /api/register`
- `POST /api/my_pass`
- `POST /api/guest`
- `POST /api/action`
- `POST /api/checkpoints`
- `POST /api/checkpoint_scan`
- `POST /api/pass_download_prepare`
- `GET /pass-download/{opaque-token}`
- `GET /sw.js`
- `GET /qr-decoder.js`

The current event/registration API is VK-authenticated. Do not assume it is already compatible with email-account sessions.

### Frontend hosting and routing decision

- **Frontend source of truth:** this GitHub repository (`vishnu73437-hub/hostel-events-vk`).
- **Frontend hosting target:** GitHub Pages, serving the static site built from the repository's `index.html` and `assets/`.
- **Backend/API hosting:** Cloudflare Workers, with D1 as the authoritative database. The public website calls the documented Cloudflare API origin.
- **Vercel is not part of the production frontend architecture.** Old Vercel projects, preview URLs, rewrites and Vercel-specific API routes are legacy/temporary tooling and must not be runtime dependencies for the GitHub Pages site.
- GitHub Pages serves static files only; it does not execute Node.js functions in `api/`. Files under `api/` and Vercel rewrites cannot be assumed to run on GitHub Pages.
- The checked-in `.github/workflows/deploy-github-pages.yml` validates the frontend, builds `_site`, uploads the Pages artifact and deploys it with `actions/deploy-pages@v4`. Its production verification job checks the custom domain and Cloudflare API. The December 18, 2026 release for commit `20c0cac` completed successfully.
- Use Cloudflare Worker routes for server-side authentication callbacks, token exchange and API operations. Browser-to-Worker calls need explicit CORS/origin policy and a secure session design; do not rely on a Vercel proxy or serverless cookie bridge.
- Preserve the existing VK Mini App entry route and production Worker behavior while the public GitHub Pages frontend is introduced.

**Architecture risk:** GitHub Pages and Cloudflare Workers have separate responsibilities. A static frontend can be published successfully while its API/authentication workflows remain incomplete. Validate both deployment surfaces and real browser journeys independently.
## 3. Account-auth status and constraints

The inspected staging branch adds:
- `cloudflare/auth.js`.
- Account, identity, challenge, session, recovery-code, TOTP and attempt-counter schema.
- Email/password and email-code flows, verification and recovery scaffolding.
- Google and Telegram OIDC setup documentation.

This is **partial scaffolding, not production-ready unified authentication**. The repository's setup notes list missing/unfinished bot verification, complete throttling and suspicious-login controls, provider callback/security validation, TOTP lifecycle, identity linking UI and end-to-end security tests.

The auth documents conflict:
- `AUTH_SETUP.md` refers to Google/Yandex/VK provider entry points and proposed callbacks.
- `OAUTH_SETUP.md` says the supported social providers are Google and Telegram; Yandex/VK are not offered by that login UI/routes.
- The product requirement requests Google, email/password and VK sign-in; Telegram is requested for notifications.

Resolve the provider matrix and account-linking policy before implementing or enabling providers. Do not infer a provider is working from a button or setup document.

## 4. Target logical architecture

The following is a target design, not a claim about existing implementation:

```text
Public visitors / Guests / Volunteers / Admins / Primary Owner
                           |
              Public Web + PWA (EN/RU)
                           |
             Shared UI component/design system
                           |
             API gateway / Worker application
                           |
     +---------------------+----------------------+
     |                     |                      |
 Identity & RBAC      Event domain           Operations domain
     |              events/sessions/       QR/check-in/stations/
 accounts/SSO        tickets/forms          volunteers/audit
     |                     |                      |
     +---------------------+----------------------+
                           |
                    D1 (authoritative)
                           |
      +--------------------+--------------------------+
      |                    |                          |
 Notification adapters  Payment adapters       Media/storage adapters
 email/in-site/push      provider/webhooks      images/video/files
      |                    |                          |
      +--------------------+--------------------------+
                           |
                 Jobs / queues / scheduled work
                           |
             VK Mini App client (existing, preserved)
```

### Recommended implementation boundary
- Keep the Worker as the authoritative API and business-rule layer unless repository inspection proves a safer alternative.
- The public site is deployed from GitHub Pages and calls Cloudflare Workers through the documented API origin.
- VK Mini App continues using VK launch verification and its existing routes during the identity transition.
- Introduce a stable internal account identity and link VK provider subjects to it only through a verified linking flow.
- Avoid duplicating business rules in the browser or in the VK client.
- Use adapters for email, payment, storage, calendar, Telegram, webhooks and exports.

## 5. Domain boundaries

- **Identity:** account, linked provider identity, verification, session, recovery, consent.
- **Authorization:** platform role, custom permission grants, event assignment, station assignment.
- **Events:** event, category, publication state, visibility, bilingual content, media.
- **Scheduling:** sessions, venue/time, schedule conflicts.
- **Registration:** form schema, answers, approval state, waitlist.
- **Ticketing:** ticket types, inventory and entitlement. Ticket transfers are disabled; preserved transfer records are not exposed.
- **Payments:** payment intent/reference, provider event, reconciliation, refund.
- **Credential:** QR token hash/identity, issuance, revocation and verification.
- **Attendance:** station, scan attempt, check-in decision, volunteer, timestamps, sync state.
- **Communications:** announcements, notification preferences, deliveries, reminders.
- **Community:** threads, posts, replies, reactions, polls, moderation.
- **Certificates:** template, issuance, verification, revocation.
- **Feedback:** survey, response, privacy mode and aggregation.
- **Reporting:** scoped metrics, exports and audit references.
- **Integrations:** provider configuration, webhook subscriptions and delivery logs.

## 6. API evolution

- Preserve current VK API contracts until clients are migrated and compatibility tests pass.
- Introduce versioned or clearly namespaced account-based endpoints for public-site flows.
- Every write endpoint validates identity, role, event scope, state transition and idempotency server-side.
- Use opaque identifiers and never trust a client-supplied role, price, capacity or payment status.
- Return stable error codes suitable for bilingual UI translation.
- Document request/response schemas and auth requirements before exposing new routes.

## 7. Deployment topology

- **Local/test:** isolated database and fake/test integration adapters.
- **Preview:** isolated hostname, test accounts, test OAuth clients, no production secrets, and a clearly documented data boundary.
- **Beta:** limited users, production-like monitoring and explicit opt-in.
- **Production:** existing Worker/D1 and approved public domain; release only after approval and rollback rehearsal.

Never let a preview build accidentally send email, charge cards, message real VK users or mutate production attendance.


## 8. Media and backup object storage (R2 excluded)

Cloudflare R2 is explicitly excluded from this project. The selected storage direction is a private Backblaze B2 bucket accessed through the existing Cloudflare Worker using B2's S3-compatible API. This gives one object store for event images, documents and encrypted backup archives without changing the GitHub Pages + Workers + D1 application architecture.

- GitHub Pages remains the static frontend; it never receives B2 credentials.
- Cloudflare Worker authenticates and authorizes every upload/download request, validates event and account ownership, checks MIME type and size, and signs short-lived object upload/download requests or proxies the stream.
- D1 stores object key, owner/account ID, event ID, original filename, MIME type, byte size, checksum, visibility, created/deleted timestamps and audit records. Binary file contents do not go into D1.
- B2 bucket must remain private. Use separate least-privilege application keys for production and test environments. Store endpoint, bucket, key ID and application key as Cloudflare Worker secrets; never commit them to GitHub or return them to browsers.
- Backup archives must be encrypted before upload (authenticated encryption such as AES-256-GCM, with key material held only as a Worker secret or separate key-management system). Record encryption/key version, checksum and restore metadata in D1. Test restore into an isolated environment before calling backups production-ready.
- Configure lifecycle/retention and versioning only after the retention policy is agreed; avoid automatic deletion of the only restorable backup.
- No bucket, credentials or uploads have been created yet. Implementation is blocked until a Backblaze B2 account/bucket and scoped application key are provisioned by the account owner.

Cloudflare Images is not selected because the account's Images API check returned 403 and it is an image-only product, whereas B2 covers both media and backup objects.


## Production deployment correction — 18 December 2026

This addendum supersedes earlier baseline statements in this document that describe GitHub Pages publishing or B2 provisioning as still outstanding.

- The repository workflow `.github/workflows/deploy-github-pages.yml` now builds `_site`, uploads a Pages artifact, deploys it to GitHub Pages on pushes to `main`, and performs post-deployment checks against `https://ksmuhostel5.cc.cd/` and the Cloudflare public API. Pull requests build/validate but do not publish production.
- The public frontend remains GitHub Pages. Cloudflare Workers remain the backend/API. Vercel is not a production frontend dependency.
- The production `eventhub-web-api` Worker has B2 storage and encrypted backup/restore-test handlers deployed. Production D1 migration 0006 is applied; the restore rehearsal uses a separate isolated D1 binding. Backblaze B2 is the object store; Cloudflare R2 remains disabled.
- A passing anonymous smoke test proves protected routes reject unauthenticated calls; it does not prove a real B2 object round trip or an authenticated backup/restore. Those administrator-session acceptance checks remain outstanding.


## Storage restore hardening — 18 December 2026

- The production `eventhub-web-api` Worker now runs version `9eee4f6a-bfa3-4e0a-8fcd-35ca58e4b822` at 100% traffic.
- The restore rehearsal is repeatable: before importing an archive it removes only user-created tables, views and triggers from the dedicated `DB_RESTORE_TEST` binding. It excludes SQLite internal objects and Cloudflare's `_cf_KV` table. It never drops or rewinds production `DB`.
- After restoring, the Worker runs `PRAGMA foreign_key_check` and verifies every restored table's row count against the encrypted backup manifest.
- GitHub Worker syntax and contract tests passed for commit `6512dec9b2605f922ca8b576cadbab44d8f1dd54`.
- These checks validate implementation and deployment, not a real authenticated B2 acceptance run. The remaining release gate is to run **Run all storage and backup checks** from the administrator's Storage & encrypted backups page using a real platform-admin session, then retain the returned provider, upload/download/delete, encrypted-backup, verification and isolated-restore results as evidence.


## Mobile shell and storage CORS verification — 18 December 2026

- GitHub Pages deployment `50333018963` (run #158) completed successfully, including custom-domain fetch, production API health/catalogue, anonymous authorization checks, Google and Telegram OAuth starts/callback relays, and Pages-origin auth CORS.
- The mobile shell cache was advanced to `eventhub-shell-v2`; the homepage now prefers fresh network HTML and falls back to cached HTML only when offline. API/auth requests remain outside the service-worker cache.
- Production API smoke run `50333255485` (run #71) passed, including a dedicated OPTIONS preflight for `POST /api/admin/storage/provider-check` from `https://ksmuhostel5.cc.cd`, with Authorization and Content-Type allowed.
- Responsive browser tests passed on Chromium and WebKit in run #110.
- The above are deployment, browser-layout, CORS and authorization-boundary checks. The authenticated B2 object round-trip and encrypted-backup/restore sequence still require a live platform-admin session; do not mark storage acceptance complete until its real operation results are recorded.


## B2 authenticated object verification correction — 18 December 2026

- Production evidence from the administrator's acceptance attempt showed the provider-level B2 PUT/HEAD/GET/DELETE probe passed, but the separate authenticated object upload failed its strict HEAD metadata check.
- Updated `PUT /api/storage/objects/:id` to require a successful HEAD response, validate HEAD length/type whenever those headers are supplied, then GET the uploaded object and verify exact byte length plus SHA-256 against the bytes received from the authenticated client before marking the object active.
- Optional/normalized S3-compatible HEAD metadata no longer causes a false rejection when the actual object can be downloaded and cryptographically verified. Any reported mismatching metadata, missing object, byte mismatch or digest mismatch still fails closed, deletes the uploaded object where possible, and quarantines the D1 metadata row.
- Contract tests now assert downloaded-byte and digest verification. Worker CI passed (run #72); production Worker version 34 is deployed at 100% traffic (deployment `03fba85e-bd6e-46f6-a716-c6cc48d000f7`).
- A real authenticated profile-image upload and the complete backup/restore acceptance sequence still need to be rerun in a platform-admin session after this deployment.


## B2 verification diagnostics — 18 December 2026

- The next live acceptance attempt still returned the generic authenticated-upload verification failure after Worker version 34 was deployed. The provider-level B2 round-trip remained successful.
- Deployed Worker version 35 with safe, non-secret diagnostics in the authenticated upload failure response: HEAD status and optional metadata, GET status, expected/actual byte count, checksum-match boolean and downloaded content type. No object contents, credentials, or signed URLs are exposed.
- This diagnostic deployment is not proof that the upload is fixed. Rerun the authenticated acceptance sequence and use the returned `verification` object to identify whether HEAD, GET, byte count, checksum, or content type is failing.
- Worker version 35 deployment ID: `47782605-2ad5-4c7f-bc02-83e21e73fe9c`, deployed at 100% traffic.


## B2 upload verification adjustment — 18 December 2026

- Production Worker version 36 (`70e41334-864b-4d73-9705-020b38280a74`) is deployed at 100% traffic (deployment `7cf46052-8460-4aa3-b8b5-632b5c5b236f`).
- The authenticated object-upload path now treats B2 HEAD as an existence check only. S3-compatible providers may omit or normalize HEAD Content-Length/Content-Type; these metadata headers no longer block the actual GET verification.
- Acceptance still requires the downloaded object to match the exact expected byte length and SHA-256 digest before its metadata is marked active. A failed/missing download or mismatch is quarantined and cleaned up where possible.
- Worker syntax and contract tests passed in GitHub Actions run `50340901930` (80 tests).
- The frontend now displays the safe verification diagnostics returned by Worker v35 and is published in GitHub Pages deployment `50340450093`.
- A live authenticated file lifecycle and encrypted backup/restore acceptance still need to pass before storage is marked fully accepted.


## Authenticated B2 upload HEAD 403 correction — 18 December 2026

- Production acceptance supplied a precise failure: the signed B2 HEAD request returned HTTP 403 with an XML error body, so the prior implementation skipped the signed GET and failed with `downloadStatus: null`.
- Updated authenticated object upload verification to treat HEAD as diagnostic only and always perform a separately signed GET after a successful PUT. The object is accepted only when the downloaded byte length and SHA-256 exactly match the authenticated upload body. A failed GET or mismatch still fails closed, attempts deletion and quarantines the D1 row.
- Worker version 37 is deployed at 100% traffic (deployment `c6e9c27f-c361-488f-88f0-181b4d8d50e6`). The next acceptance run will reveal the GET status and actual byte count instead of stopping at HEAD 403.
- CI test expectations were updated to cover GET verification regardless of HEAD status; the obsolete HEAD-gating assertion was removed. Final CI run after that test cleanup is pending.
- Encrypted backup verification and isolated restore have not yet passed the complete production acceptance sequence.


## Production storage acceptance completed — 18 December 2026

The platform administrator completed the full production storage acceptance sequence for EventHub. Recorded results:

- Backblaze B2 provider diagnostic: upload, HEAD, download and delete all passed; temporary object cleanup confirmed.
- Authenticated storage object lifecycle: upload, download, byte-for-byte match and delete passed; 68-byte temporary object removed.
- Encrypted backup creation: passed; backup ID `255f31d0-c9ca-4220-9143-87f6932aaad3`; AES-256-GCM; key version `v1`; 64 tables; 568 rows; 468,887 bytes.
- Backup verification: passed; integrity verified.
- Isolated restore rehearsal: passed; `ok=true`, `restoreTest=true`, `verified=true`, `isolated=true`; 64 tables and 568 rows restored and verified.
- The restore rehearsal used the isolated `DB_RESTORE_TEST` binding. Production `env.DB` was not restored or overwritten.
- R2 remains disabled. The existing verified backup is retained in B2.

Storage acceptance is complete for this recorded run. Continue normal backup scheduling and periodically repeat restore rehearsals to validate recoverability.
