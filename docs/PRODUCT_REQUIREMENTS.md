# Product Requirements — KSMU Hostel 5 EventHub

> **Scope update — 25 December 2026:** Super Admin AI assistant/dashboard/inference is retired and is not an active product requirement. See [the retirement decision](decisions/RETIRE_SUPER_ADMIN_AI_2026-12-25.md). The Super Admin role, identity security and deterministic operations remain in scope.

## 1. Vision and goals

Create a public-facing, bilingual event discovery and registration platform for KSMU Hostel 5. Visitors can discover public events without an account. Participants sign in to register and manage passes. Volunteers use an event-scoped dashboard and scanner. Admins manage only the events and capabilities explicitly assigned to them. The Primary Owner (the Super Admin role) controls the platform through the highest authorized permissions.

The website, role dashboards and existing VK Mini App must use shared authoritative event and attendance data. The product should feel like a premium community destination, not a generic student portal.

### Product identity

- English: **KSMU Hostel 5 — Events & Community**
- Russian: **Общежитие № 5 КГМУ — События и сообщество**
- Default language: detect browser language; Russian browsers receive Russian, English is the fallback for other languages.
- Always provide a manual EN/RU switch.
- Event titles, descriptions, categories, forms, notices, notifications, certificates and relevant system copy must support both languages.

## 2. Audiences and primary journeys

### Visitor
1. Opens the public homepage.
2. Browses featured/upcoming events, calendar and categories without signing in.
3. Searches and filters events.
4. Opens an event detail page and sees eligibility, sessions, ticket types, capacity, venue, language and fee information.
5. Signs in or creates an account only when registration requires it.

### Participant
1. Uses the common account sign-in page.
2. Completes email verification and any configured phone verification.
3. Selects an event session and eligible ticket type.
4. Completes the event's configurable registration form.
5. Completes payment when required.
6. Receives pending/confirmed/waitlisted/rejected status.
7. Receives a valid QR pass only when approval and payment conditions are satisfied.
8. Uses the dashboard for upcoming registrations, QR passes, history, receipts, notifications, cancellation/refund requests and profile settings.

### Volunteer
1. Receives an invitation from an administrator.
2. Accepts the invitation and creates/activates an account.
3. Signs in through the common sign-in experience.
4. Sees only assigned events, stations and permitted actions.
5. Uses mobile camera scanning, manual token entry or a photo fallback where supported.
6. If offline, captures are queued locally and visibly marked pending; the UI must never claim attendance is recorded before server verification.
7. When online, queued scans are verified and synchronized with duplicate protection and an auditable result.

### Event-scoped Admin
1. Is assigned to one or more events by the Primary Owner or an authorized administrator.
2. Receives only explicitly granted event-specific capabilities.
3. Manages permitted event content, sessions, ticket inventory, participants, announcements and operational tasks.
4. Reviews activity and reports only within the assigned scope, without acquiring platform-wide privileges.

### Administrator
1. Uses the same sign-in entry point.
2. Receives capabilities from server-side roles/permissions, never from a client-selected role.
3. Manages events, categories, forms, sessions, tickets, registrations, volunteers, stations, communications, media, certificates, analytics and platform settings according to assigned permissions.
4. All sensitive changes are audited.

## 3. Functional requirements

### FR-01 — Public event discovery
- Public homepage with featured banners, upcoming events, recently published events, calendar, category navigation, search and filters.
- Event cards show date/time, venue, category, availability and a clear detail/registration action.
- Support public, unlisted, private and invitation-only visibility.
- Do not require sign-in to browse public event information.

### FR-02 — Unified identity and authentication
- One common sign-in/sign-up experience.
- Email/password and verified email flows; Google and VK sign-in are requested, with linked identities resolving to one account.
- Preserve existing VK identities and registrations; do not silently merge accounts based only on matching email.
- Admin-invited volunteer onboarding.
- Account recovery and secure session management. Two-factor authentication is not part of the approved current specification.
- Role assignment is server-controlled; users cannot self-select or elevate roles.
- **Decision required:** current staging OAuth setup supports Google and Telegram OIDC, while another auth document describes Google/Yandex/VK and the product requirement requests Google/email/VK. Select and implement a single authoritative provider matrix before enabling public OAuth. Telegram notifications are a separate integration and must not be confused with Telegram login.

