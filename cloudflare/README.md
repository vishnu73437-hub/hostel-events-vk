# EventHub Cloudflare runtime

This directory mirrors the currently deployed EventHub production Worker.

- `worker.js`: Worker backend and embedded VK Mini App frontend.
- `qrcode.mjs`: bundled QR-code implementation imported by the Worker.
- `wrangler.toml`: non-secret Worker/D1/AI/Cron configuration.
- `test/`: source-contract tests; these do not replace end-to-end acceptance testing.

## Runtime

- Cloudflare Worker: `eventhub-vk`
- D1 database: `eventhub-db`
- D1 binding: `DB`
- Workers AI binding: `AI`
- Cron: every minute; it processes a bounded Google Sheets outbox batch.
- VK Mini App ID and Global Application Admin ID are public identifiers, not secrets.

## Required secret bindings

Configure secrets through Cloudflare, never commit them here:

- `VK_APP_SECRET`: required for VK launch signature verification.
- `SHEETS_SYNC_SECRET`: required for the Google Sheets receiver.
- `VK_GROUP_TOKEN`: optional, but required for VK group announcement delivery. It is not currently present in the production Worker bindings.

Do not put secret values in `wrangler.toml`, CI logs, source control, screenshots or chat messages.

## Safe deployment policy

The workflow `.github/workflows/eventhub-worker-ci.yml` runs syntax and source-contract tests only. It deliberately does not deploy to production.

Before a manual deployment, compare the Cloudflare Worker settings and all secret bindings with the existing production configuration. A code-only upload must preserve the D1 binding, AI binding, plaintext variables, secret bindings and Cron trigger. Never use this mirror to reset or recreate the production D1 database.

## Current functional caveats

- Offline QR captures are stored locally on the device and are **not attendance records** until the volunteer reconnects, verifies each pass and records the action online.
- D1 Time Travel is the database-level recovery path. An in-place restore rewinds the whole database; do not test restoration on production without a separately agreed recovery plan.
- The event-specific JSON backup action is a manual export and contains personal data and QR tokens. Store downloaded backups securely.
- Announcement delivery requires `VK_GROUP_TOKEN`.
- CI contract tests validate source structure; they do not prove VK in-app browser camera support, Android/iOS compatibility, real messaging delivery or production-scale load.

## Local checks

Use Node.js 22 or newer:

```sh
npm run check
npm test
```


## Private object storage (Backblaze B2 — integration preparation)

R2 remains disabled. EventHub's selected object-storage candidate is a private Backblaze B2 bucket accessed only through the Cloudflare Worker using its S3-compatible API.

- `b2-storage.js` creates short-lived S3 Signature V4 URLs for GET and PUT (maximum 15 minutes). It does not expose the application key to the browser.
- Required Worker configuration: `B2_ENDPOINT`, `B2_BUCKET`, `B2_REGION`, `B2_KEY_ID`, and secret `B2_APPLICATION_KEY`.
- Use a dedicated least-privilege B2 application key scoped to the EventHub bucket.
- `0006_eventhub_storage_metadata.sql` stores object metadata only. File bytes do not belong in D1.
- The storage signing helper is not yet wired to public API routes. Before enabling uploads, add authenticated owner/event authorization, upload size and MIME allowlists, checksum verification, pending-to-active finalization, deletion handling, rate limits and audit events.
- Keep the bucket private. Public visibility must be delivered through an explicit application policy, not by making the bucket public.
- Backup archives must be encrypted before upload; verify restore in an isolated environment before calling backups production-ready.
- Do not set B2 credentials in GitHub, frontend code, `wrangler.toml`, logs or chat. Add them as Worker secrets/vars only after the bucket and scoped key exist.

### B2 setup and activation gate

1. Create a private B2 bucket and a bucket-scoped application key with only the required object read/write/list permissions.
2. Record the S3 endpoint and region shown by Backblaze; configure the five B2 bindings above on the Worker.
3. Apply migration 0006 to a non-production D1 database first.
4. Implement and test authenticated upload/finalize/download/delete routes, including oversized, unsupported MIME, expired URL, unauthorized owner and cross-event access cases.
5. Test encrypted backup creation and restoration in an isolated environment.
6. Only then schedule a separate production rollout. No production Worker or D1 changes are part of this preparation.
