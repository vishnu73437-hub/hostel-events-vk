# EventHub — Production deployment and acceptance record

**Verified:** 18 December 2026  
**Frontend:** GitHub Pages — https://ksmuhostel5.cc.cd  
**Repository:** https://github.com/vishnu73437-hub/hostel-events-vk  
**Backend:** Cloudflare Workers + D1  
**Production database:** `eventhub-db` — `87928d1e-9bf6-49ee-9082-0631f9933333`

This document is the current release reference. Historical notes in other documents are superseded where they conflict with the verified configuration below.

## 1. Production topology

| Layer | Live service | Responsibility |
|---|---|---|
| Frontend | GitHub Pages | Static public EventHub site and client-side routes |
| Website API | Cloudflare Worker `eventhub-web-api` | Public catalogue, account workspaces, registration and event operations |
| Account authentication | Cloudflare Worker `eventhub-vk` | Email/password, email challenges, OAuth callback processing and signed internal email notifications |
| Auth connection | Service binding `AUTH` on `eventhub-web-api` | Private Worker-to-Worker calls to `eventhub-vk` |
| Primary data | Cloudflare D1 `eventhub-db` | Authoritative user, event, registration, ticket, attendance and audit records |
| Private objects/backups | Backblaze B2 `eventhub-private` | Private files and encrypted database backup archives |
| Restore rehearsal | Isolated D1 `DB_RESTORE_TEST` | Restore testing only; not production |

The frontend is built and deployed from GitHub `main`. Cloudflare Workers and D1 are the backend. Vercel is not the frontend host and is not part of the current OAuth request path.

### Worker source and deployment safety

- The production `eventhub-vk` service is currently deployed as an auth-only Worker using the `auth.js` entrypoint.
- `cloudflare/wrangler.toml` is now aligned to `main = "auth.js"`.
- `cloudflare/worker.js` is the legacy VK Mini App Worker source. Do **not** deploy it over `eventhub-vk`.
- The production `eventhub-vk` uploaded `auth.js` module is not byte-for-byte identical to the current GitHub `cloudflare/auth.js` source. The repository has been aligned to the correct entrypoint, but the newer auth source has **not** been rolled into production as part of this release. Do not deploy that code update until a separate reviewed rollout passes live email/password, provider-consent, callback, session, recovery and email-delivery acceptance.
- Both Web API Wrangler references now include the separate `DB_RESTORE_TEST` binding. The production API config keeps `DB` and `DB_RESTORE_TEST` pointing to different D1 database IDs.
- Preserve all current Cloudflare bindings and secrets during every Worker release. Secret values must remain in Cloudflare and must never be copied into GitHub, CI logs or frontend assets.

## 2. Current production verification

The following automated production checks completed successfully on 18 December 2026:

