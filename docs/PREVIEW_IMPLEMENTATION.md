# KSMU Hostel 5 — Events & Community preview

## Hosting and deployment model

- **Frontend source:** GitHub repository `vishnu73437-hub/hostel-events-vk`.
- **Frontend hosting target:** GitHub Pages (static HTML, CSS and JavaScript).
- **Backend/API:** Cloudflare Workers; D1 remains the authoritative data store.
- **Vercel is not used to host the frontend.** Existing Vercel preview URLs, rewrites and serverless API files are legacy preview artifacts only. They must not be required by the GitHub Pages site.
- GitHub Pages cannot execute Node.js functions in `api/`. Authentication callbacks, token exchange, cookie/session handling and privileged operations must be implemented in Cloudflare Workers.
- The current `.github/workflows/deploy-github-pages.yml` validates the frontend and assembles `_site`, but currently does not contain a Pages publish/deploy action. Do not describe a commit as live on GitHub Pages until Pages publishing is configured and a successful deployment is verified.
- Confirm the configured GitHub Pages source, custom domain and DNS before release. Do not assume a Vercel URL is the canonical site URL.

## Included frontend experience

- Public homepage, event discovery, filters/search, event details, calendar, announcements and about page.
- Shared sign-in, sign-up, password recovery and email-verification page designs.
- Participant (Guest), Volunteer and Admin preview workspaces, plus a separate Primary Owner / Super Admin control-centre preview. No Organizer role or workspace exists.
- English/Russian content, browser-language detection, manual language switch, light/dark/system themes.
- Mobile-first layouts for 320px phones through tablets, safe-area navigation, touch-friendly controls, responsive cards/forms/tables.
- Keyboard focus, reduced-motion and reduced-transparency support.

## Backend integration boundary

- Public catalogue, account identity, registration, role checks, passes and attendance must be served by Cloudflare Workers.
- The browser must use the documented Worker API origin and the Worker must enforce CORS/origin checks, authentication, authorization and input validation.
- Never put Cloudflare secrets, provider client secrets, signing keys or privileged credentials in GitHub Pages assets.
- The existing `api/account-auth.js`, `api/auth/telegram/*`, `lib/telegram-proxy.js` and `vercel.json` are Vercel-specific and are **not executable on GitHub Pages**. They are not a production authentication solution for the GitHub Pages frontend.
- OAuth start/callback routes must terminate on Cloudflare. The Worker must validate state, nonce, PKCE and provider tokens, then establish a session compatible with the static site's origin. The exact cookie/CORS/session model must be verified in a real browser before enabling sign-in.

## Telegram OIDC implementation status

- A separate preview Worker source exists at `cloudflare/telegram-auth-preview/worker.js`.
- It contains Authorization Code + PKCE S256, state/nonce checks, JWKS signature verification and signed short-lived cookie logic.
- The source alone does not establish that the Worker is deployed/configured or that GitHub Pages can complete the session flow.
- Telegram identity is not yet linked to canonical Hostel 5 accounts, persisted in D1, assigned roles or authorized for protected application APIs.
- Do not expose Telegram login as production-ready until the Cloudflare callback and GitHub Pages session flow have passed end-to-end testing.
- Google/email-password sign-in likewise remain unverified for the GitHub Pages + Cloudflare architecture.

## Preview safety and remaining work

- The public event catalogue and role workspaces must be connected to real Cloudflare APIs; sample content must be clearly distinguished from live records.
- Registration, payment, announcements, admin mutations and attendance must not be presented as live unless the matching Worker endpoints persist and validate the operations.
- No production Worker, D1 database, production secret, payment system, email provider or production domain should be changed by preview validation.
- Before live release: configure GitHub Pages publishing and custom domain, remove Vercel runtime dependencies, complete Cloudflare auth/session integration, link provider identities to canonical accounts, enforce server-side roles/permissions, connect real event APIs, and run browser/mobile/security acceptance tests.