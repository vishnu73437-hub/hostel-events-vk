# EventHub Mobile Navigation & My Hub Repair — Decision Log

**Status:** Discussion / discovery only  
**Implementation:** Not authorised yet  
**Production changes:** None from this planning document

## 1. Purpose

Review the complete EventHub mobile navigation and My Hub experience as one connected product area. Agree the information architecture, behaviour, responsive layout, loading/error states, and acceptance tests before implementation.

This is not a request to immediately redesign isolated buttons. Changes must preserve existing routes, role checks, registration/ticket operations, QR scanning, and Super Admin protection.

## 2. Evidence from the supplied screen recording

The following are visible symptoms, not yet verified root causes. They must be rechecked against the current production UI and code before implementation.

### A. Top-level header navigation
- The top navigation becomes cramped on mobile.
- Labels such as My Hub can wrap unexpectedly.
- Language/theme/account controls compete for horizontal space with role destinations.
- Sign-out occupies additional header space.
- The relationship between general navigation and role-specific destinations is not clear enough.

### B. Scrollable My Hub / Admin tab bar
This is distinct from the top-level header and must be audited separately.
- The horizontal tab strip contains personal destinations and administrator destinations, including items such as My, Admin Overview, and QR Scanner.
- Some tabs appear clipped at the viewport edges.
- It is not sufficiently obvious that the strip has more items off-screen.
- The selected tab and its underline/indicator may not remain aligned consistently.
- The selected item may not be brought fully into view after navigation.
- QR Scanner and other important role destinations can be difficult to discover.
- The actual tab inventory, ordering, route mapping, and role visibility must be verified from source. The examples above are not an authoritative inventory.

### C. Account identity and role presentation
- The recording appeared to show a GUEST label while the account also displayed Super Admin and Volunteer context.
- Confirm whether this is a role-resolution/display defect, stale client state, a guest-mode label, or a mismatch between API payload and UI rendering.
- Do not infer or change actual permissions based on the label alone.

### D. My Hub page states
- Feedback & surveys appeared to remain at “Loading live data…”.
- Support request history appeared blank without a clear empty/error explanation.
- My passes showed a pass count alongside a message indicating that passes had ended; distinguish active, upcoming, expired, and cancelled states.
- Determine whether each symptom is frontend state handling, API response, authorization, D1 availability, or genuinely empty data before changing code.

### E. Mobile content layout
- Registration table columns extended beyond the visible screen and important values were cut off.
- Fixed bottom navigation appeared to overlap page content in some views.
- Header and repeated sign-out controls consumed substantial vertical space.
- The home hero image appeared delayed; verify whether this is loading behaviour, caching, network performance, or an asset issue.



## 2A. Consolidated issue register from the supplied video

These are the visible issues to discuss individually before implementation. They are observations, not confirmed root causes. Time references are approximate and must be rechecked against the recording/source where useful.

| ID | Area | Visible symptom in video | What we need to establish |
|---|---|---|---|
| V01 | Global top header | Header controls and role destinations are squeezed on mobile; My Hub label wraps; sign-out takes a separate row | Exact responsive breakpoints, control priority, and account-menu behaviour |
| V02 | My Hub horizontal tab strip | Tabs such as My, Admin Overview and QR Scanner are in a horizontally scrollable strip; items can be clipped or not obviously discoverable | Full tab inventory, clipping, scroll cues, active-tab alignment, auto-scroll, and QR Scanner prominence |
| V03 | Navigation state | Active tab underline/indicator appears potentially detached or misaligned from the selected tab | Whether selection state, indicator geometry, or horizontal scroll offset causes it |
| V04 | Role/account label | GUEST appears despite Super Admin and Volunteer context being visible | Actual session role payload, guest-mode state, cached state and label precedence |
| V05 | Feedback & surveys | “Loading live data…” appears to persist | Network request, response, loading-state lifecycle, timeout and error handling |
| V06 | Support history | Request history area appears blank | Empty result vs failed request vs permission issue vs loading failure |
| V07 | Registrations table | Columns extend beyond mobile viewport and event/name values are cut off | Table layout strategy, priority fields and horizontal-scroll affordance |
| V08 | Bottom navigation | Fixed bottom bar appears to overlap content/actions | Fixed positioning, safe-area inset and content bottom padding |
| V09 | Account controls | Sign-out appears in more than one place and uses valuable screen space | One canonical sign-out location and whether page-level copy is needed |
| V10 | My passes | Pass count is shown alongside a message that all passes have ended | Meaning of count; active/upcoming/expired/cancelled definitions and filters |
| V11 | Home hero image | Hero area appears as a dark/empty placeholder before the image appears later | Asset loading, cache, image dimensions, lazy loading and layout shift |
| V12 | My Hub mobile layout | Header and tab navigation consume a large portion of the available vertical viewport | Compact layout, sticky behaviour and scroll ownership |
| V13 | Localization | Navigation labels and content may wrap or clip at narrow widths | Russian translations, longest labels, text scaling and 320px layout |
| V14 | Role destination discoverability | Volunteer and Administrator destinations compete with personal tabs and global controls | Information architecture that preserves access for every authorized role |

### Video review rules

- Discuss all V01–V14; do not limit the repair discussion to the horizontal tab bar.
- The horizontal My Hub/Admin strip (V02–V03) is distinct from the global top header (V01).
- Do not assume the visible GUEST label proves an authorization defect; verify the server session and UI state.
- Do not assume blank/loading pages are backend failures until request/response and state transitions are inspected.
- Record each agreed behaviour, rejected alternative, rationale, and acceptance test in the decision register.
- Keep this issue register open until every item is either accepted for repair, explicitly deferred, or confirmed not to be a defect.


## 3. Workstreams to discuss

### Workstream 1 — Navigation architecture
Decide how these layers should relate:
1. Global/top-level navigation.
2. Personal My Hub navigation.
3. Role-specific navigation (e.g. Volunteer and Administrator).
4. Page-local actions and controls.

Questions:
- Which destinations belong in the top-level header?
- Should My Hub personal tabs and administrator tabs be separated into sections?
- Should role destinations live in a horizontal tab strip, grouped menu, drawer, or a combination?
- Which destinations must be one-tap accessible on mobile (candidate: QR Scanner)?
- Should desktop and mobile use different navigation patterns while preserving the same routes and permission model?

