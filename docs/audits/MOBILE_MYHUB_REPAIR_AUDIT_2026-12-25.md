# EventHub Mobile My Hub Repair — Engineering Audit

> **Current reconciliation — 26 December 2026**  
> This document began as a static snapshot of 25 December source. Several findings below have since been implemented in the existing application and are superseded by this current status. The historical findings are retained for traceability; use this section and the current CI evidence for release decisions.

## Current E12 implementation and acceptance status

## Production release verification — 26 December 2026

PR #102 (`cb8d409aaa662add4ac3d99d3c041ac1fbf15689`) added Admin Feedback failure-versus-empty, retry, moderation-action fixture acceptance and axe-core scans for WCAG 2.0 A/AA, 2.1 A/AA and 2.2 AA on participant registrations and Admin Feedback. PR #103 (`5a3bfe20763a32120cd47dc3c4360a2f603c2e8b`) used a three-run production mobile Lighthouse baseline (median LCP 5.09 s; CLS 0.00; performance scores 75–81; accessibility 94), fixed the two repeatable homepage findings (1.52:1 seasonal navigation contrast and skipped footer heading level), made Google Fonts non-blocking and retained high-priority hero decoding. The PR #103 Pages release, Worker CI, responsive Chromium/WebKit, CodeQL and 600-client read-only smoke run all passed. PR #104 (`bdd4d50e62f0657cb080c280f37868054a34b3c9`) moves public-route rendering ahead of session/config/catalogue API waits; authenticated workspace routes remain gated by their existing session flow. PR #105 (`6f70409763e9386dec3613d7cc792b269465b761`) stabilizes the narrow-viewport keyboard focus test. Both are merged. Production Pages deployment and verification [#51967419371](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51967419371), responsive Chromium/WebKit [#51967419337](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51967419337), Worker CI [#51967419293](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51967419293), CodeQL [#51967419352](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51967419352), and 600-client edge smoke [#51967419556](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51967419556) all passed. Post-deploy Lighthouse [#51967772159](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51967772159) succeeded: median LCP 4,960.43 ms (5,084.58 / 4,960.43 / 4,954.37), CLS 0.00, FCP 3,199.17 ms, TBT 23 ms, Performance 73/76/75 and Accessibility 100/100/100. LCP improved by about 340 ms versus the prior 5,299.59 ms median, but remains poor; FCP is slower and LCP is now the homepage H1 with 88% render delay. This is not a completed performance exit.

PR #100 was merged as `d50324ce85c071e59c2014a1d4f9eb854987043a`; its Pages post-deployment verification [#51883754981](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51883754981) and responsive Chromium/WebKit + My Hub acceptance [#51883754983](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51883754983) passed. Follow-up PR #101 (`a47f3f35a2d73639827afdf000d0978579cbb52d`) corrected pass lifecycle semantics: ticketed passes use the earliest active selected session start and latest active selected session end; legacy no-session registrations use event local-day end (23:59); passes tied only to cancelled sessions are unavailable. It preserves signed QR validation and performs no migration or D1 write. Post-merge Pages deployment and verification [#51885301868](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51885301868), responsive browser checks [#51885301837](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51885301837), and live API smoke [#51885301931](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51885301931) all passed (live smoke attempt 2, after Worker deployment). `eventhub-web-api` version 92 (`6fec0cb3-0e15-4f53-b4e1-f4eaef126a29`) is active at 100%. Smart Placement is `mode: smart`; `AUTH`, production `DB`, isolated `DB_RESTORE_TEST`, all five secret binding names, and the one-minute Cron are verified preserved.

This completes the automated E12 release slice; it does not close the manual/physical items listed above. No D1 migration, restore, production data mutation, auth-worker deployment or secret rotation occurred.


