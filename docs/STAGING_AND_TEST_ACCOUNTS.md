# Staging and test accounts

Production data must stay separate from staff training and acceptance tests.

## Recommended staging setup
1. Create a separate Cloudflare D1 database for staging.
2. Create a separate Web API Worker and Auth Worker for staging.
3. Create a separate private B2 bucket for staging uploads and backups.
4. Set staging-only `PASS_SIGNING_SECRET`, `EVENTHUB_INTERNAL_SECRET`, B2 keys, and email delivery settings.
5. Point the staging website at the staging Web API origin. Do not use the production domain for staging.
6. Apply all migrations in `cloudflare/migrations/` in order.
7. Create staging accounts for Participant, Volunteer, Admin, and Super Admin. Use email addresses you control and never reuse production passwords.
8. Keep test data in staging only. Do not seed test registrations into production.

## Minimum test account matrix
- Participant with one approved registration and one pending registration.
- Volunteer with one active event and Entry, Proof, Exit, and Attendance View permissions.
- Admin with platform-wide Admin role.
- Super Admin with Primary Owner TOTP and recovery codes stored safely.

## Before any training session
1. Confirm the staging site URL and API URL in the browser network tab.
2. Confirm the production database has no test accounts.
3. Run the checks in `docs/STAFF_ACCEPTANCE_CHECKLIST.md`.
4. Remove or anonymise staging data after the session.

## Current status
This repository contains the checklist and code support for staging. Creating the separate Cloudflare and B2 resources needs owner access to those accounts and was not done by code alone.
