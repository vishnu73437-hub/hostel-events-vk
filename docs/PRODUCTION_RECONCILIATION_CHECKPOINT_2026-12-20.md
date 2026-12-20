# EventHub Production Reconciliation Checkpoint — 20 December 2026

## Release and deployment evidence

- Repository: `vishnu73437-hub/hostel-events-vk`, default branch `main`.
- Production frontend: GitHub Pages at https://ksmuhostel5.cc.cd/.
- Backend: Cloudflare Workers and D1.
- Reconciled code commit: `3270fa96d3d3cb2f96aefabbddde5aa4607a33e4`.
- PR #19: https://github.com/vishnu73437-hub/hostel-events-vk/pull/19 — merged.
- GitHub Pages deployment run #263, ID `50552016970` — passed.
- Responsive Chromium/WebKit run #202, ID `50552017077` — passed.
- Live Web API smoke run #99, ID `50552017005` — passed.
- Cloudflare Worker CI run #437, ID `50552016950` — passed.
- Cloudflare Web API Worker version 48: `9cb24be2-060f-4f25-aed4-a89416c5ed1c`.
- Cloudflare deployment: `9089ebaf-e9fa-47df-9d4c-54cc3e1299f9`, 100% traffic.
- Daily scheduler cron `*/15 * * * *` remains configured.
- Existing Worker binding types were retained during version upload: secret_text, plain_text, D1 and service. Secret values were never read or exposed.
- No production D1 migration or data mutation was performed for this release.

## Changes completed from video audit

1. Guest registration event labels now safely resolve localized event-name objects, preventing `[object Object]` from appearing in the event label.
2. Volunteer shift assignments are now described as Admin-confirmed. The Volunteer schedule no longer offers Accept/Decline controls.
3. The Web API no longer permits a Volunteer to accept or decline an assigned shift; the retired response route returns HTTP 410.
4. Regression tests exercise English/Russian localized event labels and the volunteer shift authorization rule.

## Production D1 read-only inventory

Database: `eventhub-db`, UUID `87928d1e-9bf6-49ee-9082-0631f9933333`, EU region, 75 tables.

Read-only counts at checkpoint:
- Support threads: 1; support messages: 1.
- Surveys: 0; survey responses: 0.
- Polls: 0.
- Ticket transfers: 0.
- Certificates: 1.
- Volunteer shifts: 1.
- Scheduled backup job history rows: 0.
- Registrations: 1.
- Registration ticket line items: 1.
- Verified attendance rows: 0.

These counts are inventory only. Do not delete historical records or schema based on counts alone. In particular, preserve the existing certificate and volunteer-shift records unless a separately approved retention review proves safe removal.

## Reconciled video findings

The user-uploaded walkthrough is approximately 3 minutes 5 seconds; it is not the full 12 minute 18 second recording.

- The visible Guest registration `[object Object]` defect is fixed and deployed.
- The visible volunteer self-acceptance workflow conflicted with the specification; it is fixed in frontend and backend and deployed.
- The Guest Feedback screen still states that feedback is not enabled for production. Survey APIs exist, but there are no surveys/responses in D1 and the agreed verified-attendee rating/review/moderation workflow is not yet accepted.
- Targeted announcements are not wholly disabled: the current API supports in-app inbox targeting for participants, volunteers or all active accounts, capped at 500 recipients. It does not provide bulk email or Telegram delivery through that endpoint. UI copy must clearly distinguish in-app delivery from unavailable bulk email.
- QR camera access was unavailable in the recording. Manual token entry exists. Physical iOS/Android camera acceptance and offline reconciliation remain unverified.
- Audit log UI still displays technical action keys; human-readable labels remain an improvement.
- Mobile tables still need review for narrow-screen usability.
- Ticket transfer UI/API and certificate UI/API are not part of the approved current product scope. Ticket transfer table has zero rows; certificate table has one row. Review user-facing routes and preserve data/history; do not drop tables or erase records.
- Light theme switching and personal Calendar navigation require scope review against the fully dark design and no-personal-calendar decision. Do not remove public event date browsing without checking dependencies.
- The current communications form already labels targeted inbox notices separately from bulk email. The latter remains unavailable.

## Documentation correction

