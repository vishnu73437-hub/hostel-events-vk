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

### Production implementation — 18 December 2026

The B2 storage and backup implementation is deployed on the production `eventhub-web-api` Worker (100% traffic). The deployed Worker source and supporting modules are mirrored on `main`.

- `b2-storage.js` signs short-lived S3 Signature V4 requests for GET, PUT, HEAD and DELETE.
- `web-api/worker.js` provides authenticated upload, download, delete, administrator provider-check, encrypted-backup, verification and isolated restore-test handlers.
- Upload purpose, MIME type and size are allowlisted. Event media is event-role scoped; private objects require owner or administrator authorization.
- Uploads are verified against B2 HEAD metadata before their D1 state becomes active.
- `migrations/0006_eventhub_storage_metadata.sql` creates the D1 object-metadata table. Production migration 0006 has been applied additively.
- `backup-crypto.js` encrypts archives with AES-256-GCM and verifies a ciphertext SHA-256 checksum before decryption. BLOB values are serialized safely.
- `POST /api/admin/storage/backups` exports production D1 application tables, encrypts the archive and stores it in B2.
- `GET /api/admin/storage/backups/:id/verify` downloads, decrypts and validates the archive manifest/checksum/row counts without returning backup contents.
- `POST /api/admin/storage/backups/:id/restore-test` restores only to the separate `DB_RESTORE_TEST` D1 binding. Never point a rehearsal at production D1.
- The production Worker has both the production `DB` and isolated `DB_RESTORE_TEST` bindings, plus the `AUTH` service binding. B2 keys and the AES backup key are Cloudflare secrets and are not present in GitHub.
- The reproducible API Worker configuration is `web-api/wrangler.toml`; it lists the two D1 bindings, `AUTH` and non-secret B2 variables. Set secret values through Cloudflare only.

### Verified deployment and outstanding acceptance

- Production B2 variables point to the private `eventhub-private` bucket in `eu-central-003`. B2 credential and backup-encryption secret bindings are present. R2 remains disabled.
- Read-only production D1 review on 19 December 2026 found two active backup-purpose object metadata rows created on 18 December (468,887 and 464,895 bytes). The `eventhub_web_backup_jobs` ledger is empty, so these historical objects are not represented in durable job history. Their B2 bytes were not downloaded/decrypted in this session.
- GitHub Actions passed the Worker syntax/contract suite and live smoke checks for the public API, auth bridge, OAuth redirects, anonymous protection and storage/backup route denial. These tests do not prove authenticated B2 access.
- **Not yet accepted end-to-end:** a fresh authenticated B2 PUT/HEAD/GET/DELETE round trip; a new encrypted production-D1 backup; independent download/decryption/integrity verification; and restoration of the current production backup into `DB_RESTORE_TEST` with row/schema checks. The currently bound restore D1 has 64 application tables plus `_cf_KV`, but contains two older archived test events rather than the current production Christmas party, so it is stale and not accepted as a current restore.
- The deployed Worker cron is every 15 minutes, but its deployed scheduled handler currently retries notifications and sends event reminders only; it does not create B2 backups. The review branch implements a daily encrypted backup scheduler with D1 job history and upload/download/decryption/manifest checks, but that code is not deployed or live-tested yet.
- The provider-check route removes its temporary B2 test object. A backup should not be considered recoverable until the restore rehearsal succeeds.
- Keep the recovery key offline and separate from Cloudflare and the B2 bucket. Never commit or paste the key.

Do not deploy the API Worker with an incomplete binding set. Preserve production `AUTH`, `DB`, `DB_RESTORE_TEST`, all required secret bindings and any existing scheduled triggers when making future Worker updates.

### API routes

- `POST /api/storage/uploads` — authenticated upload intent.
- `PUT /api/storage/objects/:id` — streams the file through the Worker to B2.
- `GET /api/storage/objects/:id` — authenticated private download.
- `DELETE /api/storage/objects/:id` — owner/admin-authorized delete.
- `POST /api/admin/storage/provider-check` — Super Admin-only B2 PUT/HEAD/GET/DELETE round-trip test in the review branch; removes its temporary object.
- `POST /api/admin/storage/backups` — platform-administrator-authenticated encrypted D1 export to B2 (15 MB plaintext safety cap) in the currently deployed Worker; the review branch tightens this to Super Admin-only.
- `GET /api/admin/storage/backups/:id/verify` — Super Admin-only decrypt and verification of checksum, envelope, manifest and row counts in the review branch.
- `POST /api/admin/storage/backups/:id/restore-test` — Super Admin-only restore rehearsal into the isolated `DB_RESTORE_TEST` database in the review branch.

The upload API streams through the Worker rather than returning a direct B2 URL to the browser. Objects are private; D1 stores metadata and lifecycle state, not file contents.
