(function () {
  "use strict";
  var params = new URLSearchParams(window.location.search);
  var launchParams = window.location.search.replace(/^\?/, "");
  var appId = params.get("vk_app_id") || "";
  var hasLaunchEnvelope = !!(appId && params.get("vk_user_id") && params.get("sign"));
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (_) {}
  var bridge = window.vkBridge;
  var vkFrame = document.documentElement.getAttribute("data-eventhub-embedded") === "vk";
  if (bridge && typeof bridge.isEmbedded === "function") {
    try { embedded = embedded || bridge.isEmbedded(); } catch (_) {}
  }
  var isVkContext = (embedded && (vkFrame || (bridge && typeof bridge.isEmbedded === "function" && bridge.isEmbedded()))) || hasLaunchEnvelope;
  function setTheme(data) {
    var scheme = String(data && (data.scheme || data.appearance) || "").toLowerCase();
    if (scheme === "bright_light" || scheme === "light") document.documentElement.dataset.vkTheme = "light";
    else if (scheme === "space_gray" || scheme === "dark") document.documentElement.dataset.vkTheme = "dark";
  }
  function goBack() {
    if (window.location.hash && window.location.hash !== "#/" && window.location.hash !== "#") window.history.back();
    else window.location.hash = "#/";
  }
  var api = {
    isEmbedded: !!isVkContext, isInitialized: false, hasLaunchEnvelope: hasLaunchEnvelope,
    platform: params.get("vk_platform") || "",
    // Transport only. vk_user_id is not trusted until server signature verification.
    getLaunchParams: function () { return launchParams; },
    back: goBack,
    send: function (method, payload) {
      if (!window.vkBridge || typeof window.vkBridge.send !== "function") return Promise.reject(new Error("VK Bridge is unavailable."));
      return window.vkBridge.send(method, payload || {});
    }
  };
  window.EventHubVK = api;
  if (!isVkContext) return;
  function startBridge(bridgeApi) {
    if (!bridgeApi || typeof bridgeApi.send !== "function") return;
    document.documentElement.dataset.eventhubPlatform = "vk";
    document.documentElement.classList.add("eventhub-vk-embedded");
    try {
      bridgeApi.subscribe(function (event) {
        var detail = event && event.detail || {};
        if (detail.type === "VKWebAppUpdateConfig") setTheme(detail.data || {});
        if (detail.type === "VKWebAppHistoryBack") goBack();
        if (detail.type === "VKWebAppViewHide") document.documentElement.dataset.vkView = "hidden";
        if (detail.type === "VKWebAppViewRestore") document.documentElement.dataset.vkView = "visible";
      });
    } catch (_) {}
    try {
      var init = bridgeApi.send("VKWebAppInit");
      if (init && typeof init.then === "function") init.then(function () { api.isInitialized = true; }).catch(function () {});
    } catch (_) {}
    try {
      var config = bridgeApi.send("VKWebAppGetConfig");
      if (config && typeof config.then === "function") config.then(setTheme).catch(function () {});
    } catch (_) {}
  }
  if (bridge && typeof bridge.send === "function") {
    startBridge(bridge);
    return;
  }
  // Load the VK bridge only inside VK, with a pinned version and integrity hash.
  var script = document.createElement("script");
  script.src = "https://unpkg.com/@vkontakte/vk-bridge@2.15.0/dist/browser.min.js";
  script.async = true;
  script.crossOrigin = "anonymous";
  script.integrity = "sha384-nqzuCvwiHMyMT+oYuJ1HNjtuSqgk2j62UK90nVZd/7D4i5E8RvxttLsZq81tcpyC";
  script.onload = function () { startBridge(window.vkBridge); };
  script.onerror = function () {};
  document.head.appendChild(script);
})();