| ID | Current implementation status | Remaining acceptance / limitation |
|---|---|---|
| V01 Global header | Compact mobile header, responsive public navigation and account-menu actions are in current source; PR #98 added additional mobile spacing/touch-target polish. | Automated viewport checks cover 320/360/390/430px, tablet and desktop. Physical-device rotation, browser chrome and installed-PWA review remain. |
| V02 My Hub navigation | Personal destinations are always available; Volunteer and Administrator destinations are grouped in expandable role-aware sections. | Mocked role-matrix and active-group browser acceptance is in the consolidated E12 test. Real-account scope must still be checked. |
| V03 Active navigation | Current route marks the active link and scrolls it into view in the horizontal workspace navigation; links expose active-page semantics. | CI verifies active group expansion, active state and link visibility. |
| V04 Account identity | The account menu renders role badges from the server-provided `/api/me` role grants; it is presentation-only and does not grant access. | **Open:** the exact affected production account mismatch has not been reproduced with its authenticated payload/cache state. No role grants or permission rules were changed. |
| V05 Feedback & surveys | Participant feedback uses bounded workspace loading, error presentation and retry; a failed fetch is not treated as an empty successful result. | Automated participant failure/retry fixture and Admin Feedback failure/retry/moderation fixture are merged in PR #102. Axe scans cover participant registrations and Admin Feedback; PR #103 adds the public homepage scan. Authenticated production-account reproduction remains open. |
| V06 Support history | Support list/detail distinguish loading, missing records and request failures; retry reissues the same account-scoped request. | Automated fixture test simulates failure then a real empty response after retry. Real support-thread acceptance and attachment/provider delivery remain separate. |
| V07 Registrations | Mobile summary cards coexist with the desktop table. This change adds expandable mobile details (reference, submitted date and current status) while retaining the existing cancel/pass actions. | Automated responsive coverage checks mobile cards versus desktop table; authenticated registration-action acceptance remains. |
| V08 Bottom navigation | Content clearance is derived from the rendered fixed navigation height and safe-area handling rather than relying only on a fixed 104px assumption. | CI checks the measured CSS clearance. Physical-device keyboard, orientation and standalone-PWA states remain. |
| V09 Account controls | Sign-out is consolidated into the account menu; the duplicate workspace-heading action is absent. | Browser acceptance asserts exactly one sign-out control. Real session-revocation acceptance remains under identity security. |
| V10 Pass lifecycle | Pass API includes event timezone and selected session start/end from existing registration-ticket/session rows. Ticketed passes expire at the latest selected active session end; no-session legacy passes use 23:59 local event-day fallback; cancelled-only sessions are unavailable. Active, Upcoming, Expired, Cancelled and unavailable states are separated. Signed QR validation is unchanged. | PR #101 tests selected session ordering, timestamp offsets, Amsterdam winter/summer timezone conversion, legacy fallback and cancelled-only session behavior. **Refunded is not represented as a pass category** because online payment/refund is not enabled and the pass API returns approved registration passes; do not invent a refunded count. |
| V11 Hero image | The HTML shell preloads the approved Hostel 5 hero WebP with high fetch priority; intrinsic dimensions remain. | **Open:** after PR #104, Lighthouse [run #51967772159](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/51967772159) reports median LCP 4.96 s (down about 340 ms), CLS 0.00, FCP 3.20 s, TBT 23 ms, Performance 73/76/75 and Accessibility 100/100/100. The LCP element is now the homepage H1 and 88% of LCP is render delay. LCP is still poor and FCP regressed versus the prior sample set; more rendering-path work and field Core Web Vitals are required. |
| V12 Navigation height | Compact responsive header/workspace layout and measured bottom-nav clearance are in the current frontend. | Same viewport/physical device limitations as V01/V08. |
| V13 Russian labels | Compact EN/RU visible labels and full accessible names are present in workspace navigation. | Automated language-switch/name checks are included; 200% text scaling and screen-reader pronunciation still need manual verification. |
| V14 Role navigation | Current source groups Personal, Volunteer and Administrator destinations and only renders privileged groups when server-provided role grants allow them. No Organizer route/workspace is introduced. | CI checks a multi-role owner fixture and a Guest-only fixture; real role-account journey acceptance remains. |

