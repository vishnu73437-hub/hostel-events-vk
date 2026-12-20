> **Historical discovery register — superseded for current scope.** The owner finalized a separate 30-decision baseline on 20 December 2026 in [MASTER_DECISION_HANDOVER_2026-12-20.md](MASTER_DECISION_HANDOVER_2026-12-20.md). Use that handover as the authority for current roles, permissions, product scope, architecture and operations. This older register records earlier discovery choices (including legacy role names and features later narrowed or excluded); retain it as history, but do not use conflicting entries as current implementation requirements.

# Decisions Register and Open Questions

## 1. Confirmed product decisions

This register consolidates the requirements confirmed during discovery. It is the product baseline unless the owner explicitly changes a decision.

| Area | Confirmed decision |
|---|---|
| Product | One unified public event website with role-aware workspaces |
| Brand | KSMU Hostel 5 — Events & Community / Общежитие № 5 КГМУ — События и сообщество |
| Languages | Browser auto-detection, EN fallback, manual EN/RU switch |
| Visual direction | Premium Adaptive Liquid Glass, consistent across all pages |
| Layout | Mobile-first, responsive |
| Public discovery | Homepage, featured events, upcoming events, calendar, categories, search |
| Authentication | One common login/signup entry; no client-selected role |
| Participant registration | Account-based; public browsing does not require login |
| Participant providers | Email/password, Google OIDC and Telegram OIDC for the standalone website; legacy VK Mini App identity remains separate |
| Verification | Email verification; optional phone verification configurable by admin |
| Volunteer onboarding | Admin email invitation |
| Roles | Super Admin, customizable admin permissions, event manager, volunteer manager, organizer, volunteer, participant |
| Registration approval | Configurable per event: automatic or manual |
| QR issuance | Only after approval and required payment conditions |
| Scanner | Camera, manual entry and offline capture/sync |
| Volunteer scope | Event-specific assignment and granular permissions |
| Check-in | Configurable instant or confirm-before-recording |
| Entrances | Multiple stations with assigned volunteers and station-wise reporting |
| Capacity | Configurable close, waitlist or over-capacity policy |
| Forms | Standard fields plus event-specific form builder |
| Categories | Defaults plus admin-managed custom categories |
| Sessions | Multiple sessions; admin configures multi-session selection |
| Ticketing | Custom ticket types and configurable transfers |
| Payments | Free, online and in-person; per-event policy |
| Refunds | Per-event no-refund, manual or automatic policy; full/partial where provider supports |
| Communications | Email and in-site notifications; configurable reminders |
| Announcements | Public, event-specific and targeted messages |
| Community | Discussion, Q&A, reactions and polls with moderation |
| Certificates | Participation/winner/volunteer, bilingual templates and public verification |
| Feedback | Post-event surveys and ratings; anonymous or identified |
| Analytics | Live dashboards, filters and scoped exports |
| Search | Universal search with access control |
| PWA | Installable experience and selected offline capabilities |
| VK | Existing VK Mini App must remain operational and share core data |
| Data | Preserve all existing data; archive outdated events, do not delete |
| Deployment | Preview/beta first; explicit approval before production |

## 2. Repository facts requiring technical resolution

### D01 — Canonical public frontend and hosting
**Confirmed by owner:** GitHub is the frontend source and production hosting platform; Cloudflare Workers are the backend/API and OAuth relay platform. Vercel is not part of the production architecture.

**Verified in production:** GitHub Actions builds the static _site artifact, publishes it to GitHub Pages, and verifies the custom domain https://ksmuhostel5.cc.cd. The public site calls https://eventhub-web-api.ksmu.workers.dev; the web API forwards account-auth/OAuth operations to eventhub-vk through its Cloudflare service binding. CORS and protected-route behavior are covered by live-check workflows.

**Remaining:** preserve this architecture in all future documentation and workflows; keep OAuth secrets and server-side logic exclusively in Cloudflare. Do not introduce Vercel as a production frontend host.

### D02 — OAuth provider matrix
**Decision recorded:** standalone website account sign-in uses email/password, Google OIDC and Telegram OIDC. Telegram login is distinct from the optional Telegram notification adapter. The legacy VK Mini App continues using its existing VK launch-auth flow; no website VK OAuth provider is currently selected.

