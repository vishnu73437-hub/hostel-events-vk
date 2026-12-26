# Frontend Page-by-Page Specification

## 1. Experience architecture

The platform is one public-facing event website with role-aware authenticated workspaces. It is not a generic student portal. The public homepage is the primary entry point; authenticated Guests, Volunteers and Admins reach their permitted workspaces after server-side authorization. The Primary Owner uses the protected Super Admin Control Centre. There is no Organizer role or Organizer workspace.

### Global shell

- Brand: **KSMU Hostel 5 — Events & Community** / **Общежитие № 5 КГМУ — События и сообщество**.
- Desktop: compact glass navigation, page title/breadcrumbs, primary action and profile/language controls.
- Mobile: thumb-friendly navigation, safe-area spacing and contextual bottom navigation where it improves task completion.
- Language: browser detection with EN fallback, manual EN/RU switch, persist preference.
- Theme: light/dark/system, reduced motion and high-contrast preference.
- Every page must have loading, empty, error, permission-denied and offline states where relevant.
- Public page metadata must be localized and shareable. Private data must not be embedded in public HTML or metadata.

### Design rule

Use Premium Adaptive Liquid Glass consistently:
- Strong glass: homepage hero, featured event surfaces, floating navigation and selected overlays.
- Balanced glass: cards, filters and summary panels.
- Solid/high-contrast: forms, tables, financial values, scanner results, destructive actions and accessibility fallbacks.
- Never put translucent glass between the camera and QR code or behind critical scanner feedback.

## 2. Public pages

### P01 — Homepage (/)
**Purpose:** introduce Hostel 5 community and make current events discoverable.

**Desktop layout**
- Hero with identity, concise community message and primary “Explore events” action.
- Featured event carousel/banner with clear dates and registration status.
- Upcoming events grid/list.
- Event calendar preview.
- Category exploration.
- Recently published events and public announcements.
- Footer with contact, privacy, terms, language and social links.

**Mobile layout**
- Compact hero and one featured event card.
- Horizontally scrollable category chips.
- Single-column event cards and a compact calendar entry point.
- Sticky or clearly repeated event discovery action; no obstructive overlays.

**Data:** public event catalogue, categories, featured ordering, public announcements.  
**Actions:** search, filter, open event, change language.  
**Acceptance:** public browsing works without login; archived/private events are not leaked; page remains useful at 320px width.

### P02 — Event discovery (/events)
- Search, category, date-range, availability, format/venue and language filters.
- Grid/list toggle on larger screens; efficient list on mobile.
- Calendar view with event detail links.
- Pagination or cursor-based loading.
- Empty state suggests clearing filters.
- Acceptance: filters combine predictably; query state can be shared/bookmarked; all results enforce visibility rules.

### P03 — Event detail (/events/:slug)
- Cover/hero, title, bilingual description, category, organizer, venue, dates and status.
- Session schedule and session-selection rules.
- Ticket types, prices/currency, capacity/availability and registration deadline.
- Eligibility, age/participation constraints if configured.
- Registration form preview/CTA, cancellation/refund policy and accessibility information.
- Photo/video gallery and past-event media where applicable.
- Announcements, FAQs and community Q&A if enabled.
- Acceptance: clear CTA for open/full/closed/waitlist/private states; no sign-in required for public event details; sensitive participant lists never exposed.

### P04 — Public announcements (/announcements)
- Public-only notices with publication date, category and localized content.
- Filters/search where volume warrants.
- Acceptance: private/event-targeted announcements are never visible here.

### P05 — Public certificate verification (/verify/:code)
- Show valid/invalid/revoked status, certificate type, event and issuer.
- Reveal only explicitly approved verification fields; avoid exposing email, phone or participant profile.
- Acceptance: opaque/unpredictable identifiers, rate limiting and revocation state.

## 3. Identity and registration pages

### P06 — Common sign-in (/login)
- Email/password and approved identity providers.
- Link to sign-up, email-code flow, recovery and language switch.
- Clear provider failure and account-linking states.
- Acceptance: no role selector; successful login redirects based on server-side role and intended destination.

### P07 — Account creation (/signup)
- Name and email, password or configured passwordless flow, terms/privacy consent and verification instructions.
- Phone verification only when configured by policy/event.
- Acceptance: duplicate account handling is privacy-safe; verification required before protected actions.

