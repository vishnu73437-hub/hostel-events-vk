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
- Latest frontend OAuth-routing commit: `084648b6a08f4f382cd42b17ae71ebf7a77555f6`. The latest successful Pages deployment is run `50266589321`.
- GitHub Actions run `50266589321` completed build, Pages deployment and post-deployment production verification successfully after the OAuth routing update.
- The verification workflow fetched `https://ksmuhostel5.cc.cd/`, checked its static JS/CSS assets, checked the Cloudflare API health/catalogue, verified anonymous profile and registration writes are rejected, and checked that Google and Telegram OAuth start endpoints return redirects, the existing provider callback relay reaches Cloudflare, the GitHub Pages origin passes auth CORS, and unsigned internal Maileroo notification requests are rejected.
- Responsive browser run `50259792167` passed 8/8 combinations: Chromium and WebKit across Android-sized mobile, iPhone-sized mobile, iPad-sized tablet and desktop. It also checked the homepage, event route, login route, Google/Telegram buttons, horizontal overflow and browser exceptions.

### Cloudflare Workers

- `eventhub-vk` version **136** is deployed to 100% traffic.
  - Exposes the account-auth handler through the Worker fetch entrypoint, fixing the previous direct-route 404 and restoring the service-binding auth path.
  - Preserves Google and Telegram OIDC, signed internal Maileroo notifications, the GitHub Pages CORS allowlist and all existing D1, AI, OAuth, VK and Maileroo bindings.
- `eventhub-web-api` version **14** is deployed to 100% traffic.
  - Uses the existing D1 binding and service binding to `eventhub-vk`.
  - Proxies Google/Telegram OAuth start and callback redirects, preserving query strings and Location headers.
  - Includes authenticated profile updates, atomic registration capacity checks, duplicate prevention, registration cancellation, issued-pass revocation, signed Maileroo dispatch and scheduled reminders.
- The `eventhub-web-api` Cron Trigger is configured for `*/15 * * * *` (every 15 minutes).
- Both Workers use the existing D1 database. The legacy VK Mini App Worker was not replaced with the smaller repository Worker entrypoint.

## Implemented website capabilities

- Public bilingual event catalogue, event details, calendar and announcements backed by the Cloudflare web API.
- Account signup, email verification, login, password recovery and session persistence.
- Google and Telegram sign-in start routes through the Cloudflare web API, with the existing Vercel callback relay retained only for provider callback compatibility.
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
- OAuth verification update (18 Dec 2026): both Cloudflare OAuth start routes return HTTP 302 with authorization-code flow, strong state/nonce and PKCE S256. Both Vercel callback relay routes reach Cloudflare and safely redirect back to the EventHub custom domain when called without a provider response.
- Telegram: the live `oauth.telegram.org` authorization page returns HTTP 200 without an invalid-client or callback error marker. The real user-consent, token exchange and account/session creation flow has not been completed. New Telegram identities require a verified email step before account creation; existing linked Telegram identities can sign in directly.
- Google: the live Google authorization page contains `redirect_uri_mismatch`. The current callback URI sent by Cloudflare is `https://eventhub-russia-preview.vercel.app/auth/oauth/google/callback`; a test of the API-function callback candidate was also rejected. Google sign-in is therefore **not working yet**. The Google OAuth client's Authorized redirect URIs must be corrected in Google Cloud Console to match the callback URI used by the deployed flow, or the deployed callback URI must be changed to the exact URI already registered. This requires access to the Google OAuth client configuration; it cannot be corrected by changing Cloudflare code alone.
- The frontend start routes now go through `eventhub-web-api`; the Vercel function is callback relay only and the frontend remains GitHub Pages. Direct Cloudflare callback cutover still requires updating provider redirect URI allowlists and testing real consent/callback.
- Email delivery, a real registration transaction, duplicate registration under concurrent real users, and the post-registration email chain remain unverified end-to-end because the production catalogue has no active event and no safe test recipient.
- Payment collection, certificates, media uploads, surveys and advanced reporting remain unavailable rather than being represented as working features.

## Data safety and operational rules

- Do not reset or seed production D1.
- Do not deploy `cloudflare/worker.js` over the live multi-module `eventhub-vk` Worker.
- Keep secrets in Cloudflare secret bindings; never commit them or expose them to the frontend.
- Keep GitHub Pages deployment restricted to pushes to `main`.
- Keep the Vercel OAuth callback relay until both provider consoles are updated and real direct callback tests pass. Google currently fails with `redirect_uri_mismatch`; do not describe Google OAuth as operational until this is corrected.
- Do not mark the product fully end-to-end verified until a real active event is published and a real account completes registration, duplicate protection, Maileroo delivery and session flows.
