# KSMU EventHub — Production website

EventHub is the public event-registration platform for KSMU Hostel 5. The frontend source and production hosting are GitHub and GitHub Pages. Backend services, account authentication and persistence run on Cloudflare Workers and D1.

## Current audit checkpoint — 19 December 2026

The latest evidence-based full reconciliation is recorded in [docs/PRODUCTION_IMPLEMENTATION_CHECKPOINT_2026-12-19.md](docs/PRODUCTION_IMPLEMENTATION_CHECKPOINT_2026-12-19.md) and [docs/MASTER_REQUIREMENTS_TRACEABILITY_2026-12-19.md](docs/MASTER_REQUIREMENTS_TRACEABILITY_2026-12-19.md). The fixed architecture remains GitHub Pages + Cloudflare Workers/D1 + private Backblaze B2. The latest GitHub Pages release is run [#244](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525846874). The Cloudflare Web API is Worker version 42 at 100% traffic; the Auth Worker remains version 142. EventHub is live, but the latest reconciliation explicitly records unresolved acceptance gaps; do not treat deployment as full product completion. The canonical roles remain **Super Admin, Admin, Volunteer and Guest**; Organizer is not an active role.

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
- Event sessions and ticket types, capacity checks, waitlist handling, participant ticket ownership and transfers.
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


## Latest reconciliation release

- Main branch HEAD: `efbbd0ac3a6d5e24ae76df5e57b86034eb10b978`.
- GitHub Pages deployment: [run #244](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525846874) succeeded.
- Cloudflare Web API `eventhub-web-api`: v42, deployment `a2b268f9-645c-41f8-b035-73ec78e9a9d5`, 100% traffic. Auth Worker `eventhub-vk` v142 unchanged.
- Category validation is server-side and covered by Worker CI [run #399](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50525407959).
- This is not a full acceptance declaration. See the traceability ledger and checkpoint for the missing Support Inbox, event approval workflow, ticket line-items, role journeys, scheduled-backup proof, physical QR/PWA testing and other remaining gates.
