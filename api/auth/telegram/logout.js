const { json, clearCookie } = require("../../../lib/telegram-auth.js");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return json(res, 405, { error: "Method not allowed" }); }
  clearCookie(res, "h5_session", "/");
  return json(res, 200, { authenticated: false });
};