### FR-03 — Event and category management
- Create, edit, publish, unpublish and archive events.
- Preserve archived event data and keep authorized historical read access.
- Default categories: Sports, Cultural, Academic, Entertainment, Social, Competitions and Celebrations.
- Admin-managed custom categories with English and Russian labels.
- Event media: cover image, multiple photos/videos, past-event galleries and bilingual captions.

### FR-04 — Sessions and schedules
- An event can contain multiple sessions with separate dates, start/end times, venues and capacities.
- Admin configures whether a participant may select one or multiple sessions.
- Enforce schedule-conflict rules when multi-session selection is enabled.
- Session-specific registration state, ticket inventory, QR entitlement, volunteer assignments and attendance reporting.

### FR-05 — Registration and forms
- Account-based registration; event discovery remains public.
- Standard identity/contact fields plus an event-level form builder.
- Supported field types include text, email, phone, number, date, textarea, select, checkbox and multiple choice.
- Configure required/optional status, validation, help text and EN/RU labels.
- Registration approval is configurable per event: automatic confirmation or manual review.
- Status lifecycle must include pending, confirmed/approved, rejected, cancelled and waitlisted as applicable.
- Participants can see the current status and relevant next steps.

### FR-06 — Capacity and waiting lists
- Per-event and per-session capacity.
- Per-ticket-type capacity.
- Admin chooses close-at-capacity, waitlist, or allow over-capacity behavior.
- Configurable waitlist promotion when a place becomes available.
- Capacity changes and promotions must be concurrency-safe and auditable.

### FR-07 — Ticket types and transfers
- Admin-defined ticket types such as Standard, VIP, Guest and custom types.
- Each type may define price/currency, capacity, benefits, eligibility, sale window and registration rules.
- Ticket transfers are outside the currently approved production scope. Preserve existing compatibility tables and records; do not expose transfer controls or claim transfer support unless separately approved and fully verified.
- Any legacy transfer records and compatibility structures must be preserved, but transfer workflows remain disabled and outside current approved scope.

### FR-08 — Payments and refunds
- Support free events and controlled manual/in-person payment verification. Online payment gateways remain disabled until a real provider is configured, secured and tested.
- Payment states: unpaid, pending, paid, failed and refunded (plus partial-refund representation where applicable).
- Admin verification for in-person payments.
- Record payment verification and any authorized manual refund decisions with amount, reference, reason and audit history. Do not promise automated gateway refunds while online payments are disabled.
- QR validity must respect both registration approval and required payment status.
- No payment processor is assumed or enabled. Never store card data directly or issue a confirmed paid ticket before authorized payment verification.

### FR-09 — QR passes and check-in
- Issue a pass only after all configured confirmation and payment conditions are met.
- Secure, opaque, revocable QR credential; never expose private participant data in the QR payload.
- Validate event, session, ticket, credential status and eligibility server-side.
- Multiple entrances/check-in stations share authoritative attendance state.
- Station-specific volunteer assignments and station-wise reporting.
- Duplicate check-in prevention across all stations.
- Support instant check-in or a participant-detail confirmation step, configurable per event.
- Record volunteer identity, station, event/session, timestamp, decision and audit context.

### FR-10 — Volunteer operations
- Admin email invitation; no self-service role elevation.
- Event-specific assignments and granular capabilities.
- Volunteer dashboard shows only assigned events/stations and permitted actions.
- Scanner supports camera, manual entry and a suitable fallback; test on mobile Safari, Chrome and VK in-app browser.
- Offline scans are a local pending queue only; server verification is the source of truth.
- Retry/sync must be idempotent and preserve device capture time plus server verification time.

### FR-11 — Participant dashboard
- Upcoming and past registrations.
- Approval, payment and waitlist status.
- QR passes and downloadable confirmations.
- Payment history and receipts.
- Notifications and event announcements.
- Profile editing and verification state.
- Cancellation/refund requests according to event policy.
- Session/ticket detail and transfer history.