### Workstream 2 — Horizontal My Hub / Admin tab strip
Inspect and decide:
- Exact tab inventory and order.
- Whether personal and administrator tabs are visually grouped or separated.
- Active-tab styling and underline/indicator geometry.
- Whether navigation automatically scrolls the active tab into view.
- Scroll cues (edge fade, partial next-tab reveal, arrows, or another accessible cue).
- Keyboard, touch, mouse, and screen-reader behaviour.
- Whether the bar is sticky and how it interacts with the global header and page scroll.
- How long labels and Russian translations are handled without wrapping or truncation that hides meaning.

### Workstream 3 — Role and account identity
- Trace the source of the displayed GUEST label.
- Compare the /api/me and session role data with frontend role-state and cached state.
- Define precedence and presentation when an account has multiple roles.
- Preserve server-side authorization as the only authority; frontend labels are not permissions.
- Define how role switching (if supported) should be represented without granting or removing roles.

### Workstream 4 — Loading, empty, and failure states
For Feedback & surveys, Support history, and other data-backed My Hub pages, define:
- Loading skeleton/spinner and maximum expected wait before showing a recoverable error.
- Empty state with a clear explanation and next action.
- Retry behaviour.
- Permission-denied state.
- Network/database unavailable state.
- Stale cached data behaviour, where safe.
- Instrumentation needed to distinguish frontend waiting from API/backend failure.

### Workstream 5 — Tables, fixed navigation, and responsive content
Decide:
- Mobile table strategy: responsive cards, priority columns + detail view, or contained horizontal scrolling.
- Which fields must remain visible without scrolling.
- Sticky/fixed bottom navigation behaviour.
- Safe-area and bottom content padding so no content or actions are obscured.
- Whether repeated sign-out controls should be consolidated into the account menu.
- Treatment of long event names, dates, status chips, ticket types, and action buttons.

### Workstream 6 — Pass status and visual hierarchy
Define clear states and labels for:
- Active
- Upcoming
- Expired/ended
- Cancelled/refunded (where applicable)

Ensure counts and page messages are consistent with underlying pass records and event dates.

### Workstream 7 — Performance and assets
- Measure hero image loading and layout shift.
- Inspect image sizes, formats, caching, service-worker behaviour, and slow-network performance.
- Avoid treating a delayed image as a styling-only issue.

## 4. Non-negotiable safeguards

- Do not remove or rename existing routes without an explicit decision and compatibility plan.
- Do not alter roles, role grants, permission checks, or account ownership.
- Do not weaken Super Admin MFA, session validation, or server-side authorization.
- Do not change QR scanner verification, ticket validity, registration, attendance, or payment logic as part of a navigation-only fix.
- Do not trust frontend role labels as authorization.
- Do not silently hide destinations a user is authorized to access.
- Preserve English and Russian content and test long translations.
- Preserve PWA behaviour, browser back navigation, mobile safe areas, and existing session handling.
- Do not deploy experimental layouts directly to production.

## 5. Proposed discovery and acceptance plan

Before writing implementation code:
1. Inspect the current production screenshots/recording and source implementation.
2. Build an authoritative inventory of every navigation item, route, role requirement, and page-local action.
3. Trace the GUEST label and each persistent loading/blank state to its API and frontend state owner.
4. Agree desktop, tablet, and mobile navigation behaviour.
5. Produce a final text wireframe / navigation specification for approval.
6. Write acceptance criteria and a regression matrix.
7. Only then create implementation PR(s).

### Proposed test matrix
- Narrow mobile viewport (320–360 CSS px).
- Typical mobile viewport (390–430 CSS px).
- Tablet and desktop.
- English and Russian.
- Touch, keyboard, and screen-reader navigation.
- PWA installed mode and ordinary browser mode.
- User with personal access only.
- User with Volunteer access.
- Administrator.
- Super Admin with MFA enabled.
- Multiple roles on the same account.
- Long tab labels and large text / zoom.
- Slow network, offline transition, API 4xx/5xx, empty result, and retry.
- Browser back/forward and direct deep links.
- QR scanner access and existing registration/ticket workflows.

## 6. Decision register

No design choice in this section is approved yet. Each decision will be marked Proposed, Agreed, or Rejected, with a date and rationale.

| ID | Decision | Status |
|---|---|---|
| D1 | Overall navigation architecture (global vs personal vs role destinations) | Open |
| D2 | Mobile treatment of the My Hub / Admin horizontal tab strip | Open |
| D3 | Exact tab inventory, order, and QR Scanner prominence | Open |
| D4 | Active-tab visibility, scroll cue, and sticky behaviour | Open |
| D5 | Top header controls and account/sign-out placement | Open |
| D6 | Role label and multi-role presentation | Open |
| D7 | Feedback & surveys loading/empty/error behaviour | Open |
| D8 | Support request history states | Open |
| D9 | Mobile registration table presentation | Open |
| D10 | Bottom navigation and safe-area behaviour | Open |
| D11 | Pass lifecycle labels and counts | Open |
| D12 | Hero image and slow-network performance | Open |
| D13 | Accessibility, localization, and browser/PWA acceptance criteria | Open |
| D14 | Release structure, rollback plan, and deployment gates | Open |

## 7. Change history

- Initial draft created during discussion phase after review of the supplied mobile recording.
- No implementation or production changes are authorised by this document.


## 8. Proposed decisions — Phase 1: Global header and My Hub navigation

**Recorded:** 2026-12-25  **Status:** Proposed by owner; not approved for implementation.| ID | Choice | Proposed decision | Rationale / constraints ||---|---|---|---|
| D1 | Compact global header | Use a compact header with language/theme controls and an account menu. Move Sign out into the account menu rather than keeping it permanently visible. | Reduce mobile header height and avoid duplicated sign-out controls. Preserve all account actions and existing session behaviour. |
| D2 | Grouped My Hub navigation | Visually separate Personal destinations from Administrator destinations rather than mixing them in one undifferentiated strip. | Improve navigation hierarchy while preserving all existing authorized routes and role checks. Exact grouping, desktop/mobile treatment, tab order, and interaction remain open. |
| D3 | Prominent QR Scanner | Provide a prominent, easy-to-reach QR Scanner shortcut for users who are authorized to use it. | Improve discoverability without exposing the scanner to unauthorized users or changing server-side scanner authorization. |


### D2a — Administrator section expansion behaviour
- **Owner choice:** A — expand inline below the Personal navigation row.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Tapping the Administrator workspace heading expands/collapses its navigation items in place, directly below Personal navigation. The page context remains visible; no overlay or route change is implied by expanding the section.
- **Still open:** default expanded/collapsed state, animation, focus handling, active-tab auto-scroll, persistence across navigation/reload, and desktop behaviour.


