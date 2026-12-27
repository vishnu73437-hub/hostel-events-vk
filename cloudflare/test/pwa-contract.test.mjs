import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const cloudflareRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const repoRoot = dirname(cloudflareRoot);
const read = path => readFileSync(join(repoRoot, path), "utf8");

const html = read("index.html");
const manifest = JSON.parse(read("site.webmanifest"));
const worker = read("service-worker.js");
const pagesWorkflow = read(".github/workflows/deploy-github-pages.yml");
const responseHeaders = read("_headers");
const netlifyConfig = read("netlify.toml");
const staticBuildScript = read("scripts/build-static-site.sh");
const browserWorkflow = read(".github/workflows/eventhub-browser-smoke.yml");
const iconGenerator = read("scripts/generate-pwa-icons.mjs");
const frontend = read("assets/hostel5.js");
const boot = read("assets/hostel5-boot.js");
const css = read("assets/hostel5.css");
const fontLoader = read("assets/font-loader.js");
const appLoader = read("assets/hostel5-app-loader.js");
const app = read("assets/hostel5.js");
const robots = read("robots.txt");
const sitemap = read("sitemap.xml");
const notFoundPage = read("404.html");
const qrDecoder = read("assets/jsQR.js");
const qrLicense = read("assets/JSQR-LICENSE.txt");

test("GitHub Pages publishes the service worker, web manifest and generated install icons", () => {
  assert.ok(html.includes('/assets/hostel5-boot.js'));
  assert.ok(boot.includes('navigator.serviceWorker.register("/service-worker.js"'));
  assert.ok(boot.includes('updateViaCache:"none"'));
  assert.ok(boot.includes('["localhost","127.0.0.1"].includes(location.hostname)'));
  assert.ok(!html.includes('<script>'), "index.html must not contain inline scripts");
  assert.ok(!/\son[a-z]+="/.test(html), "index.html must not contain inline event handlers");
  assert.ok(html.includes('rel="apple-touch-icon"'));
  assert.ok(pagesWorkflow.includes("cp service-worker.js _site/"));
  assert.ok(pagesWorkflow.includes("cp site.webmanifest _site/"));
  assert.ok(pagesWorkflow.includes("node scripts/generate-pwa-icons.mjs _site/assets"));
  assert.ok(pagesWorkflow.includes("test -s _site/service-worker.js"));
  assert.ok(pagesWorkflow.includes("test -s _site/assets/pwa-icon-180.png"));
  assert.ok(pagesWorkflow.includes("test -s _site/assets/pwa-icon-192.png"));
  assert.ok(pagesWorkflow.includes("test -s _site/assets/pwa-icon-512.png"));
  assert.ok(pagesWorkflow.includes("https://ksmuhostel5.cc.cd/service-worker.js"));
  assert.ok(browserWorkflow.includes("cp service-worker.js _site/"));
  assert.ok(browserWorkflow.includes("cp site.webmanifest _site/"));
  assert.ok(browserWorkflow.includes("node scripts/generate-pwa-icons.mjs _site/assets"));
});

test("SEO files and document metadata are present and published", () => {
  assert.ok(html.includes('<link rel="canonical" href="https://ksmuhostel5.cc.cd/">'));
  assert.ok(html.includes('<script type="application/ld+json">'));
  assert.ok(html.includes("<noscript>"));
  assert.ok(robots.includes("User-agent: *"));
  assert.ok(robots.includes("Allow: /"));
  assert.ok(robots.includes("Sitemap: https://ksmuhostel5.cc.cd/sitemap.xml"));
  assert.ok(sitemap.includes("<loc>https://ksmuhostel5.cc.cd/</loc>"));
  assert.ok(notFoundPage.includes('location.replace("/#"'));
  assert.ok(notFoundPage.includes('http-equiv="Content-Security-Policy"'));
  assert.ok(pagesWorkflow.includes("cp robots.txt _site/"));
  assert.ok(pagesWorkflow.includes("cp sitemap.xml _site/"));
  assert.ok(pagesWorkflow.includes("cp 404.html _site/"));
  assert.ok(pagesWorkflow.includes("test -s _site/robots.txt"));
  assert.ok(pagesWorkflow.includes("test -s _site/sitemap.xml"));
  assert.ok(pagesWorkflow.includes("test -s _site/404.html"));
  assert.ok(browserWorkflow.includes("cp robots.txt _site/"));
  assert.ok(browserWorkflow.includes("cp sitemap.xml _site/"));
  assert.ok(browserWorkflow.includes("cp 404.html _site/"));
});

test("PWA manifest is scoped, standalone-installable and has standard any/maskable PNG icons", () => {
  assert.equal(manifest.id, "/");
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.scope, "/");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.some(icon => icon.sizes === "192x192" && icon.type === "image/png" && icon.purpose === "any"));
  assert.ok(manifest.icons.some(icon => icon.sizes === "512x512" && icon.type === "image/png" && icon.purpose === "any"));
  assert.ok(manifest.icons.some(icon => icon.sizes === "512x512" && icon.type === "image/png" && icon.purpose === "maskable"));
  assert.ok(iconGenerator.includes("pwa-icon-maskable-512.png"));
  assert.ok(manifest.screenshots.some(shot => shot.form_factor === "narrow" && shot.src === "/assets/pwa-screenshot-home.png"));
  assert.ok(manifest.shortcuts.some(item => item.url === "/#/events"));
  assert.ok(manifest.shortcuts.some(item => item.url === "/#/me"));
  assert.ok(iconGenerator.includes("for (const size of [180, 192, 512])"));
  assert.ok(iconGenerator.includes("pngChunk("));
});

