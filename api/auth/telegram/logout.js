import { json, clearCookie } from "./_shared.js";

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return json(res, 405, { error: "Method not allowed" }); }
  clearCookie(res, "h5_session", "/");
  return json(res, 200, { authenticated: false });
}
