# VK Event — implementation source of truth

Last reviewed: 2026-12-17  
Scope: the event website staging frontend connected to the existing production authentication/event backend by explicit user direction.

## 1. Product definition

VK Event is an event website for KSMU Hostel 5. It is not a student portal, hostel accommodation/services portal, student-services dashboard, or replacement for the existing VK Mini App.

The public first page is a branded event-website login/entry experience. After successful authentication, users continue into the existing event-website functionality. Do not invent a student dashboard or add unrelated services.

## 2. Canonical environments

| Purpose | Canonical value |
|---|---|
| Staging website | https://eventhub-russia-preview.vercel.app |
| Staging login | https://eventhub-russia-preview.vercel.app/login |
| Staging event page | https://eventhub-russia-preview.vercel.app/events |
| GitHub repository | vishnu73437-hub/hostel-events-vk |
| Staging branch | glass-login-first-page |
| Vercel staging project | eventhub-staging |
| Production domain | https://ksmuhost5.cc.cd |

Rules:
1. Deploy and verify the frontend on staging only.
2. Never assign, change, or deploy the production domain while working on this task.
3. Never expose per-deployment Vercel preview URLs. The one user-facing staging URL is the canonical URL above.
4. The user explicitly approved reusing the existing production Cloudflare Worker and D1 authentication/event backend for staging. Do not create a separate staging auth backend.
5. Preserve production account data, VK Mini App verification and event operations. Do not change production Worker code, secrets or production D1 schema without explicit approval.
6. A frontend route check is not proof of end-to-end authentication.

## 3. Visual and interaction requirements

- Clear transparent liquid-glass surfaces; do not tint the glass panels with a coloured wash.
- Fixed background layer using the supplied KSMU Hostel 5 photograph. Do not substitute a generated, stock, placeholder or unrelated photo.
- Subtle rain, snow and glowing-particle animation, with reduced-motion support.
- Live Kazan weather detection; effects must degrade gracefully if weather data is unavailable.
- Festival-aware atmosphere. Do not imply a live festival calendar integration unless one is actually implemented.
- KSMU Hostel 5 / VK Event branding.
- Fixed, non-draggable login card.
- Responsive desktop and mobile layouts.

## 4. Login requirements

The first page should provide:
- email and password sign-in, show/hide password, remember-me;
- forgot-password / recovery;
- Google and Telegram sign-in;
- VK Mini App entry as a separate existing path;
- accessible error and success messages;
- registration path when its complete verification UI is available.

Do not show a provider as available unless its flow is implemented and tested. Do not treat VK Mini App sign-in as a substitute for Google or Telegram OAuth.

## 5. Authentication architecture — shared production backend explicitly approved

There are two application contexts:
1. Existing VK Mini App / event operations, handled by the existing Cloudflare Worker.
2. VK Event website authentication, handled by the account-auth module in that same Worker.

The live production Worker eventhub-vk was inspected on 2026-12-17. It already imports and dispatches handleAccountAuth. Its production D1 database eventhub-db already contains accounts, account_identities, account_sessions, account_oauth_states, account_oauth_pending, telegram_email_challenges and related auth tables. The required Google/Telegram secret names are present on the Worker; secret values were not read.

The user explicitly instructed that staging reuse this existing production backend. Do not create or deploy an isolated auth Worker or D1 database. Do not merge the historical branch wholesale; it contains an older login UI and unrelated interface.

### Provider callback contract

- Google start: /auth/oauth/google/start
- Google callback: /auth/oauth/google/callback
- Telegram start: /auth/oauth/telegram/start
- Telegram callback: /auth/oauth/telegram/callback

Telegram first-time users go through email-verification onboarding because this implementation does not receive an email claim from Telegram OIDC. Existing email accounts must not be silently merged with social identities.

### Staging routing

The staging Vercel configuration proxies /auth/* and event API/assets to https://eventhub-vk.ksmu.workers.dev. The /login route serves the VK Event glass login page. The /events route proxies to the existing event website at the Worker root. The login page checks /auth/me after returning from OAuth and sends an authenticated browser to /events.

The live Worker origin allowlist already includes https://eventhub-russia-preview.vercel.app. Preserve that allowlist entry. Never read or expose secret values.

### Provider route verification on 2026-12-17

- Google start returned HTTP 302 to accounts.google.com with callback https://eventhub-russia-preview.vercel.app/auth/oauth/google/callback.
- Telegram start returned HTTP 302 to oauth.telegram.org with callback https://eventhub-russia-preview.vercel.app/auth/oauth/telegram/callback.
- /login returned HTTP 200.
- /events returned HTTP 200 and served the existing KSMU event website.
- A callback request without a valid code/state returns to the login page; this is only a route check, not a successful provider login.

These checks confirm the provider start routes and callback routing are present. They do not prove a real provider account completed OAuth and received a valid application session.

### Security requirements

1. Preserve state, nonce, PKCE, token exchange, issuer/audience/signature/expiry validation and verified Google email.
2. Preserve Telegram email-verification onboarding for first-time accounts.
3. Do not automatically link accounts solely because email addresses match.
4. Keep secrets in Cloudflare Worker secrets only.
5. Keep the existing VK Mini App verification and event operations unchanged.
6. Email/password login and recovery are connected to the existing Worker endpoints. Self-registration UI remains organizer-assisted until a complete registration and email-verification UI is shipped.
7. Only describe a provider as end-to-end verified after a real browser round-trip completes and a session is confirmed.

## 6. Known regression and prevention

A simplified login page previously replaced provider controls and callback handling after the user had configured Google and Telegram. This was a regression caused by replacing the page without reconciling the existing auth implementation.

Prevention:
- Inspect the current branch, feature branches, deployment and provider routes before replacing authentication code.
- Never overwrite a working feature with a placeholder page merely to fix routing.
- Preserve existing routes, query parameters, provider buttons, callback handlers and backend contracts.
- Add regression tests for provider start and callback routes.
- Update this document with architecture changes.
- Report separately what is implemented, configured, deployed, route-verified and end-to-end verified.

## 7. Acceptance checklist

### Product and UI
- [ ] Clearly an event website, not a student/hostel-services portal.
- [ ] Supplied Hostel 5 photograph is confirmed as the fixed background.
- [x] Clear glass card, fixed and non-draggable.
- [ ] Weather and atmospheric effects verified in browser and respect reduced motion.
- [x] Responsive login UI is deployed.

### Authentication
- [x] Google start route returns provider redirect on canonical staging.
- [x] Telegram start route returns provider redirect on canonical staging.
- [x] Login page calls the existing account-auth endpoints.
- [x] Session lookup is used after OAuth return.
- [ ] Real Google browser round-trip and session verified.
- [ ] Real Telegram browser round-trip, email verification and session verified.
- [ ] Logout and recovery completed in a real browser test.
- [x] Staging explicitly reuses production Worker/D1 as instructed; no separate backend remains.
- [x] No production Worker code, secrets or production D1 schema/data changed by the staging frontend deployment.

### Deployment
- [x] Only the eventhub-staging Vercel target was deployed.
- [x] Canonical staging /login and /events routes return HTTP 200.
- [x] OAuth start routes return provider redirects.
- [x] Canonical staging alias remains eventhub-russia-preview.vercel.app.
- [x] Production domain was not changed.

## 8. Truthful status vocabulary

- Present in source: code exists in the checked branch.
- Configured: provider credentials and redirect URI are set in provider/backend settings.
- Deployed: code is running in the target environment.
- Route verified: the URL returns the expected handler/page.
- End-to-end verified: a real test account completed the provider flow and received a valid application session.

Never collapse these into the single claim “OAuth is integrated.”
