# Website identity provider decision

Date: 2026-12-18
Status: Approved product direction; implementation and security review pending.

## Primary sign-in providers

The redesigned standalone EventHub website will support both:

- Google OpenID Connect.
- Telegram OpenID Connect.

Both providers authenticate users through the production backend. The frontend must never validate provider identity or mint trusted sessions itself. Provider credentials remain in Cloudflare Worker secret bindings and are never exposed to browser code, logs, or repository files.

## Account model

- A provider subject is stored as a stable, unique external identity, namespaced by provider.
- The internal EventHub account is the canonical owner of registrations, passes, preferences and permissions.
- Email addresses, display names and usernames are not sufficient proof to merge accounts.
- Linking a provider to an existing account requires an authenticated existing account session and a fresh proof of control of the new provider.
- Existing VK user IDs and historical VK-linked records remain preserved. A VK identity may be linked only through a separately verified flow; it is not silently equated with a Google or Telegram subject.
- Role grants and event assignments remain server-side and are never inferred from provider profile claims.

## Authentication requirements

- Google: validate signature against Google's published JWKS, issuer, audience, expiry, issued-at, nonce and authorized flow state.
- Telegram: validate the supported Telegram OIDC flow, signature/JWKS, issuer, audience, expiry, issued-at, nonce and PKCE/state where applicable.
- Both: short-lived one-time state, replay protection, secure HttpOnly/Secure/SameSite cookies, session rotation/revocation, CSRF protections for state-changing requests, rate limits and audit events.
- Use distinct redirect URIs registered with each provider and configured for the canonical production origin.
- Never put provider client secrets in GitHub Pages assets, GitHub Actions logs, or any client-side bundle. Keep provider credentials in Cloudflare Worker secret bindings.

## Existing production compatibility

The current Worker API authenticates legacy requests using VK Mini App launch parameters. The new website session model must be added alongside that flow without weakening or removing it. Existing routes continue to enforce their current authorization until each route is explicitly migrated and regression-tested.

A verified account-linking/migration strategy is required before Google/Telegram accounts can safely access historical VK-owned registrations or staff assignments.

## Release gate

This decision records the provider choice only. It does not claim that production OAuth callbacks, account linking, session management or website API authorization are implemented. Those require code review, isolated integration tests and a separately approved production release.


## Production OAuth callback URLs

The production authentication Worker uses the public Cloudflare `eventhub-web-api` Worker as its callback relay. Register these exact HTTPS redirect URIs in the corresponding provider applications:

- Google Authorized redirect URI: `https://eventhub-web-api.ksmu.workers.dev/auth/oauth/google/callback`
- Telegram Redirect URI: `https://eventhub-web-api.ksmu.workers.dev/auth/oauth/telegram/callback`

The authentication Worker constructs both provider redirect URIs from `https://eventhub-web-api.ksmu.workers.dev/auth/oauth`. The web API Worker forwards the callback to the existing `eventhub-vk` authentication service binding. Keep the provider client IDs and secrets in Cloudflare secret bindings; do not put them in GitHub Pages assets.
