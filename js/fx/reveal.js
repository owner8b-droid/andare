// Reveal estándar v2 (§3.3): opacity 0→1, y 40→0, scale .96→1, blur 8→0, 0.9 s, stagger 0.06.
// El contenido es visible por defecto: el estado inicial lo pone GSAP solo si el motion corre.
const { gsap, ScrollTrigger, SplitText } = window;

// Solo opacity (no visibility): lo que todavía no apareció sigue en el orden de tabulación,
// y si el foco entra al grupo, el reveal se completa al instante.
export async function initReveals(root = document, yieldFn = null) {
  // [data-reveal]       → anima sus hijos en cascada
  // [data-reveal=self]  → anima el elemento entero
  let i = 0;
  for (const el of root.querySelectorAll("[data-reveal]")) {
    const targets = el.dataset.reveal === "self" ? [el] : [...el.children].filter((c) => !c.hidden);
    if (!targets.length) continue;
    // sin transición CSS mientras GSAP maneja el transform (si no, los botones quedan a mitad de camino)
    gsap.set(targets, { transition: "none" });
    const tw = gsap.from(targets, {
      opacity: 0, y: 40, scale: 0.96, filter: "blur(8px)",
      duration: 0.9, ease: "andare", stagger: 0.06, clearProps: "filter,transition",
      scrollTrigger: { trigger: el, start: "top 86%", once: true },
    });
    el.addEventListener("focusin", () => { if (tw.progress() < 1) { tw.scrollTrigger?.kill(); tw.progress(1); } });
    if (yieldFn && ++i % 4 === 0) await yieldFn();
  }
}

// aria-label solo es válido en encabezados: en un <p> dejamos una copia para lectores de pantalla
// y ocultamos la versión partida.
function ariaFor(el) {
  if (/^H[1-6]$/.test(el.tagName)) return "auto";
  if (!el.previousElementSibling?.classList.contains("sr-copy")) {
    const copy = document.createElement("span");
    copy.className = "visually-hidden sr-copy";
    copy.textContent = el.textContent.trim();
    el.before(copy);
  }
  return "hidden";
}

// Reveal por líneas con máscara (def, títulos largos)
export function revealLines(el, { trigger = el, start = "top 80%", stagger = 0.08 } = {}) {
  if (!el) return;
  SplitText.create(el, {
    type: "lines", mask: "lines", autoSplit: true, aria: ariaFor(el),
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 105, duration: 0.9, ease: "andare", stagger,
        scrollTrigger: { trigger, start, once: true },
      });
    },
  });
}

// Reveal por letra (título de visita, cierre)
export function revealChars(el, { trigger = el, start = "top 82%", stagger = 0.035, ease = "andare", from = {} } = {}) {
  if (!el) return;
  SplitText.create(el, {
    type: "words,chars", mask: "words", autoSplit: true, aria: ariaFor(el),
    onSplit(self) {
      // las máscaras dejan aire para tildes y para ¡ ¿; una palabra nunca se corta
      self.masks.forEach((m) => { m.style.padding = ".22em .06em .24em"; m.style.margin = "-.22em -.06em -.24em"; });
      gsap.set(self.words, { whiteSpace: "nowrap" });
      return gsap.from(self.chars, {
        yPercent: 140, rotation: 6, duration: 0.8, ease, stagger,
        scrollTrigger: { trigger, start, once: true }, ...from,
      });
    },
  });
}