| Check | GitHub Actions run | Result |
|---|---:|---|
| GitHub Pages build, deploy and custom-domain verification (run #163) | `50373223704` | Passed |
| Responsive browser smoke (run #115; Chromium + WebKit viewports) | `50373223612` | Passed |
| Live Web API/OAuth/CORS/authorization smoke (run #78) | `50373999467` | Passed |
| Cloudflare Worker syntax and source-contract CI (run #336) | `50374021941` | Passed |

The automated checks verified:
- The custom-domain site and its static assets are reachable.
- The production Web API health route and public event catalogue are reachable.
- Anonymous requests to protected participant/admin writes are rejected with authorization errors.
- Google and Telegram OAuth start routes return authorization redirects with the configured provider host, expected Cloudflare callback URI and PKCE S256.
- The provider authorization pages did not contain the tested invalid-client or redirect-mismatch error markers.
- The callback relay returns safely to the EventHub domain for an incomplete/cancelled callback.
- GitHub Pages origin CORS is accepted for the required API requests.
- Unsigned internal Maileroo notification requests are rejected.
- Storage/backup administration endpoints reject anonymous access.
- Chromium and WebKit responsive tests passed across the configured mobile, tablet and desktop viewport profiles without the checked horizontal-overflow or browser exceptions.
- Worker syntax and source-contract tests passed.

These are valuable release checks, but they are not proof that a real user completed Google/Telegram consent, token exchange and session creation, that a real email reached an inbox, or that a full registration was performed by an external participant. Browser viewport emulation is not physical-device camera testing.

## 3. Storage and disaster-recovery acceptance

The full production storage acceptance sequence completed successfully (4/4):

1. **Backblaze B2 provider diagnostic:** upload, HEAD, GET/download and DELETE passed; temporary test object cleanup passed.
2. **Authenticated object lifecycle:** upload, download, byte-for-byte match and delete passed; the 68-byte test object was removed.
3. **Encrypted backup:** creation passed using AES-256-GCM, key version `v1`; 64 tables, 568 rows and 468,887 bytes.
4. **Backup verification and isolated restore:** integrity verification passed; restore rehearsal returned `ok=true`, `restoreTest=true`, `verified=true`, `isolated=true`, with 64 tables and 568 rows verified.

Backup ID: `255f31d0-c9ca-4220-9143-87f6932aaad3`.

The restore rehearsal used only the isolated `DB_RESTORE_TEST` binding. Production `env.DB` was not restored or overwritten. The encrypted backup remains in the private B2 bucket. Cloudflare R2 is intentionally disabled.

Keep the encryption recovery key stored offline and separately from Cloudflare and B2. Retain the verified backup according to the agreed retention policy and repeat isolated restore rehearsals periodically.

## 4. Current production catalogue and roles

A read-only aggregate check of production D1 on 18 December 2026 returned:

| Event state | Count |
|---|---:|
| Total existing events | 2 |
| Published/active | 0 |
| Draft | 0 |
| Archived | 2 |

There is one active `super_admin` role. The production event catalogue correctly returns no events until an administrator creates and publishes real event details.

No synthetic event, registration, participant or test account was created to make the public website appear populated. Do not seed or reset production D1 as a visual workaround.

The real registration API is implemented with server-side event-open checks, registration-schema validation, duplicate protection, capacity/waitlist handling and ticket/session inventory checks. A successful code/contract test does not replace a real participant journey against an active event.

## 5. Integrations and feature boundaries

### Authentication

- The deployed Worker binding inventory includes the Google and Telegram client secret bindings and the Maileroo/email configuration bindings. Their values were not read or exposed during this audit.
- Google and Telegram authorization starts and provider authorization-page checks passed in the live smoke workflow.
- A complete real provider-consent, token-exchange, linked-identity and session journey has not been run in this release.
- The GitHub auth source is newer than the deployed auth module. Treat any auth source rollout as a separate production release and verify email/password registration, email verification, login, recovery, OAuth linking, provider callback, session refresh and logout against a controlled test account before declaring auth fully accepted.

### Email and notifications

- Maileroo configuration/secret bindings exist on the production auth Worker.
- The authentication source includes email verification and recovery templates; the Web API uses signed internal requests for event notification delivery.
- A real Maileroo delivery to a safe test recipient has not been verified during this release. The current public catalogue has no active event to support a representative registration-notification test.
- The legacy VK group announcement feature requires `VK_GROUP_TOKEN`, which is not present in the current production binding inventory. Do not claim VK group broadcasts are operational.

### Payments and optional capabilities

- Online payment processing is not configured. Do not collect, display or imply successful online payments.
- Event registrations currently operate as free/manual-payment workflows only.
- Certificate issuance, event media uploads, surveys and advanced reporting must be considered feature-specific and independently acceptance-tested before being advertised as complete.
- Volunteer QR check-in is server-authorized. Offline scan captures remain pending until the server verifies them; an offline capture is not attendance until then.
- Camera scanning still needs physical Android/iOS device acceptance with real approved passes and assigned volunteer roles.

## 6. Production data and deployment safety

- Do not reset, reseed or destructively migrate production D1.
- Do not restore a backup to production as part of a rehearsal.
- Do not deploy `cloudflare/worker.js` over the auth-only `eventhub-vk` Worker.
- Keep secrets in Cloudflare secret bindings; do not retrieve or expose secret values in GitHub or browser assets.
- Keep the GitHub Pages production workflow restricted to reviewed commits on `main`.
- Preserve the production B2 bucket and the verified backup. Do not enable R2 as a substitute.
- Before a new auth Worker release, compare production bindings and run the complete consent-to-session and email test sequence.
- Before announcing events publicly, the administrator must enter and publish accurate event dates, venue, registration schema, capacity and payment instructions.

## 7. Repository files to use

- `cloudflare/web-api/worker.js` — public website API.
- `cloudflare/web-api/wrangler.toml` — Web API config with production and isolated restore D1 bindings.
- `cloudflare/auth.js` — account-auth source.
- `cloudflare/wrangler.toml` — auth Worker config, now set to `auth.js`.
- `cloudflare/wrangler-web-api.toml` — alternate Web API config; must remain aligned with the actual Web API config.
- `cloudflare/test/` — source-contract tests.
- `.github/workflows/deploy-github-pages.yml` — GitHub Pages production build and deployment.
- `.github/workflows/web-api-live-check.yml` — live production API/auth/security checks.
- `docs/ARCHITECTURE.md` — system architecture and storage history.
