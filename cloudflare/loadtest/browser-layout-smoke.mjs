import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";

const target = process.env.EVENTHUB_TARGET_URL || "http://127.0.0.1:4173";
const cases = [
  { name: "Android-sized mobile", width: 412, height: 915, isMobile: true, hasTouch: true },
  { name: "iPhone-sized mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: "iPad-sized tablet", width: 820, height: 1180, isMobile: true, hasTouch: true },
  { name: "Desktop", width: 1440, height: 900, isMobile: false, hasTouch: false }
];
const results = [];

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
      await page.evaluate(() => { location.hash = "/events"; });
      await page.waitForSelector("#event-results", { timeout: 10000 });
      await page.evaluate(() => { location.hash = "/login"; });
      await page.waitForSelector('form[data-form="login"]', { timeout: 10000 });
      assert.ok(await page.locator('[data-action="google-login"]').count(), "Google sign-in button missing");
      assert.ok(await page.locator('[data-action="telegram-login"]').count(), "Telegram sign-in button missing");
      assert.equal(pageErrors.length, 0, engine.name + " " + device.name + ": unhandled browser errors: " + pageErrors.join("; "));
      results.push({ engine: engine.name, device: device.name, status: "passed", home });
      await context.close();
    }
  } finally {
    await browser.close();
  }
}
console.log(JSON.stringify({ target: new URL(target).origin, tests: results.length, passed: results.length, failed: 0, results }, null, 2));
