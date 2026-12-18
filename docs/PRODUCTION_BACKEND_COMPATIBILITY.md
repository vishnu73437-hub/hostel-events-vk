# Production backend compatibility audit

Date: 2026-12-18
Target runtime: Cloudflare Worker `eventhub-vk`, D1 `eventhub-db`
Frontend branch: `redesign/hostel5-public-platform-preview`

## Verified from repository source

The current production Worker contract is a VK Mini App API, not a general-purpose website API.

- `/api/health` is a public GET route.
- `/api/platform_status`, `/api/role`, `/api/admin`, `/api/event_details`, `/api/register`, `/api/my_pass`, `/api/guest`, `/api/action`, `/api/checkpoints`, and `/api/checkpoint_scan` are POST routes.
- All business routes authenticate using the `X-VK-Launch-Params` header and verify VK signature, application ID, timestamp and `VK_APP_SECRET`.
- Registration writes are keyed to the authenticated VK user ID. Admin and volunteer authorization are also based on VK IDs and existing D1 role/assignment records.
- The redesigned frontend contains API client calls targeting the separate `eventhub-web-api` Worker and authentication routes. The public catalogue endpoint has returned an empty active-event list in live smoke testing; the role workspaces and registration flows are not yet verified end-to-end. The Vercel-specific serverless auth proxy files in `api/` do not execute on GitHub Pages.
- The Telegram OIDC preview creates a separate Telegram identity session. The production Worker does not consume that cookie and no verified Telegram-to-existing-VK-account linking contract is present.
- The existing Worker does not expose a public event catalogue endpoint. Its event detail and role routes require VK launch authentication.

## Release-blocking compatibility gap

A standalone public website cannot safely call protected production endpoints merely by forwarding a Telegram session cookie. Doing so would bypass the current identity model or fail authentication. A Telegram user ID must never be treated as a VK user ID, and a frontend-selected role must never grant authorization.

The existing API also does not currently implement the full target product surface described in `FRONTEND_PAGE_SPECIFICATION.md` (for example public catalogue, account identity, ticket inventory/payments, account linking, and several participant/community workflows).

## Safe implementation order

1. Preserve the current production Worker, D1 data, VK Mini App authentication and all legacy routes.
2. Add a read-only public catalogue contract to a reviewed Worker change. Return only active/public event fields; do not expose registration records, volunteer assignments, private notices, registration form responses, sheet URLs or admin metadata.
3. Build a frontend API adapter and replace sample event data only after that contract is available in an isolated integration environment.
4. Decide and implement a verified identity-linking/session strategy before any account-based registration or private workspace is enabled. Require explicit proof of control of both identities; never auto-link by matching email or username.
5. Map each workspace operation to existing server-side authorization and data semantics. Any unsupported workflow remains disabled rather than simulated as a successful production action.
6. Implement missing product capabilities as separately reviewed backend slices and additive migrations. Test migrations on an isolated copy; never run destructive experiments against production D1.
7. Run contract, browser, accessibility, mobile, security and regression tests, including the legacy VK Mini App and QR scanner, before production release.

## Explicit non-goals for this branch

- No production Worker deployment or settings/secret changes.
- No production D1 writes, migrations, data seeding, test registrations, payments or attendance scans.
- No production OAuth identity mapping without a reviewed linking flow.
- No claim that sample workspace interactions are real backend operations.

## Acceptance gates

- Public catalogue is backed by the production data model and returns only approved public fields.
- Authenticated sessions are accepted only after server-side verification and mapped to an internal identity.
- Role and resource permissions are checked on every backend request.
- All registration, payment, pass, attendance and admin writes are idempotent where required and audited.
- No UI reports success for an operation that was not committed by the backend.
- Existing production records and the legacy VK Mini App remain compatible.
- Every page has loading, empty, error, unauthorized and offline states; EN/RU and mobile checks pass.
- A release candidate is tested end-to-end before any production deployment.


## Live production deployment verification — 2026-12-18

A read-only inspection of the deployed Cloudflare Worker and D1 database found that the live Worker bundle is newer and materially different from the repository's `cloudflare/worker.js`:

- The live bundle imports a separate account-auth module and login page.
- Live account endpoints include Google and Telegram OIDC, email/password registration, email verification, OTP, password recovery, logout and session introspection under `/auth/*`.
- Mail delivery is implemented through Maileroo using the Worker's `MAILEROO_API_KEY` and `AUTH_EMAIL_FROM` secret bindings.
- D1 already contains `accounts`, `account_identities`, `account_sessions`, OAuth state/pending tables, challenge/rate-limit tables and Telegram email-verification challenges.
- Existing legacy event operations remain protected by VK launch authentication.
- The deployed Worker does **not** currently register `GET /api/public/events`. The redesigned frontend's catalogue proxy therefore cannot be treated as live until that route is added to the deployed Worker.
- The live Worker source is a multi-module bundle and is not equivalent to the smaller Worker source in this repository. Deploying the repository's Worker entrypoint as-is would risk replacing the deployed auth, Maileroo and operational code.

The redesigned branch now routes its email/password registration, email verification, login and password recovery UI to the existing `/auth/*` endpoints. Google and Telegram buttons start the deployed OIDC routes; Telegram's pending-email verification is also connected. These frontend changes have passed branch validation, but GitHub Pages publishing is not yet configured by the current workflow and the flows have not been exercised end-to-end from the canonical GitHub Pages domain.

