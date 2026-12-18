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
- The redesigned public frontend currently renders a hard-coded sample event catalogue and demo workspaces. It has no production EventHub API client; its only network calls are to the preview Telegram OIDC endpoints.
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