### Consolidated E12 test/release work

- Added `cloudflare/loadtest/myhub-mobile-acceptance.mjs`: isolated Playwright fixtures cover mobile/tablet/desktop registration layout, overflow, one sign-out action, role-group visibility, active-route expansion/visibility, EN/RU accessible labels, Support/participant Feedback/Admin Feedback failure-versus-empty plus retry, and a mocked Admin moderation action. axe-core scans run on participant registrations, Admin Feedback and the public homepage for WCAG 2.0 A/AA, 2.1 A/AA and 2.2 AA.
- Extended responsive browser coverage with 360px and 430px widths, in addition to the existing 320/390/412/768/820/840/1440 layouts in Chromium and WebKit.
- Added timezone/pass lifecycle contract tests, including European winter/summer UTC offsets and invalid-date handling.
- Both the standalone responsive browser workflow and GitHub Pages release browser-validation job now run the new My Hub acceptance script.
- These tests use mock/session fixtures and do not write production D1 or create production users, registrations, tickets or attendance.
- **Not claimed complete:** physical iOS/Android camera and installed-PWA testing; affected-account V04 reproduction; real provider consent/mailbox receipt; full manual WCAG 2.2 AA/screen-reader/keyboard/200% text-scaling acceptance; post-fix and field Core Web Vitals; Worker logs/traces configuration; GitHub branch protection/required checks. The repository workflows run PR validation, but branch protection itself remains disabled until configured in GitHub settings.

---

**Audit date:** 2026-12-25  
**Audited source:** main at c172440b61da09aae957c3431c708821211df949  
**Implementation branch:** implementation/mobile-myhub-repair-audit  
**Status:** Static source and deployed-configuration audit complete; authenticated browser acceptance pending.  
**Production changes:** None. No production Worker settings, D1 rows, migrations, secrets, or GitHub Pages deployment were changed.

## Executive summary

The repair decisions are not implemented yet. The repository already has a vanilla-JavaScript frontend, account-scoped Cloudflare APIs, D1, responsive browser smoke tests, Worker contract tests, and a GitHub Pages release workflow. The repair should extend these systems rather than introduce a new framework or replace the API.

Confirmed source defects include support-history failure handling, mobile registration-table overflow, duplicated sign-out controls, pass count/category semantics, role-workspace navigation, and late hero-image discovery. Bottom navigation has safe-area rules but still relies on fixed positioning and hard-coded clearance. English/Russian dictionaries exist, but responsive short-label handling is absent.

The deployed Web API Worker uses Smart Placement. Production D1 is EU-jurisdictioned and running in EEUR. Worker logs and traces are disabled in the deployed settings/architecture view. This is an observability gap, not proof of API failure.

## Verified baseline

### GitHub frontend and CI

- Static GitHub Pages frontend; primary source files are index.html, assets/hostel5.js and assets/hostel5.css.
- Main application JavaScript is approximately 416 KB; stylesheet approximately 97 KB; hero WebP approximately 118 KB.
- renderHome() inserts the hero image after the main application JavaScript executes. The image has intrinsic dimensions and fetchpriority="high", but index.html has no HTML preload for it.
- Existing CI uses Node.js 22, Worker syntax/contract tests, and Playwright Chromium/WebKit browser smoke tests. Pages deployment runs on pushes to main; PRs validate but do not deploy.
- The main branch has branch protection disabled and no required status checks. A direct push can trigger the production Pages workflow without an enforced PR review gate.
- No dedicated accessibility automation workflow was found in the inspected workflow set.

### Cloudflare and D1

