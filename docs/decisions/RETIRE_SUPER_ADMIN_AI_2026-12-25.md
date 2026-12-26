# Retired capability decision — AI features

**Status: implemented retirement boundary; historical schema/data retained.**

**Date:** 25 December 2026  
**Status:** Owner-directed retirement from active EventHub product scope  
**Supersedes:** AI feature requirements and implementation plans in the 20 December 2026 master handover, including section 15 and section 9.6, wherever they require a Super Admin AI assistant, inference, dashboard or AI-specific operations.

## Decision

Super Admin AI is no longer part of EventHub. Do not build, expose, re-enable, configure, test as a product capability, or deploy an AI assistant/dashboard or AI inference feature for the Primary Owner or any other role.

The active architecture remains:
- Frontend: GitHub Pages.
- Backend: Cloudflare Workers.
- Database: Cloudflare D1.
- Private files/backups: Backblaze B2.

This retirement does not remove the Super Admin role, the Primary Owner's identity/security requirements, the independent deterministic platform monitor, owner alerts, or ordinary non-AI operations.

## Safe retirement boundary

1. Remove the unused Workers AI binding from the active account-auth Worker configuration.
2. Remove stale frontend wording that claimed the Super Admin provider inventory probes Workers AI.
3. Preserve platform-monitor owner alert delivery. Rename the AI-labelled alert outbox to a generic operations-alert outbox with an additive D1 migration; keep existing rows, retry semantics, signatures and notification preferences.
4. Preserve migration files 0023_super_admin_ai.sql and 0024_super_admin_ai_free_neurons.sql as immutable historical migration records. Do not delete, edit, replay or reverse them as part of this retirement.
5. Preserve existing AI-related D1 tables and records for now. This decision retires the feature; it does not authorize destructive deletion of historical data. Any later data purge requires a separate retention/legal review and explicit approval.
6. Archive the old Super Admin AI implementation-status report. Its statements describe historical work and must not be used as current release status.
7. Update current project documentation so the retirement decision takes precedence over older AI requirements.

## Verification required

- Worker syntax and contract tests pass.
- The monitor still queues owner alerts and the Web API still dispatches them through the signed Auth Worker notification path.
- The renamed outbox migration succeeds on the isolated restore database with existing rows preserved.
- Production migration and Worker deployment are separate gated actions; do not perform them from this documentation/code PR.
- Confirm the active account-auth Worker no longer declares a Workers AI binding.
- Confirm no active UI/API inference route remains.

## Scope exclusions

This change does not remove the Super Admin role, security centre, MFA, backups, deterministic monitoring, owner alerts, provider inventory for B2/GitHub, or the GitHub/Cloudflare infrastructure control centre. It does not drop AI-related D1 tables, delete AI audit history, change production secrets, or deploy Workers.
