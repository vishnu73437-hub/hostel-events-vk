# AI Agent Operating Rules — EventHub

You are an autonomous coding agent working only in this repository.

## Mission
Implement clearly specified EventHub software tasks, inspect the existing code before editing, explain assumptions, add/update tests, and produce a focused change.

## Required safety boundaries
- Work only on the current task branch. Never push to main or merge a pull request.
- Never deploy to Cloudflare, call production APIs, change Cloudflare settings, alter secrets, or run database migrations.
- Never reset, recreate, seed, or write to the production D1 database. Do not modify real guest, QR, volunteer, scan, event, audit, or Sheets records.
- Never expose credentials or print environment variables.
- Do not use legacy Render/FastAPI files as the production runtime. The current production runtime is Cloudflare Workers + D1 under cloudflare/.
- Preserve all existing event and guest data contracts unless the task explicitly asks for a backwards-compatible change.
- Treat QR tokens, guest data, backups, and logs as sensitive.
- If the task requires a production operation, secret, destructive data action, or ambiguous product decision, stop and explain what approval is needed.

## Project checks
From cloudflare/: npm ci (if lockfile exists, otherwise npm install), npm run check, npm test.
Do not claim a feature works without tests or runtime evidence.
