#!/usr/bin/env bash
set -euo pipefail

# Build the static frontend artifact used by header-capable hosts such as Netlify.
# GitHub Pages uses the same file layout in .github/workflows/deploy-github-pages.yml.
node scripts/prepare-approved-building-photo.mjs
npm run build:frontend

rm -rf _site
mkdir -p _site
cp index.html _site/
cp service-worker.js _site/
cp site.webmanifest _site/
cp -R assets _site/assets
if [ -d images ]; then cp -R images _site/images; fi
node scripts/generate-pwa-icons.mjs _site/assets
rm -f _site/assets/approved-building-photo.part-*.b64
if [ -f CNAME ]; then cp CNAME _site/; fi
cp robots.txt _site/
cp sitemap.xml _site/
cp 404.html _site/
cp offline.html _site/
cp privacy.html _site/
cp terms.html _site/
cp _headers _site/
node scripts/prerender-seo.mjs _site
touch _site/.nojekyll

# Build crawlable public pages from the anonymous catalogue API.
node scripts/prerender-public-site.mjs --output _site

test -s _site/index.html
test -s _site/service-worker.js
test -s _site/site.webmanifest
test -s _site/robots.txt
test -s _site/sitemap.xml
test -s _site/ru/index.html
test -s _site/events/index.html
test -s _site/ru/events/index.html
test -s _site/assets/seo/eventhub-social-card.png
test -s _site/404.html
test -s _site/offline.html
test -s _site/privacy.html
test -s _site/terms.html
test -s _site/_headers
test -s _site/assets/pwa-icon-180.png
test -s _site/assets/pwa-icon-192.png
test -s _site/assets/pwa-icon-512.png
test -s _site/assets/jsQR.js
test -s _site/assets/hostel5.js
test -s _site/assets/hostel5-workspace.js
test -s _site/assets/hostel5.css
test -s _site/assets/hostel5-workspace.css
test -s _site/assets/hostel5-building.webp
