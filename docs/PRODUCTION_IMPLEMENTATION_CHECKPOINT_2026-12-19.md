# EventHub Production Implementation Checkpoint — 19 December 2026

**Release status:** The four-role production release has been merged and deployed. Automated post-deploy checks passed. This checkpoint distinguishes verified deployment evidence from real-user acceptance that still needs controlled testing.

## 1. Canonical production architecture

| Layer | Production resource | Verified state |
|---|---|---|
| Frontend source | [GitHub repository](https://github.com/vishnu73437-hub/hostel-events-vk), `main` | PR #18 merged; merge commit `a0fb01ae048bfee21282a327dadeae613533b6d6`. |
| Frontend hosting | GitHub Pages | Deployed successfully; post-deploy custom-domain verification passed. |
| Public URL | https://ksmuhostel5.cc.cd/ | Live frontend verified by the production Pages workflow. |
| Web API | Cloudflare Worker `eventhub-web-api` | Version `dea8335e-4226-47bc-9eb0-4e00be277572`, deployment `f7296554-0890-4641-8f48-309a9b23d3a8`, 100% traffic. |
| Authentication | Cloudflare Worker `eventhub-vk` | Existing auth Worker retained; Web API `AUTH` service binding still targets `eventhub-vk`. |
| Production D1 | `eventhub-db`, ID `87928d1e-9bf6-49ee-9082-0631f9933333` | Four-role migration applied and read-only post-checks passed. |
| Restore-test D1 | `eventhub-restore-rehearsal-20261218`, ID `5edd6b2e-158b-4758-97df-b4ea06b76a44` | Kept isolated; migration rehearsal completed here before production application. |
| Private backup storage | Backblaze B2 `eventhub-private`, EU region `eu-central-003` | Existing configuration and secret bindings preserved. |

The frontend is GitHub Pages. Vercel is not the frontend host or deployment target. The legacy `cloudflare/worker.js` entrypoint was not deployed over the auth Worker.

## 2. Production release changes

PR [#18 — Harden EventHub production roles and retire Organizer access](https://github.com/vishnu73437-hub/hostel-events-vk/pull/18) was merged on 19 December 2026.

- Canonical roles are **Super Admin, Admin, Volunteer and Guest**. Organizer is not an active role.
- Platform-wide Admin permissions require a global Admin or Super Admin grant; event-scoped grants do not silently become platform-wide authority.
- Only Super Admin may assign/revoke Admin privileges. The API protects the last active Super Admin.
- Staff assignments and invitations are Volunteer-only.
- Legacy Organizer endpoints are retired or fail closed.
- The frontend active routes and workspaces align with Guest, Volunteer, Admin and Super Admin.
- Living Titanium styling and the approved Hostel 5 building photograph are included in the deployed GitHub Pages build.
- The Web API backup-verification handler's undeclared `restoreStage` assignment was removed. Its regression test remains in the suite.
- A Cloudflare Worker CI workflow now runs syntax checks and the contract suite for relevant changes.

## 3. Database migration and data integrity

Migration `cloudflare/migrations/0007_four_role_rbac.sql` was first applied to the isolated restore-test D1. The rehearsal preserved event data and passed `PRAGMA foreign_key_check`.

The same migration was then applied to production D1. Post-migration read-only checks confirmed:

- Exactly one active platform Super Admin grant remains.
- No active Organizer grants, staff assignments or staff invitations exist.
- The three historical Organizer archive tables exist; current archived counts are zero because no Organizer records existed to migrate.
- `PRAGMA foreign_key_check` returned zero violations.
- Existing event records remain unchanged:
  - Event 1: archived `Test event`.
  - Event 2: archived `ДИСКОТЕКА «ХИТЫ 80-90-Х»`.
  - Event 3: active `Christmas party 🧑‍🎄🎄`.

No production reset, reseed, restore-to-production, fabricated registration or ticket was performed.

## 4. Backup and restore evidence

Production D1 audit log confirms the encrypted backup:

- Backup object: `f9c5ce04-f76b-4a2d-bd85-7e50ba9b797f`.
- B2 key: `backups/2026-12-19/f9c5ce04-f76b-4a2d-bd85-7e50ba9b797f.ehb`.
- Archive size: 485,623 bytes.
- SHA-256: `6c3c1106e2dcfeb72dffd2dd6159131e62abac96bc3fed49e78df741ea6f8a0b`.
- Audit event: `encrypted_database_backup_created`.
- Isolated restore audit: `encrypted_database_restore_test_passed`.
- Restore result: 64 tables and 602 rows.

The restore test targeted only `DB_RESTORE_TEST`; production D1 was not overwritten. The restore gate is passed.

The deployed Worker now contains the daily backup scheduler, with its existing 15-minute cron checking the scheduled UTC window (02:15, 02:30 and 02:45). The schedule is implemented and deployed; the first successful scheduled run and recurring job history still need to be observed after the next scheduled window. Do not claim recurring automation has completed a successful run until the audit/job records prove it.

## 5. Production deployment and automated verification

| Workflow | Run | Result |
|---|---:|---|
| GitHub Pages build, deploy and production verification | [#225](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520799) | **Passed** |
| Live Web API production smoke tests | [#80](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520925) | **Passed** |
| Responsive Chromium/WebKit browser tests | [#174](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503520904) | **Passed** |
| Cloudflare Worker syntax and contract tests | [#397](https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50503521068) | **Passed** |

The production smoke workflow verified:
- Public Worker health and event catalogue/CORS.
- Google and Telegram OAuth start redirects and callback relay.
- Anonymous requests are rejected by protected APIs.
- New Guest/Volunteer/Organizer/Admin endpoint behavior fails closed as expected.
- Unsigned internal notification requests are rejected.
- Private storage and backup endpoints reject anonymous access.
- Storage-admin CORS preflight.

The Pages workflow verified the deployed custom domain, production API health/catalogue, protected API responses, Google/Telegram OAuth starts and callback relay, and auth CORS/internal email signature checks.

## 6. Production data baseline

Read-only production inventory after deployment:

| Item | Observed value |
|---|---:|
| Accounts | 1 |
| Active platform Super Admin grants | 1 |
| Active events | 1 |
| Archived events | 2 |
| Registrations | 0 |
| Issued ticket records | 0 |
| Staff assignments | 0 |
| Staff invitations | 0 |

The active event is **Christmas party 🧑‍🎄🎄**, scheduled for **3 January 2027 at 19:00**. No registrations or tickets were fabricated for testing.

## 7. Remaining real-user acceptance

Deployment and automated smoke verification are complete. The following workflows are not represented as fully accepted merely because their routes or source code exist:

1. Complete controlled Google sign-in, callback exchange, account linking and session lifecycle.
2. Complete controlled Telegram identity verification and account linking.
3. Perform an actual Maileroo message delivery and confirm provider receipt and inbox delivery.
4. Complete a real Guest signup/verification, event registration, capacity decision, ticket issue, cancellation and notification journey.
5. Test physical-device QR scanning, duplicate-scan handling, offline queue and server reconciliation on supported iOS/Android devices.
6. Complete Admin volunteer assignment, shift management and attendance correction with audit history.
7. Complete the Support Inbox workflow, including private attachments, assignment, response and satisfaction tracking.
8. Verify PWA installation, update and offline behavior on real devices.
9. Observe the first scheduled encrypted backup run and confirm durable job/audit records and alerts.
10. Complete accessibility, performance/Core Web Vitals, SEO, legal and institutional approval reviews.

Online payment gateway functionality remains disabled until a real provider, credentials, webhooks and end-to-end verification are configured. Cloudflare AI is the only permitted AI provider if an AI feature is enabled; no paid OpenAI, Gemini or Claude API dependency should be introduced.

## 8. Safety and rollback

- The previous Worker deployment remains available as the rollback version: `2dc5819e-e445-4d51-8f93-f0956abe12d8` (deployment `7d7da5d7-25ea-4058-a3c9-f53159015b05`).
- The current deployment preserves `AUTH`, `DB`, `DB_RESTORE_TEST`, B2 configuration, secret-text bindings and the existing cron.
- Never restore an archive into production as a test.
- Never reset/reseed production, issue fabricated tickets, expose secret values or deploy the legacy auth entrypoint over the Web API Worker.
- Preserve the active Christmas party event and all genuine user records.

**Current decision:** The four-role release is deployed and automated production checks passed. The application is live, while the real-user acceptance items in Section 7 remain open and must be completed before claiming every master-prompt feature is fully accepted.
