# Product Requirements — KSMU Hostel 5 EventHub

## 1. Vision and goals

Create a public-facing, bilingual event discovery and registration platform for KSMU Hostel 5. Visitors can discover public events without an account. Participants sign in to register and manage passes. Volunteers use an event-scoped dashboard and scanner. Organizers manage their assigned events. Administrators control the platform through granular permissions.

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

### Organizer
1. Is assigned to one or more events by an authorized administrator.
2. Receives only event-specific capabilities.
3. Manages permitted event content, sessions, ticket inventory, participants, announcements and operational tasks.
4. Can review activity and reports within their scope, without acquiring platform-wide privileges.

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
- Account recovery, session management and optional two-factor authentication.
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
- Admin controls transfers per event: disabled, participant self-service or admin-approved; transfer deadline and history are configurable.
- On successful transfer, invalidate/reassign the prior holder's credential so the same ticket cannot be used by both people.

### FR-08 — Payments and refunds
- Support free events, online payment and in-person payment, configurable per event/ticket.
- Payment states: unpaid, pending, paid, failed and refunded (plus partial-refund representation where applicable).
- Admin verification for in-person payments.
- Refund policy per event: no refunds, manual requests/approval, automatic policy-based refund, full or partial refunds, deadlines and cancellation fees.
- QR validity must respect both registration approval and required payment status.
- Payment providers, currency availability, webhook authenticity, idempotency, reconciliation and refund capabilities must be validated before choosing a provider. No payment processor is assumed by this specification.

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

### FR-12 — Organizer workspace
- Multiple organizers/co-organizers per event.
- Event-specific permissions, task assignment, deadlines and volunteer coordination.
- Activity history and event-scoped reports.
- Organizers cannot access unrelated events or platform-wide account data unless separately authorized.

### FR-13 — Admin control centre
- Event, category, session, ticket and media management.
- Registration review, participant search, waitlist and capacity controls.
- Volunteer invitations, assignments, station configuration and permissions.
- Attendance review, audit history and exports.
- Payment verification and refund tracking.
- Certificates, surveys, community moderation and announcements.
- Analytics, platform settings, localization and integration management.
- Super Admin and custom permission sets.

### FR-14 — Notifications and reminders
- Email and in-site notifications for participants, volunteers, organizers and admins.
- Event-configurable schedules and personalized reminders.
- Registration confirmation, approval/rejection, QR availability, payment, waitlist, cancellation, transfer, schedule/venue changes and event announcements.
- Delivery status/history, retries and user notification preferences.
- English/Russian templates.
- Push notifications are an optional channel subject to platform/browser support and user consent.

### FR-15 — Announcements and community
- Public announcements, event-specific messages and targeted audiences (confirmed, pending, waitlisted, volunteers).
- Event discussion, Q&A, comments, replies, reactions and polls.
- Moderation, reporting, rate limits and organizer controls.
- Private event content visible only to eligible users.
- Delivery and moderation actions are auditable.

### FR-16 — Certificates
- Participation, winner and volunteer certificates.
- Admin-editable bilingual templates with names, event/session, date, issuer and signatures.
- Bulk and automatic generation.
- Unique certificate identifier and public verification page/QR.
- Authorized reissue/revocation with audit trail; verification must not disclose unnecessary personal information.

### FR-17 — Feedback and surveys
- Custom post-event surveys, ratings, comments and suggestions.
- Anonymous or identified submissions, configured per survey.
- Public/private feedback visibility controls.
- Event and organizer evaluation analytics.
- Prevent unauthorized access to identifiable responses.

### FR-18 — Analytics and exports
- Live registration, attendance and capacity dashboards.
- Ticket sales, revenue, payments and refunds.
- Session/event comparisons and trends.
- Participant engagement, volunteer and organizer activity.
- Feedback and certificate statistics.
- Filters, date ranges and custom reports.
- CSV/Excel exports; PDF report generation where supported.
- Apply role-based row-level visibility and protect personal data in exports.

### FR-19 — Universal search
- Search events, sessions, categories, organizers, announcements, discussions and certificates.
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
- Light, dark and system themes; admin-managed branding and event-level visual themes.

## 4. Non-functional requirements

- Mobile-first, responsive layout.
- Secure-by-default authorization and server-side validation.
- Idempotent payment, registration, transfer and attendance operations.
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
