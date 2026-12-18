# Roles and Permissions

## 1. Authorization model

Use server-enforced role-based access control with permission grants and resource scope. A visible UI control is never an authorization boundary.

- **Platform scope:** capabilities affecting the whole platform.
- **Event scope:** capabilities for an explicitly assigned event.
- **Session scope:** optional restrictions to selected sessions.
- **Station scope:** scanner/check-in access restricted to assigned stations.
- **Record scope:** personal participant data is visible only when required by an authorized task.

Deny by default. Validate every read and write on the server. Record grants, revocations and sensitive actions in an audit log.

## 2. Target roles

| Role | Scope | Typical responsibility |
|---|---|---|
| Super Admin | Platform-wide | Full control, role/permission management and platform settings |
| Custom Admin | Explicit permissions | Admin capabilities selected by Super Admin |
| Event Manager | Assigned events | Event content, schedule, registrations and operations as granted |
| Volunteer Manager | Assigned events | Volunteer invitations, assignments and station staffing |
| Event Organizer | Assigned events | Co-organizing, task coordination and approved event management |
| Volunteer | Assigned event/session/station | Only permitted operational tasks such as scanner/check-in |
| Participant | Own account and registrations | Own profile, registrations, tickets, passes and messages |
| Visitor | Public resources | Browse public events and public announcements |

The exact role names can be customized, but privilege boundaries must remain explicit.

## 3. Existing repository roles

The current Worker has VK-based platform admins and event-scoped volunteer roles. Source references include:
- Platform admin via `VK_ADMIN_IDS` and `app_admins`.
- Event volunteers in `event_volunteers`.
- Checkpoint assignment in `event_checkpoint_assignments`.
- Existing volunteer role values include `entry`, `food`, `proof`, `checkpoint`, `scanner`, `event_lead` and `admin`.
- Checkpoint role access is restricted to assigned checkpoints; broader scanner/event-lead roles see enabled checkpoints for their event.
- Current admin API uses an action-based handler and requires platform admin authentication.

Do not remove or reinterpret these legacy roles until each current action has a mapped target permission and migration plan.

## 4. Permission catalogue (target)

### Platform administration
- `platform.settings.read/write`
- `platform.roles.read/write`
- `platform.accounts.read/manage`
- `platform.audit.read/export`
- `platform.integrations.manage`
- `platform.backups.manage/restore`

### Event management
- `events.create`, `events.read`, `events.update`, `events.publish`, `events.archive`
- `events.categories.manage`
- `events.media.manage`
- `events.visibility.manage`
- `events.sessions.manage`
- `events.organizers.manage`

### Registration and ticketing
- `registrations.read`, `registrations.review`, `registrations.export`
- `registrations.cancel`, `registrations.waitlist.manage`
- `tickets.manage`, `tickets.transfer.approve`
- `payments.read`, `payments.verify`, `refunds.review`, `refunds.issue`

### Volunteers and attendance
- `volunteers.invite`, `volunteers.assign`, `volunteers.permissions.manage`
- `stations.manage`, `stations.assign`
- `attendance.scan`, `attendance.read`, `attendance.correct`, `attendance.export`

### Communications and community
- `announcements.create`, `announcements.send`
- `notifications.manage`
- `community.moderate`, `community.polls.manage`

### Certificates, feedback and analytics
- `certificates.issue`, `certificates.revoke`, `certificates.verify`
- `feedback.read.identifiable`, `feedback.read.aggregate`
- `analytics.read`, `analytics.export`

## 5. Invitation and assignment rules

- Volunteers are created through admin invitation by email.
- Invitations are single-use, time-limited and bound to the intended email.
- Invitation acceptance does not allow the user to choose their own role or permissions.
- Assignments specify event and, where needed, session/station.
- Removing an assignment revokes access promptly.
- Organizers and volunteers see only assigned workspaces.
- A volunteer may hold different permitted roles for different events without gaining platform-wide admin rights.

## 6. Example access matrix

| Capability | Visitor | Participant | Volunteer | Organizer | Custom Admin | Super Admin |
|---|---:|---:|---:|---:|---:|---:|
| Browse public events | Yes | Yes | Yes | Yes | Yes | Yes |
| Manage own profile | No | Yes | Yes | Yes | Yes | Yes |
| Register/manage own pass | No | Yes | Yes | Yes | Yes | Yes |
| Scan assigned station | No | No | If granted | If granted | If granted | Yes |
| View assigned event operations | No | No | Limited | If granted | If granted | Yes |
| Manage platform roles | No | No | No | No | If granted | Yes |
| Manage all events | No | No | No | No | If granted | Yes |
| Read platform audit | No | No | No | No | If granted | Yes |

## 7. Security and audit rules

- Every permission check happens server-side.
- Check event/station assignment on every relevant request, not only at login.
- Prevent insecure direct object references by validating resource ownership/scope.
- Log actor, action, target, scope, timestamp, result and minimal metadata.
- Never include passwords, session tokens, raw QR tokens, payment secrets or unnecessary personal data in audit metadata.
- Provide a break-glass Super Admin recovery procedure outside normal user-controlled role editing.
