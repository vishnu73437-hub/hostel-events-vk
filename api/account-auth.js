const WORKER_URL = (process.env.EVENTHUB_AUTH_WORKER_URL || "https://eventhub-web-api.ksmu.workers.dev").replace(/\/$/, "");
const ALLOWED_PATHS = new Set([
  "oauth/google/start", "oauth/google/callback",
  "oauth/telegram/start", "oauth/telegram/callback",
  "oauth/telegram/email", "oauth/telegram/verify",
  "register", "verify-email", "login", "otp/request", "otp/verify",
  "logout", "me", "recovery/request", "recovery/complete"
]);

module.exports = async function accountAuth(req, res) {
  const rawPath = Array.isArray(req.query?.path) ? req.query.path.join("/") : String(req.query?.path || "");
  const path = rawPath.replace(/^\/+|\/+$/g, "");
  if (path === "token") {
    const method = String(req.method || "GET").toUpperCase();
    const host = String(req.headers?.host || "").split(":")[0].toLowerCase();
    const allowedHosts = new Set([
      "ksmuhostel5.cc.cd",
      "preview.ksmuhostel5.cc.cd",
      "eventhub-russia-preview.vercel.app",
      "eventhub-staging-git-redesign-hostel5-pu-1cea62-vishnu73437-hub.vercel.app",
      "eventhub-staging-vishnu73437-hub.vercel.app"
    ]);
    if (method !== "POST") {
      res.statusCode = 405;
      res.setHeader("Allow", "POST");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ ok: false, message: "Method not allowed." }));
      return;
    }
    if (!allowedHosts.has(host) || String(req.headers?.origin || "") !== "https://" + host) {
      res.statusCode = 403;
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ ok: false, message: "Request origin not allowed." }));
      return;
    }
    const match = String(req.headers?.cookie || "").match(/(?:^|;\s*)eh_session=([^;]+)/);
    let accessToken = null;
    if (match) {
      try { accessToken = decodeURIComponent(match[1]); } catch { accessToken = match[1]; }
    }
    res.statusCode = 200;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: true, accessToken }));
    return;
  }

  if (!ALLOWED_PATHS.has(path)) {
    res.statusCode = 404;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: false, message: "Authentication route not found." }));
    return;
  }

  const method = String(req.method || "GET").toUpperCase();
  const expectedMethod = path.endsWith("/start") || path.endsWith("/callback") || path === "me" ? "GET" : "POST";
  if (method !== expectedMethod) {
    res.statusCode = 405;
    res.setHeader("Allow", expectedMethod);
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ ok: false, message: "Method not allowed." }));
    return;
  }

  try {
    const incoming = new URL(req.url || "/", "https://vercel.invalid");
    const target = new URL(WORKER_URL + "/auth/" + path);
    for (const [key, value] of incoming.searchParams.entries()) {
      if (key !== "path") target.searchParams.append(key, value);
    }

    const headers = { Accept: "application/json, text/plain, */*" };
    if (req.headers?.origin) headers.Origin = String(req.headers.origin);
    if (req.headers?.cookie) headers.Cookie = String(req.headers.cookie);
    if (req.headers?.["user-agent"]) headers["User-Agent"] = String(req.headers["user-agent"]);
    if (req.headers?.["content-type"]) headers["Content-Type"] = String(req.headers["content-type"]);

    let body;
    if (method !== "GET" && method !== "HEAD") {
      if (req.body !== undefined && req.body !== null) {
        body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
        headers["Content-Type"] = "application/json";
      } else {
        body = "";
      }
    }

    const upstream = await fetch(target, { method, headers, body, redirect: "manual" });
    res.statusCode = upstream.status;
    res.setHeader("Cache-Control", "no-store");
    const contentType = upstream.headers.get("content-type");
    if (contentType) res.setHeader("Content-Type", contentType);
    const location = upstream.headers.get("location");
    if (location) res.setHeader("Location", location);
    const allow = upstream.headers.get("allow");
    if (allow) res.setHeader("Allow", allow);
    const cookies = typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : [upstream.headers.get("set-cookie")].filter(Boolean);
    if (cookies.length) res.setHeader("Set-Cookie", cookies);
    res.end(await upstream.text());
  } catch (error) {
    console.error("EventHub account-auth proxy failed:", error?.message || "unknown");
    res.statusCode = 502;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: false, message: "Authentication service is temporarily unavailable." }));
  }
};
