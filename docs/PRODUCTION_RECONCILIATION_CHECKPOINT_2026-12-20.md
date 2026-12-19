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
