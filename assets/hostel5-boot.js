// Keep QR generation off the initial page-load critical path. The QR library
// is needed only on ticket/pass screens and is imported on first use.
let qrcodeFactory = null;
let qrcodePromise = null;
function loadQrCodeLibrary() {
  if (!qrcodePromise) {
    qrcodePromise = import("./qrcode.mjs").then((module) => {
      qrcodeFactory = module.default;
      return qrcodeFactory;
    }).catch((error) => {
      qrcodePromise = null;
      throw error;
    });
  }
  return qrcodePromise;
}
function makeHostel5QR(value) {
  const text = String(value || "").trim();
  if (!text || !qrcodeFactory) return "";
  const qr = qrcodeFactory(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createDataURL(5, 4);
}
window.createHostel5QR = (value) => {
  if (!qrcodeFactory) {
    loadQrCodeLibrary().then(() => {
      // A pass screen may have rendered its placeholder while the library loaded.
      if (location.hash.includes("/passes") || location.hash.includes("/tickets")) {
        window.render?.();
      }
    }).catch(() => {});
    return "";
  }
  return makeHostel5QR(value);
};
window.createHostel5QRReady = async (value) => {
  await loadQrCodeLibrary();
  return makeHostel5QR(value);
};

const UPDATE_COPY = {
  en: {
    text: "A new EventHub version is available.",
    action: "Refresh",
    close: "Dismiss update notice"
  },
  ru: {
    text: "Доступна новая версия EventHub.",
    action: "Обновить",
    close: "Скрыть уведомление"
  }
};
const BANNER_ID = "eventhub-update-banner";
const UPDATE_CHECK_INTERVAL = 30 * 60 * 1000;
const UPDATE_CHECK_MIN_GAP = 15 * 1000;
const RELOAD_FALLBACK_MS = 3000;

function currentLanguage() {
  let stored = null;
  try { stored = localStorage.getItem("hostel5-lang"); } catch {}
  const code = String(stored || document.documentElement.lang || "en").toLowerCase();
  return code.startsWith("ru") ? "ru" : "en";
}

function updateCopy() {
  return UPDATE_COPY[currentLanguage()] || UPDATE_COPY.en;
}

// Door check-in must not be interrupted by a reload. Hold the update banner
// while the scanner or door mode is on screen.
function doorScanningActive() {
  try { return !!document.querySelector(".scanner-layout"); } catch { return false; }
}

let pendingRegistration = null;
let updateDismissed = false;
let refreshing = false;
let watchTimer = null;
let lastCheckAt = 0;

function applyBannerLanguage(banner) {
  const copy = updateCopy();
  const lang = currentLanguage() === "ru" ? "ru" : "en";
  banner.setAttribute("lang", lang);
  const text = banner.querySelector("[data-update-text]");
  if (text) text.textContent = copy.text;
  const button = banner.querySelector("[data-update-action]");
  if (button) button.textContent = copy.action;
  const close = banner.querySelector("[data-update-close]");
  if (close) close.setAttribute("aria-label", copy.close);
}

async function reloadWhenWorkerActive(registration) {
  if (refreshing) return;
  refreshing = true;
  const worker = registration?.waiting || registration?.installing || null;
  const controller = navigator.serviceWorker?.controller || null;
  if (!worker || !controller) {
    location.reload();
    return;
  }
  let reloaded = false;
  const reload = () => {
    if (reloaded) return;
    reloaded = true;
    location.reload();
  };
  // Wait for the new worker to take control before reloading, so the page
  // does not reload onto the old cache.
  navigator.serviceWorker.addEventListener("controllerchange", reload, { once: true });
  try {
    worker.postMessage({ type: "SKIP_WAITING" });
  } catch {
    reload();
    return;
  }
  window.setTimeout(reload, RELOAD_FALLBACK_MS);
}

function removeUpdateBanner() {
  const existing = document.getElementById(BANNER_ID);
  if (existing) existing.remove();
}

function stopWatch() {
  if (watchTimer === null) return;
  window.clearInterval(watchTimer);
  watchTimer = null;
}

function syncUpdateBanner() {
  if (!pendingRegistration || refreshing) {
    removeUpdateBanner();
    stopWatch();
    return;
  }
  const existing = document.getElementById(BANNER_ID);
  if (doorScanningActive()) {
    if (existing) existing.remove();
    return;
  }
  if (updateDismissed) {
    removeUpdateBanner();
    return;
  }
  if (existing) {
    applyBannerLanguage(existing);
    return;
  }
  if (!document.body) return;
  const banner = document.createElement("div");
  banner.id = BANNER_ID;
  banner.setAttribute("role", "status");
  banner.setAttribute("aria-live", "polite");
  banner.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:10px 14px;border-radius:12px;background:#10243e;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);font:14px/1.4 Arial,sans-serif;max-width:calc(100% - 28px)";
  const text = document.createElement("span");
  text.setAttribute("data-update-text", "");
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("data-update-action", "");
  button.style.cssText = "border:0;border-radius:8px;padding:7px 12px;background:#8ee8ee;color:#10243e;font-weight:700;cursor:pointer";
  button.addEventListener("click", () => {
    reloadWhenWorkerActive(pendingRegistration);
  });
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("data-update-close", "");
  close.textContent = "×";
  close.style.cssText = "border:0;background:transparent;color:#fff;font-size:18px;cursor:pointer";
  close.addEventListener("click", () => {
    updateDismissed = true;
    removeUpdateBanner();
    stopWatch();
  });
  applyBannerLanguage(banner);
  banner.append(text, button, close);
  document.body.appendChild(banner);
}

function watchUpdateBanner() {
  if (watchTimer !== null) return;
  watchTimer = window.setInterval(syncUpdateBanner, 1000);
}

function offerUpdate(registration) {
  if (!registration || refreshing) return;
  pendingRegistration = registration;
  syncUpdateBanner();
  watchUpdateBanner();
}

function checkForUpdate(registration, force) {
  if (!registration || refreshing) return;
  const now = Date.now();
  if (!force && now - lastCheckAt < UPDATE_CHECK_MIN_GAP) return;
  lastCheckAt = now;
  registration.update().catch(() => {});
}

if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost","127.0.0.1"].includes(location.hostname))) {
  const hadController = !!navigator.serviceWorker.controller;
  let registrationRef = null;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing || !hadController) return;
    updateDismissed = false;
    const found = registrationRef || navigator.serviceWorker.getRegistration();
    Promise.resolve(found)
      .then(registration => offerUpdate(registration))
      .catch(() => {});
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !registrationRef) return;
    checkForUpdate(registrationRef, false);
    syncUpdateBanner();
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted || !registrationRef) return;
    checkForUpdate(registrationRef, true);
    syncUpdateBanner();
  });
  window.addEventListener("online", () => {
    if (!registrationRef) return;
    checkForUpdate(registrationRef, false);
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js", { scope: "/", updateViaCache:"none" })
      .then((registration) => {
        registrationRef = registration;
        const offer = () => { if (registration.waiting) offerUpdate(registration); };
        offer();
        registration.addEventListener("updatefound", () => {
          updateDismissed = false;
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) offerUpdate(registration);
          });
        });
        window.setInterval(() => checkForUpdate(registration, false), UPDATE_CHECK_INTERVAL);
      })
      .catch((error) => console.warn("EventHub offline support could not be enabled:", error?.message || "registration failed"));
  });
}
