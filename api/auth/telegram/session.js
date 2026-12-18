const { cookies, json, unsign } = require("../../../lib/telegram-auth.js");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return json(res, 405, { error: "Method not allowed" }); }
  const secret = process.env.TELEGRAM_SESSION_SECRET;
  if (!secret || secret.length < 32) return json(res, 503, { error: "Session service is not configured." });
  const session = unsign(cookies(req).h5_session, secret);
  const now = Math.floor(Date.now() / 1000);
  if (!session || !session.sub || !Number.isFinite(session.exp) || session.exp <= now) {
    return json(res, 401, { authenticated: false });
  }
  return json(res, 200, {
    authenticated: true, telegram_id: session.sub, name: session.name,
    username: session.username, picture: session.picture, expires_at: session.exp
  });
};