test("service worker has a versioned network-first offline shell and never caches private API/auth traffic", () => {
  assert.ok(worker.includes('const CACHE = CACHE_PREFIX + "v36"'));
  assert.ok(worker.includes('"/assets/hostel5-boot.js"'));
  assert.ok(worker.includes('"/assets/hostel5-building.webp"'));
  assert.ok(worker.includes('"/assets/font-loader.js"'));
 assert.ok(worker.includes('"/assets/hostel5-app-loader.js"'));
  assert.ok(worker.includes('"/assets/vk-mini-app.js"'));
  assert.ok(worker.includes('"/assets/hostel5-background.webp"'));
  assert.ok(!worker.includes('"/assets/jsQR.js"'), "large QR decoder must load on demand, not at install");
  assert.ok(worker.includes('"/assets/pwa-icon-192.png"'));
  assert.ok(worker.includes('"/assets/pwa-icon-512.png"'));
  assert.ok(worker.includes("async function precacheShell()"));
  assert.ok(worker.includes("Promise.all(SHELL.map"));
  assert.ok(worker.includes('new Request(path, { cache: "reload" })'));
  assert.ok(worker.includes("await cache.put(request, response)"));
  assert.ok(worker.includes("self.skipWaiting()"));
  assert.ok(worker.includes("self.clients.claim()"));
  assert.ok(worker.includes('key.startsWith(CACHE_PREFIX)'));
  assert.ok(worker.includes('networkFirst(request, "/index.html")'));
  assert.ok(worker.includes("cache.match(request, { ignoreSearch: true })"));
  assert.ok(worker.includes('url.pathname.startsWith("/api/")'));
  assert.ok(worker.includes('url.pathname.startsWith("/auth/")'));
  assert.ok(worker.includes('request.headers.has("Authorization")'));
  assert.ok(worker.includes('request.mode === "navigate" && url.search'));
  assert.ok(worker.includes('networkOnlyNavigation(request)'));
  assert.ok(worker.includes('fetch(request, { cache: "no-store" })'));
  assert.ok(worker.includes('async function networkOnlyNavigation(request)'));

  assert.ok(!worker.includes("caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE)"));
  assert.ok(!worker.includes("cache.match(request).then(cached=>cached||fetch(request)"));
});