Earlier traceability notes described the Support Inbox as missing and said no dedicated support tables existed. Current production D1 inventory shows support tables, one thread and one message; the Worker source contains Guest/Admin support routes, assignment/SLA logic, private attachment handling and Maileroo support outbox paths. Correct status: implemented in substantial part, but provider-level delivery, assignment/escalation, attachment scanning and full end-to-end acceptance still require verification. Do not repeat the stale “no support tables” statement.

## Remaining production acceptance work

1. Implement and test the agreed verified-attendee feedback/review workflow, moderation and reminders.
2. Complete notification targeting with preference-aware email and Telegram delivery, durable queueing, retries and audit; keep the existing in-app targeting scope clearly labelled.
3. Perform physical-device QR camera tests and verify duplicate prevention, offline queue and server reconciliation.
4. Complete Admin/Super Admin/Volunteer/Guest API authorization tests using controlled test accounts.
5. Verify actual Maileroo provider receipts and inbox delivery, sender authentication (SPF/DKIM/DMARC), suppression, retry and failover.
6. Verify real Google and Telegram consent, callback exchange, linking and notification flows.
7. Verify scheduled encrypted backups create durable job history and complete isolated restore rehearsals. Current backup job history table has zero rows.
8. Complete human-readable audit labels, responsive tables, analytics/export verification, localization, accessibility, SEO and PWA acceptance.
9. Review and remove unapproved user-facing ticket-transfer, certificate, light-theme and personal-calendar functionality safely; preserve existing records and compatibility structures.
10. Update this checkpoint after each verified implementation and do not claim completion until all open requirements have evidence.

## Safety

No production reset, reseed, destructive restore, data deletion, account deletion, secret disclosure or role escalation was performed. The deployment retained the existing D1 and B2 bindings and the 15-minute Worker cron. Production D1 was only read for inventory.

## Addendum — verification after the 20 December implementation pass

### Corrected inventory

A fresh read-only query against production `eventhub-db` counted **77 tables** in `sqlite_master`. The earlier 75-table figure above is stale. No production table or record was modified during this audit.

Latest aggregate counts observed:
- Registrations: 1; registration-ticket line items: 1; ticket types: 1.
- Verified attendance records: 0.
- Support threads/messages: 1 / 1; support Maileroo delivery rows: 2, both marked `sent`.
- Email notification rows: 3, all marked `sent`.
- Surveys/responses: 0 / 0.
- Scheduled backup job history rows: 0.
These are aggregate counts only, not a basis for deleting or resetting any data. A provider `sent` status is not proof of inbox receipt.

### Feedback and survey implementation

