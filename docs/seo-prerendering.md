# EventHub SEO prerendering

## Build and test

The public site is generated at build time for GitHub Pages. Use Node.js 22:

\`\`\`sh
npm ci
npm run test:seo
bash scripts/build-static-site.sh
\`\`\`

The deployable site is written to \`_site/\`. The build script compiles the frontend, generates PWA assets, prerenders public pages and creates social-preview images.

## Public data sources

The prerenderer reads only anonymous public API responses:

- \`GET /api/public/events\` — published public event catalogue.
- \`GET /api/public/announcements\` — public announcements; if unavailable, the announcement section safely renders empty.

It does not serialize registration schemas, participant data, account details, authentication state or private workspace content. Event media URLs are resolved against the API origin.

## Generated URLs

English pages use the root namespace; Russian pages use \`/ru/\`:

- \`/\` and \`/ru/\`
- \`/events/\` and \`/ru/events/\`
- \`/events/{id}-{slug}/\` and \`/ru/events/{id}-{slug}/\`
- \`/calendar/\`, \`/about/\`, \`/announcements/\`, \`/contacts/\`, \`/volunteer/\` and their Russian equivalents.

Each localized page receives a self-canonical URL, reciprocal \`hreflang\` links and Open Graph/Twitter metadata. The XML sitemap lists both language URLs for every public page and event.

## Event lifecycle and structured data

Each public event receives a static HTML page, an event-specific 1200×630 PNG social card and \`schema.org/Event\` JSON-LD. The event start time is interpreted using the event's IANA timezone (default \`Europe/Moscow\`). Past events are marked completed and are not presented as upcoming or registration-open in either the prerendered pages or the SPA.

## Private routes and 404 handling

Login, signup, account, admin, organizer, verification and volunteer workspace routes are excluded from the sitemap and receive \`noindex\` treatment. Registration and event-community routes are not indexable. Unknown public event slugs retain the real GitHub Pages 404 response; legacy numeric/slug event URLs are routed through the app and canonicalized to the current event URL when the public catalogue loads.

## Refresh cadence

The public catalogue is fetched on every GitHub Pages build. Publishing or editing an event in the admin app does **not** itself trigger a static-site rebuild. After an event change, the existing Pages workflow can be run manually on \`main\` to refresh prerendered pages and the sitemap. Automatic webhook/scheduled production publishing is intentionally not enabled by this change.

## Webmaster follow-up

After the PR is merged and the site is deployed, submit:

\`https://ksmuhostel5.cc.cd/sitemap.xml\`

to Google Search Console, Bing Webmaster Tools and Yandex Webmaster. Then inspect the homepage, one English event page and its Russian alternate for canonical/hreflang and Event rich-result eligibility.
