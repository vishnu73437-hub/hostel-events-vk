import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const html = readFileSync("index.html", "utf8");
const app = readFileSync("assets/hostel5.js", "utf8");
const css = readFileSync("assets/hostel5.css", "utf8");
const manifest = JSON.parse(readFileSync("site.webmanifest", "utf8"));

for (const asset of ["/assets/hostel5.css", "/assets/hostel5.js", "/assets/hostel5-mark.svg", "/site.webmanifest"]) {
  assert.ok(html.includes(asset), `index.html is missing ${asset}`);
}
for (const asset of ["assets/hostel5.css", "assets/hostel5.js", "assets/hostel5-mark.svg", "site.webmanifest"]) {
  assert.ok(existsSync(asset), `Missing preview asset: ${asset}`);
}
assert.ok(app.includes("KSMU HOSTEL 5"), "English brand copy is missing");
assert.ok(app.includes("ОБЩЕЖИТИЕ № 5 КГМУ"), "Russian brand copy is missing");
for (const route of [
  '"/events"', '"/calendar"', '"/announcements"', '"/about"',
  '"/login"', '"/signup"', '"/verify-email"', '"/forgot-password"',
  '"/me"', '"/me/registrations"', '"/me/pass"', '"/me/payments"',
  '"/me/notifications"', '"/me/profile"', '"/me/feedback"',
  '"/volunteer"', '"/volunteer/scan"', '"/volunteer/attendance"',
  '"/organizer"', '"/organizer/events"', '"/organizer/tasks"', '"/organizer/reports"',
  '"/admin"', '"/admin/events"', '"/admin/registrations"', '"/admin/team"',
  '"/admin/stations"', '"/admin/payments"', '"/admin/communications"',
  '"/admin/media"', '"/admin/certificates"', '"/admin/feedback"',
  '"/admin/analytics"', '"/admin/settings"'
]) assert.ok(app.includes(route), `Missing page route marker: ${route}`);
assert.ok(app.includes("getUserMedia"), "Camera scanner preview is missing");
assert.ok(app.includes("BarcodeDetector"), "Browser QR detection enhancement is missing");
assert.ok(app.includes('data-action="telegram-login"'), "Telegram login button is missing");
assert.ok(app.includes("continueTelegram"), "Telegram translations are missing");
assert.ok(!app.includes("continueVk") && !app.includes("Continue with VK") && !app.includes("Продолжить с VK"), "VK sign-in must be removed");
assert.ok(css.includes("@media(max-width:820px)") && css.includes("@media(max-width:480px)") && css.includes("@media(max-width:360px)"), "Mobile breakpoints are missing");
assert.ok(css.includes("env(safe-area-inset-bottom)"), "Safe-area mobile navigation is missing");
assert.ok(css.includes("prefers-reduced-motion"), "Reduced-motion support is missing");
assert.ok(css.includes("prefers-reduced-transparency"), "Reduced-transparency fallback is missing");
for (const file of [
  "api/auth/telegram/_shared.js",
  "api/auth/telegram/start.js",
  "api/auth/telegram/callback.js",
  "api/auth/telegram/session.js",
  "api/auth/telegram/logout.js"
]) assert.ok(existsSync(file), `Missing Telegram auth endpoint: ${file}`);
const telegramStart = readFileSync("api/auth/telegram/start.js", "utf8");
const telegramCallback = readFileSync("api/auth/telegram/callback.js", "utf8");
assert.ok(telegramStart.includes("code_challenge_method") && telegramStart.includes("S256"), "Telegram PKCE S256 is missing");
for (const claim of ["claims.iss", "claims.aud", "claims.exp", "claims.iat", "claims.nonce"]) {
  assert.ok(telegramCallback.includes(claim), `Telegram ID-token claim validation missing: ${claim}`);
}
assert.ok(telegramCallback.includes("oauth.telegram.org/.well-known/jwks.json"), "Telegram JWKS signature verification is missing");
const auth = require("../api/auth/telegram/_shared.js");
const secret = "test-secret-that-is-at-least-32-characters";
const signed = auth.signed({ sub: "12345", exp: 9999999999 }, secret);
assert.deepEqual(auth.unsign(signed, secret), { sub: "12345", exp: 9999999999 }, "Signed session round-trip failed");
assert.equal(auth.unsign(signed + "tampered", secret), null, "Tampered session must be rejected");
assert.equal(manifest.name, "KSMU Hostel 5 — Events & Community");
assert.ok(manifest.icons?.length, "PWA icon declaration is missing");
console.log("Hostel 5 mobile and Telegram OIDC validation passed.");
