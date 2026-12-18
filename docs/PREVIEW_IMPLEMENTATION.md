# KSMU Hostel 5 — Events & Community preview

This branch provides the redesigned bilingual public-facing experience and an isolated Telegram OIDC sign-in preview.

## Included experience
- Public homepage, event discovery, filters/search, event details, calendar, announcements and about page.
- Shared sign-in, sign-up, password recovery and email-verification page designs.
- Participant workspace: overview, registrations, sample pass, payments, notifications, profile and feedback.
- Volunteer workspace: assignments, QR camera/manual entry preview and attendance.
- Organizer workspace: assigned events, tasks and reports.
- Admin workspace: overview, event list/editor, registrations, team/roles, stations, payments, communications, media, certificates, feedback, analytics and settings.
- English/Russian content, browser-language detection, manual language switch, light/dark/system themes.
- Mobile-first layouts for 320px phones through tablets: compact header, fixed safe-area bottom navigation, scrollable role navigation, stacked dashboards/forms, touch-friendly controls, responsive event cards, and horizontally scrollable data tables.
- Keyboard focus, reduced-motion and reduced-transparency support.

## Authentication changes
- VK is removed as a sign-in provider from the redesigned website.
- Telegram sign-in uses Telegram's current OpenID Connect Authorization Code flow with PKCE S256.
- The server exchanges the authorization code, verifies the ID-token signature against Telegram JWKS, and checks issuer, audience, expiry, issued-at time, nonce and state.
- A short-lived, HTTP-only, Secure, SameSite=Lax signed session cookie is issued after successful verification.
- Google and email/password remain visible as preview-only entry points; their real identity/session flows are not implemented here.
- Telegram identity is verified, but linking it to an existing Hostel 5 account, persisting users in D1, assigning roles and authorizing protected application APIs are not implemented in this frontend preview. The UI explicitly reports this limitation.
- The existing VK Mini App runtime is a separate legacy integration and has not been changed. Removing VK website sign-in does not remove or migrate the Mini App.

## Enable Telegram OIDC on the Vercel Preview
1. Create/select the Telegram bot for the Hostel 5 website in `@BotFather`, then open its **Login Widget** settings and obtain the Client ID and Client Secret.
2. Register the preview origin and the exact callback URL in BotFather's allowed URLs. Callback path: `/api/auth/telegram/callback`.
3. Add these variables to the Vercel project's **Preview** environment only:
   - `TELEGRAM_CLIENT_ID` — public client identifier issued by BotFather.
   - `TELEGRAM_CLIENT_SECRET` — secret issued by BotFather; keep it in Vercel, never in frontend code or Git.
   - `TELEGRAM_REDIRECT_URI` — exact HTTPS URL of the preview deployment plus `/api/auth/telegram/callback`.
   - `TELEGRAM_SESSION_SECRET` — independently generated random secret of at least 32 characters.
   - `TELEGRAM_APP_ORIGIN` — exact HTTPS origin of that same preview deployment (without a trailing path).
4. Redeploy the Preview environment after adding the variables.
5. Test successful login, cancellation, stale state, invalid state, token exchange failure and logout. If the Vercel preview hostname changes, update the BotFather allowed URL and `TELEGRAM_REDIRECT_URI` / `TELEGRAM_APP_ORIGIN` accordingly.

The OIDC callback is deliberately disabled until these secrets are configured. It returns a clear setup error instead of pretending that login succeeded. Do not send the Client Secret or session secret in chat or commit them to the repository.

## Preview safety and integration boundary
- The public event catalogue and role workspaces still use illustrative sample data.
- The Telegram callback verifies the external identity and issues a short-lived signed cookie, but does not create/link a production account or grant a role.
- No production Worker, D1 database, secrets, payment system, email provider, or production domain is called or changed.
- Registration, payment, announcements, admin mutations and attendance are demo-only. The sample QR pattern is not valid for entry.

## Existing functionality preserved
- The original root UI is retained at `/vk-test.html` on this branch for comparison.
- `cloudflare/worker.js`, `cloudflare/wrangler.toml`, production Worker API contracts and historical data were not changed.
- The existing VK Mini App runtime remains deployed separately on the current Cloudflare Worker.

## Routes and preview navigation
Navigation uses hash routes for static Vercel preview page states. The role switcher is a demo-only viewer and does not grant real access. API routes under `/api/auth/telegram/*` handle Telegram OIDC start, callback, session inspection and logout.

## Remaining before live release
- Link verified Telegram identities to a canonical account record and enforce server-side roles/permissions.
- Implement secure email/password and Google flows or remove their preview-only buttons until ready.
- Connect the public event catalogue and role workspaces to reviewed server APIs.
- Select and validate payment, mail, media and notification providers.
- Test mobile Safari/Chrome, Android, Telegram in-app browser, VK WebView, accessibility, camera and multi-device scanning.
- Run end-to-end auth testing with the Preview environment variables configured.
- Complete privacy, authorization and operational review before production release.
