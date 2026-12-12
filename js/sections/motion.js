// Motion base de las secciones (Fase 3): marquees, def, nombres, pedidos, visita y cierre.
import { marquee } from "../fx/marquee.js";
import { initReveals, revealLines, revealChars } from "../fx/reveal.js";
import { arc } from "../fx/arc-text.js";

const { gsap } = window;

// Cede el hilo entre bloques para no armar una tarea larga al cargar.
const y = () => (window.scheduler?.yield ? window.scheduler.yield() : new Promise((r) => setTimeout(r, 0)));

export async function initSectionMotion() {
  // ---- marquees (§4.2, §4.6, §4.9) ----
  const [lima, crema] = document.querySelectorAll(".s-marquee [data-band]");
  marquee(lima, { dir: -1, speed: 70 });
  marquee(crema, { dir: 1, speed: 55 });
  marquee(document.querySelector(".s-visit [data-band]"), { dir: -1, speed: 45 });

  // Muro de nombres → dos filas en marquee, direcciones opuestas
  const rows = document.querySelector(".names__rows");
  if (rows) {
    // nombres en arco (§6.8): ∩ en la primera fila, ∪ en la segunda
    rows.querySelectorAll(".names__row").forEach((row, r) =>
      row.querySelectorAll(".name").forEach((n) => arc(n, r ? -0.3 : 0.3, { rotate: 9, aria: "none" })));
    rows.classList.add("is-marquee");
    rows.querySelectorAll(".names__track").forEach((t, i) => marquee(t, { dir: i ? 1 : -1, speed: 50 }));
  }

  // títulos de las tarjetas con un arco sutil, por línea
  document.querySelectorAll(".card__name").forEach((n) => arc(n, 0.12, { rotate: 5, perLine: true }));

  await y();
  // ---- reveals por grupo ----
  await initReveals(document, y);
  await y();

  // ---- def (§4.3): texto por líneas y fotos con scrub ----
  const def = document.querySelector(".s-def");
  if (def) {
    const card = def.querySelector(".def__card");
    revealChars(def.querySelector(".def__word"), { trigger: card, start: "top 78%", stagger: 0.05 });
    revealLines(def.querySelector(".def__body"), { trigger: card, start: "top 70%" });
    gsap.from(def.querySelectorAll(".def__pron, .def__syn, .def__sig"), {
      autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.12, delay: 0.35,
      scrollTrigger: { trigger: card, start: "top 70%", once: true },
    });
    const st = { trigger: def, start: "top bottom", end: "bottom top", scrub: 0.8 };
    gsap.fromTo(def.querySelector(".def__photo--a"), { y: 90, rotation: -8 }, { y: -90, rotation: -3, ease: "none", scrollTrigger: st });
    gsap.fromTo(def.querySelector(".def__photo--b"), { y: 160, rotation: 9 }, { y: -70, rotation: 4, ease: "none", scrollTrigger: st });
    gsap.fromTo(card, { rotation: -2.4 }, { rotation: 0, ease: "none", scrollTrigger: { ...st, end: "center center" } });
  }

  await y();
  // ---- títulos grandes por letra ----
  revealChars(document.querySelector(".visit__title"));
  revealChars(document.querySelector(".pedidos__title"), { stagger: 0.04 });
  revealChars(document.querySelector(".end__big"), { stagger: 0.05, ease: "back.out(1.7)", start: "top 88%" });
  revealChars(document.querySelector(".names__big"), { stagger: 0.03 });

  await y();
  // ---- pedidos (§4.8): disco ±6° con scrub y capas en parallax ----
  const ped = document.querySelector(".s-pedidos");
  if (ped) {
    const st = { trigger: ped, start: "top bottom", end: "bottom top", scrub: 0.8 };
    gsap.fromTo(ped.querySelector(".disc"), { rotation: -6 }, { rotation: 6, ease: "none", scrollTrigger: st });
    gsap.fromTo(ped.querySelector(".disc__bowl"), { yPercent: 14 }, { yPercent: -10, ease: "none", scrollTrigger: st });
    gsap.fromTo(ped.querySelector(".disc__vaso"), { yPercent: -10, rotation: -14 }, { yPercent: 12, rotation: -4, ease: "none", scrollTrigger: st });
    gsap.fromTo(ped.querySelector(".disc__ing"), { yPercent: 40, rotation: 0 }, { yPercent: -60, rotation: 40, ease: "none", scrollTrigger: st });
  }

  // ---- plan: script con entrada propia ----
  const script = document.querySelector(".plan__script");
  if (script) gsap.from(script, { autoAlpha: 0, x: -40, rotation: -6, duration: 1.1, scrollTrigger: { trigger: script, start: "top 85%", once: true } });

  // ---- cierre: pila de ingredientes que cae (la física llega en la Fase 5) ----
  const pile = document.querySelectorAll(".end__pile img");
  if (pile.length) {
    gsap.set(pile, { xPercent: -50, x: 0 });
    gsap.from(pile, {
      yPercent: -260, autoAlpha: 0, duration: 1, ease: "bounce.out", stagger: { each: 0.07, from: "random" },
      scrollTrigger: { trigger: ".end__pile", start: "top 92%", once: true },
    });
  }
  await y();
  window.ScrollTrigger.refresh();
}
