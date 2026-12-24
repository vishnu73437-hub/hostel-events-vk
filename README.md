# KSMU EventHub — Production website

EventHub is the public event-registration platform for KSMU Hostel 5. The frontend source and production hosting are GitHub and GitHub Pages. Backend services, account authentication and persistence run on Cloudflare Workers and D1.

## Current project authority and production handover — 20 December 2026

The owner-approved 30-decision baseline is documented in [MASTER_DECISION_HANDOVER_2026-12-20.md](docs/MASTER_DECISION_HANDOVER_2026-12-20.md). The latest production reconciliation is [PRODUCTION_RECONCILIATION_CHECKPOINT_2026-12-20.md](docs/PRODUCTION_RECONCILIATION_CHECKPOINT_2026-12-20.md), and the detailed implementation ledger is [MASTER_REQUIREMENTS_TRACEABILITY_2026-12-19.md](docs/MASTER_REQUIREMENTS_TRACEABILITY_2026-12-19.md). The handover is the authority for the owner's 30 approved decisions; older discovery notes are historical where they conflict.

**Current audit note (20 December):** GitHub Pages and both primary Cloudflare Workers have successful production deployment evidence. A live read-only D1 inventory observed 80 user tables, 2 accounts, 1 registration, 0 verified attendance rows and 0 scheduled backup-job rows. Active role grants observed: one Super Admin and one event-scoped Volunteer. EventHub is deployed but not fully accepted against the approved scope. See the handover for exact evidence and remaining acceptance work. **Super Admin identity security was further approved:** authenticator-app TOTP is mandatory for the Primary Owner; passkeys, recovery, session management and owner-only security controls are specified in the handover. The current auth source does not yet implement TOTP/passkeys.

## Historical production snapshot — 19 December 2026 (superseded by the 20 December checkpoint)

The latest verified release baseline is recorded in the [production checkpoint](docs/PRODUCTION_IMPLEMENTATION_CHECKPOINT_2026-12-19.md) and [master traceability ledger](docs/MASTER_REQUIREMENTS_TRACEABILITY_2026-12-19.md). The older v42/v142 notes later in this file are historical and are superseded by this current section.

