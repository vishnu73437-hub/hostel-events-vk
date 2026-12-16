# EventHub social sign-in setup

OAuth runs inside the existing Cloudflare Worker and uses the existing EventHub account, identity, and session tables. No Python Social Auth runtime or separate user database is introduced.

## Redirect URIs

Register these exact redirect URIs in each provider's developer console:

- Google: `https://eventhub-russia-preview.vercel.app/auth/oauth/google/callback`
- Yandex: `https://eventhub-russia-preview.vercel.app/auth/oauth/yandex/callback`
- VK ID: `https://eventhub-russia-preview.vercel.app/auth/oauth/vk/callback`

The canonical staging hostname is intentional: the Vercel `/auth/:path*` rewrite proxies callbacks to the existing Worker while keeping the EventHub session cookie on the staging site. Do not register a wildcard URI or the raw `workers.dev` callback.

## Cloudflare Worker secrets

Set these as Worker secrets on `eventhub-vk`; never commit them or paste secret values into chat:

| Provider | Secret names |
| --- | --- |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| Yandex | `YANDEX_CLIENT_ID`, `YANDEX_CLIENT_SECRET` |
| VK ID | `VK_OAUTH_CLIENT_ID` (PKCE code exchange; no client secret required by the VK ID Web SDK flow) |

The VK ID OAuth client ID is separate from the existing `VK_APP_ID` used by the VK Mini App.

## Database

Apply `migrations/0002_account_oauth_states.sql` to the existing `eventhub-db` D1 database before enabling the routes. It creates short-lived, single-use state and PKCE verifier storage. Do not apply it to a new or separate database.

## Account behavior and limitations

- Existing provider identities sign in to their existing EventHub account.
- A new provider identity creates a new EventHub account only when the provider supplies an email address.
- A provider email that already belongs to an EventHub account is never auto-merged. The user must sign in with their existing method; explicit identity linking is a separate, authenticated flow and is not implemented here.
- Google requires a verified email claim; Yandex requires `default_email`; VK ID requires an email returned by the token exchange.
- Provider credentials and the D1 migration must be configured before end-to-end testing.