- Deployed Workers: eventhub-web-api and eventhub-vk.
- Web API Worker has Smart Placement and binds production D1 plus the separate restore-rehearsal D1. The auth Worker binds production D1 and is called through a service binding.
- Production D1 eventhub-db reports EU jurisdiction, EEUR execution region, and read replication mode auto.
- Deployed Worker settings report Logpush disabled; the architecture view reports logs and traces disabled. No observability setting was changed.
- Source contains account-scoped GET /api/me/support and GET /api/me/passes endpoints. Support history is filtered by authenticated account ID; the passes endpoint returns approved registrations only.
- Read-only aggregate D1 checks observed 1 support thread, 2 registrations (1 approved and 1 cancelled), 0 feedback records and 0 published active events. These are global counts and do not identify which account owns any record.
- All D1 checks were read-only. No rows were written.

## Issue-by-issue findings

| ID | Verified source/configuration finding | Engineering consequence / evidence still needed |
|---|---|---|
| V01 Global header | `header()` renders public navigation, language/theme controls, role links and Sign out. CSS hides `.topnav` at 820px while the brand and `.header-actions` remain; role links are still added to the action row for signed-in accounts. | Source confirms competing header actions and a breakpoint-dependent navigation change. Measure 320–430px, tablet and desktop layouts; decide compact hierarchy and preserve every authorized destination. Sign-out consolidation is tracked under E12.5. |
| V02 My Hub navigation | `roleSidebar(role,path)` renders a single role's destination list. At mobile widths `.sidebar` becomes a horizontally scrollable row; later CSS adds scroll snapping and a visible scrollbar. There are no explicit grouped Personal/Volunteer/Administrator sections in this component. | The mobile navigation is horizontally scrollable, but grouping/discoverability and the exact tab inventory need role-by-role verification. Add clear scroll affordance and grouped navigation only within the source decision's approved scope. |
| V03 Active navigation | `roleSidebar()` applies an `active` class from the current route; CSS styles the active link. Mobile CSS adds scroll snapping, but no verified route-change routine that guarantees the active link is fully visible was established in this static review. | Active styling exists; indicator alignment and automatic visibility remain unverified. Add route/scroll tests and ensure keyboard focus and active-state semantics agree. |
| V04 Account identity | `accountRoleIdentity()` derives visible role badges from `state.roles` and `hasWebRole()`, with Participant as a fallback. The inspected function does not itself establish why the supplied recording showed GUEST alongside Super Admin/Volunteer context. | Do not label this an authorization defect. Compare authenticated `/api/me` and role-grant payloads, frontend state initialization/cache, route role selection and rendered badges using the affected account before changing precedence or labels. |
| V05 Feedback & surveys | `loadWorkspaceData()` requests `/api/me/feedback` for `/me/feedback`. A generic `loadingPanel()` and `dataError()` exist; this review has not yet established the complete route render lifecycle, whether the request resolves in the affected session, or whether the persistent loading symptom is frontend or API-side. | Treat the persistent spinner as an open reproduction, not a confirmed backend defect. Trace request/response, timeout, state cleanup, empty/error handling and retry for participant feedback and the admin feedback/survey route. |
| V06 Request history | `loadWorkspaceData()` stores a load error, but `renderWorkspace()` still renders the participant page. `renderGuestSupport()` then renders the empty state from an empty in-memory array. The loader refuses to run again while `workspaceErrors[key]` remains set. The current error notice has no retry action. | Failed requests can appear alongside a false “no requests” state, with no reliable retry. Keep API account scoping; make loading, genuine empty, unauthorized, network/timeout and server-error states mutually exclusive. |
| V07 Registrations table | Mobile CSS keeps table `min-width: 620px` inside a horizontal-scroll wrapper; participant registrations still use a multi-column table. | Direct source explanation for mobile overflow/cut-off. Implement mobile summary cards and full details on tap; retain desktop table where suitable. |
| V08 Bottom navigation | `.mobile-bottom` is fixed and has multiple CSS definitions. `.page` uses fixed 104px plus safe-area bottom padding, not the actual rendered navigation height. | Safe-area support exists, but clearance is not dynamic. Consolidate rules and test orientation, keyboard, browser and installed-PWA states. |
| V09 Account controls | `header()` renders Sign out; `workspaceLayout()` renders another Sign out in the workspace heading. | Duplicate controls confirmed. Keep one canonical sign-out action in the account menu/panel; preserve secure logout/session revocation. |
| V10 My passes | Count badge uses `passes.length` for all returned passes. “All your passes have ended” appears when no upcoming passes remain. `passValidity()` uses event date only; upcoming filtering excludes ended/archived passes but not cancelled events. | Count does not distinguish upcoming from history; cancellation/date-time semantics are incomplete. Reconcile Active, Upcoming, Expired, Cancelled and Refunded with authoritative fields/timezone before changing ticket validity or QR validation. |
| V11 Hero image | Hero markup is created inside `renderHome()` after the app bundle runs. Image is high priority and dimensioned, but not preloaded in the HTML shell. | Request is discovered late. Add a verified preload/responsive asset strategy and measure LCP/CLS; do not lazy-load the above-the-fold hero. |
| V12 Navigation height | Mobile header stacks brand and full-width header actions. Workspace heading/identity and horizontally scrolling role sidebar follow; fixed bottom navigation remains present. | Several rows consume vertical viewport space. Apply compact header/workspace hierarchy without hiding authorized destinations. |
| V13 Russian labels | EN/RU dictionaries exist, but navigation renders translated keys directly. No context-aware short mobile labels or translation-length acceptance checks were found. | Long labels can consume width or be clipped/hidden. Add reviewed compact visible labels with full accessible names and automated 320/360/390px EN/RU coverage. |
| V14 Role navigation | `roleSidebar(role,path)` renders one role's destinations at a time. Header separately renders direct My Hub, Volunteer and Administrator links. No expandable workspace groups exist. | Multi-role navigation remains split across header links and role-specific pages. Implement role-aware groups without changing routes or server authorization. |