- Frontend: GitHub Pages, custom domain [ksmuhostel5.cc.cd](https://ksmuhostel5.cc.cd/). Pages run [#251](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50530839815) succeeded. Responsive Chromium/WebKit run [#192](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50530839800) passed phone/tablet/desktop layouts.
- Web API: Cloudflare Worker `eventhub-web-api` v47, ID `fb3e877a-1248-4bec-831a-b824e5388870`, 100% traffic.
- Auth: Cloudflare Worker `eventhub-vk` v143, ID `1f2b3f0e-8b3f-4b65-8a53-9e203dcafe83`, 100% traffic.
- Worker CI [#426](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50531069270) passed; post-v47 live smoke [#98](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50531230284) passed, including anonymous rejection for Support and private-attachment routes.
- Production D1: `eventhub-db`, ID `87928d1e-9bf6-49ee-9082-0631f9933333`; isolated restore D1 `5edd6b2e-158b-4758-97df-b4ea06b76a44`. Existing DB, AUTH service, B2, and secret binding names were retained during deployment.
- Event 3 has one free, unlimited General Admission ticket type and one matching line item on the existing approved registration. The registration status, pass code and QR-token hash were preserved. New registrations without a valid ticket selection are rejected.
- A dedicated Support Inbox is deployed for Guest requests and Admin operations. It includes audited replies/private notes, assignment, configurable business-hour SLAs, deduplicated alerts, a signed Maileroo outbox and private B2 file attachments. Allowed files are PDF/JPEG/PNG/WebP/plain text, 10 MB max each, 20 per thread. Files are **not antivirus-scanned**. Inbound email/Telegram bot and managed KB editor are not yet connected.
- Current production Support counts are zero threads, messages, attachments and queued Support emails; no real user conversation or email has been sent during implementation. Live smoke proves anonymous access is denied, not end-to-end authenticated file delivery.
- Production currently has one active Super Admin grant only; Admin, Volunteer and Guest full role journeys still need controlled acceptance. Scheduled backup job records remain at zero. Physical QR/offline, provider receipts/DNS, accessibility, localization, performance, SEO, legal and complete control-inventory testing remain open.

**Release decision:** deployed and automated checks passed, but EventHub is not yet fully accepted against the master specification. Do not describe the website as fully complete until the open acceptance evidence is recorded.

## Production addresses and services

| Layer | Production service |
|---|---|
| Public website | [https://ksmuhostel5.cc.cd](https://ksmuhostel5.cc.cd) |
| Frontend source | [GitHub repository](https://github.com/vishnu73437-hub/hostel-events-vk), `main` |
| Static hosting | GitHub Pages |
| Website API | `eventhub-web-api` — https://eventhub-web-api.ksmu.workers.dev |
| Account-auth service | `eventhub-vk` — private Worker; reachable through `eventhub-web-api` Service Binding only (workers.dev disabled 21 December 2026) |
| Auth service binding | `eventhub-web-api` → `AUTH` → `eventhub-vk` |
| Production database | Cloudflare D1 `eventhub-db` — `87928d1e-9bf6-49ee-9082-0631f9933333` |
| Restore rehearsal database | Separate D1 `DB_RESTORE_TEST` — `5edd6b2e-158b-4758-97df-b4ea06b76a44` |
| Private object storage | Backblaze B2 bucket `eventhub-private`, EU region `eu-central-003` |

Vercel is not the frontend host and is not part of the current OAuth request path. Cloudflare R2 is intentionally disabled.

## Current production state — 19 December 2026

- Four-role RBAC release merged to `main` via PR #18 (merge commit `a0fb01ae048bfee21282a327dadeae613533b6d6`).
- Cloudflare Web API Worker `eventhub-web-api` deployed at 100% traffic: version `dea8335e-4226-47bc-9eb0-4e00be277572`, deployment `f7296554-0890-4641-8f48-309a9b23d3a8`.
- Production D1 migration `0007_four_role_rbac.sql` applied after a successful isolated rehearsal. Post-migration `PRAGMA foreign_key_check` returned no violations; one active Super Admin and all three existing event records remain.
- Latest production encrypted backup `f9c5ce04-f76b-4a2d-bd85-7e50ba9b797f` passed isolated restore verification: 64 tables and 602 rows.
- GitHub Pages deployment and custom-domain verification passed in Actions run [#227](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520799). The build, deployment, and post-deploy production verification jobs all succeeded.
- Live Web API smoke tests passed in Actions run [#80](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520925): health, public event catalogue/CORS, Google and Telegram OAuth starts/callback relay, protected endpoint rejection, internal notification signature gate, private storage/backup authorization and storage preflight.
- Responsive Chromium and WebKit tests passed for the merged main commit in Actions run [#174](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520904). Worker syntax/contracts also passed in run [#397](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503521068).
- Production has one active published event (Christmas party, scheduled 3 January 2027 at 19:00) and two archived events. A controlled real Guest acceptance account completed email verification and an approved registration for the Christmas party; its server-generated pass and signed QR credential are present. This is a genuine test registration, not fabricated demo data. The test pass has not yet been physically scanned at the venue.

Deployment and automated smoke acceptance are complete for the mobile pass fix (Pages run #233). A real Guest account has completed email verification and an approved registration/pass journey; three email notifications are recorded as sent, but provider-level delivery receipts are not yet verified. Remaining acceptance includes ticket line-item issuance, Google/Telegram account linking, physical-device QR/offline reconciliation, complete Support Inbox workflows, and scheduled backup job evidence. Online payments remain disabled until a provider is configured and tested.
## Application capabilities

The production website and Worker source include the following account and event workflows:

- Public event catalogue, event detail pages, search/category filters, calendar links and announcements.
- Email/password account flows, email verification, password recovery, Google and Telegram OAuth routing.
- Guest profiles, registrations, registration status, cancellation, notification inbox and preferences.
- Event sessions and ticket types, capacity checks, waitlist handling, participant ticket ownership. Ticket transfers are disabled; existing transfer records are preserved.
- Admin event creation/editing/publishing/archival, role assignment, registration decisions, audit history and exports.
- Guest, Admin and volunteer workspaces with server-side permissions and server-verified QR/attendance APIs.
- Private B2 object storage with owner/event authorization and encrypted database backup/restore-test tooling.

Implementation and source-contract coverage does not mean every external integration has completed a real user journey. The exact acceptance boundaries are listed below.

## Production limitations and safety boundaries

- **No published events yet.** The current catalogue is empty because existing production events are archived. The administrator must create and publish accurate event information before participants can register.
- **Payments are not configured.** Do not imply that online payment or refunds are available.
- **OAuth:** the live Google and Telegram authorization starts, callback routing, PKCE and provider error checks pass. Real user consent, token exchange and account/session creation have not been completed as part of this release.
- **Auth source parity:** the deployed production `eventhub-vk/auth.js` module was fetched and SHA-256 compared with GitHub `cloudflare/auth.js`; the complete files match byte-for-byte. The Wrangler entrypoint is now also aligned to `auth.js`.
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


## Release history and current acceptance boundary

Older notes in this file describe earlier releases and are retained as historical context. The current verified release is the v47/v143 baseline above. See the production checkpoint and traceability ledger for the latest evidence, migrations, Support feature details and outstanding acceptance requirements.

EventHub is deployed, but not fully accepted against the master specification. Do not remove historical database records or claim full completion based only on deployment checks.


### Volunteer and offline scan release — 19 December 2026

The active Volunteer dashboard displays real account-owned event assignments rather than sample assignments/statistics. The QR scanner and attendance log use the live APIs. Volunteers, Admins and Super Admins have the QR scanner; Guests do not. An Admin can scan any active event. Volunteer shift pages and shift APIs were removed. Offline scan records are tagged with the capturing account ID; only that owner’s records are sent on reconnection or when the signed-in Volunteer opens their workspace. Ownerless/other-account records are retained locally and never sent; only server-accepted scan IDs are deleted. A queued scan is not attendance until Cloudflare confirms it.

Worker CI [#431](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50532239100), Pages [#256](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50532037776), and responsive browser [#196](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50532037833) all passed. Real authenticated Volunteer and physical-device offline/camera acceptance remains open because production currently has no Volunteer test identity and no synthetic check-in was created.


## Owner-approved Platform & Infrastructure Control Centre — 20 December 2026

The Primary Owner's approved infrastructure-control requirements cover GitHub/CI, GitHub Pages releases, Cloudflare Workers and D1, secret lifecycle, Cloudflare AI, backups/restore, monitoring and emergency operations. The full scope and safety/acceptance gates are in [the master handover, section 9](docs/MASTER_DECISION_HANDOVER_2026-12-20.md). These are approved requirements, not a claim that the controls are implemented. GitHub Pages remains the frontend host; Cloudflare Workers/D1 remain the backend; Cloudflare AI remains the only AI provider.
