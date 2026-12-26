# API and Integrations

## 1. Legacy VK Mini App API inventory

The inspected Worker currently exposes these routes:

| Method | Route | Current purpose |
|---|---|---|
| GET | `/api/health` | Public health response |
| POST | `/api/platform_status` | Platform/event operational status |
| POST | `/api/role` | Resolve VK user role and visible events |
| POST | `/api/admin` | Action-based admin operations |
| POST | `/api/event_details` | Event details and active notices |
| POST | `/api/register` | Submit event registration |
| POST | `/api/my_pass` | Retrieve approved pass |
| POST | `/api/guest` | Guest/pass lookup |
| POST | `/api/action` | Entry, food, proof and exit workflow actions |
| POST | `/api/checkpoints` | List permitted checkpoints |
| POST | `/api/checkpoint_scan` | Record checkpoint scan |
| POST | `/api/pass_download_prepare` | Prepare short-lived pass download |
| GET | `/pass-download/{token}` | Download pass using opaque token |
| GET | `/sw.js` | Offline shell service worker |
| GET | `/qr-decoder.js` | QR decoder fallback asset |
| GET | `/login` | Separate account login page |

These routes belong to the legacy VK Mini App Worker surface and rely on VK launch authentication. They remain separate from the standalone website account API below; do not assume the legacy routes accept website Bearer tokens or that website routes accept VK launch parameters.

## 2. Standalone website API (production)

The production static frontend is hosted on GitHub Pages at https://ksmuhostel5.cc.cd. It calls the Cloudflare Worker eventhub-web-api at https://api.ksmuhostel5.cc.cd. The web API uses a Cloudflare service binding to eventhub-vk for account authentication and a D1 binding to eventhub-db for website event/registration data.

Implemented route families include:

- **Public catalogue:** health, published events and public announcements.
- **Account:** /api/me, profile update, participant registrations, cancellation and approved pass retrieval.
- **Registration:** POST /api/register with event-specific form data, duplicate/capacity checks, pending/waitlisted state.
- **Administrator:** summary, events CRUD, publish/archive, registration decisions/pass revocation, scoped roles, public announcements, attendance, audit history and CSV exports.
- **Admin:** explicitly assigned event operations, registration listing and scoped CSV export. Volunteer operations remain event-scoped and limited to granted duties; there is no Organizer role or endpoint.
- **Volunteer:** assigned events, attendance listing and QR scan/checkpoint attendance recording.
- **Auth bridge:** email/password registration, verification, login, logout, recovery and Google/Telegram OAuth relay.

Protected website routes require a valid Bearer access token and enforce role/event scope server-side. Anonymous access to protected Guest, Volunteer, Admin and Super Admin routes is tested to fail closed. No Organizer role or route is part of the active API. Live GitHub Actions additionally verifies the public catalogue, CORS, OAuth start/callback relay and internal notification signature gate.

**Explicitly not part of the current production API:** payment processing/refunds, multi-session/ticket inventory/transfers, staff invitations, offline scan batch sync, media uploads, community discussions/polls, certificates, survey/feedback collection, push notifications and backup restore workflows. Do not represent these as working features.

## 3. Legacy VK admin action families

The Worker action handler includes event lifecycle, registration decisions, guest search/edit/profile, volunteer assignment, checkpoint/team management, notices, backup status/export, audit, Sheets queue/sync, announcements and administrator management. Keep a machine-readable API contract and test each action as it is refactored.

## 4. Target API domains

Proposed domains (route names are not final):
- Identity: registration, login, logout, session, verification, recovery, provider linking, MFA.
- Public catalogue: event list/detail, categories, search, calendar.
- Event management: CRUD, publish/archive, visibility and media.
- Sessions: list/detail, schedule and capacity.
- Registration: form schema, submit, status, cancellation and waitlist.
- Ticketing: ticket types, inventory, entitlement, transfer.
- Payments: create/confirm payment, provider webhook, reconciliation and refund.
- Passes: issue, display, revoke and verify.
- Attendance: station list, scan/check-in, manual lookup, offline batch sync and reports.
- Volunteers: invitation, assignment and permission checks.
- Communications: notices, announcements, notification preferences and delivery status.
- Community: threads, posts, replies, polls and moderation.
- Certificates: template, issue, download, verify and revoke.
- Feedback: survey, response and analytics.
- Analytics: scoped dashboards, reports and exports.
- Integrations: provider configuration, webhook registration and delivery logs.

## 5. API contract standards

- Use a consistent JSON envelope and stable machine-readable error codes.
- Validate input shape, length, enum, ownership, permissions and state transition.
- Use idempotency keys for payments, registration writes, ticket transfers and attendance sync.
- Use pagination and bounded result sizes for lists.
- Apply rate limits and anti-automation protection to public/auth-sensitive endpoints.
- Use UTC timestamps in storage and return explicit timezone/offset where display requires it.
- Do not return secret values, raw provider tokens, password hashes or private QR tokens in logs/errors.
- Version public contracts when breaking changes are unavoidable.
- Keep VK Mini App legacy routes working until a verified client migration is complete.

## 6. Integration catalogue