test("admin dashboards use a defined locale number formatter", () => {
  assert.match(frontend, /function formatNumber\(/);
  assert.equal(frontend.includes("money("), false);
});

test("Super Admin core dashboard does not wait for external provider readiness probes", () => {
  const start = frontend.lastIndexOf("superAdmin:async()=>{");
  const end = frontend.indexOf("adminSummary:async()=>", start);
  assert.ok(start >= 0 && end > start);
  const loader = frontend.slice(start, end);
  assert.ok(loader.includes('requestWithTimeout("/api/super-admin/providers",20000)'));
  assert.ok(!loader.includes('["providers","/api/super-admin/providers"]'));
  assert.ok(loader.includes("Promise.allSettled(specs.map"));
  assert.ok(frontend.includes("superAdminProvidersLoading"));
  assert.ok(frontend.includes("Core controls remain available."));
});

test("PWA QR decoder is vendored locally and keeps its Apache 2.0 licence", () => {
  assert.ok(qrDecoder.length > 200000);
  assert.ok(qrDecoder.includes('root["jsQR"]'));
  assert.ok(qrLicense.includes("Apache License"));
  assert.ok(qrLicense.includes("Version 2.0"));
  assert.ok(!worker.includes('"/assets/jsQR.js"'));
});

test("Safari camera scanner has a jsQR fallback when BarcodeDetector is unavailable", () => {
  const start = frontend.lastIndexOf("async function startCamera(){");
  const end = frontend.indexOf("function syncVolunteerCheckpointOptions(eventId){", start);
  assert.ok(start >= 0 && end > start);
  const camera = frontend.slice(start, end);
  assert.ok(camera.includes("navigator.mediaDevices?.getUserMedia"));
  assert.ok(camera.includes('if("BarcodeDetector" in window)'));
  assert.ok(camera.includes("loadEventHubQrDecoder()"));
  assert.ok(camera.includes("decodeFallback(image.data,image.width,image.height"));
  assert.ok(camera.includes('formats:["qr_code"]'));
  assert.ok(camera.includes("await submitScannedPass(rawValue)"));
  assert.ok(frontend.includes('state.lang==="en"?"Camera stopped.":"Камера остановлена."'));
  assert.ok(frontend.includes('script.src="/assets/jsQR.js"'));
});

test("active QR submission preserves offline capture when offline or network fetch fails", () => {
  const start = frontend.lastIndexOf("async function submitScannedPass(raw){");
  const end = frontend.indexOf("function header(){", start);
  assert.ok(start >= 0 && end > start);
  const submit = frontend.slice(start, end);
  assert.ok(submit.includes("queueOfflineScan({clientScanId,eventId,token,checkpoint,scannedAt"));
  assert.ok(submit.includes("if(!navigator.onLine)"));
  assert.ok(submit.includes("error instanceof TypeError||!navigator.onLine"));
  assert.ok(submit.includes("/api/volunteer/scan"));
  assert.ok(submit.includes("This is not recorded attendance until server verification."));
});

test("offline scans are uploaded in API-safe batches and only server-accepted IDs are deleted", () => {
  const start = frontend.lastIndexOf("async function flushOfflineScans(){");
  const end = frontend.indexOf('window.addEventListener("online"', start);
  assert.ok(start >= 0 && end > start);
  const flush = frontend.slice(start, end);
  assert.ok(flush.includes("for(let offset=0;offset<owned.length;offset+=100)"));
  assert.ok(flush.includes("owned.slice(offset,offset+100)"));
  assert.ok(flush.includes('apiRequest("/api/volunteer/scan/sync"'));
  assert.ok(flush.includes(".filter(item=>item.ok)"));
  assert.ok(flush.includes("scans.delete(scanId)"));
  assert.ok(flush.includes("if(handled<batch.length)"));
  assert.ok(flush.includes("rejectedStore.put"));
  assert.ok(flush.includes('String(record.accountId||"")===accountId'));
});

test("duplicate click handlers delegate overlapping actions exactly once", () => {
  const start = frontend.indexOf('document.addEventListener("click",async ev=>');
  const end = frontend.indexOf('document.addEventListener("input",ev=>', start);
  assert.ok(start >= 0 && end > start);
  const firstHandler = frontend.slice(start, end);
  for (const action of ["download-pass","show-qr","close-qr","copy-pass-code","share-pass","add-pass-calendar","refresh-passes","retry-passes","load-pass-template","reset-pass-template","support-attachment-download","notification-read","logout","request-recovery","copy-transfer-token","print-certificate","export-analytics","print-analytics"]) {
    assert.ok(firstHandler.includes('"'+action+'"'), "missing duplicate dispatch guard for "+action);
  }
  assert.ok(firstHandler.includes(".includes(action))return"));
});

test("System error screens use production-safe messaging instead of preview and sample claims", () => {
  const start = frontend.lastIndexOf("function renderSystem(path){");
  const end = frontend.indexOf("function renderRoute(path){", start);
  assert.ok(start>=0&&end>start);
  const screen = frontend.slice(start,end);
  assert.ok(screen.includes("KSMU HOSTEL 5 · EVENTHUB"));
  assert.ok(!screen.includes("sampleOnly"));
  assert.ok(!screen.includes("preview role"));
  assert.ok(!screen.includes("safe draft"));
  assert.ok(screen.includes("data-action=\"system-retry\""));
  assert.ok(frontend.includes('if(action==="system-retry"){location.reload();return;}'));
});

test("Active role workspaces do not display demo-role or sample-data badges", () => {
  const start = frontend.lastIndexOf("function workspaceLayout(role,path,content){");
  const end = frontend.indexOf("function loadWorkspaceData(path){", start);
  assert.ok(start >= 0 && end > start);
  const layout = frontend.slice(start, end);
  assert.ok(layout.includes("state.account?.email"));
  assert.ok(!layout.includes('data-action="logout"'));
  assert.ok(!layout.includes('t("demoRole")'));
  assert.ok(!layout.includes('t("sampleOnly")'));
});


test("PWA update prompt stays above the fixed mobile navigation and respects safe-area insets", () => {
  assert.ok(css.includes("@media(max-width:820px){#eventhub-update-banner{bottom:calc(78px + env(safe-area-inset-bottom)) !important;z-index:59 !important}}"));
  assert.ok(css.includes(".mobile-bottom{display:flex;position:fixed;z-index:60;"));
  assert.ok(boot.includes("eventhub-update-banner"));
});


test("Enforcing CSP and security headers ship through header-capable hosting and match the policy", () => {
  assert.ok(responseHeaders.includes("/*"));
  const reportOnly = responseHeaders.match(/^\s*Content-Security-Policy:\s*([^\n]+)/im)?.[1]?.trim() || "";
  assert.ok(reportOnly, "_headers must define the enforcing CSP header");
  assert.ok(!/Content-Security-Policy-Report-Only/i.test(responseHeaders));
  assert.ok(/^\s*Strict-Transport-Security:/m.test(responseHeaders));
  assert.ok(/^\s*X-Content-Type-Options:\s*nosniff/m.test(responseHeaders));
  assert.ok(/^\s*Referrer-Policy:/m.test(responseHeaders));
  assert.ok(/^\s*Permissions-Policy:/m.test(responseHeaders));
  assert.ok(reportOnly.includes("frame-ancestors 'none'"), "header policy must include header-only frame-ancestors");
  assert.ok(!reportOnly.includes("report-uri"), "no report collector is configured yet");
  const directives = policy => new Map(policy.split(";").map(part => part.trim()).filter(Boolean).map(part => {
    const [name, ...sources] = part.split(/\s+/);
    return [name, sources.join(" ")];
  }));
  const metaPolicy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1] || "";
  const metaDirectives = directives(metaPolicy);
  const headerDirectives = directives(reportOnly);
  for (const [name, value] of metaDirectives) assert.equal(headerDirectives.get(name), value, `Header directive ${name} must match the meta policy`);
  assert.deepEqual([...headerDirectives.keys()].filter(name => !metaDirectives.has(name)), ["frame-ancestors"]);
  assert.ok(netlifyConfig.includes("command = \"bash scripts/build-static-site.sh\""));
  assert.ok(netlifyConfig.includes('publish = "_site"'));
  assert.ok(staticBuildScript.includes("cp _headers _site/"));
  assert.ok(pagesWorkflow.includes("cp _headers _site/"));
  assert.ok(browserWorkflow.includes("cp _headers _site/"));
});

