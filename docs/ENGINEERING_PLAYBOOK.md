# EventHub Engineering Playbook

This document integrates the uploaded ChatGPT Coding Skill Library with EventHub's actual architecture. The original specialist guides remain the detailed reference; this document provides repository-specific routing and execution rules.

## 1. Repository profile

| Area | EventHub implementation |
|---|---|
| Frontend | Static HTML, CSS and JavaScript; GitHub Pages |
| PWA | Web manifest, service worker, offline shell and install assets |
| Public API | Cloudflare Worker: `eventhub-web-api` |
| Authentication | Cloudflare Worker: `eventhub-vk`, auth-only entrypoint |
| Database | Cloudflare D1: `eventhub-db` |
| Private storage | Backblaze B2, EU Central |
| Browser testing | Playwright, Chromium and WebKit |
| Worker testing | Node.js syntax checks and contract tests |
| Security checks | CodeQL and focused security/authorization tests |

Production hosts and role scope are documented in the root `README.md`. This playbook does not authorize infrastructure or production changes.

## 2. Specialist routing

| Task | Required specialist guidance | EventHub application |
|---|---|---|
| Cross-cutting design or major feature | Architecture + Orchestrator | Preserve service boundaries and record consequential decisions as ADRs |
| Website, responsive UI, PWA | Frontend | Work within static HTML/CSS/JS; test EN/RU and phone/tablet/desktop |
| Worker endpoints, auth, integrations | Backend | Validate schemas, enforce server-side authorization, bound retries and timeouts |
| D1 schema, queries, migrations | Database | Inspect migration history; use additive changes; rehearse only on isolated DB |
| Worker config, CI/CD, deployment | Cloudflare/DevOps | Verify Wrangler entrypoint, bindings and environment before changes |
| Authentication, QR, privacy, uploads | Security | Threat-model browser/API/auth/DB trust boundaries and test abuse cases |
| Defect investigation | Testing/Debugging | Reproduce, isolate root cause, add regression test and verify |
| Slow UI/API or high resource use | Performance | Establish baseline and profile before optimization |
| Any material change | Code Review | Review correctness, security, data integrity, resilience, performance, accessibility and tests |

The mobile specialist guide applies only to native Android/Kotlin or React Native work. EventHub's mobile website/PWA should normally use the frontend, testing, security and performance guides. C/C++/CUDA guidance is not applicable unless that technology is deliberately introduced.

## 3. Mandatory task lifecycle

1. **Discover:** inspect current source, branch, README, relevant docs, package scripts, workflows, tests and recent changes.
2. **Specify:** state expected behavior, acceptance criteria, constraints, affected roles and failure modes.
3. **Plan:** for substantial work, list dependencies, migration/rollback considerations and verification.
4. **Implement:** smallest coherent change; avoid unrelated refactors and unnecessary dependencies.
5. **Test:** add regression coverage; include invalid input, unauthorized access, missing resources, retries and downstream failure where applicable.
6. **Review:** inspect the full diff, secrets exposure, API compatibility, localization, accessibility and data integrity.
7. **Report:** list changed files, exact commands and outcomes, skipped checks, known risks and deployment status.

## 4. EventHub-specific acceptance requirements

### Frontend and PWA
- Verify responsive layouts and navigation at narrow phone widths through desktop.
- Verify EN/RU labels, content, validation and error states.
- Test keyboard focus, accessible names, reduced motion and reflow.
- Test service-worker install/update/offline behavior separately from ordinary browser behavior.
- Camera and scanner claims require physical-device acceptance; browser automation alone is insufficient.

### API and identity
- Test unauthenticated, authenticated, wrong-role and wrong-resource-owner requests.
- Preserve OAuth state/nonce/PKCE and session validation/revocation requirements.
- Never trust role, price, capacity, payment or attendance state supplied by the browser.
- Keep signup verification distinct from sign-in MFA. Do not enable a privileged MFA gate before enrollment, recovery and isolated acceptance are ready.

### Registration, tickets and QR
- Test event publication and eligibility, session/ticket combinations, capacity contention, duplicate registration and waitlist behavior.
- Pending/unpaid registrations must not receive usable passes.
- Verify QR status, revocation, expiry, transfer and duplicate scans server-side.
- Offline scan captures remain pending until server verification.

### Database and migrations
- Inspect current schema and migration ledger first.
- Parameterize all SQL values and use constraints/transactions for invariants.
- Prefer additive, backward-compatible migrations and bounded backfills.
- Test against a disposable or isolated restore-test database.
- Never run restore, destructive migration or production data mutation without explicit approval.

### Operations and release
- Verify Worker syntax/contracts, browser workflows, live API checks and deployment evidence independently.
- Keep credentials scoped by environment and least privilege.
- Review logs/metrics without exposing personal data or secrets.
- Require explicit release approval, backup/rollback readiness and critical-journey acceptance before production deployment.

## 5. Existing verification entry points

Run commands from `cloudflare/` unless stated otherwise:
- `npm run check` — Worker syntax checks.
- `npm test` — Worker contract/regression tests.

Repository workflows also cover GitHub Pages deployment, Chromium/WebKit browser smoke, Worker contracts, live API checks, external uptime, load testing and performance audits. Inspect each workflow's triggers and environment before relying on it. Do not treat a workflow definition as proof that its latest run passed.

## 6. Source-of-truth and scope safeguards

- Root `README.md` and the latest approved decision/reconciliation documents define current project scope.
- `docs/ARCHITECTURE.md` contains historical sections; use its explicitly labeled authoritative snapshot and newer decisions, not superseded paragraphs.
- Super Admin AI/inference/dashboard features are retired. Preserve deterministic monitoring and ordinary operational alerts.
- Current roles are Super Admin (Primary Owner), Admin, Volunteer and Guest; no Organizer role.
- GitHub Pages is the frontend host; Cloudflare Workers and D1 are backend. Do not migrate hosting providers by assumption.
- A successful source test is not equivalent to production deployment or end-to-end user acceptance.

## 7. Release gate

Before a production release, confirm owner approval for the exact target; acceptance criteria; code review; tests/builds; security-sensitive review; schema and migration safety; secret/binding integrity; backup and rollback; VK/auth, registration, QR and attendance regression; EN/RU and accessibility; mobile/device coverage where applicable; monitoring and post-release health checks.
