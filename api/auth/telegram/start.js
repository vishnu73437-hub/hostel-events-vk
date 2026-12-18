const { createHash, randomBytes } = require("node:crypto");
const { b64url, json, requirePost, setCookie, signed } = require("../../../lib/telegram-auth.js");

module.exports = async function handler(req, res) {
  if (!requirePost(req, res)) return;
  const clientId = process.env.TELEGRAM_CLIENT_ID;
  const redirectUri = process.env.TELEGRAM_REDIRECT_URI;
  const sessionSecret = process.env.TELEGRAM_SESSION_SECRET;
  if (!clientId || !redirectUri || !sessionSecret || sessionSecret.length < 32) {
    return json(res, 503, { error: "Telegram login is not configured. Add TELEGRAM_CLIENT_ID, TELEGRAM_REDIRECT_URI and a 32+ character TELEGRAM_SESSION_SECRET to the Vercel Preview environment." });
  }
  let callback;
  try { callback = new URL(redirectUri); } catch { return json(res, 500, { error: "TELEGRAM_REDIRECT_URI is invalid." }); }
  if (callback.protocol !== "https:" || !callback.pathname.endsWith("/api/auth/telegram/callback")) {
    return json(res, 500, { error: "Telegram redirect URI must be HTTPS and end with /api/auth/telegram/callback." });
  }
  const state = b64url(randomBytes(32));
  const nonce = b64url(randomBytes(32));
  const verifier = b64url(randomBytes(48));
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const flow = signed({ state, nonce, verifier, redirectUri, createdAt: Date.now() }, sessionSecret);
  setCookie(res, "h5_tg_flow", flow, 600, "/api/auth/telegram");
  const authorization = new URL("https://oauth.telegram.org/auth");
  authorization.search = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, response_type: "code",
    scope: "openid profile", state, nonce, code_challenge: challenge,
    code_challenge_method: "S256"
  }).toString();
  return json(res, 200, { authorization_url: authorization.toString() });
};
