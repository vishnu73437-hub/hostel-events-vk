# EventHub live production reconciliation — 20 December 2026

This checkpoint records a direct GitHub and Cloudflare recheck after PR #35. It distinguishes repository state, CI results, production deployment state and production D1 state.

## Repository and frontend

- Repository: `vishnu73437-hub/hostel-events-vk`
- PR #35, `feat: add event-scoped temporary Volunteer permissions`, is merged.
- Merge commit: `ddbd64adf76fbc837d294b91939bbb2bf11b8e12`.
- Current `main` is ahead of the Worker code currently deployed to Cloudflare.
- GitHub Actions Worker CI passed with **158/158 tests, 0 failures** (run [50619981001](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50619981001)).
- Production Web API smoke tests passed (run [50619980989](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50619980989)).
- Chromium/WebKit responsive tests passed (run [50619980973](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50619980973)).
- GitHub Pages build, deploy and production verification passed (run [50619981219](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50619981219)).
- The responsive and Pages results validate the frontend build/deployment; they do not prove the latest Cloudflare source is deployed.

## Cloudflare Worker reconciliation

The live Cloudflare API reports these production versions:

| Worker | Deployed version | Deployment created (UTC) |
|---|---:|---|
| `eventhub-web-api` | 51 — `2689eaba-4a50-4fdd-a5a6-12a2d28cfe62` | 2026-12-20 02:16:46 |
| `eventhub-vk` | 146 — `54b8ed7b-39be-4eec-9289-f494f0039789` | 2026-12-20 02:16:49 |

I inspected the actual uploaded module content for both deployed Workers through the Cloudflare API. Neither currently contains the latest source's Owner MFA implementation or the latest production release gates. In particular, the deployed Web API module does not contain:

- `runScheduledRestoreRehearsal`
- `MFA_STEP_UP_REQUIRED`
- `account_mfa_challenges`
- `mfa_step_up_at`
- `volunteer_permissions_json`
- `permissions_json`

The deployed Auth Worker module does not contain the new Owner MFA route implementation. Its deployed bindings also do not include `MFA_ENCRYPTION_KEY`.

The current repository source includes these features, but **the deployed Workers have not yet been upgraded to that source**. No production Worker upload was performed as part of this reconciliation.

## Production D1 findings

Production database: `eventhub-db` (`87928d1e-9bf6-49ee-9082-0631f9933333`).

Read-only checks confirmed:

- 82 user-owned tables currently exist.
- Exactly one active global `super_admin` role exists.
- `eventhub_primary_owner` is absent.
- `account_mfa_challenges` is absent.
- `account_totp` lacks the `last_counter` field required by the current MFA source.
- `account_sessions` lacks `mfa_step_up_at`.
- `eventhub_ops_runs`, `eventhub_ops_alerts` and `eventhub_security_events` are absent.
- `eventhub_web_staff` lacks `permissions_json`, `starts_at`, `expires_at` and `updated_at`.
- The production staff-invitation tables do not yet have the Volunteer permission-window fields from migration 0022.

The isolated rehearsal database contains the newer Owner/MFA/governance/Volunteer schema. That establishes isolated schema rehearsal, not production migration.

## Backup and restore evidence

The production backup ledger contains `daily-2026-12-20`:

- Status: `completed`
- Completed: `2026-12-20T02:15:49.418Z`
- Object: `backups/2026-12-20/9e68209c-5a0a-42a5-b12c-c4bc8963e912.ehb`
- Size: 560,327 bytes
- SHA-256: `9e7553f69e81d7b267925a5dac8b0711fc4b5adf394b5b15acc3d649aa315f5a`
- Backup creation audit reports 82 tables and 719 rows.

The repository's backup writer performs B2 upload/download comparison, AES-GCM decrypt round-trip, and archive manifest/table/row-count checks before marking a backup complete. This is good integrity evidence.

However, the most recent `encrypted_database_restore_test_passed` audit is for a different, earlier object (`412d36e4-25b4-4b58-8694-fcf4186aafda`) at `2026-12-20T00:25:01.396Z`, reporting 79 tables and 686 rows. **There is no restore-success audit for the exact `daily-2026-12-20` object.** The latest backup's successful creation/decryption round-trip must not be relabelled as a successful isolated restore.

The current main-branch source contains a scheduled isolated-restore rehearsal, but the currently deployed Web API module does not. Consequently, the intended new scheduled restore implementation is not active in the deployed Worker.

## Release status

| Release gate | Evidence-based status |
|---|---|
| PR #35 merged | Complete |
| Worker CI, 158 tests | Passed |
| Preview contract and responsive validation | Passed |
| GitHub Pages deployment | Complete |
| Latest production backup created and cryptographically verified at creation | Complete |
| Exact latest backup restored into isolated D1 and verified | **Not evidenced** |
| Migrations 0017–0022 applied to production | **Not applied** |
| Auth Worker updated with Owner MFA source and key binding | **Not deployed** |
| Web API Worker updated with Owner step-up, restore and Volunteer permission source | **Not deployed** |
| Live Owner TOTP enrollment and end-to-end verification | **Not completed** |
| Production Volunteer invitation/permission/QR workflow acceptance | **Not completed** |
| Eight-phase Super Admin production acceptance | **Not complete** |

## Safe next sequence

