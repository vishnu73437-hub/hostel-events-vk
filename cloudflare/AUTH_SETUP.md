# EventHub account sign-in — implementation status

## What this branch adds
- A dedicated responsive glass-style sign-in page at `/login`.
- Russian and English copy switching.
- Password / email-code mode switching, email format checks, accessible live status messages, and reduced-motion support.
- Google, Yandex ID and VK ID provider entry points in the UI.
- The Worker serves the page from `cloudflare/login.js`; the existing EventHub application route and VK Mini App authentication remain unchanged.

## Important: account authentication is not enabled yet
The current production application authenticates existing users with signed VK Mini App launch parameters. It does not have a general account/session model for email/password, email OTP, linked identities, OAuth callbacks, password recovery or optional 2FA.

The new page intentionally does not pretend those flows work. Submitting the form or choosing a provider currently displays a configuration notice. Do not publish this branch as a working standalone login service until the backend work below is complete.

## Required backend work before enabling sign-in
1. Add additive D1 migrations for platform accounts, verified email addresses, linked provider identities, hashed sessions, email verification/OTP challenges, password-reset tokens, recovery codes and optional TOTP 2FA.
2. Preserve existing VK identities and admin authorization. Link an existing VK identity only after an authenticated user explicitly confirms linking; never merge accounts solely because email addresses match.
3. Implement secure password hashing (Cloudflare Workers-compatible Argon2id/PBKDF2 strategy with reviewed parameters), one-time challenge hashing, short expiries, attempt limits, IP/account rate limits and generic anti-enumeration responses.
4. Implement session cookies with Secure, HttpOnly, SameSite=Lax, rotation, expiry and server-side revocation. Protect state-changing endpoints against CSRF.
5. Implement Google, Yandex ID and VK ID authorization-code flows with state, PKCE where supported, strict redirect URI allowlists, issuer/audience/signature validation and explicit identity linking.
6. Configure a transactional email provider for verification, OTP and recovery. Secrets must be added using Cloudflare Worker secret bindings; never commit them.
7. Add optional authenticator-app 2FA, recovery-code regeneration and re-authentication for sensitive actions.
8. Add automated tests for auth state transitions, replay, expiry, brute-force limits, CSRF, account linking, session revocation and migration compatibility.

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
