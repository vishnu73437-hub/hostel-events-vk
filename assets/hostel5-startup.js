(() => {
  const scene = document.getElementById("startup-scene");
  if (!scene) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  let alreadyShown = false;
  try { alreadyShown = sessionStorage.getItem("eventhub-startup-seen") === "1"; } catch {}
  const finish = () => {
    if (!scene.isConnected) return;
    scene.classList.add("is-leaving");
    window.setTimeout(() => scene.remove(), 700);
  };
  if (alreadyShown || reduced) { finish(); return; }
  try { sessionStorage.setItem("eventhub-startup-seen", "1"); } catch {}
  const image = new Image();
  image.src = "/assets/hostel5-building.webp";
  const started = performance.now();
  const minimum = 1500;
  const maxDuration = 2600;
  let completed = false;
  const reveal = () => {
    if (completed) return;
    completed = true;
    const wait = Math.max(0, minimum - (performance.now() - started));
    window.setTimeout(finish, wait);
  };
  if (typeof image.decode === "function") {
    image.decode().then(reveal).catch(reveal);
  } else {
    image.onload = reveal;
    image.onerror = reveal;
  }
  window.setTimeout(finish, maxDuration);
})();
