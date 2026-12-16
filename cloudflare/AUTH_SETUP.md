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
