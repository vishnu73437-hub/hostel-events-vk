# Implementation Roadmap

This roadmap organizes the approved target scope into deliverable phases. It is not a promise that every external provider or feature is already available. Dependencies and acceptance evidence must be updated as implementation progresses.

## Phase 0 — Discovery and product baseline
**Deliverables**
- Requirements and architecture documents approved.
- Current production Worker and D1 schema inventoried.
- GitHub Pages publishing/custom domain and Cloudflare Worker API routing confirmed.
- Existing branches and open draft PRs reconciled.
- Provider matrix and migration sequence decisions resolved.

**Exit criteria:** no unknown production data boundary; no deployment ambiguity; baseline tests recorded.

## Phase 1 — Foundation and design system
**Deliverables**
- Canonical GitHub Pages frontend entry point and automated Pages publishing workflow.
- Shared Premium Adaptive Liquid Glass design tokens/components.
- EN/RU localization framework and language switcher.
- Responsive layout, accessibility foundations and theme controls.
- API client, error handling, telemetry and feature flags.

**Exit criteria:** public shell, auth shell and role shells share the same design system; keyboard/mobile checks pass.

## Phase 2 — Identity and access control
**Deliverables**
- Unified account model and explicit VK identity-linking plan.
- Email verification/recovery and selected social sign-in providers.
- Session management, MFA and anti-abuse hardening.
- Role/permission administration and volunteer invitations.

**Exit criteria:** security review passes; no self-elevation; legacy VK Mini App remains functional.

## Phase 3 — Public discovery and event management
**Deliverables**
- Homepage, featured/upcoming events, calendar, search and filters.
- Event detail, visibility/access rules, categories and media galleries.
- Admin event/category/media management.
- English/Russian event content.

**Exit criteria:** visitor can discover public events; private/unlisted data remains protected.

## Phase 4 — Sessions, registration and ticketing
**Deliverables**
- Multi-session event model and per-event multi-session selection rules.
- Registration form builder, approval, capacity and waitlist.
- Custom ticket types and eligibility.
- Ticket transfer policies and participant dashboard.

**Exit criteria:** concurrency-safe registration and capacity; status transitions audited.

## Phase 5 — Payments and refunds
**Deliverables**
- Select and integrate payment provider(s).
- In-person payment verification.
- Webhook validation, idempotency and reconciliation.
- Per-event refund policy and partial/full refund handling.

**Exit criteria:** sandbox payment/refund flows pass; pass issuance correctly depends on payment state.

## Phase 6 — QR, stations and volunteer operations
**Deliverables**
- Secure QR credential lifecycle.
- Multi-entrance stations and station-wise assignments/reports.
- Volunteer scanner dashboard and manual fallback.
- Offline queue, sync reconciliation and duplicate prevention.
- Legacy checkpoint workflow compatibility.

**Exit criteria:** multi-device check-in tests pass; no duplicate attendance; offline state is never misrepresented.

## Phase 7 — Communications and community
**Deliverables**
- Email/in-site notification service and preferences.
- Event reminders and delivery history.
- Public/event/targeted announcements.
- Discussion, Q&A, polls and moderation.
- Telegram notification adapter if configured and consented.

**Exit criteria:** audience permissions, opt-in and delivery retries pass.

## Phase 8 — Certificates, feedback and analytics
**Deliverables**
- Certificate templates, bulk issuance and public verification.
- Surveys, anonymous/identified feedback and controls.
- Analytics dashboards and scoped exports.
- Organizer and volunteer activity reports.

**Exit criteria:** verification privacy and report permission boundaries pass.

## Phase 9 — PWA, integrations and operations
**Deliverables**
- PWA installation and selected offline capabilities.
- Push notification support where available.
- Calendar, webhooks and integration management.
- Automated encrypted backups, restore rehearsal and operational dashboards.
- Data export/deletion request workflows.

**Exit criteria:** recovery and operational runbooks tested; integrations are environment-isolated.

## Phase 10 — Beta and public launch
**Deliverables**
- Internal acceptance and security testing.
- Limited public beta.
- Defect resolution and final owner review.
- Controlled full public launch with rollback protection.

**Exit criteria:** all production release gates in [Testing and Release](TESTING_AND_RELEASE.md) pass and the owner explicitly approves deployment.

## Cross-phase dependencies and risks

| Risk | Mitigation |
|---|---|
| Existing VK users and new accounts diverge | Design identity linking before enabling public account registration |
| Existing Worker root and static frontend differ | Choose one canonical public frontend and preserve VK Mini App route |
| Auth migrations are incomplete/ambiguous | Reconcile duplicate `0002_` numbering and test against a production-schema copy |
| Large feature scope creates unsafe big-bang release | Deliver in phases behind feature flags |
| Payment provider unavailable in target region/currency | Validate providers before committing to integration |
| Offline check-in creates false attendance | Server verification is authoritative; local captures remain pending |
| Transparent glass reduces contrast | Contrast-tested tokens and solid high-contrast fallbacks |
| D1 restore rewinds entire database | Isolated restore rehearsal and documented recovery point/objectives |
| Existing draft branches conflict | Review diffs and select a single integration base before merging |
| Preview accidentally touches production | Separate secrets, test accounts, sandbox integrations and data boundaries |

## Definition of done for every phase

- Requirements and acceptance criteria mapped to code/tests.
- English and Russian parity verified.
- Responsive and accessibility checks passed.
- Server-side authorization and data integrity tested.
- Observability and failure states documented.
- Existing VK behavior and records preserved.
- Documentation updated to reflect actual implementation status.
