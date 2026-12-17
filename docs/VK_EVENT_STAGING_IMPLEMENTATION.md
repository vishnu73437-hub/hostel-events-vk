# VK Event — implementation source of truth

Last reviewed: 2026-12-17  
Scope: the event website and its isolated staging deployment. This document supersedes assumptions in older hostel-portal, student-services, and generic EventHub sign-in notes when they conflict with the requirements below.

## 1. Product definition — do not change this

VK Event is an **event website for KSMU Hostel 5**. It is not a student portal, hostel accommodation/services portal, student-services dashboard, or replacement for the existing VK Mini App.

The public first page is a branded event-website login/entry experience. After successful authentication, users continue into the existing event-website functionality. Do not invent a student dashboard or add unrelated services.

## 2. Canonical environments and deployment safety

| Purpose | Canonical value |
|---|---|
| Staging website URL | https://eventhub-russia-preview.vercel.app |
| Staging login route | https://eventhub-russia-preview.vercel.app/login |
| GitHub repository | vishnu73437-hub/hostel-events-vk |
| Staging branch | glass-login-first-page |
| Vercel staging project | eventhub-staging |
| Production domain | https://ksmuhost5.cc.cd |

Rules:
1. Deploy and verify staging only.
2. Never assign, change, or deploy the production domain while working on this task.
3. Do not expose per-deployment Vercel preview URLs. The one user-facing staging URL is the canonical URL above.
4. Keep production data, Cloudflare Worker, D1 database, VK Mini App and existing event operations untouched unless a separate, explicit production change is approved.
5. A frontend deployment is not proof that an authentication provider works.

## 3. Visual and interaction requirements

- Clear transparent liquid-glass surfaces; do not tint the glass panels with a coloured wash.
- Fixed background layer using the supplied KSMU Hostel 5 photograph. Do not substitute a generated, stock, placeholder or unrelated photo.
- Subtle rain, snow and glowing-particle animation, with reduced-motion support.
- Live Kazan weather detection; weather effects must degrade gracefully if the weather service is unavailable.
- Festival-aware atmosphere. Do not imply a live festival calendar integration unless one is actually implemented and configured.
- KSMU Hostel 5 / VK Event branding.
- Fixed, non-draggable login card.
- Mobile and desktop responsive layouts.

## 4. Login requirements

The first page must provide:
- email or username field;
- password field and show/hide control;
- Sign in action;
- forgot-password / account-recovery path;
- Google sign-in;
- Telegram sign-in;
- registration path;
- clear, accessible error and success messages.

Do not show a provider as available unless its complete flow is implemented and tested. Do not replace existing provider controls with a note that says they are unavailable without first checking the auth implementation and provider configuration.

VK Mini App sign-in is a separate existing authentication path. Do not treat it as a substitute for Google or Telegram OAuth on the event website.

## 5. Authentication architecture — critical separation

There are two distinct application contexts in this repository:

1. **Existing VK Mini App / EventHub operations** — its current Cloudflare Worker verifies VK Mini App launch parameters and uses the existing VK user model. Preserve this system and its data.
2. **VK Event website sign-in** — Google and Telegram OAuth require a website callback handler, state/nonce/PKCE validation, account identity handling and a browser session. A static HTML page or a Vercel rewrite to index.html does not perform those steps.

The OAuth implementation was found on historical branches `feature/oauth-google-yandex-vk` and `staging/hostel5-liquid-glass`, including:
- `cloudflare/auth.js` — Google and Telegram OIDC authorization-code flow, state/nonce/PKCE, ID-token/JWKS validation, account identity and session handling, and Telegram email-verification onboarding;
- `cloudflare/login.js` — a separate EventHub account login UI;
- `cloudflare/migrations/0002_account_auth.sql` and `0002_account_oauth_states.sql` — account/session and OAuth-state schema;
- `cloudflare/OAUTH_SETUP.md` — provider setup instructions.

These are historical implementation assets, **not proof that OAuth is active on the current staging deployment**. The historical branch is diverged from `glass-login-first-page`; do not merge it wholesale. It contains an older product interface and a different first-page experience. Port only reviewed auth functionality, preserving the current VK Event event-site design and requirements.

### Provider callback contract in the historical auth implementation

The historical `cloudflare/auth.js` expects these callback routes:
- Google: `/auth/oauth/google/callback`
- Telegram: `/auth/oauth/telegram/callback`

Its provider start routes are:
- `/auth/oauth/google/start`
- `/auth/oauth/telegram/start`

Telegram first-time users are redirected through an email-verification onboarding step because Telegram OIDC does not supply an email claim in this implementation. Existing email accounts must not be silently merged with social identities.

**Important mismatch to resolve:** the current staging `vercel.json` only rewrites `/login` to `/index.html`. It does not proxy `/auth/*` to the Worker. The current staging `index.html` does not process OAuth `code`, `state`, `error` or provider callback parameters. Therefore the historical OAuth callback routes are not reachable through the current static deployment as configured.

