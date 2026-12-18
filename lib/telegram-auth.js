const { createHmac, timingSafeEqual } = require("node:crypto");

function json(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}
function cookies(req) {
  const raw = req.headers.cookie || "";
  return Object.fromEntries(raw.split(";").map((part) => {
    const index = part.indexOf("=");
    if (index < 0) return ["", ""];
    let value = part.slice(index + 1).trim();
    try { value = decodeURIComponent(value); } catch { value = ""; }
    return [part.slice(0, index).trim(), value];
  }).filter(([key]) => key));
}
function signed(value, secret) {
  const payload = Buffer.from(JSON.stringify(value)).toString("base64url");
  const mac = createHmac("sha256", secret).update(payload).digest("base64url");
  return payload + "." + mac;
}
function unsign(token, secret) {
  if (!token || !secret) return null;
  const [payload, mac, extra] = token.split(".");
  if (!payload || !mac || extra) return null;
  const expected = createHmac("sha256", secret).update(payload).digest();
  let actual;
  try { actual = Buffer.from(mac, "base64url"); } catch { return null; }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")); } catch { return null; }
}
function setCookie(res, name, value, maxAge, path = "/") {
  const parts = [name + "=" + encodeURIComponent(value), "Path=" + path, "HttpOnly", "Secure", "SameSite=Lax"];
  if (maxAge !== undefined) parts.push("Max-Age=" + maxAge);
  const existing = res.getHeader("Set-Cookie");
  res.setHeader("Set-Cookie", [...(Array.isArray(existing) ? existing : existing ? [existing] : []), parts.join("; ")]);
}
function clearCookie(res, name, path = "/") { setCookie(res, name, "", 0, path); }
function b64url(input) { return Buffer.from(input).toString("base64url"); }
function requirePost(req, res) {
  if (req.method === "POST") return true;
  res.setHeader("Allow", "POST");
  json(res, 405, { error: "Method not allowed" });
  return false;
}
module.exports = { json, cookies, signed, unsign, setCookie, clearCookie, b64url, requirePost };
