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


## Private object storage (Backblaze B2)

R2 remains disabled. EventHub uses a private Backblaze B2 bucket through the Cloudflare `eventhub-web-api` Worker. D1 stores metadata only; object bytes remain in B2.

### Production configuration

- Bucket: `eventhub-private` (private; Backblaze encryption and versioning enabled by the account owner).
- Endpoint: `https://s3.eu-central-003.backblazeb2.com`
- Region: `eu-central-003`
- API Worker: `eventhub-web-api`
- Required secrets on `eventhub-web-api`: `B2_KEY_ID`, `B2_APPLICATION_KEY`, `BACKUP_ENCRYPTION_KEY`.
- Public variables on `eventhub-web-api`: `B2_ENDPOINT`, `B2_BUCKET`, `B2_REGION`.
- The same B2 secret names remain on `eventhub-vk` from the earlier setup. They are not used by the web API storage routes.
- Never commit secret values to GitHub, frontend code, Wrangler config, logs or chat.

### Implemented on the feature branch

- `b2-storage.js` signs short-lived S3 Signature V4 URLs for GET, PUT, HEAD and DELETE.
- `web-api/worker.js` has authenticated upload, download and delete routes under `/api/storage`.
- Uploads are restricted by purpose, MIME type and size; event media requires an event-scoped organizer/admin role.
- Objects remain private. Reads require the owning account or an authorized event/platform administrator.
- Uploads are verified against B2 HEAD metadata before the D1 object status becomes active.
- D1 migration `0006_eventhub_storage_metadata.sql` stores object metadata and lifecycle state only.
- `backup-crypto.js` encrypts backup archives with AES-256-GCM and verifies their ciphertext SHA-256 before decryption.
- Admin-only `POST /api/admin/storage/backups` exports application tables, encrypts the archive and stores it in B2; `GET /api/admin/storage/backups/:id/verify` decrypts and validates the manifest without exposing its contents.
- The migration was executed successfully against a temporary isolated D1 database and that test database was deleted.
- Unit and API contract tests cover signing and storage authorization contracts.

### Deployment and release gates

The storage routes are committed on `feature/production-event-workflows`; they are not yet deployed to the live API Worker. The three public B2 variables and both secret bindings have been verified on `eventhub-web-api`. Production D1 migration 0006 has not yet been applied.

Before production activation:
1. Complete all CI and browser checks on the latest feature-branch commit.
2. Review and deploy the API Worker source while preserving its existing `AUTH` service binding, D1 binding and all secret bindings.
3. Apply migration 0006 as an additive migration to the production D1 database.
4. Test a harmless upload, authenticated download, unauthorized cross-account access and delete using a dedicated test object, then remove the test object.
5. Run the admin-only encrypted backup and verification endpoints against production, then confirm the recovery-key file is stored separately from Cloudflare.
6. Complete a restore rehearsal against an isolated D1 database. Do not test restoration by overwriting production D1.

Encrypted backup creation and integrity verification are implemented on the feature branch. An isolated restore rehearsal is still outstanding; do not describe restore as production-ready until the archive has been restored into a separate D1 database and the restored schema/data have been checked.

### Local checks

Use Node.js 22 or newer:

```sh
npm run check
npm test
```

### Current deployment record (18 December 2026)

- The live `eventhub-web-api` Worker now runs the feature-branch API module with B2 storage, encrypted backup, backup verification and isolated restore-test handlers.
- Existing `AUTH`, production `DB`, and all existing `secret_text` bindings were preserved during deployment. A temporary EU D1 database is bound only as `DB_RESTORE_TEST`; it is separate from the production database.
- Production D1 contains the storage metadata table and indexes from migration 0006.
- B2 endpoint, bucket and region variables are configured on the live API Worker. The two B2 credential bindings are present. The backup encryption secret was rotated after a test fixture was found in the Git history; the new recovery key is held separately offline.
- The production live-smoke workflow passed after the first deployment, including health, event catalogue, account-auth bridge, Google and Telegram OAuth redirects, protected endpoints, anonymous storage/backup rejection, and PUT CORS preflight.
- Worker syntax and contract tests passed after the BLOB-safe backup and restore implementation.
- **Not yet proven:** an authenticated B2 upload/download/delete cycle and a real encrypted production-D1 backup followed by isolated restore. Those actions require a live administrator session and a successful B2 object operation. Do not treat the storage/backup subsystem as fully acceptance-tested until both have passed.

### API routes

- `POST /api/storage/uploads` — authenticated upload intent. JSON: `{ "purpose": "event_image", "eventId": 123, "filename": "poster.png", "contentType": "image/png", "sizeBytes": 12345 }`.
- `PUT /api/storage/objects/:id` — streams the file through the Worker to B2; content type and byte count must match the intent.
- `GET /api/storage/objects/:id` — authenticated private download.
- `DELETE /api/storage/objects/:id` — owner/admin-authorized delete.
- `POST /api/admin/storage/provider-check` — administrator-only B2 PUT/HEAD/GET/DELETE round-trip test; it removes its temporary object.
- `POST /api/admin/storage/backups` — administrator-only encrypted D1 export to B2 (15 MB plaintext safety cap).
- `GET /api/admin/storage/backups/:id/verify` — decrypts and verifies checksum, envelope, manifest and row counts.
- `POST /api/admin/storage/backups/:id/restore-test` — administrator-only restore rehearsal into the isolated `DB_RESTORE_TEST` database. It never writes to production D1.

The upload API streams through the Worker rather than returning a direct B2 URL to the browser. Objects are private; D1 stores metadata and lifecycle state, not file contents.