### D2b — Remember Administrator expansion state
- **Owner choice:** C — remember the user's last expanded/collapsed state.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** When an authorized user expands or collapses the Administrator section, retain that preference and restore it on subsequent My Hub visits.
- **Safeguards:** This is a presentation preference only. It must not be used to grant access, infer roles, or replace server-side authorization. Users without the relevant role must not see or access protected destinations even if a stale preference says the section was expanded.
- **Still open:** storage mechanism (account preference vs local device preference), cross-device expectations, behaviour after sign-out/account switch, and whether active Administrator routes temporarily force the section open.


### D2c — Active Administrator destination visibility
- **Owner choice:** A — automatically expand Administrator navigation and bring the active destination fully into view when an Administrator page is opened.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** When the current route is an authorized Administrator destination, the Administrator group opens automatically and the active tab is scrolled into the visible area. The active indicator remains aligned with the selected tab.
- **Safeguards:** Route authorization remains server-side. Auto-expansion and scrolling are presentation behaviour only. The UI must not expose protected labels or links to users lacking the required role.
- **Interaction detail still open:** Whether route-driven auto-expansion overrides a user's saved collapsed preference only while on an Administrator route, then restores the saved preference after leaving that route. Proposed default: temporarily open while on an Administrator route, restore the saved preference after leaving.### D3a — QR Scanner placement
- **Owner choice:** C — provide both a prominent shortcut and a normal tab inside Administrator navigation.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Authorized users can reach QR Scanner from a prominent shortcut and from the regular Administrator destination list. Both entry points open the same scanner route and share the same server-side authorization and scanner workflow.
- **Safeguards:** Do not expose a working scanner entry to unauthorized users. Never treat hiding/showing the shortcut as access control. Preserve scanner validation, ticket status checks, attendance logging, audit events, and existing QR security controls.
- **Still open:** Exact shortcut placement, label/icon, whether it appears on all My Hub pages or only the Administrator overview, and desktop/tablet presentation.


### D3b — Prominent QR Scanner shortcut placement
- **Owner choice:** C — floating QR Scanner button near the bottom-right of the screen.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Provide an obvious floating shortcut for authorized scanner users, while retaining the normal QR Scanner destination inside Administrator navigation.
- **Safeguards and layout constraints:** The floating action must not cover page content, registration actions, the fixed bottom navigation, browser/PWA controls, or device safe areas. It must reposition or adapt at narrow widths, landscape orientation, keyboard-open state, and when a modal/dialog is active. It must have an accessible text label/tooltip and keyboard focus. Hiding or showing it is not authorization; server-side scanner permission checks remain authoritative.
- **Still open:** Whether the shortcut appears on every My Hub page or only relevant admin/volunteer pages; exact size, icon/label, offset, show/hide rules, and desktop/tablet behaviour. Check for conflicts with the existing bottom navigation before finalizing.


### D3c — Floating QR Scanner visibility scope
- **Owner choice:** C — show the floating shortcut only on pages where scanning is relevant, such as Administrator Overview and the Volunteer workspace.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Do not display the floating shortcut on unrelated personal pages or public pages. Show it only on an explicitly defined set of scanner-relevant routes for users with the corresponding scanner permission.
- **Safeguards:** The route allowlist and server-side authorization must agree. The shortcut is a convenience only and must not imply that every Administrator or Volunteer automatically has scanner permission.
- **Still open:** Exact route allowlist, role/permission matrix, and whether the shortcut is hidden while dialogs, keyboard, or other floating controls are active.


### D3d — Floating QR Scanner appearance
- **Owner choice:** B — rounded floating button with a QR icon and the visible label “Scan QR”.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Use an icon plus text label so the action is understandable without relying on icon recognition alone. Preserve adequate touch target size, readable contrast, and keyboard/screen-reader naming.
- **Still open:** Exact dimensions, visual style, localized label (including Russian), placement offsets, and responsive behaviour when screen space is constrained.


### D3e — Floating QR Scanner positioning
- **Owner choice:** C — automatically reposition the floating button to avoid bottom navigation, dialogs, and other controls.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** The shortcut should remain reachable without covering content or competing actions. Its placement adapts to viewport size, device safe areas, bottom navigation height, open dialogs/sheets, and other floating controls.
- **Safeguards:** Do not hide or obstruct critical actions. If no safe position exists (e.g. keyboard open or constrained landscape viewport), temporarily hide the shortcut while keeping the normal QR Scanner navigation route available to authorized users.
- **Still open:** Exact collision/visibility rules, animation, keyboard-open behaviour, landscape behaviour, and desktop positioning.


### D3f — QR Scanner activation behaviour
- **Owner choice:** C — navigate to the dedicated QR Scanner page and start the camera automatically when permission and camera access are available.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Tapping the floating shortcut navigates to the existing dedicated scanner route. After the route confirms the user's scanner authorization, it requests camera access and starts scanning automatically when the browser/device permits.
- **Safeguards:** Do not bypass existing server-side scanner authorization, camera permission prompts, ticket validation, duplicate-scan protection, attendance recording, or audit logging. Camera denial/unavailability must produce a clear explanation and retry/manual fallback where currently supported. Never imply a scan succeeded until the server confirms it.
- **Still open:** Whether auto-start applies to every scanner entry point or only the floating shortcut, camera selection, permission-denied UX, and return navigation after a scan.


### D3g — Camera permission denial recovery
- **Owner choice:** C — show browser/device permission instructions and a Retry action, with a manual fallback if the existing scanner workflow supports one.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** When camera permission is denied or unavailable, explain the state in plain language, provide device/browser-specific steps to restore access where possible, and offer Retry after the user changes settings. If a safe manual scanner fallback already exists, expose it as an alternative.
- **Safeguards:** Do not invent or promise a manual fallback until the current scanner implementation is audited. Do not weaken QR validation or accept unverified ticket identifiers. Clearly distinguish camera permission denial, no camera hardware, insecure context, and transient camera errors.
- **Still open:** Exact browser-specific guidance, supported manual fallback, camera error taxonomy, and whether a second camera can be selected.


### D3h — Behaviour after a successful scan
- **Owner choice:** C — show the result, automatically prepare for the next scan, and let the operator pause or stop scanning.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Display a clear success result for the verified ticket, then return to a ready-to-scan state without requiring an extra navigation step. Provide explicit Pause and Stop controls.
- **Safeguards:** Never mark a ticket successful until the server confirms the scan. Preserve duplicate-scan protection, event/organizer authorization, ticket status validation, attendance/audit logging, and clear handling of already-used, invalid, cancelled, or wrong-event tickets. Prevent rapid repeated camera detections from submitting duplicate requests. Make the result visible long enough to understand before the next scan is accepted.
- **Still open:** Whether the next scan starts immediately or after a short result display, success/error display duration, vibration/audio feedback, and behaviour when the network is unavailable.


