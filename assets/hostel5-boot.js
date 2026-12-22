import qrcode from "./qrcode.mjs";

window.createHostel5QR = (value) => {
  const qr = qrcode(0, "M");
  qr.addData(String(value));
  qr.make();
  return qr.createDataURL(5, 4);
};

if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost","127.0.0.1"].includes(location.hostname))) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js", { scope: "/", updateViaCache:"none" })
      .catch((error) => console.warn("EventHub offline support could not be enabled:", error?.message || "registration failed"));
  });
}