The user previously indicated that provider consoles had been configured with the staging `/login` URL. That configuration has not been independently inspected. Do not assume it matches the historical callback contract. Before changing provider consoles, inspect their current registered redirect URIs with the user or ask them to verify the exact values. Redirect URI matching is exact, including path and trailing slash.

### Required OAuth integration work before claiming completion

1. Select and document one callback architecture. Prefer dedicated callback paths under the canonical staging origin, not a generic static `/login` page.
2. Make Vercel route `/auth/*` to a **staging-isolated auth backend**. Do not route website auth requests to the production EventHub Worker/D1 unless the user explicitly approves shared production data.
3. Provision a separate staging auth data store and apply reviewed, additive migrations there. Do not apply historical migrations to production D1 as a shortcut.
4. Configure Google and Telegram client credentials as secrets in the staging backend. Never place secrets in frontend code, GitHub, documentation, chat, logs or screenshots.
5. Register exact provider redirect URIs that match the backend callback routes. Configure Telegram's trusted origin as the canonical staging origin.
6. Verify state, nonce, PKCE verifier, token exchange, issuer, audience, signature, expiry, issued-at and subject. Validate Google verified email. Do not automatically link accounts solely because email addresses match.
7. Test first-time and returning-user flows, cancellation, denied consent, invalid/expired/replayed state, provider errors, duplicate-email behavior, cookie issuance, logout and session lookup.
8. Keep email/password registration and recovery disabled or clearly marked until email delivery, rate limits, bot protection and recovery flows pass end-to-end testing.
9. Only describe a provider as integrated after a real browser round-trip succeeds on the canonical staging URL.

## 6. Current staging state observed on 2026-12-17

The `glass-login-first-page` branch currently contains a standalone event login page. Its visible copy says email/password, Google and Telegram are not connected; it offers a VK link. Its JavaScript does not implement Google or Telegram callback processing.

The current `vercel.json` on this branch contains a rewrite for `/login` to `/index.html`. This was added to resolve a 404 and the route was verified to return HTTP 200. This confirms only that the login HTML loads. It does **not** confirm OAuth callback handling.

The current login file also embeds a small JPEG data URI as the background. It has not been verified as the user's supplied Hostel 5 photograph. Replace it only after identifying and verifying the original supplied image asset.

## 7. Known implementation regression and prevention

A simplified login page was deployed to staging after the user had previously configured Google and Telegram sign-in. That page removed the provider controls and callback handling, and displayed copy saying those providers were unavailable. This was a regression caused by replacing the page without first reconciling the existing auth branch and provider configuration.

Prevention rules:
- Before replacing any page or backend module, inspect the current branch, relevant feature branches, prior implementation commits and project documentation.
- Never overwrite a working feature with a placeholder page merely to fix a routing issue.
- Make the smallest change that solves the reported problem.
- Preserve existing routes, query parameters, provider buttons, callback handlers and backend contracts.
- Add a regression test for every provider flow and route before replacing login code.
- Update this document and the relevant setup guide in the same change as implementation.
- Report separately what is implemented in source, configured in provider consoles, deployed to staging, and verified end-to-end.

## 8. Acceptance checklist

### Product and UI
- [ ] Clearly an event website, not a student/hostel-services portal.
- [ ] Hostel 5 supplied photograph is confirmed as the fixed background.
- [ ] Clear transparent glass card, fixed and non-draggable.
- [ ] Weather and atmospheric effects work and respect reduced motion.
- [ ] Responsive on desktop and mobile.

### Authentication
- [ ] Google button starts Google OAuth on canonical staging.
- [ ] Google callback completes code exchange and creates/loads the expected account session.
- [ ] Telegram button starts Telegram OIDC on canonical staging.
- [ ] Telegram callback completes OIDC validation.
- [ ] Telegram first-time email verification and returning-user sign-in work.
- [ ] No silent account merging.
- [ ] Session, logout and error handling work.
- [ ] Provider redirect URIs exactly match the deployed callback routes.
- [ ] No production Worker or production D1 is unintentionally used by staging.

### Deployment
- [ ] Only `eventhub-staging` is deployed.
- [ ] Canonical staging URL loads `/` and `/login`.
- [ ] OAuth start and callback routes are reachable.
- [ ] Browser end-to-end tests pass for Google and Telegram.
- [ ] Production domain and production data remain untouched.

## 9. Truthful status vocabulary

Use these terms precisely:
- **Present in source** — code exists in the checked branch.
- **Configured** — provider credentials and redirect URI are set in the provider/backend settings.
- **Deployed** — the relevant code is running in the target staging environment.
- **Route verified** — the URL returns the expected handler/page.
- **End-to-end verified** — a real test account completed the full provider flow and received a valid application session.

Never collapse these into the single claim “OAuth is integrated.”