### P08 — Email verification (/verify-email)
- Code/link entry, resend cooldown, expiry and recovery path.
- Acceptance: single-use, short-lived verification challenge; clear success/failure states.

### P09 — Account recovery (/forgot-password, /reset-password)
- Privacy-preserving response that does not reveal whether an email exists.
- Rate limits, expiry and one-time reset token.
- Acceptance: prior sessions can be revoked according to security policy.

### P10 — Registration checkout (/events/:slug/register)
A guided sequence, not a generic student portal:
1. Confirm event and selected session(s).
2. Select ticket type and quantity if allowed.
3. Complete event-specific form.
4. Review eligibility, cancellation and refund terms.
5. Pay online or choose in-person payment if available.
6. Show final pending/confirmed/waitlisted state.

- Save safe progress without duplicating submissions.
- Display field errors inline and in an accessible summary.
- Acceptance: server recalculates price, capacity and eligibility; idempotency prevents duplicate registration/payment.

## 4. Participant workspace

### P11 — Participant dashboard (/me)
- Upcoming registrations and next event.
- Pending actions (verification, payment, approval, waitlist).
- Recent notifications and announcements.
- Quick access to passes and history.
- Acceptance: only the signed-in account's records appear.

### P12 — My registrations (/me/registrations)
- Upcoming, pending, waitlisted, cancelled and past tabs/filters.
- Status, event/session, ticket, payment state and action availability.
- Cancellation/refund request when policy permits.
- Acceptance: status reflects authoritative server state and history.

### P13 — Registration detail and QR pass (/me/registrations/:id)
- Event/session/ticket details, approval/payment state.
- QR pass only if all configured conditions are satisfied.
- Download/share pass, instructions, venue details and cancellation/transfer actions when enabled.
- Acceptance: revoked, transferred, unpaid or unapproved passes cannot be presented as valid.

### P14 — Payments and receipts (/me/payments)
- Transactions, payment method/provider reference (safe subset), receipt and refund status.
- Acceptance: no card data or provider secrets displayed.

### P15 — Notifications (/me/notifications)
- Read/unread state, event context and deep links.
- Channel preferences and consent.
- Acceptance: private notification payload is scoped to the recipient.

### P16 — Profile and security (/me/profile, /me/security)
- Name/contact fields, verification state, linked providers and account sessions.
- Password change, MFA and session revocation.
- Acceptance: sensitive changes require reauthentication where appropriate; provider linking uses verified identity proof.

### P17 — Feedback and surveys (/me/feedback)
- Available event surveys, completion state and submitted response confirmation.
- Acceptance: anonymous surveys cannot be re-identified through the UI or exports.

## 5. Volunteer workspace

### P18 — Volunteer home (/volunteer)
- Assigned events, dates, roles, assigned stations and shift information.
- Clear connectivity and pending-sync status.
- Acceptance: only assigned events and permitted actions are shown.

### P19 — QR scanner (/volunteer/scan/:eventId/:stationId)
- Camera-first scan surface, explicit camera permission and torch support where available.
- Manual token entry fallback.
- Clear states: valid, invalid, already checked in, wrong event/session, revoked, offline pending, sync failed and verified after sync.
- Event/station context remains visible.
- Offline queue count and retry/sync controls.
- Acceptance: no false “checked in” claim while offline; duplicate scans prevented server-side across all stations.

### P20 — Volunteer attendance (/volunteer/attendance)
- Authorized attendance list and station-specific totals.
- Manual correction only if permission granted; corrections require reason and audit record.
- Acceptance: volunteer cannot view unrelated events or unnecessary participant data.

## 6. Organizer workspace

### P21 — Organizer home (/organizer)
- Assigned events, upcoming tasks, registration trends and event alerts.
- Acceptance: only event-scoped metrics and resources.

### P22 — Event workspace (/organizer/events/:eventId)
- Event overview, content, sessions, capacity, ticket inventory, registrations, volunteers, announcements, media and reports according to grants.
- Acceptance: each tab/action is permission-gated server-side.

### P23 — Organizer tasks (/organizer/tasks)
- Assigned task, owner, due date, status and event.
- Acceptance: task changes are audited and scope-checked.

## 7. Administration

