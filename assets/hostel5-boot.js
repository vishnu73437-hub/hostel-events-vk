import qrcode from "./qrcode.mjs";

window.createHostel5QR = (value) => {
  const text = String(value || "").trim();
  if (!text) return "";
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createDataURL(5, 4);
};

function showUpdatePrompt(registration) {
  if (document.getElementById("eventhub-update-banner")) return;
  const banner = document.createElement("div");
  banner.id = "eventhub-update-banner";
  banner.setAttribute("role", "status");
  banner.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:12px;background:#10243e;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);font:14px/1.4 Arial,sans-serif;max-width:calc(100% - 28px)";
  const text = document.createElement("span");
  text.textContent = "A new EventHub version is available.";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Refresh";
  button.style.cssText = "border:0;border-radius:8px;padding:7px 12px;background:#8ee8ee;color:#10243e;font-weight:700;cursor:pointer";
  button.addEventListener("click", () => {
    try { registration?.waiting?.postMessage({ type: "SKIP_WAITING" }); } catch {}
    location.reload();
  });
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Dismiss update notice");
  close.style.cssText = "border:0;background:transparent;color:#fff;font-size:18px;cursor:pointer";
  close.addEventListener("click", () => banner.remove());
  banner.append(text, button, close);
  document.body.appendChild(banner);
}

if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost","127.0.0.1"].includes(location.hostname))) {
  const hadController = !!navigator.serviceWorker.controller;
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing || !hadController) return;
    refreshing = true;
    navigator.serviceWorker.getRegistration().then(registration => showUpdatePrompt(registration)).catch(() => showUpdatePrompt(null));
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js", { scope: "/", updateViaCache:"none" })
      .then((registration) => {
        const offer = () => { if (registration.waiting) showUpdatePrompt(registration); };
        offer();
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) showUpdatePrompt(registration);
          });
        });
        window.setInterval(() => registration.update().catch(() => {}), 30 * 60 * 1000);
      })
      .catch((error) => console.warn("EventHub offline support could not be enabled:", error?.message || "registration failed"));
  });
}