### FR-12 — Event-scoped Admin workspace
- Admins may be assigned to multiple events with explicit event-level capabilities.
- Event-specific permissions, task assignment, deadlines and volunteer coordination.
- Activity history and event-scoped reports.
- Admins cannot access unrelated events or platform-wide account data unless separately authorized.

### FR-13 — Admin control centre
- Event, category, session, ticket and media management.
- Registration review, participant search, waitlist and capacity controls.
- Volunteer invitations, assignments, station configuration and permissions.
- Attendance review, audit history and exports.
- Payment verification and refund tracking.
- Verified-attendee feedback/surveys, community moderation and announcements. Certificate issuance remains outside current approved scope.
- Analytics, platform settings, localization and integration management.
- Super Admin and explicit granular permissions within the four-role model; no fifth Organizer role. Only the Primary Owner manages Admin privilege elevation.

### FR-14 — Notifications and reminders
- Email and in-site notifications for participants, volunteers and authorized admins.
- Event-configurable schedules and personalized reminders.
- Registration confirmation, approval/rejection, QR availability, payment verification, waitlist, cancellation, schedule/venue changes and event announcements.
- Delivery status/history, retries and user notification preferences.
- English/Russian templates.
- Push notifications are an optional channel subject to platform/browser support and user consent.

### FR-15 — Announcements and community
- Public announcements, event-specific messages and targeted audiences (confirmed, pending, waitlisted, volunteers).
- Event discussion, Q&A, comments, replies, reactions and polls.
- Moderation, reporting, rate limits and event-scoped Admin controls.
- Private event content visible only to eligible users.
- Delivery and moderation actions are auditable.

### FR-16 — Certificates (reserved / not currently enabled)
- Preserve the existing certificate record(s) and compatibility schema.
- Do not expose certificate generation, bulk issuance, reissue or public verification as available functionality until separately approved and implemented with production acceptance tests.

### FR-17 — Feedback and surveys
- Custom post-event surveys, ratings, comments and suggestions.
- Anonymous or identified submissions, configured per survey.
- Public/private feedback visibility controls.
- Event evaluation analytics.
- Prevent unauthorized access to identifiable responses.

### FR-18 — Analytics and exports
- Live registration, attendance and capacity dashboards.
- Ticket sales, revenue, payments and refunds.
- Session/event comparisons and trends.
- Participant engagement, Volunteer operations and event-scoped Admin activity.
- Feedback statistics; certificate statistics remain unavailable while certificate issuance is out of scope.
- Filters, date ranges and custom reports.
- CSV/Excel exports; PDF report generation where supported.
- Apply role-based row-level visibility and protect personal data in exports.

### FR-19 — Universal search
- Search events, sessions, categories, announcements and discussions, subject to visibility and authorization.
- Participant/volunteer search only for authorized staff.
- English/Russian search and filters.
- Search results must enforce the same access controls as the underlying resource.

### FR-20 — PWA and VK continuity
- Installable PWA on supported mobile/desktop platforms.
- App-like navigation, safe automatic updates and selected offline capabilities.
- Push notifications where supported and consented.
- Keep the existing VK Mini App, VK launch authentication and integrations operational.
- PWA, public site and VK Mini App use the same backend records and business rules.

### FR-21 — Accessibility and personalization
- WCAG 2.2 AA-oriented implementation and validation.
- Keyboard navigation, screen-reader semantics, focus visibility and accessible form errors.
- Contrast, text-size and reduced-motion controls.
- Manual QR/token fallback for users or devices unable to use a camera.
- Use the approved fully dark Living Titanium design system. Do not introduce a light theme or system theme toggle. Branding and event-level content styling must preserve approved accessibility and brand rules.

## 4. Non-functional requirements

