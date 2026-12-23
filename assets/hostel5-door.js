(() => {
  "use strict";
  const RECENT_KEY = "eventhub-recent-scans-v1";
  const MAX_RECENT = 20;
  function readRecent() {
    try {
      const value = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      return Array.isArray(value) ? value.slice(0, MAX_RECENT) : [];
    } catch { return []; }
  }
  function writeRecent(list) {
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT))); } catch {}
  }
  function recentScans() { return readRecent(); }
  function addRecentScan(entry) {
    const item = {
      id: String(entry?.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()))),
      ok: !!entry?.ok,
      pending: !!entry?.pending,
      passCode: String(entry?.passCode || ""),
      label: String(entry?.label || ""),
      eventId: entry?.eventId || null,
      checkpoint: String(entry?.checkpoint || ""),
      at: String(entry?.at || new Date().toISOString())
    };
    const list = [item, ...readRecent().filter(row => row.id !== item.id)].slice(0, MAX_RECENT);
    writeRecent(list);
    return item;
  }
  let wakeLock = null;
  async function requestWakeLock() {
    if (!navigator.wakeLock?.request) return false;
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
      return true;
    } catch { return false; }
  }
  async function releaseWakeLock() {
    if (!wakeLock) return;
    try { await wakeLock.release(); } catch {}
    wakeLock = null;
  }
  function printTable(title, headers, rows) {
    const win = window.open("", "_blank");
    if (!win) return false;
    const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    win.document.write("<!doctype html><html><head><meta charset='utf-8'><title>" + esc(title) + "</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#14243a}h1{font-size:20px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #b8c4d2;padding:7px;text-align:left;vertical-align:top}th{background:#eef3f8}@media print{button{display:none}}</style></head><body><h1>" + esc(title) + "</h1><p>Printed " + esc(new Date().toLocaleString()) + "</p><table><thead><tr>" + headers.map(h => "<th>" + esc(h) + "</th>").join("") + "</tr></thead><tbody>" + rows.map(row => "<tr>" + row.map(cell => "<td>" + esc(cell) + "</td>").join("") + "</tr>").join("") + "</tbody></table><p><button onclick='window.print()'>Print / Save PDF</button></p></body></html>");
    win.document.close();
    win.addEventListener("load", () => win.print());
    return true;
  }
  window.Hostel5Door = { recentScans, addRecentScan, requestWakeLock, releaseWakeLock, printTable };
})();
