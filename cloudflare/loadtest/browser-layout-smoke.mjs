import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";

const target = process.env.EVENTHUB_TARGET_URL || "http://127.0.0.1:4173";
const cases = [
  { name: "Compact mobile", width: 320, height: 740, isMobile: true, hasTouch: true },
  { name: "Android-sized mobile", width: 412, height: 915, isMobile: true, hasTouch: true },
  { name: "iPhone-sized mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: "iPad-sized tablet", width: 768, height: 1024, isMobile: true, hasTouch: true },
  { name: "Mobile navigation breakpoint", width: 820, height: 1180, isMobile: true, hasTouch: true },
  { name: "Compact desktop navigation breakpoint", width: 840, height: 900, isMobile: false, hasTouch: false },
  { name: "Desktop", width: 1440, height: 900, isMobile: false, hasTouch: false }
];
const results = [];
const publicRoutes = ["/events", "/calendar", "/announcements", "/about", "/help", "/terms", "/login", "/signup", "/forgot-password", "/verify-email"];

async function waitForRoute(page, hash, selector) {
  await page.evaluate(value => { location.hash = value; }, hash);
  await page.waitForSelector(selector, { timeout: 12000 });
}

for (const engine of [
  { name: "Chromium", impl: chromium },
  { name: "WebKit", impl: webkit }
]) {
  const browser = await engine.impl.launch({ headless: true });
  try {
    for (const device of cases) {
      const context = await browser.newContext({
        viewport: { width: device.width, height: device.height },
        deviceScaleFactor: device.isMobile ? 2 : 1,
        isMobile: device.isMobile,
        hasTouch: device.hasTouch
      });
      const page = await context.newPage();
      const pageErrors = [];
      page.on("pageerror", error => pageErrors.push(String(error.message).slice(0, 180)));
      const response = await page.goto(target, { waitUntil: "domcontentloaded", timeout: 30000 });
      assert.ok(response && response.status() === 200, engine.name + " " + device.name + ": frontend did not return HTTP 200");
      await page.waitForSelector("#site-header .topbar", { timeout: 15000 });
      await page.waitForSelector("#app .hero", { timeout: 15000 });
      const home = await page.evaluate(() => ({
        title: document.title,
        viewport: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        shellVisible: !!document.querySelector("#app .hero"),
        navigation: !!document.querySelector("#site-header nav"),
        mobileNav: !!document.querySelector("#mobile-bottom")
      }));
      assert.ok(home.shellVisible, engine.name + " " + device.name + ": homepage shell missing");
      assert.ok(home.navigation, engine.name + " " + device.name + ": primary navigation missing");
      assert.ok(home.documentWidth <= home.viewport + 2, engine.name + " " + device.name + ": horizontal overflow (" + home.documentWidth + " > " + home.viewport + ")");
      const usesMobileNavigation = device.width <= 820;
      const navigationSelector = usesMobileNavigation
        ? '#mobile-bottom a[data-route="/events"]'
        : '#site-header nav.topnav a[data-route="/events"]';
      const eventsNavigationLink = page.locator(navigationSelector);
      assert.equal(await eventsNavigationLink.isVisible(), true, engine.name + " " + device.name + ": expected navigation link is not visible");
      await eventsNavigationLink.click();
      await page.waitForFunction(() => location.hash === "#/events", null, { timeout: 8000 });
      await page.waitForSelector("#event-results", { timeout: 12000 });
      assert.match(await eventsNavigationLink.getAttribute("class") || "", /\bactive\b/, engine.name + " " + device.name + ": clicked navigation item did not become active");
      const navigationState = await page.evaluate(() => ({
        mobileVisible: getComputedStyle(document.querySelector("#mobile-bottom")).display !== "none",
        topVisible: getComputedStyle(document.querySelector("#site-header nav.topnav")).display !== "none"
      }));
      assert.equal(navigationState.mobileVisible, usesMobileNavigation, engine.name + " " + device.name + ": mobile navigation visibility is wrong");
      assert.equal(navigationState.topVisible, !usesMobileNavigation, engine.name + " " + device.name + ": desktop navigation visibility is wrong");
      const updatePromptOverlap = await page.evaluate(() => {
        const banner = document.querySelector("#eventhub-update-banner");
        const mobileNav = document.querySelector("#mobile-bottom");
        if (!banner || !mobileNav || getComputedStyle(mobileNav).display === "none") return false;
        const promptRect = banner.getBoundingClientRect();
        const navRect = mobileNav.getBoundingClientRect();
        return promptRect.bottom > navRect.top && promptRect.top < navRect.bottom;
      });
      assert.equal(updatePromptOverlap, false, engine.name + " " + device.name + ": PWA update prompt overlaps mobile navigation");
      for (const route of publicRoutes) {
        const selector = route === "/events" ? "#event-results" :
          route === "/login" ? 'form[data-form="login"]' :
          route === "/signup" ? 'form[data-form="signup"]' :
          route === "/forgot-password" ? 'form[data-form="forgot"]' :
          route === "/verify-email" ? 'form[data-form="verify"]' : "#app .page-head, #app .glass.panel, #app .hero";
        await waitForRoute(page, route, selector);
      }
      await waitForRoute(page, "/login", 'form[data-form="login"]');
      assert.ok(await page.locator('[data-action="google-login"]').count(), engine.name + " " + device.name + ": Google sign-in button missing");
      assert.ok(await page.locator('[data-action="telegram-login"]').count(), engine.name + " " + device.name + ": Telegram sign-in button missing");
      assert.equal(home.documentWidth <= home.viewport + 2, true);
      assert.equal(pageErrors.length, 0, engine.name + " " + device.name + ": unhandled browser errors: " + pageErrors.join("; "));
      results.push({ engine: engine.name, device: device.name, status: "passed", viewport: device.width });
      await context.close();
    }

    // The Primary Owner control centre must render core controls without waiting
    // for the slower external provider inventory (B2, GitHub and Workers AI).
    const ownerContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ownerContext.addInitScript(() => {
      sessionStorage.setItem("eventhub-access-token", "eventhub-browser-smoke-owner-token");
      window.__providerProbeCompleted = false;
      window.__ownerApiRequests = [];
      const originalFetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = new URL(typeof input === "string" ? input : input.url, location.href);
        if (url.hostname !== "eventhub-web-api.ksmu.workers.dev") return originalFetch(input, init);
        window.__ownerApiRequests.push(url.pathname);
        let payload = { ok: true };
        if (url.pathname === "/api/me") {
          payload = { ok: true, account: { id: "smoke-owner", email: "owner-smoke@example.invalid", full_name: "Smoke Owner", status: "active" }, roles: [{ role: "super_admin", active: 1, event_id: null }] };
        } else if (url.pathname === "/api/public/events") {
          payload = { ok: true, events: [] };
        } else if (url.pathname === "/api/public/announcements") {
          payload = { ok: true, announcements: [] };
        } else if (url.pathname === "/api/super-admin/overview") {
          payload = { ok: true, overview: { accounts: 2, assignedUsers: 1, openIncidents: 0, openAlerts: 0 } };
        } else if (url.pathname === "/api/super-admin/users") {
          payload = { ok: true, users: [] };
        } else if (url.pathname === "/api/super-admin/ai/status") {
          payload = { ok: true, status: { model: "@cf/zai-org/glm-4.7-flash", provider: "Cloudflare Workers AI", bindingAvailable: true, enabled: false, emergencyShutdown: false, retentionDays: 90, dailyBudgetUsd: 5, monthlyBudgetUsd: 50, dailyNeuronLimit: 7000, freeAllowanceNeurons: 10000, usage: { todayUsd: 0, monthUsd: 0, todayNeurons: 0, monthNeurons: 0, reservedNeurons: 0 }, ready: false } };
        } else if (url.pathname === "/api/super-admin/ai/conversations") {
          payload = { ok: true, conversations: [] };
        } else if (url.pathname === "/api/super-admin/ai/approvals") {
          payload = { ok: true, approvals: [] };
        } else if (url.pathname === "/api/super-admin/ai/overview") {
          payload = { ok: true, platform: { source: "browser-smoke", observedAt: new Date().toISOString(), facts: {} }, alerts: [], runs: [], securityEvents: [] };
        } else if (url.pathname === "/api/super-admin/providers") {
          await new Promise(resolve => setTimeout(resolve, 6000));
          window.__providerProbeCompleted = true;
          payload = { ok: true, providers: [{ label: "Mock provider", status: "healthy", detail: "Delayed test response", latencyMs: 20 }] };
        } else if (url.pathname === "/api/super-admin/invitations") {
          payload = { ok: true, invitations: [], events: [] };
        } else if (url.pathname === "/api/super-admin/security/events") {
          payload = { ok: true, events: [] };
        } else if (url.pathname === "/api/super-admin/security/incidents") {
          payload = { ok: true, incidents: [] };
        } else if (url.pathname === "/api/super-admin/operations") {
          payload = { ok: true, alerts: [], runs: [], backups: [] };
        } else if (url.pathname === "/api/super-admin/settings") {
          payload = { ok: true, settings: [] };
        } else if (url.pathname === "/api/super-admin/access-reviews") {
          payload = { ok: true, reviews: [] };
        }
        return new Response(JSON.stringify(payload), { status: 200, headers: { "content-type": "application/json" } });
      };
    });
    const ownerPage = await ownerContext.newPage();
    const ownerErrors = [];
    ownerPage.on("pageerror", error => ownerErrors.push(String(error.message).slice(0, 180)));
    const ownerStarted = Date.now();
    await ownerPage.goto(target + "#/admin/control-centre", { waitUntil: "domcontentloaded", timeout: 30000 });
    await ownerPage.waitForTimeout(1000);
    const ownerDebug = await ownerPage.evaluate(() => ({
      url: location.href,
      tokenPresent: !!sessionStorage.getItem("eventhub-access-token"),
      requests: window.__ownerApiRequests || null,
      providerCompleted: window.__providerProbeCompleted,
      app: document.querySelector("#app")?.innerText?.slice(0, 1200) || ""
    }));
    console.log("Super Admin browser test diagnostic:", JSON.stringify(ownerDebug), "page errors:", JSON.stringify(ownerErrors));
    await ownerPage.waitForFunction(() => document.querySelector("#app")?.innerText.includes("Global search"), null, { timeout: 5000 });
    const ownerCoreLoadMs = Date.now() - ownerStarted;
    assert.ok(ownerCoreLoadMs < 4000, "Super Admin core controls blocked for " + ownerCoreLoadMs + "ms by provider probes");
    const ownerCoreText = await ownerPage.locator("#app").innerText();
    const providerCompletedEarly = await ownerPage.evaluate(() => window.__providerProbeCompleted);
    assert.equal(providerCompletedEarly, false, "Provider readiness unexpectedly completed before the core dashboard rendered");
    assert.ok(ownerCoreText.includes("Checking provider health in the background. Core controls remain available."),
      "Provider loading state missing. app=" + ownerCoreText.slice(0, 1800) + "; requests=" + JSON.stringify(await ownerPage.evaluate(() => window.__ownerApiRequests)));
    await ownerPage.waitForFunction(() => document.querySelector("#app")?.innerText.includes("Mock provider"), null, { timeout: 12000 });
    assert.equal(await ownerPage.evaluate(() => window.__providerProbeCompleted), true);
    await ownerPage.waitForSelector(".eventhub-ai-panel", { timeout: 5000 });
    const aiPanelText = await ownerPage.locator("#eh-ai-content").innerText();
    assert.doesNotMatch(aiPanelText, /undefined is not an object|incomplete status response/i,
      engine.name + ": Super Admin AI panel rendered a malformed status response: " + aiPanelText.slice(0, 1000));
    assert.equal(ownerErrors.length, 0, engine.name + ": Super Admin mock workspace produced browser errors: " + ownerErrors.join("; "));
    results.push({ engine: engine.name, device: "Super Admin delayed-provider and AI status isolation", status: "passed", coreLoadMs: ownerCoreLoadMs, providerProbe: "background", aiStatusContract: "passed" });
    await ownerContext.close();


    // PWA lifecycle is tested in a clean browser context, separately from
    // responsive layout checks, so cached state cannot hide first-install bugs.
    const pwaContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const pwaPage = await pwaContext.newPage();
    const pwaErrors = [];
    pwaPage.on("pageerror", error => pwaErrors.push(String(error.message).slice(0, 180)));
    await pwaPage.goto(target, { waitUntil: "load", timeout: 30000 });
    await pwaPage.waitForFunction(() => !!navigator.serviceWorker && !!navigator.serviceWorker.controller, null, { timeout: 20000 });
    const pwa = await pwaPage.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      const manifestResponse = await fetch("/site.webmanifest", { cache: "no-store" });
      const manifest = await manifestResponse.json();
      const iconChecks = await Promise.all(["/assets/pwa-icon-192.png", "/assets/pwa-icon-512.png", "/assets/pwa-icon-180.png"].map(async path => {
        const response = await fetch(path, { cache: "no-store" });
        return { path, status: response.status, type: response.headers.get("content-type") };
      }));
      const cacheNames = await caches.keys();
      const cachedUrls = [];
      for (const name of cacheNames) {
        for (const request of await (await caches.open(name)).keys()) cachedUrls.push(new URL(request.url).pathname);
      }
      return {
        scope: registration.scope,
        active: registration.active?.state,
        controller: navigator.serviceWorker.controller?.scriptURL,
        manifestStatus: manifestResponse.status,
        display: manifest.display,
        scopePath: manifest.scope,
        iconChecks,
        caches: cacheNames,
        cachedUrls
      };
    });
    assert.ok(pwa.controller?.endsWith("/service-worker.js"), engine.name + ": page is not controlled by the EventHub service worker");
    assert.equal(pwa.manifestStatus, 200);
    assert.equal(pwa.display, "standalone");
    assert.equal(pwa.scopePath, "/");
    for (const icon of pwa.iconChecks) {
      assert.equal(icon.status, 200, engine.name + ": missing PWA icon " + icon.path);
      assert.match(icon.type || "", /image\/png/i);
    }
    assert.ok(pwa.caches.some(name => name.startsWith("eventhub-shell-")), engine.name + ": EventHub shell cache missing");
    assert.ok(!pwa.cachedUrls.some(path => path.startsWith("/api/") || path.startsWith("/auth/")), engine.name + ": private API/Auth URLs were cached");
    // Query-bearing auth hand-offs must remain network-only and never enter CacheStorage.
    await pwaPage.goto(target + "?telegram_pending=EVENTHUB_CACHE_SENTINEL", { waitUntil: "domcontentloaded", timeout: 20000 });
    const cachedAuthQuery = await pwaPage.evaluate(async () => {
      const urls = [];
      for (const name of await caches.keys()) {
        for (const request of await (await caches.open(name)).keys()) urls.push(request.url);
      }
      return urls.some(value => value.includes("telegram_pending") || value.includes("EVENTHUB_CACHE_SENTINEL"));
    });
    assert.equal(cachedAuthQuery, false, engine.name + ": query-bearing auth hand-off was cached");

    await pwaPage.addScriptTag({ url: new URL("/assets/jsQR.js", target).toString() });
    await pwaPage.waitForFunction(() => typeof window.createHostel5QR === "function" && typeof window.jsQR === "function", null, { timeout: 10000 });
    const qr = await pwaPage.evaluate(async () => {
      const image = new Image();
      image.src = window.createHostel5QR("EVENTHUB-PWA-QR-SMOKE");
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      const data = context.getImageData(0, 0, canvas.width, canvas.height);
      return window.jsQR(data.data, data.width, data.height, { inversionAttempts: "attemptBoth" })?.data || "";
    });
    assert.equal(qr, "EVENTHUB-PWA-QR-SMOKE", engine.name + ": local QR fallback failed its round-trip test");

    // Return to the cacheable shell URL before deliberately going offline.
    await pwaPage.goto(target, { waitUntil: "domcontentloaded", timeout: 20000 });
    await pwaPage.waitForSelector("#site-header .topbar", { timeout: 15000 });
    await pwaContext.setOffline(true);
    // Chromium/WebKit may reject the navigation promise when the network is
    // deliberately offline even though the service worker serves the cached
    // document. Wait for the document state rather than treating that expected
    // transport rejection as an offline-shell failure.
    await pwaPage.reload({ waitUntil: "commit", timeout: 20000 }).catch(() => {});
    await pwaPage.waitForSelector("#site-header .topbar", { timeout: 15000 });
    await pwaPage.waitForSelector("#app .hero", { timeout: 15000 });
    const offline = await pwaPage.evaluate(() => ({
      title: document.title,
      hero: !!document.querySelector("#app .hero"),
      css: !!document.querySelector('link[rel="stylesheet"]'),
      bodyBackground: getComputedStyle(document.body).backgroundColor
    }));
    assert.ok(offline.hero, engine.name + ": offline cached homepage did not render");
    assert.equal(pwaErrors.length, 0, engine.name + ": PWA lifecycle produced browser errors: " + pwaErrors.join("; "));
    results.push({ engine: engine.name, device: "PWA offline lifecycle", status: "passed", qr: "passed", offlineShell: "passed", cacheIsolation: "passed" });
    await pwaContext.setOffline(false);
    await pwaContext.close();
  } finally {
    await browser.close();
  }
}

console.log(JSON.stringify({ target: new URL(target).origin, tests: results.length, passed: results.length, failed: 0, results }, null, 2));