### D3i — QR scan feedback modalities
- **Owner choice:** C — visual feedback, vibration, and optional sound, with controls to disable vibration and sound.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Show unmistakable visual success/failure states. Where supported and permitted by the device/browser, provide haptic feedback and optional audio cues. Give operators independent controls to disable vibration and sound.
- **Safeguards:** Visual feedback is mandatory and must remain sufficient without sound or vibration. Respect browser autoplay restrictions, device vibration support, reduced-motion/accessibility settings, and user preferences. Do not play audio unexpectedly or rely on colour alone; include text/icon/status wording.
- **Still open:** Default sound/vibration settings, distinct patterns for success vs failure, persistence of preferences, and localization of feedback.


### D3j — Default QR feedback settings
- **Owner choice:** B — vibration ON by default; sound OFF by default.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** On supported devices, haptic feedback is enabled initially. Audio remains disabled until the operator explicitly enables it.
- **Safeguards:** Respect device/browser capability and user preference. If vibration is unsupported, visual feedback remains sufficient. Do not trigger audio before explicit enablement/user interaction.
- **Still open:** Whether preferences persist per device or per EventHub account, and whether event/venue administrators can set an organization default without overriding an operator's personal choice.


### D3k — QR feedback preference persistence
- **Owner choice:** C — use device preferences by default, with an option to sync through the EventHub account.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Sound/vibration choices are local to the device by default. An operator may explicitly opt into account sync so preferences can follow them across devices.
- **Safeguards:** Do not sync without explicit opt-in. Do not store camera permission grants as account preferences; browser/device permission remains device-specific. Account sync must not override a device's lack of vibration/audio capability or browser restrictions. On shared event devices, provide a clear way to reset local preferences and sign out.
- **Still open:** Exact opt-in UI, whether account sync is available to all scanner operators, preference conflict resolution, and whether an admin can suggest defaults without overriding personal settings.


### D4a — Active tab indicator and visibility
- **Owner choice:** C — combine a highlighted active-tab background with an underline, and automatically scroll the active tab fully into view.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** The selected destination is identified through both a distinct background and an underline. When a tab becomes active, the navigation strip scrolls it into the visible region without clipping its label or focus outline.
- **Safeguards:** Maintain sufficient contrast in light/dark themes and English/Russian. Do not rely on colour alone; expose current-page state semantically (e.g. aria-current). Auto-scrolling must not steal keyboard focus or cause unexpected page-level scrolling.
- **Still open:** Exact style, animation/reduced-motion behaviour, scroll alignment (nearest vs centered), and how the indicator behaves when tabs are grouped/collapsed.


### D4b — Horizontal tab-strip scroll affordance
- **Owner choice:** C — combine subtle edge fades with a small scroll-position indicator.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Edge fades indicate that more destinations exist beyond the current viewport. A compact position indicator communicates approximate horizontal progress through the tab group.
- **Safeguards:** The indicator must not resemble the active-tab underline or imply a selected destination. It must not consume excessive vertical space, obscure labels, or become the only way to scroll. Touch/trackpad/keyboard scrolling remains available. Respect reduced-motion preferences and high-contrast modes.
- **Still open:** Whether fades appear only when additional content exists in that direction, indicator orientation/placement, RTL behaviour for Russian/other locales, and desktop presentation.


### D4c — Tab label layout and compact labels
- **Owner choice:** C — keep tab labels on one line, use compact icons where useful, and expose full names through accessible labels/tooltips.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Tabs do not wrap onto multiple lines. Use a recognizable icon with a concise visible label where it improves fit; retain the full destination name for assistive technology and an appropriate hover/focus tooltip.
- **Safeguards:** Do not use icon-only navigation where meaning is ambiguous. Tooltips must also be available on keyboard focus and must not be the sole source of essential information. Do not truncate labels so severely that destinations become indistinguishable. Test long Russian translations, 320px viewports, text scaling, and RTL layouts where applicable.
- **Still open:** Exact icon inventory, visible short-label wording, whether labels can be abbreviated in Russian, tooltip timing/placement, and desktop behaviour.


### D2d — Desktop navigation layout
- **Owner choice:** B — on desktop, show separate Personal and Administrator navigation rows, with both groups visible.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Desktop has sufficient horizontal space to show Personal and Administrator destinations as distinct, simultaneously visible groups. Mobile retains the expandable Administrator section. Tablet breakpoint behaviour remains to be designed.
- **Safeguards:** Keep the same route definitions, role/permission checks, active-state semantics, localization support, and keyboard accessibility across layouts. Do not hide authorized destinations solely due to responsive layout.
- **Still open:** Exact desktop row placement, grouping labels, breakpoint threshold, tablet intermediate layout, and treatment of accounts with multiple roles or no Administrator access.


### D2e — Tablet navigation layout
- **Owner choice:** C — adapt to available width: use separate Personal and Administrator rows when both fit; use the expandable Administrator section when space is constrained.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** The tablet layout transitions based on actual available content width, not device labels alone. When the two grouped rows fit comfortably, show both. When they would wrap, clip, or crowd controls, use the compact expandable pattern.
- **Safeguards:** Avoid layout flicker around breakpoints; preserve active destination visibility, keyboard focus, touch targets, and all authorized links. Test portrait and landscape tablet sizes and browser zoom.
- **Still open:** Exact CSS/container breakpoints, hysteresis or transition rules, and whether the breakpoint is based on viewport width or navigation container width (preferred: container width).


### D5a — Global header account menu contents
- **Owner choice:** B — show profile, current roles, account settings, security/MFA, and Sign out.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Tapping the account control opens a compact, accessible account menu/panel containing profile information, the roles currently assigned to the account, account settings, security/MFA entry points, and Sign out.
- **Safeguards:** Display roles from authoritative account/session data; never allow role changes or privilege escalation from this menu. MFA status must be accurate and sensitive recovery material must never be displayed casually. Sign out must revoke/use the existing secure logout flow and clear local account state safely.
- **Still open:** Menu vs panel presentation, profile fields shown, exact settings destinations, MFA management flow, mobile dismissal behaviour, and whether account details open a dedicated profile page.


