# EventHub Cloudflare Workers

This directory contains Cloudflare Worker source, configuration, migrations and tests. The active production architecture uses GitHub Pages for the frontend and Cloudflare Workers/D1 for the backend.

## Active Worker entry points

- `cloudflare/web-api/worker.js` — public EventHub Web API Worker; configured by `cloudflare/web-api/wrangler.toml` as `eventhub-web-api`.
- `cloudflare/auth.js` — account authentication Worker; configured by `cloudflare/wrangler.toml` as `eventhub-vk` with `main = "auth.js"`.
- `cloudflare/monitor/worker.js` — independent deterministic platform monitor; configured by `cloudflare/monitor/wrangler.toml`.
- `legacy/vk-mini-app/worker.js` — legacy VK Mini App Worker source and its `qrcode.mjs` helper, stored outside `cloudflare/`. Do not deploy them over the active auth-only `eventhub-vk` service.
- `cloudflare/migrations/` — ordered D1 migration history.
- `cloudflare/test/` — Worker syntax and source-contract tests; these do not replace authenticated end-to-end acceptance.

## Active runtime boundaries

- Production D1: `eventhub-db`.
- Restore rehearsal D1: `DB_RESTORE_TEST`; never use production as a restore target.
- Private object storage: Backblaze B2, EU Central.
- The active account-auth Worker has no Workers AI binding. Super Admin AI is retired; see `docs/decisions/RETIRE_SUPER_ADMIN_AI_2026-12-25.md`.
- The independent monitor remains deterministic and sends ordinary owner alerts through the signed Auth Worker notification path.

## Required secret bindings

Configure secrets through Cloudflare, never commit them here. Keep secret values out of `wrangler.toml`, CI logs, source control, screenshots and chat messages.

## Safe deployment policy

- Review the exact Worker entry point and Wrangler file before every deployment.
- Preserve production D1, service bindings, secrets and cron schedules unless a separately reviewed change authorizes a specific modification.
- Rehearse every D1 migration against the isolated restore database first and verify a current backup before production application.
- Never reset, reseed or restore a rehearsal archive into production.
- Do not deploy the legacy `legacy/vk-mini-app/worker.js` over `eventhub-vk`.
- Deploy only through the guarded wrapper: `npm run deploy:auth`, `npm run deploy:web-api` or `npm run deploy:monitor`. The wrapper allows only the three canonical configs and `--dry-run`, and blocks legacy source paths. `npm run check:deploy` validates all repo configs against their expected Worker names and entry points.
- A passing source test is not proof of a successful production deployment or end-to-end user journey.
