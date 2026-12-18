const { createPublicKey, verify: verifySignature } = require("node:crypto");
const { cookies, json, clearCookie, setCookie, signed, unsign } = require("../../../lib/telegram-auth.js");

function redirect(res, location) {
  res.statusCode = 302;
  res.setHeader("Location", location);
  res.setHeader("Cache-Control", "no-store");
  res.end();
}
function fail(res, origin, code) {
  clearCookie(res, "h5_tg_flow", "/api/auth/telegram");
  return redirect(res, origin + "/#/login?telegram=" + encodeURIComponent(code));
}
async function verifyIdToken(token, clientId, expectedNonce) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("Telegram returned an invalid ID token.");
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported Telegram ID token signing algorithm.");
  const keyResponse = await fetch("https://oauth.telegram.org/.well-known/jwks.json", { headers: { Accept: "application/json" } });
  if (!keyResponse.ok) throw new Error("Unable to load Telegram signing keys.");
  const jwks = await keyResponse.json();
  const jwk = (jwks.keys || []).find((key) => key.kid === header.kid && key.kty === "RSA");
  if (!jwk) throw new Error("Telegram signing key was not found.");
  const publicKey = createPublicKey({ key: jwk, format: "jwk" });
  const signedContent = parts[0] + "." + parts[1];
  const valid = verifySignature("RSA-SHA256", Buffer.from(signedContent), publicKey, Buffer.from(parts[2], "base64url"));
  const now = Math.floor(Date.now() / 1000);
  const audienceOk = Array.isArray(claims.aud) ? claims.aud.includes(clientId) : claims.aud === clientId;
  if (!valid || claims.iss !== "https://oauth.telegram.org" || !audienceOk ||
      !Number.isFinite(claims.exp) || claims.exp <= now ||
      !Number.isFinite(claims.iat) || claims.iat > now + 60 ||
      claims.nonce !== expectedNonce || !claims.sub) {
    throw new Error("Telegram ID token validation failed.");
  }
  return claims;
}
module.exports = async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return json(res, 405, { error: "Method not allowed" }); }
  const redirectUri = process.env.TELEGRAM_REDIRECT_URI;
  const clientId = process.env.TELEGRAM_CLIENT_ID;
  const clientSecret = process.env.TELEGRAM_CLIENT_SECRET;
  const sessionSecret = process.env.TELEGRAM_SESSION_SECRET;
  let appOrigin = process.env.TELEGRAM_APP_ORIGIN || "";
  try {
    const callbackOrigin = redirectUri ? new URL(redirectUri).origin : "";
    appOrigin = appOrigin ? new URL(appOrigin).origin : callbackOrigin;
    if (callbackOrigin && appOrigin !== callbackOrigin) return fail(res, callbackOrigin, "origin-mismatch");
  } catch {
    return fail(res, "https://example.invalid", "not-configured");
  }
  if (!redirectUri || !clientId || !clientSecret || !sessionSecret || sessionSecret.length < 32 || !appOrigin) {
    return fail(res, appOrigin || "https://example.invalid", "not-configured");
  }
  const url = new URL(req.url, "https://" + req.headers.host);
  if (url.searchParams.has("error")) return fail(res, appOrigin, "cancelled");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const flow = unsign(cookies(req).h5_tg_flow, sessionSecret);
  if (!code || !state || !flow || flow.state !== state ||
      !Number.isFinite(flow.createdAt) || Date.now() - flow.createdAt > 600000 ||
      flow.redirectUri !== redirectUri) {
    return fail(res, appOrigin, "state-error");
  }
  try {
    const tokenResponse = await fetch("https://oauth.telegram.org/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": "Basic " + Buffer.from(clientId + ":" + clientSecret).toString("base64"),
        "Accept": "application/json"
      },
      body: new URLSearchParams({
        grant_type: "authorization_code", code, redirect_uri: redirectUri,
        client_id: clientId, code_verifier: flow.verifier
      })
    });
    const tokens = await tokenResponse.json();
    if (!tokenResponse.ok || !tokens.id_token) throw new Error("Telegram token exchange failed.");
    const claims = await verifyIdToken(tokens.id_token, clientId, flow.nonce);
    const now = Math.floor(Date.now() / 1000);
    const session = {
      sub: String(claims.sub),
      name: String(claims.name || [claims.given_name, claims.family_name].filter(Boolean).join(" ") || "Telegram user").slice(0, 120),
      username: String(claims.preferred_username || "").slice(0, 64),
      picture: typeof claims.picture === "string" && claims.picture.startsWith("https://") ? claims.picture : "",
      iat: now, exp: now + 28800
    };
    setCookie(res, "h5_session", signed(session, sessionSecret), 28800, "/");
    clearCookie(res, "h5_tg_flow", "/api/auth/telegram");
    return redirect(res, appOrigin + "/#/login?telegram=verified");
  } catch (error) {
    console.error("Telegram OIDC callback rejected:", error.message);
    return fail(res, appOrigin, "verification-failed");
  }
};
