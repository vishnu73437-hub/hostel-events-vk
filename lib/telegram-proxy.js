const WORKER_URL = (process.env.TELEGRAM_AUTH_WORKER_URL || "https://eventhub-telegram-auth-preview.ksmu.workers.dev").replace(/\/$/, "");

module.exports = async function proxyTelegram(req, res, path, method) {
  if (req.method !== method) {
    res.setHeader("Allow", method);
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }
  try {
    const incoming = new URL(req.url || "/", "https://preview.invalid");
    const target = new URL(WORKER_URL + path);
    if (path.endsWith("/callback")) target.search = incoming.search;
    const headers = { Accept: "application/json" };
    if (req.headers.cookie) headers.Cookie = req.headers.cookie;
    const upstream = await fetch(target, { method, headers, redirect: "manual" });
    res.statusCode = upstream.status;
    res.setHeader("Cache-Control", "no-store");
    const contentType = upstream.headers.get("content-type");
    if (contentType) res.setHeader("Content-Type", contentType);
    const location = upstream.headers.get("location");
    if (location) res.setHeader("Location", location);
    const setCookies = typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : [upstream.headers.get("set-cookie")].filter(Boolean);
    if (setCookies.length) res.setHeader("Set-Cookie", setCookies);
    const body = await upstream.text();
    res.end(body);
  } catch (error) {
    console.error("Telegram auth proxy failed:", error.message);
    res.statusCode = 502;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ error: "Telegram authentication service is temporarily unavailable." }));
  }
};
