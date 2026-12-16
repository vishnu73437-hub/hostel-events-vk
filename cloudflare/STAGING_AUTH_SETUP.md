# EventHub authentication staging

This configuration is for the isolated Vercel staging project only.

## Resources
- Worker: `eventhub-vk-staging`
- D1: `eventhub-db-staging`
- D1 ID: `b06fed90-c3f4-4c55-84fb-6bfbb928f372`
- Allowed browser origin: `https://eventhub-russia-preview.vercel.app`
- Vercel project: `eventhub-staging`

The staging D1 database contains only the additive account-auth schema from
`migrations/0002_account_auth.sql`. It is not a copy of production data.
The staging Worker is bound only to this staging database. Production Worker
`eventhub-vk` and production D1 `eventhub-db` are not modified by this setup.

## Email setup required before registration testing

The staging Worker has the non-secret sender variable
`AUTH_EMAIL_FROM=Ksmuhostel5 <noreply@ksmuhostel5.cc.cd>`.
It intentionally does not reuse production credentials.

In Cloudflare, open Workers & Pages → `eventhub-vk-staging` → Settings →
Variables and Secrets. Add `MAILEROO_API_KEY` as a Secret using a Maileroo
API key authorized for the verified sending domain. Do not copy the production
secret through source control or chat. Registration and password recovery
cannot send email until this staging-only secret is configured.

## Test entry point

Use the stable Vercel project domain:
`https://eventhub-russia-preview.vercel.app/login`

The Vercel `/auth/*` rewrite in this branch points to
`https://eventhub-vk-staging.ksmu.workers.dev/auth/*`. The Worker accepts only
the exact origin above (plus its own Worker origin). Do not add broad wildcard
origins.

## Safety
- Do not apply this migration to production as part of staging work.
- Do not bind staging to the production D1 ID.
- Do not add production VK admin IDs, VK secrets, Sheets secrets, or production
  email credentials to staging.
- This account-auth feature remains an incomplete release candidate. Complete
  Turnstile Siteverify, OAuth callbacks and identity linking, full rate-limit
  hardening, session/challenge cleanup, and end-to-end/security review before
  public launch.