- Mobile-first, responsive layout.
- Secure-by-default authorization and server-side validation.
- Idempotent registration, payment-verification and attendance operations; ticket-transfer workflows are disabled.
- Observability without logging secrets, QR tokens or unnecessary personal data.
- Bilingual content parity.
- Performance budgets for mobile and image optimization.
- Resilient behavior during partial outages; no false success states.
- Additive, reviewed database migrations and tested backups.
- Preview/beta/production separation and tested rollback.

## 5. Acceptance principles

A feature is accepted only when:
1. Its server-side authorization and validation are tested.
2. EN/RU content and mobile layouts are verified.
3. Data consistency, duplicate handling and audit behavior are verified.
4. Relevant accessibility checks pass.
5. Failure and offline states are tested.
6. Existing VK Mini App behavior and historical data remain intact.
7. Evidence is recorded in the release checklist.


## 6. Primary Owner — Events & Registrations Management Centre

The **Primary Owner** is the product-facing designation for the existing **Super Admin** role. It is not a fifth role and must not introduce a separate or client-selectable privilege tier. The platform retains the agreed four roles: Super Admin (Primary Owner), Admin, Volunteer and Guest. The Primary Owner receives the highest authorized platform control; all other roles remain least-privilege and event-scoped as applicable.

The Primary Owner dashboard must provide one coherent **Events & Registrations Management Centre** with these areas:

- **Events:** create, view, edit, duplicate where safe, publish/unpublish, schedule, cancel, archive and restore eligible archived events; manage event details, visibility, sessions, venues, capacity, ticket rules and event-level access.
- **Forms:** create and version event registration forms; manage field types, labels in English/Russian, required/optional rules, validation, conditional logic where supported, consent text and submission windows. Preserve submitted answers against the form version used at submission.
- **Registrations:** search, filter, inspect, review, approve, reject, cancel and correct registrations; manage waitlists and capacity; perform authorized bulk actions and exports. Corrections and overrides require a reason and immutable audit history. Never silently overwrite submitted answers or erase historical registration records.
- **Tickets:** issue and reissue eligible tickets, inspect status, revoke or invalidate credentials, manage ticket types and verify check-in eligibility. Transfers remain disabled/out of scope. Ticket credentials must be opaque, unique, revocable and validated server-side; never expose participant personal data in QR payloads. A ticket must not become valid before the event's approval and payment conditions are satisfied.
- **Volunteers:** invite and manage volunteer assignments, shifts, stations and event-scoped permissions; review verified attendance/hours and correct records only with a reason and audit trail. Volunteers see only assigned duties and the minimum participant information needed to perform them.
- **Communications:** compose, preview, schedule and send authorized event communications and announcements using configured email, in-app and Telegram channels; manage bilingual templates, target audiences, delivery status, retries and suppression/preferences. Delivery must be tracked and deduplicated; never display an unverified send as delivered.
- **Analytics:** view real Cloudflare-backed event and platform metrics, registration funnels, capacity, waitlists, attendance, ticket status, volunteer activity, communications and feedback; filter by event/date and export only authorized data. Never fabricate or infer missing metrics as facts.
- **Settings:** manage permitted event configuration, platform defaults, localization, integrations, access policies, security controls, audit records, backup/recovery operations and emergency controls. Destructive or security-sensitive actions require explicit confirmation, appropriate authorization and audit logging.

### Editing and operating modes

All applicable management areas must offer consistent, clearly labeled modes:

1. **View:** inspect records without mutation.
2. **Create:** create a new event, form, registration-related configuration, ticket type, volunteer assignment or communication.
3. **Edit:** update existing records with validation, change preview where appropriate and audit history.
4. **Bulk edit:** apply explicitly selected changes to multiple eligible records, with a preview, count, permission check and per-record outcome. Bulk operations must be idempotent or safely retryable.
5. **Review / approval:** process pending registrations, form changes, ticket/payment verification and other approval workflows with decision reasons where applicable.
6. **Archive / restore:** remove items from active views while retaining required history; restore only where the underlying lifecycle and policy permit. Do not equate archive with deletion.
7. **Export:** generate role-authorized, privacy-minimized reports with export audit records.