### D5b — Account menu presentation by viewport
- **Owner choice:** C — full-screen account page/panel on mobile, dropdown on desktop.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** On mobile, tapping the account icon opens a dedicated full-screen account surface with a clear close/back action. On desktop, it opens a compact dropdown anchored to the account control.
- **Safeguards:** Preserve browser back behaviour, keyboard focus management, screen-reader announcements, and safe-area spacing. Do not lose unsaved changes without warning. Sign out uses the existing secure logout flow. The presentation change must not alter account permissions or MFA requirements.
- **Still open:** Tablet transition, whether mobile account surface is a route or modal, deep-link support, and exact close/back behaviour.


### D6a — Multi-role account presentation
- **Owner choice:** C — show the primary role prominently, with all other assigned roles underneath.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** The account surface identifies the primary role clearly and lists every other currently assigned role as secondary information.
- **Safeguards:** Roles and primary-role designation must come from authoritative server-side account/session data. UI ordering and labels do not grant, remove, or elevate permissions. Do not infer a role from a page route, stale cache, or user-editable profile field. Handle accounts with no active role and with multiple equal-priority roles without inventing a hierarchy.
- **Still open:** The source of truth for primary role, role priority rules (if any), how volunteer/event-scoped roles are shown, and how suspended/expired assignments are represented.


### D6b — Account status versus role badges (GUEST label issue)
- **Owner choice:** C — show a distinct account-status badge (e.g. Guest, Pending verification, Active, Suspended) separately from role badges.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Account lifecycle/status and assigned roles are presented as separate concepts. An authenticated active account may show Active status plus its primary/secondary roles; a genuine guest session shows Guest status without implying an authenticated account role.
- **Safeguards:** Status must come from authoritative session/account state, not client-side assumptions. Define exact status enum and precedence from backend schema. Never use a visual badge as an authorization control. Do not show contradictory combinations; if status cannot be established, show a neutral loading/unknown state rather than guessing.
- **Still open:** Map existing database status values and guest-session semantics to user-facing labels; decide how suspended, pending, disabled, deleted, and expired sessions are handled; audit why the recording displayed GUEST alongside Super Admin/Volunteer context.


### D7a — Feedback & surveys loading, timeout, and recovery
- **Owner choice:** C — show a skeleton, a clear timeout/error state, Retry, and preserve previously loaded data when safe.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Display a non-blocking skeleton while live data loads. If the request exceeds an agreed timeout or fails, replace the indefinite loading state with a clear explanation and Retry action. Previously loaded data may remain visible with a stale-data timestamp/notice when safe and relevant.
- **Safeguards:** Do not present stale data as live. Respect authorization and privacy when caching survey/feedback data. Distinguish empty results, permission denial, network failure, server failure, and timeout. Retry must be bounded/backoff-aware and must not create duplicate submissions.
- **Still open:** Timeout threshold, skeleton layout, stale-data age limit, cache scope, and whether the page supports offline read-only mode.


### D7b — Feedback & surveys loading timeout
- **Owner choice:** D — use an adaptive timeout based on observed request/network conditions.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Use a bounded adaptive timeout informed by request type and measured latency/network signals where available. Always enforce a hard maximum so the interface cannot remain in an indefinite loading state. Provide a clear retry/error state when the deadline is reached.
- **Safeguards:** Do not rely solely on unreliable browser network labels. Avoid overly aggressive timeouts on slower networks, including users in regions with variable connectivity. Use request cancellation where safe, prevent duplicate retries/submissions, and distinguish timeout from server-declared errors.
- **Still open:** Initial timeout, adaptive calculation/window, hard maximum, retry backoff, and whether read-only requests and form submissions need different policies. Form submissions must avoid duplicate writes and use idempotency where supported.


### D7c — Previously loaded Feedback & surveys data
- **Owner choice:** C — keep previously loaded data visible, show its last-updated time, and offer Retry.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** If refresh fails, retain the last successfully loaded data when safe, label it as potentially outdated, show the last successful update time, and provide Retry.
- **Safeguards:** Never label retained data as live. Respect authorization, privacy, and cache expiry. Clear sensitive data on sign-out/account switch or when access is revoked. For data that is unsafe to display stale, show an unavailable state instead.
- **Still open:** Maximum stale age, which fields may be cached, timestamp format/time zone, and offline behaviour.


### D8a — Support request history empty state
- **Owner choice:** C — show a helpful empty state, explain how support requests work, and provide a Create support request action.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** When the API successfully returns an empty request list, explain that no requests have been submitted, briefly describe what happens after a request is created, and provide a clear Create support request action.
- **Safeguards:** Distinguish a genuine empty response from loading, network failure, authorization failure, and server error. Never show the empty state as a substitute for a failed API request. Preserve existing support submission, ownership, visibility, and status-transition rules.
- **Still open:** Empty-state copy, request lifecycle explanation, whether drafts are supported, and what happens for users who cannot create requests.

### D8b — Support request history loading and failure states
- **Owner choice:** C — retain safe previously loaded data when available; otherwise show a clear error with Retry.- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** While loading, show a skeleton. On refresh failure, retain previously loaded requests if still authorized and within the safe freshness window, display their last-updated time and a stale-data notice, and provide Retry. If no safe prior data exists, show a clear error and Retry rather than a false empty state.- **Safeguards:** Distinguish empty, loading, unauthorized, network, timeout, and server-error states. Clear cached requests on sign-out/account switch or access revocation. Never expose another user's support requests or present stale statuses as current.
- **Still open:** Cache freshness window, whether status changes should force refresh, and whether support creation remains available during history API outages.

### D9a — Mobile registration list presentation
- **Owner choice:** C — show compact registration cards; tapping a card opens full registration details.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** On mobile, each registration is represented by a readable card showing the most important summary fields. Tapping the card opens a detail view with the complete registration information and existing permitted actions. Desktop may retain a table where it remains usable.
- **Safeguards:** Preserve all existing registration fields, status meanings, ticket types, event links, QR/ticket access, and role-based actions. Do not hide critical status or deadlines in the detail view. Only expose fields/actions the current user is authorized to see. Ensure cards are keyboard accessible and have clear action affordances.
- **Still open:** Which fields appear in the summary, card ordering/filtering, whether detail opens as a route or panel, and desktop/tablet breakpoint behaviour.


### D9b — Registration card summary fields
- **Owner choice:** C — show the fields in option B plus registration ID and important event details.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** The mobile summary card includes event name, date, ticket type, registration status, QR/ticket availability, registration ID, and concise important event details. Full registration information and existing permitted actions remain available in the detail view.
- **Safeguards:** Do not expose private/internal fields or QR credentials beyond the existing authorization rules. Registration ID must be displayed accurately and must not be treated as an authorization secret. Keep cards readable at narrow widths; move secondary event details into a well-structured secondary area rather than allowing overflow.
- **Still open:** Exact definition of “important event details”, card field order, handling long event names/IDs, and which details are hidden behind expansion on 320px screens.


