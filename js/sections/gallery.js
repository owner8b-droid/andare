// Carrusel del menú (§4.5): scroll horizontal nativo con flechas y arrastre con el mouse.
// No hay pin: el scroll vertical siempre sigue con la página.
export function initGallery({ reduce = false } = {}) {
  const track = document.getElementById("menu-track");
  const nav = document.querySelector("[data-gallery-nav]");
  if (!track || !nav) return;
  const prev = nav.querySelector("[data-prev]");
  const next = nav.querySelector("[data-next]");
  const max = () => track.scrollWidth - track.clientWidth;
  const smooth = reduce ? "auto" : "smooth";
  nav.hidden = false;

  const sync = () => {
    prev.setAttribute("aria-disabled", String(track.scrollLeft <= 2));
    next.setAttribute("aria-disabled", String(track.scrollLeft >= max() - 2));
  };
  // avanza las tarjetas que entran completas
  const page = (dir) => {
    const [a, b] = track.children;
    const w = b.offsetLeft - a.offsetLeft;
    track.scrollBy({ left: dir * w * Math.max(1, Math.floor(track.clientWidth / w)), behavior: smooth });
  };
  prev.addEventListener("click", () => page(-1));
  next.addEventListener("click", () => page(1));
  track.addEventListener("scroll", sync, { passive: true });
  new ResizeObserver(sync).observe(track);
  sync();

  // ---- arrastre (solo mouse: en táctil el swipe ya es nativo) ----
  let x0 = 0, left0 = 0, lastX = 0, lastT = 0, v = 0, down = false, moved = false;
  track.addEventListener("pointerdown", (e) => {
    moved = false;
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("select") || max() < 2) return;
    down = true; x0 = lastX = e.clientX; lastT = e.timeStamp; left0 = track.scrollLeft; v = 0;
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    if (!moved) {
      if (Math.abs(e.clientX - x0) < 7) return;
      moved = true;
      track.classList.add("is-drag");
      getSelection()?.removeAllRanges();
    }
    track.scrollLeft = left0 - (e.clientX - x0);
    const dt = e.timeStamp - lastT;
    if (dt > 0) v = 0.7 * v + 0.3 * ((e.clientX - lastX) / dt);
    lastX = e.clientX; lastT = e.timeStamp;
  });
  const end = (e) => {
    if (!down) return;
    down = false;
    if (!moved) return;
    track.classList.remove("is-drag");
    if (e.timeStamp - lastT < 80 && Math.abs(v) > 0.2) track.scrollBy({ left: -v * 260, behavior: smooth });
  };
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
  track.addEventListener("dragstart", (e) => e.preventDefault());
  // soltar después de arrastrar no cuenta como clic en la tarjeta ni en "+ Agregar"
  track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
}