## Updated release blockers

1. Reconcile and bring the full live multi-module Worker source under version control before any Worker deployment. Do not deploy the repository's older `cloudflare/worker.js` over the live bundle.
2. Add and test the public event catalogue route in the live Worker using a strict public-field projection. The current live Worker returns no route for `/api/public/events`.
3. Configure and verify the exact production and preview origins for the account-auth POST endpoints. The live `APP_ORIGINS` list must include the final production origin before browser sign-in is enabled there.
4. Implement and test Google and Telegram callbacks, including Telegram's pending-email verification, on Cloudflare Workers with the GitHub Pages origin and session model. Do not rely on Vercel serverless routes or infer success from syntax/CI alone.
5. Keep account login separate from role authorization until the account session is securely mapped to the existing event roles and every private API enforces that mapping.
6. Implement and verify account-backed event registration, participant passes, organizer/admin actions, volunteer assignments and attendance. Existing VK-only endpoints do not automatically accept an account cookie.
7. Configure a GitHub Pages preview/release workflow and run full browser/mobile tests against its actual origin before assigning the production custom domain.

No production Worker code, D1 data, secrets, or custom-domain routing was changed during this audit.


## GitHub frontend release wiring — 2026-12-18

The redesign branch now contains a GitHub Actions Pages workflow that builds the static frontend on pull requests and deploys only from `main`. It uploads the built `_site` artifact with the official Pages actions; it does not deploy previews or production from the redesign branch. A successful Pages deployment and the repository's Pages/custom-domain settings still need to be verified after the release branch is merged.

A fresh read-only inspection of the deployed `eventhub-vk` Worker found that its OIDC module still hardcodes:

- OAuth callback base: `https://eventhub-russia-preview.vercel.app/auth/oauth`
- Post-login redirect: `https://eventhub-russia-preview.vercel.app/`
- Login/error redirect: `https://eventhub-russia-preview.vercel.app/login`

The live `APP_ORIGINS` binding currently lists `https://preview.ksmuhost5.cc.cd`, `https://eventhub-staging-vishnu73437-hub.vercel.app`, and `https://eventhub-russia-preview.vercel.app`; it does not list a verified GitHub Pages origin. The deployed web API also has a hardcoded Vercel auth origin in its repository source. These are active production integration blockers, not just stale documentation references.

The OAuth provider redirect URIs, callback return/session exchange, and the final GitHub Pages origin must be reconciled together. Do not merely replace the redirect string: the current OIDC callback sets a host-only HttpOnly cookie on the Worker domain, while the static frontend's old session-restoration path calls a Vercel-only `/api/account-auth` route. A production-safe cross-origin session handoff is required before Google or Telegram login can be called complete.

The redesign frontend still contains explicit sample/demo copy and preview-only actions. The live public catalogue and account-backed workflows must be tested from the actual GitHub Pages origin before release. No production Worker code, bindings, secrets, OAuth provider configuration, D1 data or custom-domain routing was changed by this audit.


## Production release implementation — 2026-12-18

The following work has since been implemented:

- GitHub Pages build/deploy workflow is configured to publish only from `main`; pull requests build and validate without touching production.
- The repository contains a `CNAME` for `ksmuhostel5.cc.cd`. A GitHub Actions DNS preflight observed the apex A records resolving to GitHub Pages addresses `185.199.108.153`, `185.199.110.153`, `185.199.111.153`, and `185.199.109.153`.
- The live `eventhub-web-api` Worker is deployed at version 10. It includes atomic registration/capacity decisions, authenticated profile updates, participant cancellation, and signed Maileroo notification dispatch.
- The live D1 database now has two additive tables: `account_oauth_handoffs` (short-lived, hashed, single-use OIDC handoff codes) and `eventhub_web_email_notifications` (idempotent delivery tracking). No existing rows were deleted or overwritten.
- The redesigned frontend now routes Google/Telegram sign-in to the Cloudflare OIDC start endpoints and exchanges a one-time handoff through the web API. Registration is account-gated, schema-driven, and returns to the selected event after sign-in. Participant profiles can update name and phone; changing phone clears its verified timestamp.
- Reusable responsive HTML Maileroo templates now cover email verification/password recovery and event lifecycle notifications. The web API sends signed internal notification requests to the auth Worker and tracks delivery state. Reminder processing is implemented as an hourly scheduled handler.

### Staged but not yet deployed

Cloudflare `eventhub-vk` version 133 has been uploaded with the GitHub Pages OAuth return flow, one-time handoff exchange, HTML email templates, signed internal notification endpoint, and the shared internal notification secret. It is intentionally not deployed yet: the GitHub Pages frontend must be live first so successful Google/Telegram sign-in does not redirect users to an unfinished site.

### Current verification limits

- GitHub Pages artifact build, Worker syntax/contract tests and preview validation have passed on the release branch.
- Responsive Chromium/WebKit browser tests are running against the built static artifact.
- The production D1 database currently contains no active public events and no web registrations. End-to-end registration cannot be exercised without a real published event; no synthetic event or registration was inserted.
- Real Google/Telegram consent and real Maileroo delivery still require a production-origin test after version 133 is deployed. The existing provider callback URI remains the previously registered Vercel callback relay; the frontend itself is GitHub Pages. Updating provider callback URIs requires the Google/Telegram provider consoles.
- Payment checkout is not configured. Paid-event collection must remain disabled until a payment provider and settlement workflow are explicitly configured.
