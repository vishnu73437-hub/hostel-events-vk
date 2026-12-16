# EventHub account sign-in — implementation status

## What this branch adds
- A dedicated responsive glass-style sign-in page at `/login`.
- Russian and English copy switching.
- Password / email-code mode switching, email format checks, accessible live status messages, and reduced-motion support.
- Google, Yandex ID and VK ID provider entry points in the UI.
- The Worker serves the page from `cloudflare/login.js`; the existing EventHub application route and VK Mini App authentication remain unchanged.

## Current implementation status

The branch now contains an **initial account-auth backend scaffold** and the login UI is wired to it:

- Additive D1 schema for accounts, linked identities, verification challenges, sessions, recovery codes, TOTP storage and auth-attempt counters.
- Worker endpoints for email/password registration and login, email verification, email-code login, logout, session lookup and password recovery.
- PBKDF2-SHA-256 password hashing, hashed one-time codes/session tokens, short-lived challenges, HttpOnly/Secure/SameSite cookies, origin checks and basic per-email attempt limits.
- UI forms call the corresponding endpoints and display API errors.

This is **not production-ready authentication** and must not be presented as a fully working sign-in service yet. The migration has not been applied to D1, email delivery credentials are not configured, and the following protections and providers remain incomplete: Turnstile Siteverify, robust IP/device-based throttling and suspicious-login detection, optional TOTP enrollment/verification and recovery-code lifecycle, Google/Yandex/VK OAuth authorization-code callbacks and explicit identity linking, session management UI, and end-to-end browser/security testing. Existing VK Mini App authentication remains separate and unchanged.

The email challenge/session backend is a first implementation pass, not a completed security review. Do not enable it for real users until the remaining work and a security review are complete.

## Resend email delivery setup

The Worker already contains a Resend REST API adapter. It expects two Worker bindings:
- `RESEND_API_KEY` — Resend API key (secret).
- `AUTH_EMAIL_FROM` — verified sender, for example `EventHub <no-reply@auth.example.com>` (non-secret variable).

These values are intentionally not committed to this repository.

### No custom domain yet: test-only mode

You do **not** need to buy a domain to continue development. Resend provides the shared test sender `onboarding@resend.dev`, but it is restricted to sending only to the email address that owns your Resend account. It cannot deliver verification codes to other EventHub users, so it is suitable only for testing your own mailbox—not public registration or production.

For a temporary private test:
1. Create a Resend account at https://resend.com/.
2. Create an API key in Resend.
3. Set the Worker secret `RESEND_API_KEY` to that key.
4. Set `AUTH_EMAIL_FROM` to `EventHub <onboarding@resend.dev>`.
5. Only test with the exact email address associated with the Resend account.

Do not open registration to the public while using this sender. When EventHub needs to email other users, add a domain you control and verify it with Resend. No domain purchase is required today; it is a later launch requirement.

### One-time account setup

1. Create/sign in to a Resend account at https://resend.com/.
2. In Resend, open **Domains** and add a domain or subdomain that you control. Recommended: a dedicated sending subdomain such as `auth.yourdomain.com`.
3. Copy the DNS records Resend provides (DKIM, SPF, and any requested verification records) into the authoritative DNS zone for that domain. Do not guess or substitute records.
4. Complete Resend domain verification. Use a sender address on that verified domain, e.g. `EventHub <no-reply@auth.yourdomain.com>`.
5. Create an API key restricted to sending email for the verified domain where Resend offers that scope. Copy it once and keep it private.
6. In Cloudflare, open **Workers & Pages → eventhub-vk → Settings → Variables and Secrets**. Add `RESEND_API_KEY` as a **Secret** and `AUTH_EMAIL_FROM` as a regular text variable. Save/deploy only after the code release is approved.
7. For local development only, put these values in `cloudflare/.dev.vars` (never commit that file); remove it from any shared environment and rotate the key if it is exposed.

### Current application sender usage

The account backend sends:
- email verification codes,
- email sign-in OTP codes,
- password recovery codes.

Messages are sent through the Resend API from the Worker; no SMTP password or client-side API key is needed. The current Worker code does not yet include branded HTML templates, delivery-event webhooks, bounce handling, or end-to-end mail tests.

**Important:** `ksmu.workers.dev` is the app hosting origin, not a verified sender domain. You need a domain you control for a reliable branded sender. Do not use a university domain or imply university affiliation unless you are authorized to send from it.

## Provider configuration
No OAuth client IDs/secrets, email provider credentials, production URLs or callback URLs are included in this repository. Configure them in Cloudflare only after choosing the provider accounts and final domain.

## Release gate
- Run `npm run check` and `npm test` from `cloudflare/`.
- Complete browser tests on desktop, mobile Safari/Chrome and VK in-app browser.
- Review D1 migrations and backup/restore strategy.
- Deploy only after explicit production approval. This branch is not deployed.


## Initial deployment origin (selected)
Use the existing Cloudflare Worker origin for the first integration and provider setup:

- Application origin: `https://eventhub-vk.ksmu.workers.dev`
- Proposed Google callback: `https://eventhub-vk.ksmu.workers.dev/auth/google/callback`
- Proposed Yandex callback: `https://eventhub-vk.ksmu.workers.dev/auth/yandex/callback`
- Proposed VK callback: `https://eventhub-vk.ksmu.workers.dev/auth/vk/callback`

Register the exact callback URLs in each provider console when OAuth clients are created. These are proposed application routes, not active endpoints yet. Keep the origin configurable (for example, an `APP_ORIGIN` Worker environment variable) so a future custom EventHub domain can be introduced without changing account identities or stored sessions. Do not treat the current Worker hostname as proof that any provider or email sender is configured.