## Confidence and limitations

- **Confirmed from source:** V01 header composition and responsive hiding of public nav; V02 role sidebar inventory and mobile horizontal scrolling; V03 active class styling; V04 frontend role-badge derivation/fallback logic (not the reported account-specific mismatch); V05 feedback API request path and generic loading/error helpers; V06 failure/empty/retry defect; V07 table minimum width; V09 duplicated sign-out; V10 total-pass count and incomplete cancellation/date classification; V11 client-side hero discovery; V14 missing grouped workspaces.
- **Partially confirmed / reproduction required:** V01 actual crowding at target widths; V02 clipping/discoverability across each role; V03 active-link auto-scroll and indicator alignment; V05 persistent loading and its cause; V08/V12 actual overlap and viewport loss.
- **Authenticated reproduction still required:** V04 affected account's `/api/me` payload, role grants and frontend state; V05 participant/admin feedback request and response; V06 account-specific ownership/response; V10 exact pass data/status/timezone mapping; role visibility for each affected account.
- **Live browser limitation:** This environment could not resolve/reach the production hostname. BrowserAct installation was blocked by network DNS. No production DOM snapshot, network waterfall, screenshot, LCP, INP, CLS or screen-reader result is claimed.
- **Worker source parity:** Deployed settings and bindings were read. Full byte-for-byte script comparison was not completed because the Cloudflare script-content response was truncated. Source parity is not re-verified in this audit.

## Implementation order

### Phase 0 — Regression harness
1. Add focused Playwright assertions for V01–V14 before changing UI.
2. Cover 320, 360, 390, 430px, tablet and desktop.
3. Run English and Russian; include text scaling/zoom and keyboard navigation.
4. Use controlled Personal-only, Volunteer, Administrator, Super Admin and multi-role accounts.
5. Use isolated/mock fixtures; do not create synthetic production registrations or attendance.

