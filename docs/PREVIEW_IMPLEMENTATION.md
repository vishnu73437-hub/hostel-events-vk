# KSMU Hostel 5 — Events & Community preview

This preview replaces the repository root page on the redesign branch with the new bilingual public-facing experience.

## What is included
- Public homepage, event discovery, event detail, calendar and public announcements.
- Shared sign-in, sign-up, password recovery and email-verification page designs.
- Participant workspace: overview, registrations, sample pass, payments, notifications, profile and feedback.
- Volunteer workspace: assignments, QR camera/manual entry preview and attendance.
- Organizer workspace: assigned events, tasks and reports.
- Admin workspace: overview, event list/editor, registrations, team/roles, stations, payments, communications, media, certificates, feedback, analytics and settings.
- English/Russian copy, language detection/manual switch, light/dark/system theme, mobile navigation and responsive layout.
- Accessible focus states, reduced-motion and reduced-transparency fallbacks.

## Preview safety
The interface is an isolated front-end prototype and uses illustrative sample data. It does not call the production Worker, read/write the production D1 database, create accounts, send email, execute OAuth, process payments, publish events, issue valid QR passes, or record attendance. Actions that would require a backend are intentionally shown as preview-only.

## Existing functionality preserved
- The original root UI is retained at `/vk-test.html` on this branch for comparison.
- `cloudflare/worker.js`, `cloudflare/wrangler.toml`, the production Worker API contracts and historical data were not changed.
- The VK Mini App runtime remains deployed separately on the existing Cloudflare Worker.

## Routes
Navigation uses hash routes so the static Vercel preview can render page states without a server-side rewrite. The role switcher is a demo-only viewer for inspecting the four workspace designs; it does not grant application permissions.

## Validation still required before launch
- Browser QA at 320px, common mobile widths, tablet and desktop.
- Keyboard and screen-reader review.
- Real account session integration and server-side authorization.
- Reconcile Google, email/password and VK sign-in; secure provider callbacks and identity linking.
- Backend contract implementation for the new public catalogue and account workspace.
- Separate preview backend/database and test credentials before write-enabled end-to-end testing.
- Payment provider selection and sandbox verification.
- Camera and multi-device scanner acceptance testing against a staging Worker/database.
- Production data inventory, backup and migration rehearsal before any schema change.
