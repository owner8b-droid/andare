// Marquees con velocidad atada al scroll (§4.2): cada pista corre en su dirección, se acelera con
// la velocidad del scroll y se invierte al subir. Solo corre mientras está en pantalla.
const { gsap, ScrollTrigger } = window;

let velocity = 0;   // px/s suavizado
let idle = 0;       // ms sin scroll: las pistas se detienen solas (WCAG 2.2.2)
const root = document.documentElement;
let scrollDir = 1;  // 1 bajando, −1 subiendo
const tracks = new Set();
let tickerOn = false;

function ensureTicker() {
  if (tickerOn) return;
  tickerOn = true;
  // velocidad del documento, suavizada
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate(self) {
      const v = self.getVelocity();
      velocity = v;
      if (Math.abs(v) > 5) scrollDir = v > 0 ? 1 : -1;
    },
  });
  gsap.ticker.add((time, dt) => {
    velocity *= 0.92; // decae cuando el scroll se detiene
    idle = Math.abs(velocity) > 5 ? 0 : idle + dt;
    // deriva base que se apaga entre 2,5 s y 4 s sin scroll; el scroll la reactiva y la acelera
    const drift = idle < 2500 ? 1 : Math.max(0, 1 - (idle - 2500) / 1500);
    root.classList.toggle("is-still", drift === 0);
    if (drift === 0 && Math.abs(velocity) <= 5) return;
    const boost = drift + Math.min(Math.abs(velocity) / 300, 6);
    for (const t of tracks) {
      if (!t.active) continue;
      t.x += (t.speed * t.dir * scrollDir * boost * dt) / 1000;
      t.set(t.wrap(t.x));
    }
  });
}

/**
 * @param {HTMLElement} track  contenedor flex con los ítems (una sola copia en el HTML)
 * @param {object} o  dir: 1 a la derecha, −1 a la izquierda · speed: px/s
 */
export function marquee(track, { dir = -1, speed = 60 } = {}) {
  if (!track || track.dataset.marquee) return;
  track.dataset.marquee = "1";
  const box = track.parentElement;
  const original = [...track.children];
  // duplicar hasta cubrir 2× el ancho visible (para que el wrap no deje huecos)
  const fill = () => {
    track.querySelectorAll("[data-clone]").forEach((c) => c.remove());
    const one = track.scrollWidth;
    const need = Math.max(1, Math.ceil(box.offsetWidth / Math.max(one, 1)));  // ancho total ≥ unidad + caja
    for (let i = 0; i < need; i++) {
      original.forEach((n) => {
        const c = n.cloneNode(true);
        c.setAttribute("data-clone", "");
        c.setAttribute("aria-hidden", "true");
        track.append(c);
      });
    }
    return one;
  };
  let unit = fill();
  const t = {
    dir, speed, x: 0, active: false,
    set: gsap.quickSetter(track, "x", "px"),
    wrap: gsap.utils.wrap(-unit, 0),
  };
  new IntersectionObserver(([e]) => { t.active = e.isIntersecting; }, { rootMargin: "100px" }).observe(box);
  // En cada refresh: medir sin tocar el DOM y rellenar solo si hacen falta más copias
  ScrollTrigger.addEventListener("refreshInit", () => {
    const first = track.children[original.length];
    const one = first ? first.offsetLeft - original[0].offsetLeft : 0;
    const copies = track.children.length / original.length - 1;
    if (one > 0 && copies >= Math.ceil(box.offsetWidth / one)) {
      if (one !== unit) { unit = one; t.wrap = gsap.utils.wrap(-unit, 0); }
      return;
    }
    unit = fill(); t.wrap = gsap.utils.wrap(-unit, 0);
  });
  tracks.add(t);
  ensureTicker();
  return t;
}