PR [#20](https://github.com/vishnu73437-hub/hostel-events-vk/pull/20) adds the verified-attendee feedback workflow in code:
- An additive migration creates `eventhub_web_event_feedback`; existing registrations, accounts, surveys and attendance records are untouched.
- A Guest can rate a completed event once, only after an approved registration and a recorded attendance scan.
- Private feedback is private by default. Public display requires explicit consent and Admin publication. Suggestions are never returned in public review results. Anonymous submissions do not expose participant name/email in the Admin/API response.
- Admins can review, aggregate, publish or hide eligible public reviews; moderation is audit logged.
- Existing post-event survey submissions now also require a verified attendee and a completed event.
- Guest Feedback and Admin moderation screens are connected to the new API; event pages display only approved public reviews.

At the time of this addendum, the Cloudflare contract tests, Worker CI and GitHub Pages build have passed on PR head `06385b23c0c3e5b509b61dfe034d5f6ee532c5bd`. The responsive browser smoke test and preview validation were still running. This does **not** mean the PR is merged or live.

### Production rollout status

No production D1 migration was applied and no Worker was deployed as part of PR #20. This is deliberate: the frontend/API must not be activated before migration `0013_event_feedback_reviews.sql` is applied successfully. The safe release order remains: validate all PR checks; apply the additive D1 migration; deploy `eventhub-web-api` while preserving existing bindings, secrets and the 15-minute cron; then merge/publish the GitHub Pages frontend and run the live acceptance checks. The repository currently validates Worker code but does not provide an automatic Cloudflare Worker deployment workflow.

### Remaining external/device acceptance

- The production Worker source has a scheduled encrypted-backup routine and a 15-minute trigger, but the live backup-job table has no history rows. A real encrypted backup, checksum verification and isolated restore rehearsal have not yet been evidenced. Use the Super Admin Storage acceptance screen or inspect the next scheduled execution before marking backups complete.
- The secret *names* for Google, Telegram OAuth and Maileroo are present in Cloudflare; their values were not read. OAuth start/callback contracts are not the same as a real user consent and account-linking test.
- Maileroo outbox rows marked `sent` show that the application recorded successful provider submission; actual mailbox delivery, SPF/DKIM/DMARC and bounce/suppression handling still need provider-side evidence.
- The current targeted announcement endpoint delivers in-app inbox notices. A Telegram Bot API token was not found among the Worker secret names, so bot announcements cannot be marked complete. OAuth client credentials alone are not a bot token.
- QR camera and offline reconciliation need physical Android and iOS acceptance; automated browser checks cannot substitute for device camera permission and hardware testing.
- The Support Inbox is implemented in substantial part; support delivery and file safety still need end-to-end verification. Attachment content is not antivirus-scanned.
- Existing ticket transfer, certificate, light-theme and calendar routes/features must be reviewed against the approved scope without deleting their existing data or compatibility schema.

## Addendum 2 — completed implementation scope and latest verification

This section supersedes any earlier note in this checkpoint describing targeted announcements as in-app-only, or describing the Guest feedback feature as a simple read-only form.

### PR #20 current scope

PR [#20](https://github.com/vishnu73437-hub/hostel-events-vk/pull/20) currently contains two additive migrations and coordinated frontend / Worker / Auth Worker changes.

**Guest feedback and reviews**
- Verified eligibility requires an approved registration, a matching attendance/check-in record, and an event end time reached in the event's configured IANA timezone.
- One review per account and event. Guests can submit, edit, or withdraw (soft-delete) a rating and text; withdrawal removes the review from public results without erasing its audit history.
- Private is the default. Public publication requires explicit Guest consent and Admin moderation. Suggestions are never returned by public endpoints. Anonymous feedback does not return the account's name or email in moderation/API data.
- Admin review queue, aggregate ratings, moderation audit events, Guest feedback history, and published review display on public event pages are implemented.
- Existing post-event survey response submission also checks verified attendance and event completion.
- A scheduled workflow creates an invitation after the event ends and at most one 24-hour reminder. It honours the account's reminder preference, uses localized event titles, and sends through existing in-app and Maileroo notification paths.

**Targeted announcements**
- Targeted campaigns are stored separately from public announcements, so a private audience list or campaign is not added to the public announcement feed.
- Admin can target registered participants, event volunteers, or all active accounts, with optional event scope. More than 500 matches are rejected and must be narrowed; the system does not silently truncate the audience.
- English and Russian campaign titles and bodies are supported. Inbox and email preferences are respected for each account.
- Email jobs are durably queued, have per-recipient status, retry up to five times, and are surfaced in Admin delivery history. The Auth Worker renders an escaped bilingual Maileroo message; the plain-text body uses actual line breaks.
- Telegram bot delivery is not included because no Telegram Bot API token or verified bot-chat mapping is configured in the production Worker secret inventory. Telegram OAuth client credentials are not a bot sending credential.

### Latest automated verification

At PR head `0392536260182c20ad7ebbcb1c847d325bb567dc`, all five automated workflows completed successfully:
- Cloudflare contract validation: passed.
- Cloudflare Worker CI: passed.
- Preview validation: passed.
- GitHub Pages build workflow: passed.
- Responsive browser smoke tests: passed.

A final read-only production D1 schema check confirmed the `events`, event-content, registration, attendance, account and notification-preference columns referenced by the added queries are present. This is code/test readiness, not a production deployment.

### Production changes deliberately not made

- Neither `0013_event_feedback_reviews.sql` nor `0014_targeted_announcement_email_outbox.sql` has been applied to production D1.
- Neither production Worker was changed. The deployed Worker remains at the previously verified version; PR #20 is still open and unmerged.
- No production announcement was sent and no test feedback was inserted.
- No existing account, registration, ticket, attendance or support record was changed.

The release order remains: all checks green on the final PR head; apply migration 0013 then 0014 to D1; deploy both `eventhub-web-api` and `eventhub-vk` with existing bindings, secrets and cron preserved; publish the GitHub Pages frontend; then run live Guest/Admin acceptance using test accounts and verify the Maileroo provider result.

### Still requiring production/device acceptance

- Backup scheduler code and encryption/B2 secret bindings exist, but the live backup-job history table still has zero rows. A completed encrypted backup, checksum validation, and isolated restore rehearsal have not been evidenced.
- Google and Telegram OAuth configuration secret names exist, but actual consent, account linking and callback tests must be run with real provider accounts.
- Maileroo outbox rows marked `sent` mean provider submission was recorded; they do not prove inbox delivery, SPF/DKIM/DMARC alignment, bounce processing or suppression handling.
- Physical QR camera and offline reconciliation need real Android and iOS devices.
- The active D1 role inventory observed during this audit contained one global Super Admin and one event-scoped Volunteer assignment; it did not provide active test accounts for all four roles. Complete role-by-role permission acceptance with dedicated test accounts before release.
- Support Inbox code and tables exist; verify real inbound/outbound delivery and attachment handling. The current attachment pipeline does not provide malware scanning.
- Review ticket transfer, certificate issuance, calendar and light-theme behavior against the master prompt using production-safe test records. Payments remain disabled; do not imply online payment processing is available.


## Release execution update — 20 December 2026

The subsequent production release supersedes the earlier "not merged or live" status above.

- PR #20 was merged to `main`; the production release commit is `8b33e86abe75cc5e4530940c19caded7c0ae12f7`.
- A Cloudflare D1 export completed immediately before schema changes. The export bookmark was `00000632-00000000-00005147-c4c4c9761004844ddbbfe23a24417fa4`.
- Additive migrations `0013_event_feedback_reviews.sql` and `0014_targeted_announcement_email_outbox.sql` were applied successfully to production `eventhub-db`. Verification confirmed all four new feedback and targeted-announcement tables exist. No existing records were deleted or rewritten.
- Updated `eventhub-web-api` and `eventhub-vk` Workers were deployed from the merged source. Existing secret-text bindings were preserved; D1/service/AI bindings, plain-text configuration, and the existing 15-minute and one-minute cron schedules were re-read and verified after deployment.
- GitHub Pages build and deployment completed successfully. The post-deployment checks verified the custom domain, PWA service worker and manifest/icons, production API health and public event catalogue, anonymous authorization boundaries, Google and Telegram OAuth starts, callback relay, CORS and signed internal-notification gate.
- The 600-client read-only edge smoke test passed: 1,800/1,800 successful requests, approximately 806 requests/second, p95 1,524 ms and p99 1,627 ms.
- Responsive Chromium/WebKit browser smoke tests and Cloudflare Worker CI passed on the release commit.
- GitHub Pages deployment run: https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50558460795
- 600-client smoke run: https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50558460792
- Live production API smoke run: https://github.com/vishnu73437-hub/hostel-events-vk/actions/runs/50558340299

Remaining acceptance is still required for real user journeys that need authenticated accounts or physical devices, including a real registration/QR check-in, camera scanning on a device, provider-confirmed inbox delivery, and an isolated encrypted-backup restore rehearsal. The 600-client test is a read-only health test, not a 600-user registration or transaction test.


## Acceptance follow-up — 20 December 2026

Further read-only checks and isolated-database preparation were completed after the production release:

- Production has 79 user tables. The isolated `DB_RESTORE_TEST` database initially had 75, missing the four tables introduced by migrations 0013 and 0014.
- Applied those same idempotent additive migrations to the isolated restore-test database only. It now has 79 user tables, including all four new feedback/announcement tables.
- Ran `PRAGMA foreign_key_check` on the isolated database: zero violations.
- The production storage index currently contains six active encrypted backup objects. The newest was created at `2026-12-19T20:21:33Z`, before the 20 December release migrations.
- Production audit history records five successful isolated restore rehearsals, the latest at `2026-12-19T20:22:20Z`, each reporting 75 tables and 657 rows. These rehearsals predate migrations 0013/0014; they do not prove a restore from a post-release backup.
- Backup encryption key, B2 key bindings and isolated D1 binding are present. Secret values were not read or exposed.

The following acceptance steps remain blocked on an authenticated Super Admin session and a physical phone/camera:
1. Create a fresh encrypted production backup after the release, verify it, and run the authenticated restore-test endpoint against the isolated database. Do not restore into production.
2. Complete a real registration with an email address whose inbox the tester can access, confirm receipt/verification, and complete the resulting registration workflow.
3. Use the resulting QR pass with the volunteer scanner on a physical phone, grant camera permission, scan once online, and test the offline-pending/sync behavior separately.
4. Confirm the email is actually received in the destination inbox (not merely accepted by the provider).

No user password, session cookie, OTP, or provider secret was requested or accessed. No synthetic registration or attendance was written to the live event data.