### Phase 1 — Navigation and identity verification (V01–V04)
1. Reproduce the global header at 320/360/390/430px, tablet and desktop; verify public and authorized role destinations remain reachable.
2. Inventory mobile workspace links per role; test horizontal scroll affordance, active styling, focus visibility and route-driven active-link visibility.
3. Reproduce the reported GUEST/multi-role display using the affected authenticated account; compare server payload, role grants, frontend state and rendered labels before changing presentation.

### Phase 2 — Feedback, support and pass data-state correctness (V05/V06/V10)
1. Trace participant feedback and administrator feedback/survey requests through network response, loading-state cleanup, timeout, empty/error and retry.
2. Make Feedback & surveys and Support history states mutually exclusive: loading, success-empty, success-with-data, unauthorized, timeout/network and server failure.
3. Add a real retry path that clears only the relevant in-memory error/loading state and re-runs the same account-scoped request.
4. Never render a false empty state after a failed request.
5. Define pass categories/counts from existing API/schema fields; no migration unless existing fields are proven insufficient.
6. Ensure cancelled/archived events cannot appear as usable upcoming passes; preserve server-side ticket authority and QR validation.

### Phase 3 — Mobile content (V07/V08)
1. Replace mobile registration tables with summary cards and full detail views; retain authorized actions.
2. Preserve desktop table semantics.
3. Consolidate mobile navigation CSS.
4. Derive content clearance from rendered navigation height plus safe-area inset; verify dialogs, forms, final rows, footer and floating actions.

### Phase 4 — Header and workspace navigation (V01/V02/V03/V09/V12/V14)
1. Consolidate sign-out into one account menu/panel.
2. Keep Personal immediately accessible.
3. Add separate expandable Volunteer and Administrator groups for authorized users.
4. Auto-expand the active workspace; store preference as presentation-only state.
5. Preserve routes, deep links, browser history and server permission checks.

### Phase 5 — Localization, hero and accessibility (V11/V13)
1. Add HTML preload only after confirming the exact production hero asset and avoiding duplicate fetches.
2. Keep intrinsic dimensions/aspect ratio; measure cold/repeat visits on constrained networks.
3. Add reviewed compact EN/RU labels with full accessible names.
4. Add automated accessibility checks plus manual keyboard/screen-reader acceptance.
5. Record evidence and remediate critical/high-impact findings before release.

### Phase 6 — Release readiness
1. Require reviewed PRs and required CI checks before main can deploy.
2. Keep frontend and Worker changes independently deployable where API compatibility permits.
3. Rehearse any D1 migration on the isolated restore database; this audit does not justify a schema migration.
4. Enable structured Worker logs/traces only through a separately reviewed configuration change with redaction, sampling and cost/privacy review.
5. Require owner approval of the exact production release, smoke-test evidence, rollback target and observation window.

## Safeguards

- No production D1 writes, resets, seed data, schema changes or destructive operations during this audit.
- No Worker deploy, setting mutation, secret read/write or DNS change.
- No GitHub Pages production deployment from this implementation branch.
- Do not change registration, payment, attendance, ticket issuance, QR validation, MFA, roles or server authorization to solve presentation issues.
- Preserve production DB and separate DB_RESTORE_TEST bindings.
- Keep legacy cloudflare/worker.js separate from the deployed auth-only eventhub-vk entrypoint.

## Exit criteria

This audit is complete as a source/configuration assessment. The repair is not complete until V01–V14 acceptance tests pass, authenticated production reproduction is completed, accessibility and EN/RU checks are recorded, and the release gate is satisfied. A code commit alone does not resolve an issue.


## Decision-log traceability and authorization boundary

