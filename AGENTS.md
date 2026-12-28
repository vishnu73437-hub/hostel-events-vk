# EventHub Repository Engineering Instructions

These instructions adapt the Coding Skill Library to this repository. They apply to all repository work and supplement the existing documentation.

## Canonical architecture and non-negotiable constraints
- Frontend: static HTML, CSS and JavaScript served by GitHub Pages. Do not introduce React, Next.js, a bundler or a new runtime without an approved architecture decision.
- Backend: Cloudflare Workers and D1. The public API Worker is `eventhub-web-api`; authentication is handled by `eventhub-vk`.
- Production frontend: `https://ksmuhostel5.cc.cd`. Public API: `https://api.ksmuhostel5.cc.cd`.
- Production D1 is `eventhub-db`. `DB_RESTORE_TEST` is isolated restore rehearsal only; never confuse it with production `DB`.
- Private object storage is Backblaze B2. Cloudflare R2 is not the active storage provider.
- Vercel, Netlify and Render are not production hosting targets.
- Preserve the existing four-role scope: Super Admin (Primary Owner), Admin, Volunteer and Guest. Do not add an Organizer role.
- Super Admin AI assistants, inference and AI dashboards are retired. Do not restore AI bindings or inference paths.
- Consult `README.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY_PRIVACY_OPERATIONS.md`, `docs/DATA_MODEL_AND_MIGRATIONS.md` and `docs/TESTING_AND_RELEASE.md` before relevant changes. Prefer the latest dated decision/checkpoint when documents conflict; flag unresolved contradictions rather than guessing.

## Required workflow
1. Define the user-visible outcome and testable acceptance criteria.
2. Inspect the current branch, working tree, relevant source, tests, workflows and package scripts before editing.
3. Route work through the specialist guidance in `docs/ENGINEERING_PLAYBOOK.md`.
4. Trace frontend-to-API-to-auth/database behavior and identify trust boundaries.
5. Make the smallest coherent, backward-compatible change. Preserve API contracts, role boundaries, EN/RU localization and existing user journeys.
6. Add regression tests for changed behavior; test negative paths and authorization boundaries.
7. Run the narrowest relevant tests first, then available broader checks. Review the complete diff and repository status.
8. Report exact commands and observed outcomes. Distinguish passed, failed, blocked and not run.

## Security and data integrity
- Browser UI checks are never authorization. Enforce roles, ownership and resource scope on the server for every protected operation.
- Validate and constrain all untrusted input at API boundaries. Use parameterized D1 queries.
- Never expose secrets, session tokens, raw QR credentials, participant personal data or private backup content in client bundles, commits, logs or responses.
- Keep secrets in the correct Cloudflare bindings. Report secret names only; never retrieve or print secret values.
- Preserve Primary Owner protections, mandatory authenticator-app TOTP requirements and existing session protections. Do not weaken authentication to work around a failing flow.
- QR issuance, payment state, ticket inventory, attendance and privileged actions must remain server-authoritative and auditable.
- Do not replay retired/historical migrations or treat historical AI schema as active product scope.
- Do not run destructive migrations, production D1 writes, restore operations, secret rotations, DNS/route/access-policy changes or production deployments without explicit approval for the exact action and target.

## Cloudflare and release safety
- Inspect the exact Wrangler config and entrypoint before any Worker operation. The auth-only `eventhub-vk` entrypoint is `cloudflare/auth.js`; do not deploy legacy `legacy/vk-mini-app/worker.js` over it. Use the guarded `cloudflare/scripts/deploy-worker.mjs` wrapper (or npm `deploy:*` scripts) instead of direct Wrangler commands.
- Preserve production bindings and secrets. Keep preview/test and production environments separate.
- Rehearse migrations and restore operations only against isolated test resources.
- Never claim production health from source inspection alone. Verify live deployment/workflow evidence and user journeys separately.
- Public deployment requires explicit approval for the exact release and target.

## Frontend quality
- Keep the static-site architecture and existing CSS/JS conventions.
- Support mobile, tablet and desktop; keyboard access, visible focus, semantic labels, reduced motion and accessible error/status messaging.
- Preserve English/Russian parity.
- Handle loading, empty, error, success, offline and unauthorized states explicitly.
- Avoid duplicate listeners, unstable layout shifts, unnecessary polling and repeated network requests.

## Definition of done
Acceptance criteria are met; relevant regression tests pass; security and authorization paths are reviewed; localization and responsive behavior are checked where relevant; documentation is updated; the diff is reviewed; limitations and deployment status are stated truthfully.
