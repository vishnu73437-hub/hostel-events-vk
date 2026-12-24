(function () {
  "use strict";
  var bridge = window.vkBridge;
  var params = new URLSearchParams(window.location.search);
  var launchParams = "";
  var embedded = false;
  try {
    launchParams = window.location.search.replace(/^\\?/, "");
    embedded = window.self !== window.top;
    if (bridge && typeof bridge.isEmbedded === "function") embedded = embedded || bridge.isEmbedded();
  } catch (_) {}
  var appId = params.get("vk_app_id") || "";
  var hasLaunchEnvelope = !!(appId && params.get("vk_user_id") && params.get("sign"));
  var isVkContext = embedded && (document.documentElement.getAttribute("data-eventhub-embedded") === "vk" ||
    (bridge && typeof bridge.isEmbedded === "function" && bridge.isEmbedded()));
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
      if (!bridge || typeof bridge.send !== "function") return Promise.reject(new Error("VK Bridge is unavailable."));
      return bridge.send(method, payload || {});
    }
  };
  window.EventHubVK = api;
  if (!isVkContext || !bridge || typeof bridge.send !== "function") return;
  document.documentElement.dataset.eventhubPlatform = "vk";
  document.documentElement.classList.add("eventhub-vk-embedded");
  try {
    bridge.subscribe(function (event) {
      var detail = event && event.detail || {};
      if (detail.type === "VKWebAppUpdateConfig") setTheme(detail.data || {});
      if (detail.type === "VKWebAppHistoryBack") goBack();
      if (detail.type === "VKWebAppViewHide") document.documentElement.dataset.vkView = "hidden";
      if (detail.type === "VKWebAppViewRestore") document.documentElement.dataset.vkView = "visible";
    });
  } catch (_) {}
  try {
    var init = bridge.send("VKWebAppInit");
    if (init && typeof init.then === "function") init.then(function () { api.isInitialized = true; }).catch(function () {});
  } catch (_) {}
  try {
    var config = bridge.send("VKWebAppGetConfig");
    if (config && typeof config.then === "function") config.then(setTheme).catch(function () {});
  } catch (_) {}
})();
