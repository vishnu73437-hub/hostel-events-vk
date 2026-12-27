# KSMU Hostel 5 EventHub — Documentation

> **Current authority:** [Master Decision & Production Progress Handover — 20 December 2026](MASTER_DECISION_HANDOVER_2026-12-20.md) records all 30 owner-confirmed decisions and the current audit baseline. Older discovery notes and decision registers remain for history but are superseded wherever they conflict with the approved 30-decision scope.

> **Superseding scope change:** [Super Admin AI retirement decision — 25 December 2026](decisions/RETIRE_SUPER_ADMIN_AI_2026-12-25.md) removes AI assistant/inference features from active scope. The 20 December handover is retained as historical decision evidence; its AI-specific requirements are superseded.

**Product name:** KSMU Hostel 5 — Events & Community  
**Russian name:** Общежитие № 5 КГМУ — События и сообщество  
**Documentation status:** Requirements baseline, hosting decision and architecture discovery  
**Baseline inspected:** `staging/hostel5-liquid-glass` at `ffb3106e4a32dcb93497fa8fa73360c06d5e5c2b`  
**Production runtime:** Cloudflare Workers + D1 (existing EventHub Worker)

This documentation records the decisions gathered for the public-facing KSMU Hostel 5 events platform and distinguishes current repository behavior from the target product. It also provides a 40-page frontend inventory, implementation epics and a tracked decisions register. A feature listed as a requirement is **not** thereby implemented.

## Document map

| Document | Purpose |
| [Master decision and production handover](MASTER_DECISION_HANDOVER_2026-12-20.md) | Authoritative 30-decision owner-approved scope, live audit baseline, gaps and next execution order |
|---|---|
| [Product requirements](PRODUCT_REQUIREMENTS.md) | Scope, user journeys, functional requirements and acceptance criteria |
| [Architecture](ARCHITECTURE.md) | Existing system, target architecture, boundaries and decisions |
| [Data model and migrations](DATA_MODEL_AND_MIGRATIONS.md) | Existing data inventory, target entities and safe migration rules |
| [Design system](DESIGN_SYSTEM.md) | Premium Adaptive Liquid Glass, bilingual UI and accessibility |
| [Roles and permissions](ROLES_AND_PERMISSIONS.md) | Role model, invitations, event-scoped access and permission matrix |
| [API and integrations](API_AND_INTEGRATIONS.md) | Current Worker endpoints, integration requirements and API evolution |
| [Security and operations](SECURITY_PRIVACY_OPERATIONS.md) | Security, privacy, audit, backup and recovery requirements |
| [Testing and release](TESTING_AND_RELEASE.md) | Test strategy, release gates, beta and rollback |
| [Roadmap](ROADMAP.md) | Delivery phases, dependencies, risks and definition of done |
| [Frontend page specification](FRONTEND_PAGE_SPECIFICATION.md) | Page-by-page layouts, states, navigation and acceptance criteria |
| [Implementation backlog](IMPLEMENTATION_BACKLOG.md) | Epics, priorities, dependencies and delivery order |
| [Decisions register](DECISIONS_AND_OPEN_QUESTIONS.md) | Confirmed decisions and unresolved technical/product questions |

## Product direction

Build one responsive, public-facing event website—not a generic student portal—with a shared identity and role-aware areas for Guests, Volunteers, Admins and the Primary Owner (Super Admin). There is no Organizer role or workspace. Keep the existing VK Mini App operational and connected to the same event data and core services.

The visual direction is **Premium Adaptive Liquid Glass**: strong atmospheric glass for hero areas and navigation, balanced translucent surfaces for cards and dashboards, and solid/high-contrast controls wherever readability or task accuracy matters.

## Critical baseline facts

- The repository's default branch is `main`; the current public-site redesign is maintained on `redesign/hostel5-public-platform-preview` pending review and integration.
- The production account-auth Worker is `eventhub-vk` — a private Worker reachable only through the `eventhub-web-api` Service Binding (workers.dev disabled) — with D1 database `eventhub-db` and binding `DB`. It has no Workers AI binding and no Cron trigger. The separate `eventhub-web-api` Worker owns the Web API schedule. AI assistant/inference features are retired from active scope.
- The Worker currently embeds a legacy single-event/VK-oriented interface and API. The public website frontend is maintained in this GitHub repository and GitHub Pages is the frontend hosting target. Cloudflare Workers provide the backend/API. Vercel is not the frontend host or deployment target. The checked-in `.github/workflows/deploy-github-pages.yml` currently validates/builds `_site`; it does not yet publish a GitHub Pages deployment, so Pages publishing, custom-domain mapping and canonical root still need verification.
- Existing Worker APIs use VK launch authentication. The account-auth scaffold is separate and is not yet a production-ready unified identity system.
- The staging branch contains account-auth SQL migrations and auth code, but the setup documentation explicitly says migrations, provider setup, security hardening and end-to-end testing remain release blockers.
- The current Worker contract tests are source-contract tests, not full browser, security, payment or end-to-end tests.
- Existing records, QR identities, scan history, volunteers, assignments and audit history must be preserved. No destructive database reset is allowed.

## Status vocabulary

- **Existing:** evidenced in the inspected repository/runtime mirror.
- **Partial:** some code or schema exists, but important work or validation is missing.
- **Target:** approved product requirement not yet evidenced as implemented.
- **Decision required:** contradictory, provider-dependent or deployment-dependent detail that must be resolved before implementation.

## Non-negotiable safeguards

1. Frontend hosting is GitHub Pages (static frontend); backend/API hosting is Cloudflare Workers. Do not introduce Vercel as a required frontend runtime.
2. Do not deploy to production or change production Worker bindings/secrets without explicit approval.
3. Do not apply a D1 migration to production until the live schema is inventoried, backed up and the migration is reviewed against the actual database.
3. Do not replace the VK Mini App or its authentication flow as a side effect of building the public website.
4. Offline scan captures remain **pending/unverified** until the server verifies and records them.
5. Keep preview, beta and production origins and credentials separate.
6. Treat payment, refund, OAuth, messaging and certificate verification as security-sensitive features requiring end-to-end tests.
7. Mark every feature in implementation tracking as existing, partial, planned, blocked or verified; never infer completion from this specification.
