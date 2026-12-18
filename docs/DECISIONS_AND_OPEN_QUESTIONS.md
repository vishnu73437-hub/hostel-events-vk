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
| Participant providers | Google, email/password and VK requested, linked to one account |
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
**Confirmed by owner:** GitHub is the frontend source/hosting platform; Cloudflare Workers are the backend/API platform. Vercel is not the production frontend host.

**Observed:** the repository contains the static frontend and a GitHub Actions workflow that validates/builds `_site`. The current workflow does not yet publish to GitHub Pages. GitHub Pages cannot execute the Node.js handlers under `api/` or Vercel rewrites.

**Remaining:** configure/verify GitHub Pages publishing, the canonical custom domain and DNS; move all required server-side auth callbacks/session handling to Cloudflare Workers; document the browser-to-Worker CORS and session contract.

### D02 — OAuth provider matrix
**Product request:** Google, email/password and VK sign-in; Telegram notifications.

**Observed:** staging auth setup documents disagree. One PR body mentions Google/Yandex/VK UI; another setup describes Google/Telegram OIDC. Telegram login is not equivalent to Telegram notification delivery.

**Decision needed:** approve exact identity providers, callback domains and provider account ownership. VK identity linking must preserve existing VK user IDs and must never merge accounts solely by matching email.

### D03 — Auth branch readiness
**Observed:** PR #6 is a draft with an account-auth scaffold and additive D1 migrations. PR description identifies incomplete Turnstile verification, provider callbacks/identity linking, TOTP flows, abuse controls and E2E security tests.

**Decision needed:** define remaining security work and approve provider configuration before enabling real account signup/login. Do not treat a rendered provider button as a working provider.

### D04 — Migration numbering and live schema
**Observed:** two migrations use the `0002_` prefix; complete production DDL is not represented by the checked-in migration set.

**Decision needed:** introspect actual production D1, reconcile migration sequence and decide a durable migration runner. No production migration before backup/rehearsal/approval.

### D05 — Payments
**Product request:** online and in-person payment with refunds.

**Decision needed:** provider(s), target currencies, regional availability, settlement model, fees, refund capabilities and finance owner. Keep payment integration uncommitted until this is validated.

### D06 — Email delivery
**Observed:** staging auth documentation and PR descriptions have changed provider references across branches. Confirm which adapter/provider is actually in the candidate branch, verified sending domain and preview/production credentials.

**Decision needed:** select one email provider and sender domain; use test-only credentials in preview.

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

- Do not expose unconfirmed OAuth providers.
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