Modes and controls must be contextual: do not show actions that cannot apply to the selected resource or the current user's permissions. Use clear confirmation for irreversible or high-impact actions, show validation errors beside the affected fields, and provide loading, empty, success, partial-failure and retry states. Do not make the interface complicated by exposing every advanced control at once; use progressive disclosure and sensible defaults.

### Authorization, data integrity and production safeguards

- Enforce every permission in Cloudflare Worker APIs, not only in frontend navigation or button visibility. The Primary Owner's platform-wide access must still be authenticated, audited and protected against accidental lockout.
- Admin permissions are limited to assigned events and explicitly granted capabilities. Volunteer permissions are limited to assigned events/stations and duties. Guests can access only their own registrations, tickets and profile data.
- Every event-scoped API must verify the actor's role, event assignment, capability and target resource relationship server-side. Never trust an event ID, role, owner ID or permission supplied by the browser without authorization checks.
- Preserve all existing production registrations, registration answers, ticket records, payment states, attendance history, volunteer records and audit history. No reset, destructive reseed, unsafe migration or bulk rewrite is permitted.
- Ticket issuance, revocation and check-in must remain transactionally safe and idempotent, with uniqueness and replay/duplicate protection. Preserve any legacy transfer data without exposing transfer workflows. A revoked or superseded QR credential must never remain usable.
- Offline QR scanning must use the existing secure event-specific signed manifest and encrypted local pending queue. Each scan carries a unique operation ID and capture timestamp; the UI clearly distinguishes local/pending, synchronized/server-confirmed and rejected states. Cloudflare reconciliation is authoritative and idempotent. Offline mode must not claim global duplicate prevention before synchronization.
- Keep the established architecture unchanged: GitHub repository and GitHub Pages for the frontend; Cloudflare Workers and production D1 for backend and authoritative data; existing configured integrations and private backup/recovery arrangements. Do not migrate the frontend to Vercel or introduce another backend/database as a substitute.
- All sensitive actions, permission changes, overrides, ticket lifecycle changes, exports, communications and recovery operations must produce protected audit records with actor, action, resource, timestamp, outcome and reason/context.
- This specification adds management-centre scope; it does not assert that any feature is already implemented or production-verified. Acceptance requires real tests against the relevant APIs and isolated test data, followed by documented production verification without modifying genuine registrations.


### Approved scope reconciliation note

This document is subordinate to the EventHub Production Master Prompt and the latest production reconciliation checkpoint wherever older product-requirement text conflicts with them. The current approved release scope also retains these decisions:

- Four roles only: Super Admin (Primary Owner), Admin, Volunteer and Guest. No Organizer role, route, workspace, invitation or grant; use event-scoped Admin assignments and Volunteer duties.
- Fully dark Living Titanium visual identity; no light/system theme toggle.
- No two-factor authentication in the current approved scope.
- Online payment gateways remain disabled until a real provider is configured and end-to-end tested. Free events and controlled manual payment verification remain supported.
- Ticket transfers and certificate issuance are not approved current user-facing features. Preserve existing tables, records and compatibility; do not delete data or expose incomplete controls.
- No personal calendar feature. Public event date browsing remains available.
- Maileroo remains the existing signup OTP provider. Do not replace it or introduce another email provider unnecessarily. A provider "sent" status is not proof of inbox delivery.
- Telegram OAuth/login credentials are not Telegram Bot API sending credentials. Telegram bot delivery remains blocked until a real bot token and verified bot-chat mapping are configured.
- AI assistant, inference and AI-specific dashboard features are retired and must not be built, configured or enabled. Do not provision AI providers or AI credentials for EventHub. Deterministic monitoring and ordinary operational alerts remain active.
- Frontend remains GitHub Pages from the existing repository. Backend remains Cloudflare Workers and D1. Do not migrate frontend hosting to Vercel.
- Existing production records, private backup arrangements, Worker bindings/secrets, service connections, custom domain and scheduled jobs must be preserved. Never reset/reseed production or test destructive restores against it.
- A feature described here is a requirement, not evidence of implementation. Use the latest release checkpoint to distinguish deployed functionality from outstanding authenticated-user, provider and physical-device acceptance.