### D9c — Registration detail presentation
- **Owner choice:** C — full-screen details page on mobile and side panel on desktop.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Tapping a registration card opens a dedicated full-screen detail experience on mobile and a contextual side panel on desktop. Preserve deep-linking and browser back behaviour where compatible with existing routes.
- **Safeguards:** Keep all existing registration/ticket permissions and actions unchanged. Side panel and full-screen view must expose the same authorized information. Preserve focus management, screen-reader announcements, safe-area spacing, and unsaved-change handling.
- **Still open:** Tablet transition, whether desktop panel is dismissible by Escape/outside click, deep-link URL shape, and how the detail view behaves if the registration is no longer available.


### D10a — Fixed bottom navigation and content clearance
- **Owner choice:** C — keep bottom navigation fixed, dynamically account for its height and device safe area, and ensure page content never sits underneath it.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Retain fixed bottom navigation where appropriate. Main content and scroll containers reserve sufficient clearance based on the actual rendered navigation height plus device safe-area inset. Floating actions (including QR Scanner) coordinate with the same layout measurements.
- **Safeguards:** No buttons, table rows, form fields, dialogs, or final content may be obscured. Recalculate for orientation changes, viewport resizing, browser chrome changes, PWA standalone mode, keyboard display, and navigation visibility changes. Avoid hard-coded padding that becomes incorrect across devices.
- **Still open:** Whether bottom navigation is present on every route, exact hide/show rules, keyboard-open behaviour, and whether desktop uses a different footer/navigation pattern.


### D10b — Bottom navigation visibility rules
- **Owner choice:** C — hide bottom navigation only on dedicated full-screen experiences, such as QR Scanner and full-screen account/registration details.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Keep bottom navigation visible on normal pages. Hide it on explicitly designated focused full-screen routes where it would obstruct the task or consume critical space.
- **Safeguards:** Define an explicit route-level allowlist for full-screen experiences; do not hide navigation based on fragile URL substring checks. Ensure clear Back/Close navigation and preserve browser history. The QR Scanner must retain its own Pause/Stop controls and safe exit. Recompute content viewport and floating-action placement when navigation is hidden/restored.
- **Still open:** Exact route allowlist, tablet/desktop rules, transition animation, and whether immersive mode is ever appropriate for camera scanning.


### D5c — Sign out control placement
- **Owner choice:** B — keep Sign out only inside the account menu.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Remove duplicated Sign out controls from the global header and My Hub page content. Provide one consistent Sign out action in the account menu/panel.
- **Safeguards:** Use the existing secure logout/session-revocation flow. Confirm only if the current product flow requires it; do not introduce unnecessary friction. Clear account-scoped cached data and preferences as specified, and return to the appropriate public/login route. Do not change session expiry or MFA policy.
- **Still open:** Whether to show a confirmation prompt, exact post-logout destination, and behaviour with unsaved form changes.


### D11a — My passes organization and lifecycle- **Owner choice:** C — show Active and Upcoming passes first, with Expired/Cancelled passes in a separate expandable history section.
- **Status:** Proposed; not approved for implementation.- **Expected behaviour:** Prioritize currently usable and future-valid passes. Keep expired and cancelled passes accessible in a clearly labelled, expandable history section.
- **Safeguards:** Derive pass status from authoritative ticket/pass state and event timing rules. Do not equate event-ended with ticket-invalid unless the business rules say so. Counts must reconcile with the records in each section. Preserve refund/cancellation distinctions and ticket/QR access rules.- **Still open:** Exact status definitions, timezone handling, sort order, treatment of refunded/voided passes, and whether history is expanded by default.


### D11b — My passes count presentation
- **Owner choice:** C — show Active and Upcoming counts prominently, with the History count inside the expandable history section.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Display separate counts for Active and Upcoming passes near the top of My passes. Show the Expired/Cancelled history count within or alongside its expandable section.
- **Safeguards:** Counts must be derived from the same authoritative pass dataset and filters as the displayed records. Avoid double-counting passes across categories. Distinguish cancelled/refunded states where business rules require it. If counts fail to load, show an unavailable state rather than misleading zeroes.
- **Still open:** Whether zero counts are shown, exact labels, and how loading/stale counts are presented.


### D11c — Pass validity and event lifecycle semantics
- **Owner choice:** C — determine pass validity from ticket status, event timing, and cancellation/refund state, displaying these as separate pieces of information.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Do not infer ticket validity from event-ended status alone. Present ticket state (e.g. valid/used/void), event timing (upcoming/ongoing/ended), and cancellation/refund state as distinct facts according to the existing business rules.
- **Safeguards:** Preserve backend ticket state and scan validation as authoritative. Never reactivate, invalidate, or modify tickets merely to change their display. Keep counts consistent with the agreed category rules and distinguish cancelled, refunded, used, and expired where supported by the schema.
- **Still open:** Exact existing status enums and precedence, event timezone rules, check-in window rules, and user-facing labels. Audit production schema/API before finalizing mapping.


### D12a — Home hero image loading and fallback
- **Owner choice:** C — use an optimized responsive image, reserved layout space, blurred placeholder, and graceful fallback if loading fails.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Reserve the hero image's aspect ratio/dimensions before loading to prevent layout shift. Serve appropriately sized responsive assets and modern formats where supported. Display a lightweight blurred placeholder, then reveal the final image smoothly. If loading fails, show a designed fallback that preserves layout and text contrast.
- **Safeguards:** Avoid loading oversized assets on mobile or slow connections. Preserve meaningful alt text and decorative-image semantics. Respect reduced-motion preferences. Ensure hero text/controls remain readable over both image and fallback. Do not lazy-load the primary above-the-fold hero in a way that delays Largest Contentful Paint; prioritize/preload it where measurements justify.
- **Still open:** Exact responsive breakpoints/srcset strategy, image format/quality, placeholder source, cache headers, fallback artwork, and whether hero assets vary by locale/theme.

### Still to decide for Phase 1
- Exact compact-header layout and breakpoint behaviour.
- Whether Volunteer and Administrator workspaces appear as separate groups, menus, or role selectors.
- Exact Personal and Administrator tab inventories and ordering.
- **Proposed direction (owner choice B):** On mobile, keep Personal navigation visible and place Administrator destinations inside an expandable Administrator workspace section. This is a proposed direction only; the expansion interaction, exact tab inventory/order, and responsive details remain open. On desktop, evaluate a fuller grouped layout.
- How the active tab is indicated and automatically scrolled into view.
- Scroll cues, edge fade, keyboard support, focus behaviour, and screen-reader labels.
- QR Scanner placement, icon/label, and behaviour for accounts with multiple roles.
- Russian translations, long-label handling, and 320px viewport behaviour.
- Desktop/tablet behaviour and sticky-header interaction.

