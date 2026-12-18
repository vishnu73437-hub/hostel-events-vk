const WORKER_URL = (process.env.EVENTHUB_API_WORKER_URL || "https://eventhub-vk.ksmu.workers.dev").replace(/\/$/, "");

module.exports = async function publicEvents(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }
  try {
    const upstream = await fetch(WORKER_URL + "/api/public/events", {
      method: "GET",
      headers: { Accept: "application/json" },
      redirect: "error"
    });
    res.statusCode = upstream.status;
    res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(await upstream.text());
  } catch (error) {
    console.error("EventHub public catalogue proxy failed:", error.message);
    res.statusCode = 502;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Event catalogue is temporarily unavailable." }));
  }
};