**Source of owner decisions:** [Mobile My Hub repair decision log](https://github.com/vishnu73437-hub/hostel-events-vk/blob/docs/mobile-myhub-repair-decision-log/docs/decisions/mobile-myhub-repair-decision-log.md). The decision log is maintained on its own branch and remains the source of truth for owner choices. This audit branch does not replace or rewrite it.

**Status rule:** The decision log records proposed owner choices, not implementation authorization. All D-series choices remain proposed unless the source decision log is explicitly updated by the owner. This audit/backlog update authorizes documentation traceability only; it does not authorize application-code changes, production configuration changes, merges, or deployment.

| Audit issue | Decision-log traceability | Scope / implementation constraint |
|---|---|---|
| V01 Global header | D1, D5a, D5b, D5c | Test compact header and account controls across breakpoints; preserve all public and authorized role destinations. |
| V02 My Hub navigation | D2, D2a, D2b, D2c, D2d, D2e, D4b, D4c | Group navigation and improve horizontal scroll affordance; retain route and permission boundaries. |
| V03 Active navigation | D4a, D4b | Verify active indicator, focus and automatic visibility after route changes. |
| V04 Account identity | D6a, D6b | Compare server role data and UI state; badges remain presentation only, never authorization. |
| V05 Feedback & surveys | D7a, D7b, D7c | Verify loading timeout, retry, error and stale-data behaviour for participant and admin views. |
| V06 Support history | D8a, D8b | Distinguish genuine empty results from loading, authorization and request failures; retry must preserve account scoping. |
| V07 Registration table | D9a, D9b, D9c | Mobile cards and accessible detail view; retain desktop table and existing registration actions. |
| V08 Bottom navigation | D10a, D10b | Safe-area-aware clearance and visibility rules; verify real device/browser/PWA states. |
| V09 Duplicate account controls | D5a, D5b, D5c; D1 | One canonical account-menu sign-out; preserve session revocation and account actions. |
| V10 Pass lifecycle | D11a, D11b, D11c | Counts and lifecycle labels must use authoritative status/date/timezone semantics; do not alter QR validation. |
| V11 Hero image | D12a, D12b | Verify asset and request behaviour; measure before adding preload; preserve intrinsic sizing and above-fold priority. |
| V12 Mobile navigation height | D1, D2, D2d, D2e, D5a, D5b, D10a | Coordinate compact header, grouped navigation and bottom-nav clearance across mobile/tablet/desktop. |
| V13 Russian labels/localization | V13, D4c, D13a, D13b | Keep full accessible names; validate reviewed EN/RU labels, text scaling and accessibility coverage. |
| V14 Role-workspace discoverability | V14, D2, D2a, D2b, D2c, D2d, D2e, D6a, D6b | Group Personal/Volunteer/Administrator destinations without changing routes, role grants or server authorization. |
| Release and accessibility gates | D13a, D13b, D13c, D14 | Apply severity/remediation and staged-release controls; owner approval and evidence remain required before production. |

**Identifier clarification:** V01–V14 are observed video/audit issue IDs. D1–D14 and their lettered subdecisions are entries in the separate owner decision log. They are different identifier namespaces; a V-number is not a D-number.

**Open verification:** V01–V05 are now included in the repair scope, but their live/authenticated reproduction and acceptance evidence remain outstanding. V04 must not be treated as a confirmed role/authorization defect until the affected account's server payload and frontend state are compared. V05 must not be treated as a confirmed backend outage until its request lifecycle is observed. D13c still has open governance details recorded in the source log. Any new owner choice must be added to the source decision log first, then cross-referenced here.


## Session-aware pass lifecycle follow-up — 26 December 2026

PR #101 is merged and deployed. The pass API now resolves selected session boundaries through existing `eventhub_web_registration_tickets` and `eventhub_web_sessions` rows. If no selected session exists, the legacy fallback is the event's local date at 23:59; the parent `event_time` is treated as the start time only. No schema migration or production D1 mutation was performed. Active Web API version 92 is `6fec0cb3-0e15-4f53-b4e1-f4eaef126a29` at 100% traffic; Smart Placement, D1 bindings, secrets and Cron were verified after release.
