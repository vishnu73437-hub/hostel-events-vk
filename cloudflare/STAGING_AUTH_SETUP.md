# EventHub staging frontend

The staging environment is a separate Vercel frontend that deliberately uses
the existing production Cloudflare backend.

## Architecture
- Vercel project: `eventhub-staging`
- Stable staging frontend: `https://eventhub-russia-preview.vercel.app`
- Authentication API rewrite: `/auth/*` → `https://eventhub-vk.ksmu.workers.dev/auth/*`
- Cloudflare Worker: production `eventhub-vk`
- D1 database: production `eventhub-db`

The production Worker allows the exact staging origin
`https://eventhub-russia-preview.vercel.app` in addition to its previously
configured origins. No wildcard origin was added.

## Important data behavior
Registration, email verification, login attempts, sessions and recovery
records created through this staging frontend are stored in the production
D1 database. Use only clearly labelled test accounts and coordinate cleanup
of test records through the normal application/admin process. Do not run
destructive SQL or reset existing accounts.

## Production safety
- Do not deploy a staging-specific Worker.
- Do not apply a separate staging migration.
- Do not alter production account, VK, volunteer, scanner, or event records
  while testing.
- Do not expose production API credentials.
- This account-auth feature remains an incomplete release candidate. Complete
  Turnstile Siteverify, OAuth callbacks and identity linking, full rate-limit
  hardening, session/challenge cleanup, and end-to-end/security review before
  public launch.
