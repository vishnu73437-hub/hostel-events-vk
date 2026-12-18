# Website identity provider decision

Date: 2026-12-18
Status: Approved provider choice; production configuration and callback relay are deployed. Real user-consent sign-in and end-to-end account linking still require a live account test.

## Primary sign-in providers

The redesigned standalone EventHub website will support both:

- Google OpenID Connect.
- Telegram OpenID Connect.

Both providers authenticate users through the production backend. The frontend must never validate provider identity or mint trusted sessions itself. Provider credentials remain in Cloudflare Worker secret bindings and are never exposed to browser code, logs, or repository files.

## Account model

- A provider subject is stored as a stable, unique external identity, namespaced by provider.
- The internal EventHub account is the canonical owner of registrations, passes, preferences and permissions.
- Email addresses, display names and usernames alone are not sufficient proof to merge accounts.
- The deployed Google callback accepts an existing account match only when Google's email is verified and the EventHub account already has email_verified_at; inactive or unverified accounts fail closed. This verified-email linking policy still needs a real provider-consent test and security review.
- Existing VK user IDs and historical VK-linked records remain preserved. A VK identity may be linked only through a separately verified flow; it is not silently equated with a Google or Telegram subject.
- Role grants and event assignments remain server-side and are never inferred from provider profile claims.

## Authentication requirements

- Google: validate signature against Google's published JWKS, issuer, audience, expiry, issued-at, nonce and authorized flow state.
- Telegram: validate the supported Telegram OIDC flow, signature/JWKS, issuer, audience, expiry, issued-at, nonce and PKCE/state where applicable.
- Both: short-lived one-time state, replay protection, nonce/PKCE validation as applicable, rate limits and server-side authorization. Website access tokens are currently returned to the frontend and held in sessionStorage as Bearer tokens; this is not an HttpOnly-cookie session. XSS hardening, session inventory/revocation and a full CSRF/origin review remain security work.
- Use distinct redirect URIs registered with each provider and configured for the canonical production origin.
- Never put provider client secrets in GitHub Pages assets, GitHub Actions logs, or any client-side bundle. Keep provider credentials in Cloudflare Worker secret bindings.

## Existing production compatibility

The legacy Worker API continues to authenticate VK Mini App requests using VK launch parameters. The standalone website uses the separate eventhub-web-api Worker and account-auth bridge to eventhub-vk. The two flows remain separate; existing VK routes must not be weakened or silently migrated.

A verified account-linking/migration strategy is required before Google/Telegram accounts can safely access historical VK-owned registrations or staff assignments.

## Release gate

Production OAuth start URLs, configured callback URIs, Cloudflare callback relay, Google verified-email account-link logic and website API authorization are implemented. GitHub Actions verifies authorization URL parameters, provider page reachability, callback relay, and anonymous rejection of protected endpoints. It does not complete a real user-consent round-trip; do not represent provider sign-in as end-to-end user-verified until that is tested. Session inventory/revocation and MFA are not implemented.


## Production OAuth callback URLs

The production authentication Worker uses the public Cloudflare `eventhub-web-api` Worker as its callback relay. Register these exact HTTPS redirect URIs in the corresponding provider applications:

- Google Authorized redirect URI: `https://eventhub-web-api.ksmu.workers.dev/auth/oauth/google/callback`
- Telegram Redirect URI: `https://eventhub-web-api.ksmu.workers.dev/auth/oauth/telegram/callback`

The authentication Worker constructs both provider redirect URIs from `https://eventhub-web-api.ksmu.workers.dev/auth/oauth`. The web API Worker forwards the callback to the existing `eventhub-vk` authentication service binding. Keep the provider client IDs and secrets in Cloudflare secret bindings; do not put them in GitHub Pages assets.