**Verified in production:** Google and Telegram OAuth starts, authorization URL parameters, provider-page reachability and Cloudflare callback relay pass the live workflow. Google account linking to an existing active account requires both a verified Google email and an already verified EventHub account email. Inactive/unverified accounts fail closed.

**Remaining:** perform a real Google and Telegram consent/sign-in round-trip with owner-controlled accounts; review the verified-email account-linking policy; preserve legacy VK IDs and records without implicitly equating them to Google or Telegram subjects.

### D03 — Auth branch readiness
**Implemented:** email/password registration, email verification challenge, password login, logout, password recovery, account sessions and role-scoped authorization are wired to Cloudflare. Google/Telegram OAuth start and callback relay are configured; Google verified-email account linking is deployed. Automated contract and live anonymous-access tests pass.

**Remaining:** real provider-consent testing, full end-to-end email delivery verification, session inventory/revocation UI, MFA lifecycle, Turnstile/human verification, and broader replay/abuse/security review. Do not treat successful OAuth redirect tests as proof that a real user has signed in.

### D04 — Migration numbering and live schema
**Observed:** two migrations use the 0002_ prefix; the checked-in migration set is not a complete representation of production D1.

**Verified:** the live eventhub-db schema and key application tables were inspected read-only. No production data was modified during this inspection.

**Remaining:** reconcile the migration sequence, create a reproducible migration runner, take and validate a backup, and rehearse all schema changes against an isolated copy before any production migration.

### D05 — Payments
**Product request:** online and in-person payment with refunds.

**Decision needed:** provider(s), target currencies, regional availability, settlement model, fees, refund capabilities and finance owner. Keep payment integration uncommitted until this is validated.

### D06 — Email delivery
**Observed:** the active auth bridge includes a Maileroo-backed account-auth/notification integration and the internal notification route rejects unsigned requests. Automated checks validate the bridge's empty-input/error behavior and internal signature gate.

**Remaining:** verify actual message delivery to owner-controlled test inboxes, confirm the verified sender domain and production sender identity, and test delivery failures/retries before enabling broader event notification workflows.

### D07 — Media storage
**Decision needed:** choose Cloudflare R2, another object store or existing provider after checking account availability, access-control needs, video requirements, upload limits and cost.

### D08 — Notification channels
**Decision needed:** confirm whether browser push is required for launch or can follow after email/in-site notifications. Define Telegram bot opt-in and identity verification.

### D09 — Community moderation
**Decision needed:** moderation roles, report response expectations, retention, prohibited content policy and whether discussions are enabled for all events or event-configurable.

### D10 — Certificates and privacy
**Decision needed:** which certificate fields are public on verification pages; who can issue/revoke; signing/verification approach and template approval.

### D11 — Data retention and deletion
**Decision needed:** retention periods for accounts, registrations, payments, attendance, community content, audit logs, backups and exports; applicable institutional/legal policy owner.

### D12 — Canonical event/session timezone
**Decision needed:** confirm default timezone for event creation/display and whether organizers can select a venue timezone. Store timestamps consistently in UTC and display with explicit timezone context.

## 3. Safe defaults while decisions are pending

- Do not expose unconfirmed OAuth providers; the current website provider set is email/password, Google OIDC and Telegram OIDC.
- Do not choose or activate a payment provider.
- Do not apply unverified migrations to production.
- Do not publish private or invitation-only event data.
- Do not issue QR credentials for pending/unpaid registrations when payment is required.
- Do not mark offline scans as completed attendance.
- Do not merge legacy VK accounts based only on email.
- Do not enable community/public certificate fields until moderation/privacy decisions are approved.
- Do not deploy to production without explicit approval.

## 4. Decision workflow

For each open decision, record:
- Owner and decision date.
- Selected option and rejected alternatives.
- Security/data implications.
- Affected docs, code and migrations.
- Test evidence required.
- Whether the decision can be changed later without data migration.

Product requirements may be refined as implementation discovers technical constraints, but changes must be recorded here and reflected in the requirements, architecture and acceptance tests.