test("iOS and Android mobile PWA support covers splash screens, safe areas, input zoom and install guidance", () => {
  assert.ok(html.includes('rel="apple-touch-startup-image"'));
  assert.ok(html.includes('/assets/apple-splash-1170x2532.png'));
  assert.ok(html.includes('/assets/apple-splash-1290x2796.png'));
  assert.ok(iconGenerator.includes("function makeSplash("));
  assert.ok(iconGenerator.includes("apple-splash-${width}x${height}.png"));
  assert.ok(css.includes("html{-webkit-text-size-adjust:100%;text-size-adjust:100%}"));
  assert.ok(css.includes("padding-top:env(safe-area-inset-top)"));
  assert.ok(css.includes("padding-left:env(safe-area-inset-left)"));
  assert.ok(css.includes(".input,.select,.textarea{font-size:16px}"));
  assert.ok(css.includes("touch-action:manipulation"));
  assert.ok(frontend.includes("function isIOSDevice()"));
  assert.ok(frontend.includes("function isStandalonePwa()"));
  assert.ok(frontend.includes("Add to Home Screen"));
  assert.ok(frontend.includes('themeMeta.setAttribute("content"'));
  assert.ok(frontend.includes("env(safe-area-inset-bottom)"));
  assert.equal(manifest.launch_handler?.client_mode, "navigate-existing");
});