**Owner's follow-up choice (2026-12-25):** Option B — Personal row remains visible; Administrator workspace is expandable on mobile. Status remains Proposed, not approved for implementation.

**Implementation gate:** These three choices are recorded as proposals only. No code, routes, permissions, API, database, or production deployment changes are authorized by this entry.

### D12b — Overall mobile performance strategy
- **Owner choice:** C — balance fast initial rendering with lightweight animation, lazy loading below the fold, and optimized assets.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Prioritize a fast first render and responsive interaction. Retain purposeful, lightweight animations where they do not delay content or controls. Lazy-load below-the-fold images and non-critical modules; optimize image dimensions/formats, fonts, scripts, and caching; reserve media dimensions to prevent layout shifts. Keep critical above-the-fold content, including the home hero, appropriately prioritized.
- **Safeguards:** Respect `prefers-reduced-motion`; provide a usable experience when motion is reduced or unavailable. Do not lazy-load critical content or make essential actions wait for decorative effects. Preserve keyboard, screen-reader, contrast, and text-scaling support. Test on representative mobile devices and constrained/variable networks, including Russian-network conditions, and measure Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS). Do not introduce a VPN/proxy or change backend architecture as part of this visual/mobile repair decision.
- **Still open:** Performance budgets and target thresholds, representative device/network test profiles, cache policy, and which animations are retained or removed.

### D13a — Enterprise accessibility programme
- **Owner choice:** C — establish an enterprise accessibility programme, using WCAG 2.2 Level AA as the measurable conformance baseline.
- **Status:** Proposed; not approved for implementation.
- **Expected behaviour:** Apply WCAG 2.2 AA criteria across EventHub's responsive web and PWA experiences. Include keyboard-only operation, semantic structure and screen-reader support, visible and unobscured focus, sufficient contrast, text resizing/reflow, accessible names and instructions, accessible forms/dialogs/error states, and appropriately sized and spaced touch targets. Respect reduced-motion preferences and preserve functionality when animation is disabled.
- **Quality programme:** Add automated accessibility checks to CI/CD, but do not treat automated scans as proof of conformance. Include manual keyboard and screen-reader testing, assistive-technology/device coverage, periodic expert audits, documented findings and remediation, and accessibility regression checks for critical journeys. Make accessibility a release gate for material UI changes, with documented exceptions and remediation ownership.
- **Safeguards:** Target WCAG 2.2 AA without claiming certification or conformance until evaluation evidence supports it. Test representative English and Russian interfaces, narrow mobile viewports, browser zoom/text scaling, light/dark themes, PWA standalone mode, and critical registration, ticket, QR scanner and account workflows. Preserve server-side authorization and existing security controls. Do not let accessibility overlays or automated fixes replace accessible product implementation.
- **Still open:** Audit cadence and scope, supported browser/assistive-technology matrix, CI thresholds and exception policy, issue severity/SLA, ownership, and evidence required for release sign-off.

### D13b — Accessibility testing coverage

- **Owner choice:** C — Enterprise accessibility testing.
- **Status:** Proposed; not approved for implementation.
- **Decision:** Establish a comprehensive accessibility verification programme combining automated scans, manual testing, screen-reader testing, and real-device validation. Include NVDA and VoiceOver, Android TalkBack, and a documented browser/device compatibility matrix. Add automated regression tests for critical user journeys and publish accessibility findings in each release report. Critical accessibility failures block release unless an explicitly documented, time-bound exception is approved by the designated owner.
- **Safeguards:** Automated scans are supporting evidence, not proof of accessibility. Validate keyboard navigation, focus order and visibility, semantics and accessible names, contrast, zoom/reflow, forms and error handling, dialogs, reduced motion, and touch targets. Cover English and Russian, narrow mobile layouts, supported desktop/mobile browsers, and PWA installation/runtime. Test the registration, ticket, QR scanner, account, and role-based workflows. Record test environments, findings, severity, remediation owner, retest evidence, and any approved exception. Do not claim WCAG conformance or certification without sufficient documented evidence.
- **Still open:** Final browser/OS version support matrix, named release approver, critical-failure definition, exception authority and expiry, remediation SLAs, and the exact release-report format.
- **Implementation gate:** No implementation or production changes are authorized by this proposed decision.

### V13 — Russian localization and mobile label handling
- **Owner choice:** C — Enterprise localization and responsive label handling.
- **Status:** Proposed; not approved for implementation.
- **Decision:** Establish reviewed English and Russian UI terminology, with context-aware concise labels for narrow layouts and full accessible names for assistive technology. Navigation and page content must remain readable without clipping, unintended overlap, or loss of meaning. Design localization support so additional languages can be added without restructuring navigation.
- **Acceptance coverage:** Test at 320px, 360px, 390px, tablet, and desktop widths; include long Russian translations, navigation labels, buttons, form fields, status labels, validation/error messages, browser zoom, text scaling, keyboard navigation, and screen readers. Verify both ordinary browser and installed PWA modes.
- **Safeguards:** Do not truncate meaningful labels without an accessible full name and an appropriate visible alternative. Do not rely on fixed-width controls or English-only assumptions. Use approved translations rather than ad hoc abbreviations; preserve consistent terminology across registration, tickets, support, account, and role workspaces.
- **Still open:** Translation owner/review workflow, terminology glossary, locale fallback behaviour, plural/date/number formatting rules, and the final supported language list.
- **Implementation gate:** No implementation or production changes are authorized by this proposed decision.

