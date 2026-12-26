# Implementation Backlog and Delivery Plan

## 1. Planning conventions

- **P0:** required to establish safe foundations or protect existing production behavior.
- **P1:** core public discovery, identity and registration launch path.
- **P2:** operational depth and extended event management.
- **P3:** community, advanced analytics and optimization.
- Estimates are not assigned until repository implementation scope and test coverage are measured.
- Each item must be delivered behind a feature flag or in an independently reversible slice where practical.
- Status is updated only when evidence exists. This repo-wide E00–E11 backlog is broader than a separate 23-item owner checklist; do not treat it as that missing numbered list. Verified items are checked below; unchecked items remain open or only partially implemented.

## 2. Epics and work packages

### E00 — Baseline and integration strategy (P0)
- [ ] E00.1 Inventory production D1 schema, indexes, triggers and migration history.
- [ ] E00.2 Inventory live Worker routes, bindings, secrets by name, cron and deployed version.
- [x] E00.3 Configure and verify GitHub Pages publishing, `_site` artifact, custom domain/DNS and canonical frontend URL; confirm Cloudflare Worker API origin and CORS. (Production Pages deploy and custom-domain/API verification pass.)
- [ ] E00.4 Reconcile PR #5 visual redesign and PR #6 auth branch against the selected integration base.
- [ ] E00.5 Resolve OAuth provider matrix and verified VK account-linking flow.
- [ ] E00.6 Consolidate duplicate migration numbering and define migration runner/order.
- [ ] E00.7 Define preview data boundary and sandbox integrations.
- **Exit:** baseline is reproducible and no production assumption remains unverified.

### E01 — Frontend foundation and design system (P0)
- [x] E01.1 Establish canonical GitHub Pages frontend entry point and preserve VK Mini App routing; keep all server-side API/auth logic on Cloudflare Workers.
- [x] E01.2 Create shared app shell, route guards and error/loading/empty states.
- [ ] E01.3 Implement Premium Adaptive Liquid Glass tokens and component library.
- [x] E01.4 Implement EN/RU localization, browser detection and manual switch.
- [ ] E01.5 Implement light/dark/system, high contrast and reduced motion.
- [ ] E01.6 Add responsive layout and accessibility baseline.
- [ ] E01.7 Add visual regression and browser smoke coverage.
- **Exit:** all shells share one design language; no legacy VK flow regresses.

### E02 — Public event discovery (P1)
- [x] E02.1 Homepage and featured event components. (Live catalogue data; honest empty/error states when no published event exists.)
- [x] E02.2 Event catalogue, filters and search. (Production catalogue now combines text, category, upcoming/past and registration-open/closed filters; contract test added.)
- [ ] E02.3 Calendar and category discovery.
- [ ] E02.4 Event detail with sessions, tickets and media.
- [ ] E02.5 Public announcements and metadata/SEO.
- **Exit:** anonymous visitor can discover and understand public events in EN/RU.

### E03 — Identity and permissions (P0/P1)
- [x] E03.1 Define canonical account and provider identity mapping. (Internal accounts plus provider-namespaced identity rows.)
- [ ] E03.2 Complete email registration, verification, login, logout and recovery.
- [ ] E03.3 Implement approved Google/VK provider callbacks and account linking.
- [ ] E03.4 Add session inventory/revocation and MFA lifecycle.
- [ ] E03.5 Complete abuse protection, Turnstile verification and security tests.
- [ ] E03.6 Implement permission catalogue and scoped grants.
- [ ] E03.7 Implement volunteer invitation acceptance.
- **Exit:** no role self-selection, identity collisions or unscoped access.

### E04 — Event management and localization (P1)
- [ ] E04.1 Event/category CRUD and publication lifecycle.
- [ ] E04.2 Bilingual event content and custom category labels. (Bilingual title/description fields are implemented; admin-managed custom category labels remain open.)
- [ ] E04.3 Visibility/eligibility and archived event policy.
- [ ] E04.4 Event media upload, optimization and gallery management.
- [ ] E04.5 Event-scoped Admin assignments and Volunteer task coordination (no separate Organizer role).
- **Exit:** admins can safely publish and maintain bilingual events.

### E05 — Sessions, registration and ticketing (P1)
- [ ] E05.1 Multi-session event model and session selection policy.
- [ ] E05.2 Form builder and response validation.
- [x] E05.3 Registration state machine and approval workflow. (Pending, approved, rejected, waitlisted and cancellation/revocation paths are implemented.)
- [x] E05.4 Capacity and waitlist concurrency protection. (Production API has capacity checks and waitlist promotion logic with contract coverage.)
- [ ] E05.5 Ticket types, entitlements and inventory.
- [ ] E05.6 Transfer rules, approval and credential replacement.
- [ ] E05.7 Participant dashboard and registration detail.
- **Exit:** end-to-end account-based registration works without duplicate or oversold entitlements.