test("HTML enforces one CSP policy without blocking configured challenge and metrics scripts", () => {
  const cspTags = html.match(/<meta http-equiv="Content-Security-Policy"/gi) || [];
  const referrerTags = html.match(/<meta name="referrer"/gi) || [];
  assert.equal(cspTags.length, 1);
  assert.equal(referrerTags.length, 1);
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1] || "";
  const scriptSources = new Set(policy.match(/(?:^|;)\s*script-src\s+([^;]+)/i)?.[1]?.trim().split(/\s+/).slice(1) || []);
  assert.ok(scriptSources.has("https://challenges.cloudflare.com"));
  assert.ok(scriptSources.has("https://static.cloudflareinsights.com"));
  assert.ok(policy.includes("object-src 'none'"));
});

test("Non-critical Playfair Display is fetched after page load, outside the initial font CSS request",()=>{
 assert.ok(html.includes("family=DM+Sans"));
 assert.ok(html.includes("family=Manrope"));
 assert.ok(html.includes("display=optional"),"initial interface fonts must avoid late swaps that reset LCP");
 assert.ok(read("assets/hostel5.css").includes('body .hero-premium h1{font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important}'),"LCP heading must not change font when external fonts activate");
 assert.ok(!html.includes("family=Playfair+Display"),"decorative serif font must not be in the critical stylesheet request");
 assert.ok(fontLoader.includes("function loadSecondaryFont()"));
 assert.ok(fontLoader.includes("requestIdleCallback"));
 assert.ok(fontLoader.includes("window.addEventListener(\"load\",scheduleSecondaryFont"));
 assert.ok(fontLoader.includes("family=Playfair+Display"));
 assert.ok(html.includes("/assets/font-loader.js?v=20261227-1"));
});
test("PWA cache version advances when the shell font loader changes",()=>{
 assert.ok(worker.includes('const CACHE = CACHE_PREFIX + "v36"'));
 assert.ok(worker.includes('"/assets/font-loader.js"'));
});

test("Homepage exposes a localized first-paint shell before the main application bundle",()=>{
 assert.ok(html.includes('class="initial-site-header"'));
 assert.ok(html.includes('class="home-wrap initial-home-shell"'));
 assert.ok(html.includes("Good things happen"));
 assert.ok(html.includes("Лучшее случается"));
 assert.ok(html.includes('frame-guard.js?v=20261227-1'));
 assert.ok(read("assets/frame-guard.js").includes("document.documentElement.lang = preferredLang.startsWith(\"ru\") ? \"ru\" : \"en\""));
 assert.ok(read("assets/hostel5.css").includes('html[data-initial-route="other"] .initial-home-shell{display:none}'));
 assert.ok(worker.includes('const CACHE = CACHE_PREFIX + "v36"'));
});

test("Main application bundle is loaded after the localized shell gets a paint opportunity",()=>{
 assert.ok(html.includes('hostel5-app-loader.js?v=20261227-2'));
 assert.ok(!html.includes('hostel5.js?v=20261227-1'));
 assert.ok(appLoader.includes('requestAnimationFrame(()=>requestAnimationFrame(loadHostel5App))'));
 assert.ok(appLoader.includes('script.src="/assets/hostel5.js?v=20261227-1"'));
 assert.ok(appLoader.includes("script.async=true"));
 assert.ok(worker.includes('const CACHE = CACHE_PREFIX + "v36"'));
});

test("Homepage LCP heading is preserved as the same DOM node during first hydration and later refreshes",()=>{
 assert.ok(html.includes('h1 data-lcp-preserve="true"'));
 assert.ok(app.includes('const preservedHomeHeading=path==="/"'));
 assert.ok(app.includes('renderedHomeHeading.replaceWith(preservedHomeHeading)'));
 assert.ok(app.includes('app.appendChild(template.content)'));
 assert.ok(worker.includes('const CACHE = CACHE_PREFIX + "v36"'));
});
