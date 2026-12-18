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


## Production deployment addendum — 18 December 2026

This addendum supersedes the earlier feature-branch deployment-gate wording above where it conflicts with the live deployment record.

- The production `eventhub-web-api` Worker is deployed with the B2 storage, encrypted backup, backup verification and isolated restore-test handlers. Its deployed version is at 100% traffic.
- Production D1 migration `0006_eventhub_storage_metadata.sql` has been applied additively. The production database is the `DB` binding; the separate `DB_RESTORE_TEST` binding points to an isolated restore-rehearsal database. Never restore into production as a test.
- The private Backblaze B2 bucket and Cloudflare Worker configuration are in place. R2 remains disabled. B2 credentials and the backup encryption key remain Cloudflare secrets and must never be copied into source control.
- The GitHub Actions live smoke test has passed for public health/catalogue, account-auth bridge, Google/Telegram OAuth start and callback relay, protected API rejection for anonymous requests, and anonymous storage/backup rejection. Worker syntax and contract tests have passed.
- **Acceptance still outstanding:** a real administrator-authenticated B2 PUT/HEAD/GET/DELETE provider check, followed by a production-D1 encrypted backup, integrity verification and isolated restore rehearsal. Anonymous smoke tests do not prove B2 credentials or object permissions work. Do not mark storage/backup fully accepted until these authenticated operations pass.
- The offline recovery-key file must be stored separately from Cloudflare and the B2 backup bucket. The recovery key is not recorded in this repository.

The GitHub Pages workflow `.github/workflows/deploy-github-pages.yml` builds and publishes the static frontend on pushes to `main`, then verifies the custom domain and production API. Cloudflare Worker deployment remains a separate release operation.
