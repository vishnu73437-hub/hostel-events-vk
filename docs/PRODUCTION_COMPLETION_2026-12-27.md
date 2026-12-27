# EventHub six-workstream production completion — 27 December 2026

## Scope and evidence boundary

This document consolidates six workstreams: (1) weekly isolated restore verification, (2) mobile LCP optimization, (3) physical-device and real-account acceptance, (4) monitoring/observability and GitHub branch protection, (5) engineering playbook integration, and (6) final release readiness.

The implementation branch is a proposal only. No production Worker deployment, Pages deployment, production D1 mutation, restore, secret change, DNS change or GitHub protection-setting mutation is performed by this change set.

## 1. Weekly isolated restore

Read-only production inspection found a weekly-isolated-restore-rehearsal operation started 25 December 2026 at 12:10 UTC still recorded as running, with no completion timestamp. The production database showed five prior successful daily isolated rehearsal records in the independent inventory, but no completed weekly record for this automation key.

The current Web API scheduler runs the weekly isolated rehearsal on Sunday at 03:15 UTC. Its tracked-operation wrapper closes a previous run after it has remained running for more than one hour when the next run begins. This change adds independent-monitor detection and failure closure for tracked operations running longer than two hours, with a deduplicated warning alert.

**Not yet verified:** the next scheduled weekly rehearsal has not been observed completing. No manual restore was initiated. A production deployment of the monitor change is required before its new stale-run detector is active.

## 2. Mobile performance

The most recent documented production Lighthouse baseline was median LCP 4.96 s, CLS 0.00, FCP 3.20 s, TBT 23 ms; accessibility 100/100/100. The LCP element was the homepage H1 and the recorded render delay was 88%.

This change splits the Google Fonts request: DM Sans and Manrope remain in the initial non-blocking stylesheet; Playfair Display is requested only after load/idle. It also adds a localized static homepage/header shell before the large application bundle executes; the already-loaded frame guard selects EN/RU and hides that shell for non-home routes before first paint. A tiny module loader waits two animation frames before downloading the large classic application bundle, giving the static shell a paint opportunity first. The initial home H1 is moved into the hydrated route DOM instead of being recreated, preserving the same LCP node across first render and subsequent home refreshes. The H1 now uses a stable system font so delayed Google Fonts activation cannot trigger a late text repaint. The PWA shell cache version is incremented. The performance workflow runs three cold Lighthouse samples against the local static PR preview and after production Pages releases, and labels each report with the actual target.

**Preview measurement (not production):** the three-run Lighthouse audit on the PR static preview after preserving the H1 recorded median LCP 4.39 s (samples 6.67/4.39/4.39 s), median FCP 1.80 s, CLS 0.00, TBT 0 ms, Performance 67/84/75 and Accessibility 100/100/100. This improved the earlier preview median of 6.11 s by about 1.72 s, but 4.39 s still fails the 2.5 s LCP target. The LCP remains the homepage H1; further critical-CSS/font render-path optimization is required. A fresh three-run production Lighthouse measurement is still required after the Pages release. These are lab preview results, not field Core Web Vitals.

## 3. Physical devices and real accounts

A detailed Android/iOS and four-role acceptance runbook is added at docs/acceptance/PHYSICAL_DEVICE_AND_ACCOUNT_ACCEPTANCE.md. It covers installed PWA lifecycle, offline behavior, camera/QR scanning, registration/pass status, role authorization, MFA and accessibility.

**Not yet verified:** this environment cannot physically operate the user's Android/iOS devices or authenticate as all four production roles. Human acceptance with designated test accounts is required.

## 4. Monitoring and GitHub protection

The three Worker Wrangler configs declare Workers Logs at 10% sampling, traces at 1% sampling, and query-string redaction. This is intentionally a low-volume starting point; review error-message payloads, retention and account usage before activating it.

Cloudflare's current Wrangler documentation confirms that logs and traces are separate settings and sampling rates are configurable. Source: https://developers.cloudflare.com/workers/wrangler/configuration/

A read-only GitHub rulesets query returned an empty list. The main branch metadata reports protected=false and protection.enabled=false; required-status-check enforcement is off and the required-check list is empty. Main is currently unprotected. The recommended rule is: require pull requests, block force pushes and deletion, and require successful checks for EventHub Cloudflare Worker CI, EventHub Cloudflare contract validation, EventHub responsive browser smoke tests, EventHub web API live smoke test, CodeQL security analysis, Hostel 5 preview validation, EventHub production mobile performance audit, and the Pages build job. The GitHub integration available in this session exposes branch-protection reads but no branch-protection write action, so this setting must be applied by a repository owner/admin in GitHub Settings → Branches. No branch protection was changed.

**Not yet verified:** telemetry activation requires approved deployment and usage/cost review. GitHub owner/admin access is required to inspect and configure required status checks if legacy protection is present.

## 5. Engineering playbook

This branch integrates the repository-specific AGENTS.md and docs/ENGINEERING_PLAYBOOK.md from the existing coding-skill integration branch. It preserves the static GitHub Pages frontend, Cloudflare Workers/D1 backend, Backblaze B2 storage, current role scope, and production safety boundaries.

**Not yet complete:** integration into main requires PR review and owner approval.

## 6. Final release readiness

The latest main commit at the start of this work was 349aff26a4c96e822c263727fc25bbfd4e37bfac. Its push workflows for GitHub Pages deployment, responsive Chromium/WebKit, Worker CI and CodeQL were observed completed successfully. That is the latest recorded main-branch evidence before this implementation branch.

Acceptance gate:
- [ ] PR checks pass for this branch.
- [ ] Fresh production Lighthouse results meet the agreed LCP target.
- [ ] Next scheduled weekly isolated restore completes and checksum/integrity is verified.
- [ ] Android and iOS installed-PWA and camera acceptance passes.
- [ ] Guest, Volunteer, Admin and Primary Owner real-account journeys pass.
- [ ] Logs/traces are activated only after cost/privacy review and post-deploy verification.
- [ ] GitHub main branch protection and required checks are verified by an authorized owner.
- [ ] Engineering playbook PR is reviewed and merged.
- [ ] Owner approves the exact production release and post-deploy observation window.

**Overall status: not fully production-accepted.** The source-level changes and acceptance documentation are prepared for CI review; manual, permission-gated and post-deployment checks remain explicit blockers.