### V14 — Role-aware workspace navigation
- **Owner choice:** C — Enterprise role-aware navigation with distinct workspaces.
- **Status:** Proposed; not approved for implementation.
- **Decision:** Keep Personal navigation immediately accessible and organize Volunteer and Administrator destinations into separate, clearly labelled expandable workspaces. Display only workspaces and destinations the signed-in user is authorized to access. Automatically expand the workspace containing the active route, preserve the user's workspace preference where appropriate, and adapt the navigation layout for mobile, tablet, and desktop. Provide prominent QR Scanner access only where the user's scanner permission allows it.
- **Expected behaviour:** Personal, Volunteer, and Administrator must be visually and semantically distinct; avoid mixing destinations into one ambiguous tab strip. On mobile, use compact expandable workspace sections to conserve vertical space. On wider screens, use a fuller grouped layout where appropriate. Deep links and browser back/forward navigation must continue to work. Active-route indication and focus/scroll positioning must remain clear.
- **Safeguards:** The server remains the sole authority for roles and permissions. Client-side visibility, saved expansion state, and navigation preferences are presentation only and must never grant access. Do not assume every Volunteer or Administrator has QR Scanner permission. Preserve existing routes, role checks, Super Admin protections, MFA, and audit/security controls. Never silently remove an authorized destination.
- **Acceptance coverage:** Test Personal-only, Volunteer-only, Administrator-only, Super Admin, and multi-role accounts; unauthorized direct-route attempts; active-route auto-expansion; saved preference behaviour; narrow mobile, tablet, desktop, English and Russian; keyboard and screen-reader operation; PWA mode; and browser back/forward.
- **Still open:** Authoritative route/destination inventory for each role, exact workspace ordering, desktop grouping details, preference storage and reset rules, and the precise scanner-permission mapping.
- **Implementation gate:** No implementation or production changes are authorized by this proposed decision.

### D13c — Accessibility issue severity and remediation
- **Owner choice:** C — Enterprise severity governance and remediation.
- **Status:** Proposed; not approved for implementation.
- **Decision:** Establish a formal accessibility defect severity matrix with named remediation owners, target remediation SLAs, escalation for overdue findings, documented exceptions with an expiry/review date, and release-blocking rules for critical and high-impact defects. Track each finding from discovery through remediation, retesting, and closure.
- **Severity framework:** Critical — a core journey or essential function is unavailable to users with disabilities, with no reasonable accessible workaround; block release and escalate immediately. High — a substantial barrier affects a major task or user group; block release by default, with only a formally approved, time-limited exception. Medium — a meaningful but narrower barrier with a viable workaround; assign a remediation deadline and track to closure. Low — a minor usability or clarity issue; prioritize in the backlog with an owner and target date. Severity must be assigned based on user impact, affected journey, scope, and availability of an accessible workaround, not solely on automated scanner scores.
- **Governance:** Every finding records affected criterion/user impact, reproduction steps, browser/device/assistive technology, severity, owner, due date, remediation, retest evidence, and exception details if applicable. Overdue critical/high findings escalate to the designated release owner. Exceptions require a documented rationale, risk/impact assessment, compensating accessible alternative where possible, accountable approver, expiry date, and follow-up plan. An exception must never silently become permanent.
- **Safeguards:** Automated scan results support but do not determine severity or prove conformance. Do not waive legal or contractual obligations through an internal exception. Re-test fixes with the affected assistive technology and relevant manual checks. Preserve the WCAG 2.2 AA target and do not claim conformance without sufficient evidence.
- **Still open:** Named accessibility owner and release approver, exact SLA durations by severity, exception approval authority, and escalation timetable.
- **Implementation gate:** No implementation or production changes are authorized by this proposed decision.

### D14 — Release structure, rollback plan and deployment gates
- **Owner decision:** Adopt an enterprise, staged release process for the EventHub frontend on GitHub Pages and backend services on Cloudflare Workers/D1.
- **Status:** Proposed owner decision; not approved for implementation or production deployment.
- **Release structure:** Keep changes in reviewable, scoped pull requests. Require automated CI checks and code review before merge. Validate the integrated build in a non-production environment using production-like configuration and test data. Promote an identified, immutable frontend build and corresponding Worker version only after acceptance checks pass. Keep frontend and backend changes independently deployable where compatibility permits; coordinate releases when an API contract requires it.
- **Deployment gates:** (1) CI build, lint/type checks and relevant unit/integration tests pass; (2) security, dependency and secret checks pass; (3) accessibility checks and required manual verification are complete for affected journeys; (4) English/Russian responsive tests and supported browser/PWA checks pass; (5) critical registration, ticket, QR scanner, role authorization, account/session and support workflows pass; (6) API contract and database migration compatibility are verified; (7) release notes, monitoring signals, rollback target and accountable approver are recorded. No critical/high-severity accessibility or security defect may ship without an explicitly authorized, documented exception under the applicable governance policy.
- **Database and API safety:** Use backward-compatible, expand-and-contract D1 migrations. Prefer additive schema changes first; deploy code that can operate with both old and new schema states; backfill and verify before removing obsolete fields in a later release. Do not combine destructive schema changes with an irreversible deployment. Confirm migration backup/restore or recovery procedure and test it before production use. Preserve existing routes, authorization, MFA, ticket/QR validation, registration, attendance and payment invariants.
- **Rollout and monitoring:** Deploy backend changes in a controlled sequence, verify Worker health and API smoke tests, then publish the matching frontend build when compatible. Use a small-scope/canary or staged exposure where the platform and architecture support it; otherwise use a controlled low-risk release window with immediate post-deploy verification. Monitor Worker errors, latency, API availability, D1 errors, frontend load/runtime errors, registration completion, ticket/QR operations, authentication failures and key Web Vitals. Define alert thresholds and an observation window before release.
- **Rollback:** Maintain the last known-good Git commit/build and Cloudflare Worker version. If a gate fails or monitoring shows material regression, stop promotion and revert the frontend to the previous known-good artifact and/or roll back the Worker version using the supported Cloudflare deployment controls. For D1, do not assume schema rollback is safe: use forward-fix or a rehearsed restore procedure appropriate to the migration. Document decision authority, rollback triggers, exact commands/actions, verification checks, and user-impact communication before release.
- **Post-release verification:** Run production smoke tests for public pages, sign-in/session, role-specific navigation, registration, ticket/pass display, QR scanning (with authorized test accounts), support history, and key mobile/PWA layouts. Verify logs/metrics and compare error/latency and Web Vitals against the pre-release baseline. Keep the release open for an agreed observation period and close only after evidence is recorded.
- **Safeguards:** Never expose secrets in GitHub Pages, source maps, logs or client bundles. Do not weaken authorization or Super Admin MFA to make tests pass. Do not perform destructive D1 operations without a verified recovery path. Do not deploy directly from an unreviewed working tree or treat a successful build as production acceptance.
- **Still to operationalize:** Exact staging environment and data strategy, CI workflow/tooling, approval owners, numerical SLO/alert thresholds, canary capability, observation duration, backup retention, and tested Cloudflare rollback/restore runbooks.
- **Implementation gate:** This is a release-governance proposal only. It authorizes documentation and planning, not code changes, migrations, secrets changes, deployment, or production operations.