| Integration | Requirement | Status / caveat |
|---|---|---|
| VK Mini App | Preserve current launch auth and client | Existing |
| VK account sign-in | Link verified VK identity to one internal account | Not selected for standalone website; preserve legacy VK Mini App auth/identity data |
| Google sign-in | OIDC with verified identity and account linking | Production configuration/callback relay and verified-email linking code deployed; real consent round-trip pending |
| Telegram sign-in | OIDC through Cloudflare callback relay | Production start/relay configured and tested; real consent round-trip pending |
| Telegram notifications | Notification adapter, user consent and delivery status | Target; separate from Telegram login |
| Email | Verification, recovery, notifications and reminders | Maileroo-backed auth bridge exists; real inbox delivery and broader event notifications need verification |
| Google Sheets | Continue existing outbox synchronization | Existing; preserve queue semantics |
| Calendar | Export/add event schedules where provider APIs permit | Target |
| Payments | Provider adapters, verified webhooks, idempotency/refunds | Provider not selected |
| Media/storage | Secure upload, optimization, access control and lifecycle | Target |
| Webhooks | Signed outbound events, retries and delivery logs | Target |
| CSV/Excel/PDF | Scoped exports | Partial/current CSV paths; broaden target |

## 7. Provider and configuration policy

- Keep credentials in Cloudflare secret bindings or the chosen secure provider vault. GitHub Pages is static: never place provider secrets in frontend assets.
- Never commit secrets, paste them into chat or expose them to the browser.
- Use distinct provider applications and secrets for preview/beta/production.
- Maintain allowlisted GitHub Pages origins and Cloudflare OAuth callback URLs; no wildcard callbacks.
- Verify webhook signatures and replay protection.
- Use a provider adapter interface so a vendor change does not change registration/payment business rules.
- Confirm regional availability, supported currencies, fees, refunds and compliance before selecting a payment gateway.

## 8. Open decisions before remaining API implementation

1. Real Google/Telegram consent and sign-in testing; session inventory/revocation and MFA design.
2. Legacy VK Mini App account continuity and whether a separate website VK OAuth provider is needed.
3. Payment provider(s), supported currencies, fees, refunds and in-person reconciliation process.
4. Verified email sender identity and end-to-end delivery/retry behavior.
5. Media storage provider, upload limits and retention policy.
6. Push/Telegram notification strategy, consent and browser support.
7. Calendar integrations and expected one-way/two-way behavior.
8. Migration numbering, backup/restore rehearsal and data-retention policy.


## 9. Current production Support and attachment APIs — 19 December 2026

The website Web API Worker `eventhub-web-api` v47 exposes the dedicated Support channel. All endpoints are under the existing Bearer-session authentication model; authorization is enforced in the Worker, not by frontend hiding.

### Guest
- `GET/POST /api/me/support` — list or create account-owned support requests.
- `GET /api/me/support/:threadId` — retrieve the owner’s thread, public messages and non-internal attachments.
- `POST /api/me/support/:threadId/reply` and `POST /api/me/support/:threadId/rating` — reply and submit a single satisfaction rating.
- `POST /api/me/support/:threadId/attachments` and `GET /api/me/support/:threadId/attachments/:attachmentId` — upload or download files for the owner’s thread. Guest attachments are never marked internal.

### Admin / Super Admin
- `GET /api/admin/support`, `GET /api/admin/support/:threadId` — queue and full detail, including private notes and internal-only attachments.
- `POST /api/admin/support/:threadId/assign`, `POST /api/admin/support/:threadId/reply`, `PATCH /api/admin/support/:threadId/status` — assignment, public reply/internal note, status and priority.
- `GET/PATCH /api/admin/support/settings` — read/update SLA targets, timezone, weekday hours and closure dates; PATCH is Super Admin only.
- `POST /api/admin/support/:threadId/attachments` and `GET /api/admin/support/:threadId/attachments/:attachmentId` — role-gated upload/download; Admin may choose internal-only visibility.

### Maileroo and private storage
Support notifications use the separate `eventhub_support_email_deliveries` outbox and a signed HMAC internal call to Auth Worker `eventhub-vk` v143 at `/auth/internal/notify` with notification type `support_notification`. Maileroo is the existing delivery provider; no actual Support email was sent in implementation and provider receipts/DNS are unverified. Inbound email ingestion and Telegram bot support are not connected.

Attachments are uploaded to the existing private B2 bucket with short-lived signed PUT/GET URLs generated server-side. The API never returns a public object URL. Allowed types: PDF, JPEG, PNG, WebP and UTF-8 text/plain; 10 MB maximum each, 20 per thread. The Worker validates byte signatures, records SHA-256 metadata, streams downloads as octet-stream and sends `Content-Disposition: attachment`, `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`. Antivirus scanning is not configured; files are recorded as `not_scanned`. Do not represent the upload path as malware-scanned.

Automated Worker contract tests cover attachment schema, ownership, internal-only filtering, type/size policy and frontend multipart/download wiring. Live smoke #98 verifies unauthenticated upload/download calls are rejected after Worker v47 deployment. There are zero production Support threads, attachments and queued Support emails, so authenticated end-to-end upload/download and provider delivery remain open acceptance tests.


## Volunteer offline check-in client lifecycle — 19 December 2026

The Web API continues to accept a batch at `POST /api/volunteer/scan/sync`; the client now scopes its local IndexedDB queue by the signed-in account. Each newly captured offline record is tagged with the local account ID, but the ID is never sent as proof of identity. After reconnect or opening the signed-in Volunteer workspace, the client selects only records belonging to the current account and submits the scan token/checkpoint/timestamp fields. The Worker still authenticates the session, checks the Volunteer’s event role, pass status, checkpoint and duplicate rule.

Legacy offline records without an owner and records for other accounts are retained on the device and are not uploaded under the current Volunteer. The client deletes only accepted clientScanIds returned by the API, within one IndexedDB read/write transaction after the response. Any rejected or unconfirmed record remains pending. Offline capture itself is not attendance and does not create a D1 attendance row before server verification.

Automated evidence: Worker CI #431, Pages #256 and responsive browser #196 passed. No live production Volunteer check-in was created. Physical offline/online scan round-trip and camera behaviour still require authorized venue devices and a real Volunteer role.