### E06 — Payments and refunds (P1/P2)
- [ ] E06.1 Select provider(s) after regional/currency capability review.
- [ ] E06.2 Payment adapter and sandbox checkout.
- [ ] E06.3 Signed, replay-protected, idempotent webhooks.
- [ ] E06.4 In-person payment verification.
- [ ] E06.5 Refund policy, full/partial refund and reconciliation.
- [ ] E06.6 Participant receipts and admin financial reports.
- **Exit:** sandbox charge/refund/reconciliation tests pass; no card data stored by EventHub.

### E07 — QR, stations and volunteer operations (P1)
- [x] E07.1 Preserve existing pass/QR contract and define migration compatibility.
- [x] E07.2 Implement secure QR credential lifecycle and revocation.
- [ ] E07.3 Multi-entrance station model and station assignments.
- [ ] E07.4 Volunteer dashboard and invitation workflow.
- [ ] E07.5 Camera scanner, manual token fallback and clear result states. (UI/API code is implemented; real-device camera acceptance across iOS Safari and VK in-app browser remains open.)
- [ ] E07.6 Offline queue and idempotent batch sync.
- [ ] E07.7 Station-wise attendance reports and audited correction.
- **Exit:** multiple scanners share one authoritative attendance state and cannot double check in.

### E08 — Communications (P2)
- [ ] E08.1 Notification preferences and in-site inbox.
- [ ] E08.2 Email templates and verified delivery provider.
- [ ] E08.3 Event reminders and scheduling.
- [ ] E08.4 Public/event/targeted announcements.
- [ ] E08.5 Delivery logs, retries and failure handling.
- [ ] E08.6 Telegram notification adapter with opt-in.
- **Exit:** localized messages reach only authorized intended recipients.

### E09 — Community and engagement (P2/P3)
- [ ] E09.1 Event discussions, Q&A and replies.
- [ ] E09.2 Reactions and polls.
- [ ] E09.3 Moderation, reporting, rate limits and audit.
- [ ] E09.4 Survey builder and anonymous/identified response modes.
- [ ] E09.5 Feedback analytics.
- **Exit:** community features are moderated and privacy-safe.

### E10 — Certificates and analytics (P2)
- [ ] E10.1 Certificate templates and bilingual rendering.
- [ ] E10.2 Bulk issue, reissue and revoke.
- [ ] E10.3 Public verification page.
- [ ] E10.4 Event, attendance, ticket and volunteer analytics.
- [ ] E10.5 Scoped CSV/Excel/PDF exports.
- **Exit:** certificate authenticity and report permissions are tested.

### E11 — PWA, resilience and operations (P1/P2)
- [ ] E11.1 PWA manifest, installability and cache policy.
- [ ] E11.2 Offline public shell and safe cache invalidation.
- [ ] E11.3 Push notifications where supported and consented.
- [ ] E11.4 Backup automation, integrity checks and restore rehearsal.
- [ ] E11.5 Monitoring, alerts and incident runbooks.
- [ ] E11.6 Data export/deletion request workflows.
- **Exit:** resilience and operational recovery are demonstrably tested.

## 3. First implementation sprint order

1. Complete E00 discovery; no frontend implementation until canonical routing and current backend contracts are known.
2. Select a stable frontend integration branch; do not merge PR #5/#6 wholesale without diff review.
3. Implement E01 shared shell and design tokens behind a preview route/build.
4. Build P01 homepage and P02 event discovery against read-only/mock API data first.
5. Implement P03 event detail and validate current Worker data compatibility.
6. Complete E03 identity architecture before wiring registration writes.
7. Implement P10 registration and P11–P13 participant flows.
8. Validate volunteer scanner and VK Mini App regressions throughout, not only at the end.

## 4. Definition of ready

A backlog item is ready only when it has:
- User story and page/API scope.
- Acceptance criteria and EN/RU copy requirements.
- Data/API dependency and permission boundary.
- Error, empty, loading and offline states.
- Test plan and regression coverage.
- Feature-flag and rollback strategy where applicable.

## 5. Definition of done

- Code reviewed and tests pass.
- Server authorization and validation are present.
- EN/RU parity and mobile layout verified.
- Accessibility and visual regression reviewed.
- Logs/metrics do not leak secrets or unnecessary personal data.
- Existing VK Mini App, QR passes and historical records remain compatible.
- Documentation status is updated to reflect actual shipped behavior.

### E12 — Mobile My Hub repair and accessibility (P1)

