const proxy = require("../../../lib/telegram-proxy.js");
module.exports = (req, res) => proxy(req, res, "/auth/telegram/session", "GET");
