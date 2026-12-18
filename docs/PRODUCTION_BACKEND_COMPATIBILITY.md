# EventHub production architecture and verification

Date: 2026-12-18
Production frontend: GitHub Pages — https://ksmuhostel5.cc.cd
Production repository: https://github.com/vishnu73437-hub/hostel-events-vk
Production backend: Cloudflare Workers
Production D1: `eventhub-db` (`87928d1e-9bf6-49ee-9082-0631f9933333`)

## Required architecture

- Frontend source and hosting: GitHub repository and GitHub Pages.
- Account authentication and legacy VK Mini App: Cloudflare Worker `eventhub-vk`.
- Public website API: Cloudflare Worker `eventhub-web-api`.
- Persistence: existing Cloudflare D1 database.
- Transactional email: existing Maileroo configuration and sender.
- Domain: existing `ksmuhostel5.cc.cd` custom domain. Its A records resolve to GitHub Pages IPs; the repository contains the matching `CNAME` file.
- Vercel is not the frontend host. The only remaining Vercel dependency is the already-registered Google/Telegram OAuth callback relay. Do not remove that relay until the provider callback URIs have been changed in the Google and Telegram consoles and the direct Cloudflare callback has been verified.

## Production deployment

### GitHub Pages

- Pull request #16 was merged into `main`.
- The production Pages workflow is `.github/workflows/deploy-github-pages.yml`.
- The conflicting legacy `publish-hostel5-redesign.yml` workflow was removed; it previously deployed the redesign branch directly and could cancel the correct main-branch deployment.
- Latest verified frontend commit: `e878800bd44963c2a961a06e571b8613d4a93374`.
- GitHub Actions run `50260207945` completed build, Pages deployment and post-deployment production verification successfully.
- The verification workflow fetched `https://ksmuhostel5.cc.cd/`, checked its static JS/CSS assets, checked the Cloudflare API health/catalogue, verified anonymous profile and registration writes are rejected, and checked that Google and Telegram OAuth start endpoints return redirects, the existing provider callback relay reaches Cloudflare, the GitHub Pages origin passes auth CORS, and unsigned internal Maileroo notification requests are rejected.
- Responsive browser run `50259792167` passed 8/8 combinations: Chromium and WebKit across Android-sized mobile, iPhone-sized mobile, iPad-sized tablet and desktop. It also checked the homepage, event route, login route, Google/Telegram buttons, horizontal overflow and browser exceptions.

### Cloudflare Workers

- `eventhub-vk` version **134** is deployed to 100% traffic.
  - Existing Google and Telegram OIDC implementation is preserved.
  - Added signed internal Maileroo notification endpoint.
  - CORS origin allowlist is now the GitHub Pages custom domain `https://ksmuhostel5.cc.cd`; Vercel preview frontend origins were removed.
  - Existing D1, AI, OAuth, VK and Maileroo secret bindings are preserved.
- `eventhub-web-api` version **12** is deployed to 100% traffic.
  - Uses the existing D1 binding and service binding to `eventhub-vk`.
  - Includes authenticated profile updates, atomic registration capacity checks, duplicate prevention, registration cancellation and issued-pass revocation.
  - Includes signed Maileroo notification dispatch and scheduled event reminders.
- The `eventhub-web-api` Cron Trigger is configured for `*/15 * * * *` (every 15 minutes).
- Both Workers use the existing D1 database. The legacy VK Mini App Worker was not replaced with the smaller repository Worker entrypoint.

## Implemented website capabilities

- Public bilingual event catalogue, event details, calendar and announcements backed by the Cloudflare web API.
- Account signup, email verification, login, password recovery and session persistence.
- Google and Telegram sign-in start routes on the Cloudflare auth Worker.
- Authenticated participant registration form generated from the event's D1 registration schema.
- Participant registration status, QR pass access, cancellation and profile updates.
- Admin event draft creation and publishing, registration decisions, team role assignment and public announcements.
- Volunteer scanner and attendance API surfaces with server-side role checks.
- Loading, empty, error, authentication and permission states.
- Online payment is intentionally unavailable because no payment provider is configured.

## Email system

- Existing Maileroo API credentials and sender bindings remain configured on `eventhub-vk`.
- Verification and password-recovery messages use reusable responsive HTML templates.
- Event lifecycle templates exist for registration confirmation, registration status updates, cancellation, event reminders and administrator notifications.
- Web API dispatch is HMAC-signed and delivery attempts are tracked idempotently in `eventhub_web_email_notifications`.
- The D1 notification tracking table was added with an additive migration; existing records were not reset.
- The reminder handler checks approved registrations for events about 24 hours away and the Cron Trigger runs every 15 minutes.
- A real Maileroo delivery has **not** been claimed or tested in this release because no active public event or safe test recipient was available.

## Current production data and limitations

- The existing D1 database contains two legacy events, both archived and inactive. The public catalogue therefore correctly returns zero published events.
- No fake events, test registrations, or synthetic accounts were inserted.
- Existing registrations and account data were preserved.
- An active super-administrator role exists, so an authorised administrator can create and publish real events through the admin workspace.
- Google and Telegram OAuth start redirects are verified. Full provider consent, callback, identity/session creation and logout journeys have not yet been completed with a real provider account in this session.
- The provider callback URI still uses the previously registered Vercel relay. The Cloudflare web API now forwards auth requests with the GitHub Pages custom-domain origin rather than the old Vercel origin. This is a callback endpoint only; the frontend is served by GitHub Pages. Direct Cloudflare callback cutover requires updating the redirect URI allowlists in the Google and Telegram provider consoles.
- Email delivery, a real registration transaction, duplicate registration under concurrent real users, and the post-registration email chain remain unverified end-to-end because the production catalogue has no active event and no safe test recipient.
- Payment collection, certificates, media uploads, surveys and advanced reporting remain unavailable rather than being represented as working features.

## Data safety and operational rules

- Do not reset or seed production D1.
- Do not deploy `cloudflare/worker.js` over the live multi-module `eventhub-vk` Worker.
- Keep secrets in Cloudflare secret bindings; never commit them or expose them to the frontend.
- Keep GitHub Pages deployment restricted to pushes to `main`.
- Keep the OAuth callback relay until both provider consoles are updated and a real direct callback test passes.
- Do not mark the product fully end-to-end verified until a real active event is published and a real account completes registration, duplicate protection, Maileroo delivery and session flows.
