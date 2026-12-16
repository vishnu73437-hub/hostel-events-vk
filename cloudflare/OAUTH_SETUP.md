# EventHub social sign-in setup

EventHub uses its existing Cloudflare Worker and D1 account/session tables. The supported social sign-in providers are **Google and Telegram**. Yandex and VK are not offered by the login UI or OAuth routes; legacy identity rows remain intact.

## Exact staging callback URLs

Register these exact values in provider dashboards:

- Google: `https://eventhub-russia-preview.vercel.app/auth/oauth/google/callback`
- Telegram: `https://eventhub-russia-preview.vercel.app/auth/oauth/telegram/callback`

Telegram's BotFather Login Widget > OpenID Connect settings must also include the exact trusted origin `https://eventhub-russia-preview.vercel.app`. Do not use wildcard origins or the raw Worker URL.

## Worker secrets

Set these as Cloudflare Worker secrets on `eventhub-vk`; never commit or paste their values into chat:

| Provider | Required secret names |
| --- | --- |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| Telegram OIDC | `TELEGRAM_CLIENT_ID`, `TELEGRAM_CLIENT_SECRET` |

Telegram OIDC credentials are the Client ID and Client Secret issued by BotFather's OpenID Connect Login settings. The Telegram bot token is not used for this flow.

## Database migration

Apply `migrations/0002_account_oauth_states.sql` once to the existing `eventhub-db` D1 database. It creates single-use OAuth state/PKCE storage, a short-lived Telegram onboarding record, and email verification challenges. It rebuilds `account_identities` while copying every existing row, retaining legacy provider values and uniqueness constraints, and adding Telegram.

Do not apply this migration to a new database. Back up the existing database before applying schema changes.

## Account behavior

- Google uses a form-post client secret during code exchange. Google ID tokens are signature-checked against Google's JWKS and validated for issuer, audience, expiry, issued-at time, nonce, subject, and verified email.
- Telegram uses HTTP Basic client authentication during code exchange. Telegram ID tokens are signature-checked against Telegram's JWKS and validated for issuer, audience, expiry, issued-at time, nonce, and subject.
- Telegram does not provide an email claim. New Telegram users must supply an email address and verify it with an EventHub email code before an account and session are created. A consented, verified Telegram phone number is saved as verified; otherwise phone remains blank.
- Returning provider subjects sign in to their existing EventHub account.
- A matching email never causes automatic account merging. If the email already belongs to an EventHub account, the user must sign in with that existing method.
- OAuth state is single-use, short-lived, and bound to an S256 PKCE verifier. Provider tokens are never stored.

## Test order

1. Confirm secret binding names exist on `eventhub-vk` without reading secret values.
2. Apply the migration to the existing `eventhub-db` database.
3. Deploy the Worker and frontend to the canonical staging site.
4. Test Google sign-in, Telegram first-time email verification, Telegram returning-user sign-in, cancellation, expired state, and duplicate-email handling with test accounts.
5. Only after staging succeeds, plan production OAuth callback registration and rollout.
