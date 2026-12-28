# EventHub Roles and Permissions

**Policy source:** EventHub Production Implementation Master Prompt  
**Updated:** 19 December 2026  
**Production authorization:** Cloudflare Worker `eventhub-web-api`, backed by D1 role grants.

## 1. Canonical roles

EventHub has exactly four application roles. Anonymous visitors may browse public content, but are not an additional account role.

| Role | Scope | Authority |
|---|---|---|
| **Super Admin** | Platform-wide | Highest authorized control of the platform, including Admin management, accounts and roles, events, registrations, tickets, QR/attendance, volunteers, communications, support, analytics, integrations, settings, security, backups/recovery, scheduler, reports and emergency controls. |
| **Admin** | Authorized event operations; platform-wide scanner access as specified | Operational management of authorized events, registrations, waitlists, tickets, volunteers, announcements, feedback moderation, authorized reports and support. Admin may not promote, demote, revoke or suspend another Admin. Only Super Admin may change Admin privileges. |
| **Volunteer** | Assigned events and duties only | Assigned events, instructions, own verified attendance/hours, announcements and QR check-in for assigned events. No broad guest data, administrative Support Inbox, other volunteers' private profiles, role management, duplicate override or attendance correction. |
| **Guest** | Own account and records | Public event discovery, own registration, tickets, profile, attendance history, notifications, support, verified Google/Telegram linking, preferences and eligible reviews. No scanner or administrative access. |

**Organizer is not a role.** Do not add, invite, assign, accept or authorize Organizer grants. Do not silently convert legacy Organizer records into Admin or Volunteer grants. Any historical records must be reviewed and migrated explicitly without increasing privileges.

## 2. Enforcement rules

1. **Backend authorization is authoritative.** Hiding a button or route is not an access boundary. Every protected Cloudflare API read and write must authenticate the session and verify the role and resource scope.
2. **Global administration is distinct from event scope.** An event-scoped grant does not confer platform-wide Admin or Super Admin authority. Platform operations use a platform-wide Admin or Super Admin grant.
3. **Only Super Admin manages Admin privileges.** Admin cannot create, revoke, demote or suspend another Admin. Super Admin privilege changes require Super Admin authorization.
4. **Protect the last Super Admin.** A request that would deactivate the last active Super Admin must fail. Ordinary Admin actions must never delete or demote a Super Admin.
5. **Volunteers are assigned by Admin.** No public application or self-booking. Assignment, reassignment, removal and verified-hours corrections must be authorized and audited.
6. **Guests access their own records only.** Volunteer access must be minimized to assigned duties; Admin access must be limited to operational needs.
7. **Sensitive operations are audited.** Record actor, action, resource, time, outcome and reason where applicable. Do not record passwords, raw session/QR tokens or secrets.
8. **No 2FA.** The current product policy explicitly excludes mandatory and optional 2FA. Do not enable a legacy TOTP table or flow.

## 3. Operational permission summary

| Capability | Super Admin | Admin | Volunteer | Guest |
|---|---:|---:|---:|---:|
| Browse published public content | Yes | Yes | Yes | Yes |
| Manage own account and sessions | Yes | Yes | Yes | Yes |
| Create/edit events | Yes | Authorized events | No | No |
| Approve/publish events | Yes | Per approval policy | No | No |
| Manage registrations and waitlists | All | Authorized operations | No | Own only |
| Issue/revoke tickets | All | Authorized operations | No | Own eligible tickets |
| QR scanning | All events | All events | Assigned events only | No |
| Duplicate-scan override / attendance correction | Yes, reason + audit | Yes, reason + audit | No | No |
| Manage volunteer assignments | All | Authorized events | No | No |
| Administrative Support Inbox | All | Authorized support | No | Own requests only |
| Moderate feedback/reviews | All | Authorized events | No | Submit/edit own eligible review |
| Manage Admin privileges | Yes | No | No | No |
| Global settings, security, backups and emergency controls | Yes | No | No | No |
| Platform-wide analytics and exports | Yes | Authorized reports | Own permitted data | Own permitted data |

## 4. Current implementation notes

- The production Web API uses role grants stored in `eventhub_web_roles`; authorization is checked in Cloudflare Workers.
- `isAdmin` now requires a platform-wide `admin` or `super_admin` grant. `isSuperAdmin` requires a platform-wide `super_admin` grant.
- The Admin role assignment endpoint accepts only `admin` and `volunteer`; a Super Admin is required to assign an Admin grant. Volunteer grants require an event.
- Revoking an Admin or Super Admin grant requires Super Admin authority. The last active Super Admin cannot be revoked.
- Staff invitations are Volunteer-only. Legacy invitations carrying any other role are rejected on acceptance.
- The former Organizer events endpoint returns HTTP 410. Legacy registration-read/export endpoints require a platform-wide Admin. The legacy shift URLs were removed with the shift feature.
- Volunteer and Admin workspaces no longer include volunteer shifts. Volunteers, Admins and Super Admins have the QR scanner; Guests do not. An Admin can scan any active event, and a Volunteer can scan only assigned events with the matching permission.
- The production D1 role inventory checked on 19 December 2026 contained one active Super Admin and no Organizer grants, staff assignments or pending staff invitations. No role data was migrated or deleted during this audit.

## 5. Safe change and migration procedure

1. Inspect current D1 role grants and event-scoped staff assignments using read-only queries.
2. Map each old permission to one of the four approved roles and its minimum required scope.
3. Do not bulk-convert Organizer accounts to Admin. Obtain an explicit authorized decision for each affected account.
4. Preserve historical audit and staff records; revoke access only through an audited, reversible operation.
5. Add contract tests for direct API access, privilege escalation, event-scope boundaries and last-Super-Admin protection.
6. Deploy only the reviewed Web API Worker entry point `cloudflare/web-api/worker.js`. Never deploy legacy `legacy/vk-mini-app/worker.js` over `eventhub-vk`. Use the guarded npm `deploy:*` scripts.
