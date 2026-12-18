# API and Integrations

## 1. Current API inventory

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

Current event APIs rely on VK launch authentication. New public-site account sessions require a deliberate compatibility/authentication design; do not assume the current API accepts account cookies.

## 2. Current admin action families

The Worker action handler includes event lifecycle, registration decisions, guest search/edit/profile, volunteer assignment, checkpoint/team management, notices, backup status/export, audit, Sheets queue/sync, announcements and administrator management. Keep a machine-readable API contract and test each action as it is refactored.

## 3. Target API domains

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

## 4. API contract standards

- Use a consistent JSON envelope and stable machine-readable error codes.
- Validate input shape, length, enum, ownership, permissions and state transition.
- Use idempotency keys for payments, registration writes, ticket transfers and attendance sync.
- Use pagination and bounded result sizes for lists.
- Apply rate limits and anti-automation protection to public/auth-sensitive endpoints.
- Use UTC timestamps in storage and return explicit timezone/offset where display requires it.
- Do not return secret values, raw provider tokens, password hashes or private QR tokens in logs/errors.
- Version public contracts when breaking changes are unavoidable.
- Keep VK Mini App legacy routes working until a verified client migration is complete.

## 5. Integration catalogue

| Integration | Requirement | Status / caveat |
|---|---|---|
| VK Mini App | Preserve current launch auth and client | Existing |
| VK account sign-in | Link verified VK identity to one internal account | Decision/implementation required; not established by current OAuth setup |
| Google sign-in | OIDC with verified identity and explicit linking | Partial setup; test provider callbacks |
| Telegram notifications | Notification adapter, user consent and delivery status | Target; distinct from Telegram OIDC |
| Email | Verification, recovery, notifications and reminders | Mail provider scaffold exists on staging; delivery must be verified |
| Google Sheets | Continue existing outbox synchronization | Existing; preserve queue semantics |
| Calendar | Export/add event schedules where provider APIs permit | Target |
| Payments | Provider adapters, verified webhooks, idempotency/refunds | Provider not selected |
| Media/storage | Secure upload, optimization, access control and lifecycle | Target |
| Webhooks | Signed outbound events, retries and delivery logs | Target |
| CSV/Excel/PDF | Scoped exports | Partial/current CSV paths; broaden target |

## 6. Provider and configuration policy

- Keep credentials in Cloudflare secret bindings or the chosen secure provider vault. GitHub Pages is static: never place provider secrets in frontend assets.
- Never commit secrets, paste them into chat or expose them to the browser.
- Use distinct provider applications and secrets for preview/beta/production.
- Maintain allowlisted GitHub Pages origins and Cloudflare OAuth callback URLs; no wildcard callbacks.
- Verify webhook signatures and replay protection.
- Use a provider adapter interface so a vendor change does not change registration/payment business rules.
- Confirm regional availability, supported currencies, fees, refunds and compliance before selecting a payment gateway.

## 7. Required decisions before API implementation

1. GitHub Pages publishing, canonical custom domain, and Cloudflare Worker API origin/CORS/session contract.
2. Authoritative auth provider matrix (Google/email/VK vs current Google/Telegram OIDC scaffold).
3. Internal account-to-VK identity linking and legacy session strategy.
4. Payment provider(s), supported currencies and in-person reconciliation process.
5. Email provider and verified sending domain.
6. Media storage provider, upload limits and retention policy.
7. Push notification strategy and browser support.
8. Calendar providers and expected one-way/two-way behavior.
