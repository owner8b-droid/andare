// Cursor (§4.11): solo con puntero fino. Un punto que sigue al mouse y crece a "+ AGREGAR" sobre
// las tarjetas del menú; un clic en la tarjeta agrega el plato (el <button> real sigue ahí).
import { cart } from "../cart.js";

const { gsap } = window;

export function initCursor() {
  const root = document.documentElement;
  const dot = document.createElement("div");
  dot.className = "cursor";
  dot.setAttribute("aria-hidden", "true");
  dot.innerHTML = `<span class="cursor__label"><svg class="ico" aria-hidden="true"><use href="assets/svg/iconos.svg#i-mas"/></svg>Agregar</span>`;
  document.body.append(dot);

  const x = gsap.quickTo(dot, "x", { duration: 0.35, ease: "power3.out" });
  const y = gsap.quickTo(dot, "y", { duration: 0.35, ease: "power3.out" });
  let shown = false;

  const CARD = ".card:not(.card--end) .card__in, .polaroid article";
  const HOT = "a, button, summary, label, input, select, textarea, [role='button']";

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (!shown) { shown = true; gsap.set(dot, { x: e.clientX, y: e.clientY }); dot.classList.add("is-on"); }
    x(e.clientX); y(e.clientY);
  }, { passive: true });
  document.addEventListener("pointerleave", () => dot.classList.remove("is-on"));
  document.addEventListener("pointerenter", () => shown && dot.classList.add("is-on"));

  document.addEventListener("pointerover", (e) => {
    const t = e.target;
    const card = t.closest?.(CARD);
    const inDialog = t.closest?.("dialog");
    dot.classList.toggle("is-card", !!card && !t.closest(HOT));
    dot.classList.toggle("is-hot", !!t.closest?.(HOT));
    dot.classList.toggle("is-hidden", !!inDialog || !!t.closest?.(".end__pile.is-physics"));
    // contraste según el fondo de la sección
    const theme = t.closest?.("[data-theme]")?.dataset.theme;
    dot.dataset.on = theme === "verde" ? "dark" : "light";
  });

  // clic en cualquier parte de la tarjeta = su botón "+ Agregar"
  // (no cuenta si fue una selección de texto, un arrastre o un doble clic)
  let down = null;
  document.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; }, { passive: true });
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.detail > 1) return;
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    if (!getSelection().isCollapsed) return;
    const card = e.target.closest(CARD);
    if (!card || e.target.closest(HOT)) return;
    const btn = card.querySelector("[data-add]");
    if (!btn) return;
    btn.click();
    lastAdd = { card, id: btn.dataset.add, t: performance.now() };
  });
  // el primer clic de un doble clic (para seleccionar una palabra) ya agregó: se deshace
  let lastAdd = null;
  document.addEventListener("dblclick", (e) => {
    const card = e.target.closest(CARD);
    if (lastAdd && card === lastAdd.card && performance.now() - lastAdd.t < 600) cart.add(lastAdd.id, -1);
    lastAdd = null;
  });

  root.classList.add("has-cursor-fx");
}