1. Verify and rehearse the exact `daily-2026-12-20` backup into the isolated restore database using the approved restore path.
2. Confirm the existing single active global Super Admin is the intended Primary Owner; then apply migrations 0017–0022 in order to production, verifying each result.
3. Configure and preserve the dedicated MFA encryption key before releasing the Auth Worker. Never print or place secret material in GitHub.
4. Deploy the Auth Worker and Web API Worker with their existing production bindings and secrets preserved.
5. Verify password and Google/Telegram owner login, TOTP enrollment and verification, recovery-code single-use behavior, TOTP replay rejection, and five-minute session-bound step-up.
6. Verify Volunteer invitation, event scope, permission editing, scheduled activation/expiry, revocation and QR scans against production.
7. Complete authenticated end-to-end, security, backup/restore, rollback and operational acceptance.

## Change safety

This checkpoint is documentation based on read-only GitHub and Cloudflare inspection. It performed no production D1 writes, no Worker uploads, no secret changes, no DNS changes and no account/session changes.


## Addendum — later 20 December 2026 production execution

This addendum supersedes the earlier "not evidenced / not applied" statuses above where noted. The original section remains as a historical snapshot of the earlier read-only checkpoint.

### Fresh backup and exact isolated restore

A later backup/restore verification completed successfully:

- Backup ID: `40bdfb35-367a-4814-adc3-6585a3ccc799`
- Provider: Backblaze B2
- Encryption: AES-256-GCM, key version `v1`
- Archive: 82 tables, 756 rows, 583,967 bytes
- Backup verification: passed
- Isolated restore: passed; 82 tables and 756 rows verified
- Provider upload, HEAD, download and delete checks: passed
- Authenticated file upload/download byte-for-byte match and cleanup: passed

This is a distinct later backup from the earlier `daily-2026-12-20` ledger row described above. The successful restore applies to the new backup ID listed here.

### Production D1 migrations

After the fresh restore rehearsal, migrations `0017` through `0022` were executed in order against production D1 `eventhub-db`. All six migration requests succeeded. The same six migrations were first rehearsed against the isolated restored database and succeeded there.

Post-migration read-only verification confirmed:

- `eventhub_primary_owner` identifies the same account as the sole active global `super_admin` grant; no account or role was promoted or replaced.
- MFA replay counter, challenge/session binding and session step-up schema exists.
- Governance, security and operations tables exist.
- Volunteer permission and assignment-window fields exist on staff and invitation records.

### Remaining release blockers

- The production Auth Worker still needs the latest `auth.js` + `mfa-crypto.js` source deployed.
- A dedicated `MFA_ENCRYPTION_KEY` secret is not yet configured on `eventhub-vk`. Production currently has zero TOTP factor rows, so the new key can be established before owner enrollment.
- The production Web API Worker still needs the latest `web-api/worker.js`, `b2-storage.js` and `backup-crypto.js` source deployed.
- Owner password/OAuth login, TOTP enrollment, recovery-code use, replay rejection and session step-up still require live acceptance after deployment.
- Volunteer permission and QR workflows, scheduled restore rehearsal and the broader production acceptance programme remain to be tested after Worker deployment.

No Worker source upload or secret change was performed during this later execution. Production D1 schema changes are complete and verified; application release is not yet complete.


### Backup ledger qualification

A subsequent read-only lookup of production `eventhub_web_backup_jobs` did not find the supplied test backup ID `40bdfb35-367a-4814-adc3-6585a3ccc799`. The provider/backup/isolated-restore test result supplied during this execution reports success, and the isolated D1 target was populated with the matching 82-table/756-row data set before migration rehearsal. However, until the backup ID is linked to a production backup-job ledger record, it should be described as a successful end-to-end backup/restore test artifact—not as a confirmed scheduled production backup job.


## Addendum — production Worker deployment completed

Both production Worker scripts have now been updated from the repository's `main` source, using the module-content upload path that preserved their existing Worker settings and bindings.

- Auth Worker `eventhub-vk`: production deployment `6d476d2f-6f09-4830-8dbf-1f874c6fde5b`, version 150 (`bad84a44-63a7-40c6-bac0-6606bf8c6044`), routed to 100%.
- Web API Worker `eventhub-web-api`: production deployment `861fe2ca-8329-4305-a74b-bb8109d46fad`, version 52 (`db4c060c-c5ae-428b-97e8-c05dc647f8d1`), routed to 100%.
- The Auth Worker source now contains the Owner MFA gate, TOTP/recovery flow and session-bound step-up code.
- The Web API source now contains the governance/operations monitor, scheduled encrypted backup and isolated restore rehearsal, MFA step-up enforcement and granular Volunteer permission workflow.
- Existing D1, service, B2, mail, OAuth, pass-signing and internal-secret bindings were checked after upload and remain present.
- A dedicated randomly generated `MFA_ENCRYPTION_KEY` was added as a Cloudflare Worker secret to `eventhub-vk`. Its value was not printed, committed or shared in chat.
- The Web API cron trigger remains `*/15 * * * *`; its code gates daily backup and restore tasks on their configured UTC slots.

### Acceptance still outstanding

The Worker uploads and 100% deployments are confirmed through Cloudflare's deployment API. A public HTTP smoke test could not be completed from the available web access path. The Primary Owner must now complete first-login TOTP enrollment and live acceptance: password and OAuth sign-in, TOTP verification/replay rejection, recovery-code single-use, session-bound step-up, and the authenticated Super Admin and Volunteer workflows. The supplied B2/backup test artifact also has not yet been matched to a row in the production backup-job ledger; the scheduled production restore rehearsal will use the latest completed backup recorded in that ledger.
