# EventHub platform feature implementation status

Production architecture remains GitHub Pages for the frontend and Cloudflare Workers + D1 for the backend. Vercel is not part of the production architecture.

## Released backend foundation

The additive migration `0005_eventhub_platform_features.sql` creates tables for:
- Event sessions, ticket types, registration ticket ownership and ticket transfers
- Event-scoped staff invitations and volunteer shifts
- In-app notification inbox, deduplication and per-account delivery preferences
- Event discussions, comments, polls and surveys
- Certificate records and public verification codes
- Idempotent offline scan synchronization
- Backup job metadata

The public API Worker currently runs version 21 (deployment 100%). It preserves the `AUTH` service binding, `DB` D1 binding, `EVENTHUB_INTERNAL_SECRET` and `PASS_SIGNING_SECRET`.

Implemented API families include:
- Session and ticket-type administration, public session/ticket listing
- Ticket transfer initiation and acceptance, with holder identity stored separately from the registration owner
- Staff invitation creation and acceptance
- Organizer shift creation and volunteer shift listing/responding
- Participant inbox, read state and notification preferences
- Targeted in-app announcements for participants, volunteers, organizers or all active accounts (maximum 500 recipients per request)
- Discussions, polls, survey publishing and responses
- Certificate issuance and public verification
- Idempotent offline attendance sync
- Admin aggregate analytics
- Account session listing and revocation

## Frontend status

- PWA manifest and static-shell service worker are present. API/auth responses are deliberately never cached.
- Volunteer scanner uses IndexedDB to queue scans offline and only removes accepted scans after the server verifies them.
- Participant notification inbox and delivery-preference UI are connected to the Cloudflare API.
- Admin targeted-announcement composer is connected to the targeted in-app inbox endpoint.
- Existing GitHub Pages build and responsive browser smoke tests have passed for the preceding frontend revision; the latest frontend build is running/being verified.

## Not yet complete / external dependencies

These are not to be represented as finished production features until the complete UI, workflow and end-to-end tests exist:
- Multi-session/ticket selection in the public registration and checkout flow, ticket transfer UI and complete transfer lifecycle
- Staff invitation delivery/acceptance screens, shift calendar/assignment UI and operational shift workflows
- Media upload and event galleries: Cloudflare R2 is not enabled for this account yet. Enable R2 and configure a bucket/binding before implementing object uploads.
- Discussion comments, complete community moderation, poll/survey management and results UI
- Certificate PDF/template generation and participant certificate download UI
- Analytics dashboards and Excel/PDF exports beyond the existing CSV exports and aggregate API
- Backup object creation, encryption, off-account retention and tested restore procedure. The current backup table stores job metadata only.
- MFA enrollment/recovery UI and stronger authentication controls beyond existing provider/password auth and session revocation
- Real Google/Telegram user-consent sign-in and real inbox email-delivery round-trip testing. Automated checks currently validate OAuth redirects/callback relay and email-service wiring, not a human consent-and-inbox receipt.

## Data safety

The production migration and additive inbox columns/index were applied without deleting existing rows. No dummy registrations, events, tickets or users were inserted. No restore was run against production data.