### P24 — Admin overview (/admin)
- Platform/event metrics based on granted scope.
- Pending approvals, capacity warnings, upcoming events, volunteer/station coverage and integration alerts.
- Acceptance: dashboards do not expose data beyond the admin's permissions.

### P25 — Event management (/admin/events)
- Search/filter, draft/published/archived state, duplicate/clone if approved, create/edit.
- Acceptance: publication state and permissions enforced by API.

### P26 — Event editor (/admin/events/:eventId/edit)
Organized sections:
- Basics and EN/RU content.
- Visibility, eligibility and category.
- Media/gallery.
- Sessions and venues.
- Registration form builder.
- Ticket types, capacity and waitlist.
- Payment/refund policy.
- Volunteer and station setup.
- Notifications, announcements and certificates.
- Preview and publish controls.

Acceptance: unsaved-change protection, validation, preview and auditable publish/archive actions.

### P27 — Registrations (/admin/registrations)
- Search, filter, approval queue, participant details, status history and scoped export.
- Acceptance: role-based access to personal fields; approval transitions are audited.

### P28 — Volunteers and organizers (/admin/team)
- Invitation, assignment, event/session/station scope and permission editor.
- Acceptance: invitation is time-limited and single-use; no self-elevation.

### P29 — Stations and attendance (/admin/stations)
- Multiple entrances/check-in stations, assignments, live status and station-wise reports.
- Scan history, duplicate detection and authorized correction.
- Acceptance: all stations share authoritative attendance and one entitlement cannot be checked in twice.

### P30 — Payments and refunds (/admin/payments)
- Payment verification, provider transaction status, reconciliation and refund requests.
- Acceptance: no refund/verification without permission; all financial actions audited.

### P31 — Announcements and notifications (/admin/communications)
- Public, event-specific and targeted messages; bilingual composition and preview.
- Delivery history, retry and audience summary.
- Acceptance: recipients are calculated server-side; no private audience leakage.

### P32 — Media library (/admin/media)
- Event covers, galleries, upload progress, captions, ordering and deletion.
- Acceptance: file type/size checks, authorization and safe storage URLs.

### P33 — Certificates (/admin/certificates)
- Template editor, bulk issue, reissue/revoke and verification preview.
- Acceptance: unique identifiers and audit trail.

### P34 — Surveys and feedback (/admin/feedback)
- Survey builder, anonymous/identified mode, response moderation and aggregate analytics.
- Acceptance: privacy mode enforced in both API and export.

### P35 — Analytics and exports (/admin/analytics)
- Registration, attendance, ticket/payment, volunteer, feedback and certificate metrics.
- Filters, saved reports and CSV/Excel/PDF exports where supported.
- Acceptance: scope filtering applied before aggregation and export.

### P36 — Platform settings (/admin/settings)
- Roles/permissions, languages, themes, notification templates, integrations and security policy.
- Acceptance: Super Admin-only capabilities remain protected and all configuration changes audited.

## 8. Shared system pages and states

### P37 — Not found / access denied
- Localized, helpful navigation; no resource existence leakage for private records.

### P38 — Offline / degraded mode
- Distinguish cached public content, pending local scanner captures and server-confirmed records.
- Never show stale sensitive data as current authoritative state.

### P39 — Session expired
- Preserve safe in-progress form state where possible; explain reauthentication.

### P40 — Maintenance / service unavailable
- Clear retry guidance and safe read-only state where possible.

## 9. Navigation map

- Public: Home, Events, Calendar, Announcements, About/Contact.
- Participant: Overview, Registrations, Passes, Payments, Notifications, Profile/Security.
- Volunteer: Assigned Events, Scanner, Attendance, Shift/Instructions.
- Organizer: Overview, My Events, Tasks, Reports.
- Admin: Overview, Events, Registrations, Team, Stations, Payments, Communications, Media, Certificates, Feedback, Analytics, Settings.

The common header never exposes privileged links unless the server-provided session capabilities permit them. Hiding a link is not a substitute for API authorization.

## 10. Page implementation order

Build shared foundations first, then public discovery, identity, registration, participant workspace, volunteer scanner, organizer/admin workflows, and finally communications/community/analytics. The scanner and legacy VK path require early regression testing even if their full visual redesign lands later.
