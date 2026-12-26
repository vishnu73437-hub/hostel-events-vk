> **HISTORICAL ARCHIVE — RETIRED FEATURE.** This report documents work performed before the 25 December 2026 retirement decision. It is not a current feature description, deployment instruction, requirement or permission to restore Super Admin AI. The active EventHub product excludes AI assistant, inference, AI dashboard and AI-specific operations. The Primary Owner Control Centre, deterministic monitoring, ordinary owner alerts, security and backup operations remain active.

<!-- ARCHIVED 25 December 2026: Super Admin AI was retired from active EventHub scope. This file is historical evidence only; do not use it as current implementation or deployment guidance. See docs/decisions/RETIRE_SUPER_ADMIN_AI_2026-12-25.md. -->

> **RETIRED — HISTORICAL RECORD ONLY.** Super Admin AI is no longer an active EventHub feature. The contents below describe the former implementation and must not be used to re-enable or deploy it. Applied migrations and historical D1 data are preserved.

## Historical archive notice

> **RETIRED — NOT ACTIVE PRODUCT SCOPE.** This file is retained only as historical delivery evidence. Super Admin AI has been removed from active EventHub scope. Do not use any status below as a current feature, requirement, deployment instruction or authorization to restore it. The Primary Owner Control Centre, deterministic monitoring, ordinary owner alerts and security/backup operations remain active product areas.

# EventHub Super Admin AI — Production implementation status

**Checkpoint:** 21 December 2026  
**Scope:** Primary Owner / Super Admin only.  
**Architecture:** GitHub Pages/PWA frontend; Cloudflare Workers backend; Cloudflare Workers AI only; approval-based governance; continuous deterministic monitoring; English; 90-day retention; dashboard/email/PWA alert channels; AI-only emergency shutdown.

## Production changes completed

### Source control and validation
- Free-first implementation merged to `main` in PR [#70](https://github.com/vishnu73437-hub/hostel-events-vk/pull/70).
- Status API fix merged in PR [#72](https://github.com/vishnu73437-hub/hostel-events-vk/pull/72).
- Frontend cache-busting update merged in PR [#71](https://github.com/vishnu73437-hub/hostel-events-vk/pull/71).
- Worker syntax and contract tests passed, including 191 tests in the free-first PR run.
- Cloudflare contract validation passed.
- Live Web API anonymous-access smoke suite passed before the new Worker version was uploaded.
- CodeQL and responsive/browser checks passed for the relevant pull requests.
- A post-deployment live smoke run is still required to certify the newly uploaded Worker version.

### Production D1
- Production database: `eventhub-db`, ID `87928d1e-9bf6-49ee-9082-0631f9933333`.
- Migration `0024_super_admin_ai_free_neurons.sql` was applied successfully after backup verification.
- Added the persisted daily Neuron cap, Neuron usage accounting and reservation ledger.
- Read-only verification confirms:
  - `ai_enabled = 0`
  - `emergency_shutdown = 0`
  - `daily_neuron_limit = 7000`
  - `retention_days = 90`
- The AI remains disabled in production. No model requests are made until the Primary Owner explicitly enables it after testing.

### Production Web API Worker
- Worker: `eventhub-web-api`.
- New version: `3aa0b9d5-a1d5-466d-b79d-5fcb9b01b528`.
- Deployment: `d81ee75a-3855-4c30-8496-13277f97c8b6`.
- Cloudflare reports 100% traffic on the new version.
- Verified bindings preserved: Workers AI, Auth service, production D1, isolated restore D1, Backblaze B2 configuration and existing secret bindings.
- Smart Placement remains enabled and reports success.
- Workers.dev remains enabled; the existing 15-minute Cron schedule is preserved.
- The upload included the merged AI API module and all required imported modules.

### Production backup and restore gate
- Latest verified encrypted backup: `c504cca3-55d0-4317-aa82-894a3da7c58c`.
- Created: `2026-12-20T23:21:22.748Z`.
- AES-256-GCM; 91 tables; 998 rows; 709,015 bytes.
- Backblaze B2 upload, HEAD verification, download verification and cleanup checks passed.
- Exact encrypted backup verification passed, and the isolated restore rehearsal completed successfully. Production D1 was not used as the restore target.
- This backup predates migration 0024 and was verified before that additive migration was applied.

## Free-first Workers AI policy

Cloudflare documents a free allocation of 10,000 Neurons per account per day. The allowance is shared across Workers AI consumers on the account.

EventHub uses `@cf/zai-org/glm-4.7-flash` and now enforces a **7,000-Neuron daily application cap**:
- Reserve estimated Neurons atomically before inference.
- Include concurrent pending reservations in the cap check.
- Release reservations when inference fails.
- Settle successful usage using model input/output token usage where returned.
- Display daily Neurons used and remaining EventHub headroom in the Super Admin AI dashboard.
- No automatic plan upgrade, alternate provider or intentional paid fallback.

**Important account-level limitation:** Cloudflare's free allowance is shared across the account. EventHub's 7,000-Neuron guard controls EventHub's own calls and leaves a 3,000-Neuron buffer, but it is not Cloudflare's live account-wide meter. Other applications or Workers AI consumers can use that buffer. On a Workers Paid account, this application-side guard alone cannot guarantee zero account-level overage if other consumers exhaust the shared allowance. Check the Cloudflare AI usage dashboard before enabling AI.

## Implemented AI foundation

- Owner-only API authorization uses the Primary Owner identity, active authenticated session, enabled TOTP and active global Super Admin grant.
- Combined dashboard and chat UI with conversation history.
- Read-only operational evidence modules: Security, Database, Analytics, Deployments, Backups and Access Audit.
- Evidence-backed aggregate platform overview with observation timestamps.
- MFA step-up for AI settings and approval decisions.
- Approval queue records owner decisions only; execution remains disabled until a separately reviewed allowlisted executor is implemented.
- AI-only emergency shutdown; EventHub authentication, website, APIs, D1 and deterministic monitoring remain independent.
- Prompt size/output limits, request rate limiting and common credential/PII masking.
- 90-day AI data retention.
- The independent deterministic monitor Worker remains separate from Workers AI.

## Remaining production certification gates

1. Confirm GitHub Pages deployment and production asset cache refresh for the updated AI dashboard.
2. Run the live Web API smoke suite against the newly deployed Worker version.
3. Verify the Primary Owner can open the AI dashboard and see the 7,000-Neuron cap; do not ask for or store passwords, MFA codes or recovery codes.
4. Only after owner testing, decide whether to enable AI. It remains disabled by default.
5. Exercise one bounded inference request and verify its recorded Neuron usage, reservation settlement and dashboard display.
6. Verify alert email and PWA delivery end-to-end.
7. Verify the independent monitor's first scheduled heartbeat and ongoing health.
8. Complete the remaining enterprise intelligence modules, signed external audit checkpoints, account-wide cost monitoring and restore/disaster-recovery drills before calling the full enterprise AI platform production-ready.

**Release statement:** The free-first Neuron guard, production schema and Web API foundation are deployed. AI is still off. This is not yet certification of the full enterprise Super Admin AI platform or a guarantee that unrelated Cloudflare account consumers cannot incur overage.
