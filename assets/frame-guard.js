(function () {
  "use strict";

  try {
    if (window.self === window.top) return;

    // VK Mini Apps render their application in a cross-origin iframe. The
    // parent origin is exposed through the referrer (origin only under the
    // site's strict-origin-when-cross-origin policy). Permit only VK-owned
    // origins; unknown embedding contexts retain the existing breakout guard.
    var parentOrigin = "";
    try {
      parentOrigin = document.referrer ? new URL(document.referrer).origin : "";
    } catch (e) {}

    var isVkOrigin = false;
    try {
      var host = parentOrigin ? new URL(parentOrigin).hostname.toLowerCase() : "";
      isVkOrigin = host === "vk.com" || host.endsWith(".vk.com") ||
        host === "vk.ru" || host.endsWith(".vk.ru");
    } catch (e) {}

    if (isVkOrigin) {
      document.documentElement.setAttribute("data-eventhub-embedded", "vk");
      return;
    }

    var hide = function () {
      var root = document.documentElement;
      if (root) root.style.setProperty("display", "none", "important");
      if (document.body) document.body.style.setProperty("display", "none", "important");
    };
    hide();
    if (!document.body) document.addEventListener("DOMContentLoaded", hide);
    try { window.top.location = window.self.location.href; } catch (e) {}
    try { window.open("", "_top"); } catch (e) {}
  } catch (e) {}
})();
