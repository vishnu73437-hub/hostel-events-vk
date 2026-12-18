const encoder = new TextEncoder();
const FLOW_COOKIE = "__Host-h5_tg_flow";
const SESSION_COOKIE = "__Host-h5_session";
const ISSUER = "https://oauth.telegram.org";

function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function fromB64url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}
function randomToken(size = 32) {
  const bytes = crypto.getRandomValues(new Uint8Array(size));
  return b64url(bytes);
}
function parseCookies(request) {
  return Object.fromEntries((request.headers.get("Cookie") || "").split(";").map(part => {
    const index = part.indexOf("=");
    return index < 0 ? ["", ""] : [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())];
  }).filter(([name]) => name));
}
async function signingKey(env) {
  if (!env.TELEGRAM_CLIENT_SECRET) throw new Error("Telegram client secret is not configured.");
  const material = await crypto.subtle.importKey("raw", encoder.encode(env.TELEGRAM_CLIENT_SECRET), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: encoder.encode("KSMU Hostel 5 Telegram OIDC"), info: encoder.encode("session-cookie-signing-v1") },
    material,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    false,
    ["sign", "verify"]
  );
}
async function sign(value, env) {
  const payload = b64url(encoder.encode(JSON.stringify(value)));
  const key = await signingKey(env);
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return payload + "." + b64url(new Uint8Array(mac));
}
async function unsign(token, env, purpose) {
  if (!token || !env.TELEGRAM_CLIENT_SECRET) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  try {
    const key = await signingKey(env);
    const valid = await crypto.subtle.verify("HMAC", key, fromB64url(parts[1]), encoder.encode(parts[0]));
    if (!valid) return null;
    const value = JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
    return value.purpose === purpose ? value : null;
  } catch { return null; }
}
function cookie(name, value, maxAge) {
  return name + "=" + encodeURIComponent(value) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
}
function json(payload, status = 200, extra = {}) {
  return new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra } });
}
function redirect(location, cookies = []) {
  const headers = new Headers({ Location: location, "Cache-Control": "no-store" });
  for (const value of cookies) headers.append("Set-Cookie", value);
  return new Response(null, { status: 302, headers });
}
function appOrigin(env) {
  const raw = String(env.TELEGRAM_APP_ORIGIN || "");
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.origin !== raw.replace(/\/$/, "")) throw new Error("TELEGRAM_APP_ORIGIN must be an HTTPS origin without a path.");
  return url.origin;
}
function config(env) {
  if (!env.TELEGRAM_CLIENT_ID || !env.TELEGRAM_CLIENT_SECRET) throw new Error("Telegram client credentials are missing on the preview Worker.");
  const redirectUri = String(env.TELEGRAM_REDIRECT_URI || "");
  const callback = new URL(redirectUri);
  if (callback.protocol !== "https:" || !callback.pathname.endsWith("/api/auth/telegram/callback")) throw new Error("TELEGRAM_REDIRECT_URI must be the HTTPS Vercel callback URL.");
  return { clientId: String(env.TELEGRAM_CLIENT_ID), redirectUri, origin: appOrigin(env) };
}
async function verifyIdToken(token, clientId, expectedNonce) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("Malformed Telegram ID token.");
  const header = JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported ID token algorithm.");
  const response = await fetch(ISSUER + "/.well-known/jwks.json", { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("Unable to load Telegram signing keys.");
  const jwks = await response.json();
  const jwk = (jwks.keys || []).find(key => key.kid === header.kid && key.kty === "RSA");
  if (!jwk) throw new Error("Telegram signing key not found.");
  const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const signatureValid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, fromB64url(parts[2]), encoder.encode(parts[0] + "." + parts[1]));
  const now = Math.floor(Date.now() / 1000);
  const audienceValid = Array.isArray(claims.aud) ? claims.aud.includes(clientId) : claims.aud === clientId;
  if (!signatureValid || claims.iss !== ISSUER || !audienceValid || !Number.isFinite(claims.exp) || claims.exp <= now ||
      !Number.isFinite(claims.iat) || claims.iat > now + 60 || claims.nonce !== expectedNonce || !claims.sub) {
    throw new Error("Telegram ID token validation failed.");
  }
  return claims;
}
async function start(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, { Allow: "POST" });
  let cfg;
  try { cfg = config(env); } catch (error) { return json({ error: error.message }, 503); }
  const state = randomToken(32), nonce = randomToken(32), verifier = randomToken(48);
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(verifier))));
  const flow = await sign({ purpose: "flow", state, nonce, verifier, redirectUri: cfg.redirectUri, createdAt: Date.now() }, env);
  const authorization = new URL(ISSUER + "/auth");
  authorization.search = new URLSearchParams({
    client_id: cfg.clientId, redirect_uri: cfg.redirectUri, response_type: "code",
    scope: "openid profile", state, nonce, code_challenge: challenge, code_challenge_method: "S256"
  }).toString();
  return json({ authorization_url: authorization.toString() }, 200, { "Set-Cookie": cookie(FLOW_COOKIE, flow, 600) });
}
async function callback(request, env) {
  let cfg;
  try { cfg = config(env); } catch { return redirect("https://example.invalid/"); }
  const url = new URL(request.url);
  const fail = code => redirect(cfg.origin + "/#/login?telegram=" + encodeURIComponent(code), [cookie(FLOW_COOKIE, "", 0)]);
  if (url.searchParams.has("error")) return fail("cancelled");
  const code = url.searchParams.get("code"), state = url.searchParams.get("state");
  const flow = await unsign(parseCookies(request)[FLOW_COOKIE], env, "flow");
  if (!code || !state || !flow || flow.state !== state || flow.redirectUri !== cfg.redirectUri ||
      !Number.isFinite(flow.createdAt) || Date.now() - flow.createdAt > 600000) return fail("state-error");
  try {
    const tokenResponse = await fetch(ISSUER + "/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: "Basic " + btoa(cfg.clientId + ":" + env.TELEGRAM_CLIENT_SECRET), Accept: "application/json" },
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: cfg.redirectUri, client_id: cfg.clientId, code_verifier: flow.verifier })
    });
    const tokens = await tokenResponse.json();
    if (!tokenResponse.ok || !tokens.id_token) throw new Error("Telegram token exchange failed.");
    const claims = await verifyIdToken(tokens.id_token, cfg.clientId, flow.nonce);
    const now = Math.floor(Date.now() / 1000);
    const session = await sign({
      purpose: "session", sub: String(claims.sub),
      name: String(claims.name || [claims.given_name, claims.family_name].filter(Boolean).join(" ") || "Telegram user").slice(0, 120),
      username: String(claims.preferred_username || "").slice(0, 64),
      picture: typeof claims.picture === "string" && claims.picture.startsWith("https://") ? claims.picture : "",
      iat: now, exp: now + 28800
    }, env);
    return redirect(cfg.origin + "/#/login?telegram=verified", [cookie(SESSION_COOKIE, session, 28800)]);
  } catch (error) {
    console.error("Telegram OIDC callback rejected:", error.message);
    return fail("verification-failed");
  }
}
async function session(request, env) {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405, { Allow: "GET" });
  const value = await unsign(parseCookies(request)[SESSION_COOKIE], env, "session");
  const now = Math.floor(Date.now() / 1000);
  if (!value || !value.sub || !Number.isFinite(value.exp) || value.exp <= now) return json({ authenticated: false }, 401);
  return json({ authenticated: true, telegram_id: value.sub, name: value.name, username: value.username, picture: value.picture, expires_at: value.exp });
}
async function logout(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, { Allow: "POST" });
  return json({ authenticated: false }, 200, { "Set-Cookie": cookie(SESSION_COOKIE, "", 0) });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return json({ ok: true, service: "hostel5-telegram-auth-preview" });
    if (url.pathname === "/auth/telegram/start") return start(request, env);
    if (url.pathname === "/auth/telegram/callback") return callback(request, env);
    if (url.pathname === "/auth/telegram/session") return session(request, env);
    if (url.pathname === "/auth/telegram/logout") return logout(request, env);
    return json({ error: "Not found" }, 404);
  }
};
