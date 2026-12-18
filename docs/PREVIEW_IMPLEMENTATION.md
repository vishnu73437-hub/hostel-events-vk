# KSMU Hostel 5 — Events & Community preview

This branch provides the redesigned bilingual public-facing experience and an isolated Telegram OIDC sign-in preview.

## Included experience
- Public homepage, event discovery, filters/search, event details, calendar, announcements and about page.
- Shared sign-in, sign-up, password recovery and email-verification page designs.
- Participant, volunteer, organizer and administrator preview workspaces.
- English/Russian content, browser-language detection, manual language switch, light/dark/system themes.
- Mobile-first layouts for 320px phones through tablets, safe-area navigation, touch-friendly controls, responsive cards/forms/tables.
- Keyboard focus, reduced-motion and reduced-transparency support.

## Telegram OIDC architecture
- VK is removed as a sign-in provider from the redesigned website. The legacy VK Mini App runtime remains separate and unchanged.
- Telegram sign-in uses Authorization Code + PKCE S256.
- **All Telegram secrets stay in Cloudflare**, on the isolated Worker `eventhub-telegram-auth-preview`; they are not copied into Vercel.
- The Vercel API routes are same-origin proxies. They forward the browser's callback/session cookies to the Cloudflare auth Worker and relay its Set-Cookie/redirect responses. This keeps cookies first-party on the Vercel preview domain and avoids third-party-cookie restrictions.
- The Worker exchanges the authorization code, verifies the ID-token RS256 signature against Telegram JWKS, and checks issuer, audience, expiry, issued-at, nonce and state.
- A signed, HTTP-only, Secure, SameSite=Lax session cookie is issued for the preview site.
- The session-signing key is derived from the Cloudflare-only Telegram client secret; no additional session secret is required.
- Telegram identity verification does not yet link an existing Hostel 5 account, persist users in D1, assign roles or authorize protected application APIs. The UI explicitly reports this limitation.
- Google and email/password remain preview-only entry points.

## Configure the isolated Cloudflare preview Worker
1. Create/deploy `cloudflare/telegram-auth-preview/worker.js` as a separate Worker named `eventhub-telegram-auth-preview`. Do not edit or deploy `eventhub-vk`.
2. On the new Worker, add these bindings:
   - Secret `TELEGRAM_CLIENT_ID` — use the existing BotFather client ID.
   - Secret `TELEGRAM_CLIENT_SECRET` — use the existing BotFather client secret.
   - Plain-text variable `TELEGRAM_REDIRECT_URI` — exact Vercel preview callback URL: `https://eventhub-staging-git-redesign-host5-pu-1cea62-vishnu73437-hub.vercel.app/api/auth/telegram/callback`.
   - Plain-text variable `TELEGRAM_APP_ORIGIN` — `https://eventhub-staging-git-redesign-host5-pu-1cea62-vishnu73437-hub.vercel.app`.
3. Cloudflare Worker URL is `https://eventhub-telegram-auth-preview.ksmu.workers.dev`. The Vercel proxy defaults to this URL; optionally set `TELEGRAM_AUTH_WORKER_URL` in Vercel Preview if it changes.
4. In `@BotFather` Login Widget settings, allow the Vercel preview origin and register the exact callback URL above.
5. Redeploy the Vercel Preview after merging/updating this branch, then test login, cancellation, stale/invalid state, failed token exchange and logout.

The credentials already present on `eventhub-vk` are Cloudflare Worker-scoped secrets and cannot be read or inherited by another Worker. For production safety, this isolated preview Worker needs the same two BotFather values added to its own secret bindings. This does not change or expose the existing production secrets. Do not send secrets in chat or commit them to Git.

## Preview safety and remaining work
- The public event catalogue and role workspaces still use illustrative sample data.
- No production Worker, D1 database, production secret, payment system, email provider or production domain is called or changed.
- Registration, payment, announcements, admin mutations and attendance are demo-only. The sample QR pattern is not valid for entry.
- Before live release: link verified Telegram identities to canonical accounts, enforce server-side roles/permissions, connect real event APIs, implement or remove preview-only Google/email auth, test mobile browsers and complete privacy/security review.
