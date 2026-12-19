import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const html = readFileSync("index.html", "utf8");
const app = readFileSync("assets/hostel5.js", "utf8");
const css = readFileSync("assets/hostel5.css", "utf8");
const manifest = JSON.parse(readFileSync("site.webmanifest", "utf8"));

for (const asset of ["/assets/hostel5.css", "/assets/hostel5.js", "/assets/hostel5-mark.svg", "/site.webmanifest"]) assert.ok(html.includes(asset), `index.html is missing ${asset}`);
for (const asset of ["assets/hostel5.css", "assets/hostel5.js", "assets/hostel5-mark.svg", "site.webmanifest"]) assert.ok(existsSync(asset), `Missing preview asset: ${asset}`);
assert.ok(app.includes("KSMU HOSTEL 5") && app.includes("ОБЩЕЖИТИЕ № 5 КГМУ"), "Bilingual brand copy is missing");
for (const route of ['"/events"','"/calendar"','"/announcements"','"/about"','"/login"','"/signup"','"/verify-email"','"/forgot-password"','"/me"','"/me/registrations"','"/me/pass"','"/me/payments"','"/me/notifications"','"/me/profile"','"/me/feedback"','"/volunteer"','"/volunteer/scan"','"/volunteer/attendance"','"/admin"','"/admin/events"','"/admin/registrations"','"/admin/team"','"/admin/stations"','"/admin/payments"','"/admin/communications"','"/admin/media"','"/admin/certificates"','"/admin/feedback"','"/admin/analytics"','"/admin/settings"']) assert.ok(app.includes(route), `Missing page route marker: ${route}`);
assert.ok(app.includes("getUserMedia") && app.includes("BarcodeDetector"), "Camera scanner preview is missing");
assert.ok(app.includes('state.role="guest"') && app.includes('guest:['), "Guest workspace is missing");
assert.ok(!app.includes('path.startsWith("/organizer")'), "Organizer routes must not be active");
assert.ok(!app.includes('value="organizer"') && !app.includes('value="organizers"'), "Organizer grants and announcement audiences must not be offered");
assert.ok(app.includes('function hasWebRole(role){') && app.includes('if(role==="organizer")return false'), "Legacy Organizer grants must be denied");
assert.ok(app.includes('data-action="telegram-login"') && app.includes("continueTelegram"), "Telegram login UI is missing");
assert.ok(!app.includes("continueVk") && !app.includes("Continue with VK") && !app.includes("Продолжить с VK"), "VK website sign-in must be removed");
assert.ok(css.includes("@media(max-width:820px)") && css.includes("@media(max-width:480px)") && css.includes("@media(max-width:360px)"), "Mobile breakpoints are missing");
assert.ok(css.includes("env(safe-area-inset-bottom)") && css.includes("prefers-reduced-motion") && css.includes("prefers-reduced-transparency"), "Mobile accessibility support is missing");

for (const file of ["lib/telegram-proxy.js","api/auth/telegram/start.js","api/auth/telegram/callback.js","api/auth/telegram/session.js","api/auth/telegram/logout.js","cloudflare/telegram-auth-preview/worker.js"]) assert.ok(existsSync(file), `Missing Telegram auth component: ${file}`);
const proxy = readFileSync("lib/telegram-proxy.js","utf8");
const worker = readFileSync("cloudflare/telegram-auth-preview/worker.js","utf8");
assert.ok(proxy.includes("eventhub-telegram-auth-preview.ksmu.workers.dev") && proxy.includes("getSetCookie"), "Same-origin Cloudflare proxy and cookie forwarding are missing");
assert.ok(worker.includes("code_challenge_method") && worker.includes("S256"), "Telegram PKCE S256 is missing");
for (const claim of ["claims.iss","claims.aud","claims.exp","claims.iat","claims.nonce"]) assert.ok(worker.includes(claim), `Telegram claim validation missing: ${claim}`);
assert.ok(worker.includes("/.well-known/jwks.json") && worker.includes("RSASSA-PKCS1-v1_5"), "Telegram JWKS signature verification is missing");
assert.ok(worker.includes("TELEGRAM_CLIENT_SECRET") && worker.includes("HKDF") && worker.includes("deriveKey") && !worker.includes("process.env"), "Telegram credentials and HKDF-derived session signing must stay in Cloudflare Worker bindings");
assert.ok(manifest.name === "KSMU Hostel 5 — Events & Community" && manifest.icons?.length, "PWA manifest is incomplete");
console.log("Hostel 5 mobile and Cloudflare-backed Telegram OIDC validation passed.");