**Audit:** See [MOBILE_MYHUB_REPAIR_AUDIT_2026-12-25.md](audits/MOBILE_MYHUB_REPAIR_AUDIT_2026-12-25.md). This workstream tracks engineering work for audit issues V01–V14 and is traceable to the separate [owner decision log](https://github.com/vishnu73437-hub/hostel-events-vk/blob/docs/mobile-myhub-repair-decision-log/docs/decisions/mobile-myhub-repair-decision-log.md). The D-series choices remain proposed, not approved for implementation; E12 is a planning backlog, not implementation authorization. Audit findings are source/configuration evidence; no issue is marked resolved until acceptance evidence exists.

- [ ] E12.1 Add focused Playwright regression coverage for V01–V14 at 320/360/390/430px, tablet and desktop, in English and Russian.
- [ ] E12.2 Fix Support history loading/empty/error/unauthorized states and add a real retry path; never show an empty state after a failed request.
- [ ] E12.3 Replace mobile registration tables with accessible summary cards and full detail views; retain desktop table behaviour.
- [ ] E12.4 Consolidate fixed bottom-navigation CSS and derive content clearance from rendered height plus device safe-area insets.
- [ ] E12.5 Remove duplicated Sign out controls and provide one secure account-menu action.
- [ ] E12.6 Reconcile pass counts and Active/Upcoming/Expired/Cancelled/Refunded semantics with authoritative backend fields and event timezone rules; preserve QR validation.
- [ ] E12.7 Optimize hero image discovery/preload and measure LCP/CLS on cold and constrained-network loads.
- [ ] E12.8 Implement distinct Personal, Volunteer and Administrator expandable workspaces, with active-workspace expansion and unchanged server-side permissions.
- [ ] E12.9 Add reviewed compact EN/RU labels, full accessible names, and long-label/text-scaling coverage.
- [ ] E12.10 Add automated accessibility checks and manual keyboard/screen-reader acceptance for critical journeys.
- [ ] E12.11 Review Worker logs/traces configuration and enable safe observability only through a separately reviewed production configuration change.
- [ ] E12.12 Enforce PR review/required CI checks and document release/rollback evidence before production deployment.

- [ ] E12.13 Audit and repair the responsive global header for V01: compact brand/actions, prevent role-link crowding, preserve public and authorized destinations, and coordinate sign-out placement with E12.5.
- [ ] E12.14 Repair My Hub navigation discoverability for V02–V03: verify the complete per-role destination inventory, add an accessible horizontal-scroll cue, keep the active item visible after route changes, and validate active indicator/focus alignment.
- [ ] E12.15 Reproduce and resolve the V04 account-role label discrepancy using the affected authenticated account's server role payload, grants, frontend initialization/cache and rendered badges; do not change permissions or infer authorization from labels.
- [ ] E12.16 Trace V05 Feedback & surveys on participant and administrator routes; implement bounded loading, mutually exclusive loading/empty/data/unauthorized/error states, retry and safe stale-data behaviour based on verified API contracts.

**Delivery order:** regression harness for V01–V14 → header/navigation/identity verification → feedback/support/pass data-state correctness → mobile registration/bottom-nav layout → role-workspace navigation → hero/localization/accessibility → release acceptance.

**Exit:** all V01–V14 acceptance tests pass; authenticated role/account coverage is recorded; no critical/high accessibility or security blocker remains; rollback target and owner approval are documented. No D1 migration is presumed necessary.


#### E12 decision traceability

V-numbers below are video/audit issue identifiers; D-numbers are separate owner decision-log entries. The source decision log remains authoritative and is not modified by this implementation branch.

| E12 item | Audit issue(s) | Related owner decisions |
|---|---|---|
| E12.1 | V01–V14 | D13a, D13b, D14 (test/release coverage) |
| E12.2 | V06 | D8a, D8b |
| E12.3 | V07 | D9a, D9b, D9c |
| E12.4 | V08 | D10a, D10b |
| E12.5 | V01, V09 | D1, D5a, D5b, D5c |
| E12.6 | V10 | D11a, D11b, D11c |
| E12.7 | V11 | D12a, D12b |
| E12.8 | V02, V12, V14 | D1, D2, D2a–D2e, D6a, D6b, V14 |
| E12.9 | V13 | V13, D4c, D13a, D13b |
| E12.10 | V13 and all affected critical journeys | D13a, D13b, D13c |
| E12.11 | Release/operations readiness | D14; separate configuration review required |
| E12.12 | Release gates | D14 |
| E12.13 | V01 | D1, D5a, D5b, D5c |
| E12.14 | V02, V03 | D2, D2a–D2e, D4a, D4b, D4c |
| E12.15 | V04 | D6a, D6b |
| E12.16 | V05 | D7a, D7b, D7c |

**Authorization and release status — 26 December 2026:** The owner-directed implementation was consolidated and merged in [PR #100](https://github.com/vishnu73437-hub/hostel-events-vk/pull/100), merge commit `d50324ce85c071e59c2014a1d4f9eb854987043a`. Pages deployment, production verification, Chromium/WebKit responsive acceptance, authenticated workspace route checks, Worker CI, CodeQL, Cloudflare contract validation and live API smoke all passed. The session-aware pass response from [PR #101](https://github.com/vishnu73437-hub/hostel-events-vk/pull/101) is deployed on `eventhub-web-api` version 92 (100% traffic). Ticketed passes use selected session `starts_at`/`ends_at`; legacy no-session passes use local event-day end. Existing bindings, Smart Placement, and the one-minute Cron are verified preserved. No D1 migration or production data write was performed. Remaining manual/physical evidence (V04 affected-account reproduction, real-device scanner/offline, measured Core Web Vitals, full manual WCAG/screen-reader acceptance, observability and branch protection) remains open. D-series owner decisions remain proposed wherever the source decision log says proposed; this implementation does not silently approve them. See the [current 26 December audit reconciliation](audits/MOBILE_MYHUB_REPAIR_AUDIT_2026-12-25.md).
