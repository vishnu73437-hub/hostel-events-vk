import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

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
assert.ok(app.includes("demoOnly"), "Preview safety messaging is missing");
assert.ok(css.includes("prefers-reduced-motion"), "Reduced-motion support is missing");
assert.ok(css.includes("prefers-reduced-transparency"), "Reduced-transparency fallback is missing");
assert.equal(manifest.name, "KSMU Hostel 5 — Events & Community");
assert.ok(manifest.icons?.length, "PWA icon declaration is missing");
console.log("Hostel 5 preview validation passed.");
