// ANDARE: arranque. Lenis + GSAP, tema de la topbar e init de secciones.
import { CONFIG, HAY_IA } from "./data.js";
import { renderAll } from "./render.js";
import { initCart } from "./cart.js";
import { initSeo } from "./seo.js";
import { initHero } from "./sections/hero.js";
import { initSectionMotion } from "./sections/motion.js";
import { initBuild } from "./sections/build.js";
import { initGallery } from "./sections/gallery.js";
import { initWipe } from "./sections/plan.js";
import { initCursor } from "./fx/cursor.js";

const { gsap, ScrollTrigger, SplitText, CustomEase, Lenis } = window;
const root = document.documentElement;

export const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
export let lenis = null;

function initMotion() {
  if (!gsap || !ScrollTrigger) {
    console.warn("[andare] GSAP no cargó: el sitio queda estático.");
    return false;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  CustomEase.create("andare", ".2,.8,.2,1");
  gsap.defaults({ ease: "andare", duration: 0.9 });

  if (!reduce && Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    root.classList.add("lenis");
    // anclas internas con Lenis
    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      const target = id.length > 1 && document.getElementById(decodeURIComponent(id.slice(1)));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0 });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  }
  return true;
}

// §6.2: la topbar toma el tema de la sección que pasa por debajo
function initTopbarTheme(motion) {
  const sections = document.querySelectorAll("[data-theme]");
  const bar = document.querySelector(".topbar");
  const set = (t) => { if (bar && bar.dataset.tb !== t) bar.dataset.tb = t; };
  // valor por defecto primero: los triggers lo corrigen si se recarga a mitad de página
  set(sections[0]?.dataset.theme || "verde");
  if (motion) {
    sections.forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec, start: "top top+=38", end: "bottom top+=38",
        onToggle: (s) => s.isActive && set(sec.dataset.theme),
      });
    });
  } else {
    // respaldo sin GSAP: línea de 1px a 38px del borde superior
    let io;
    const watch = () => {
      io?.disconnect();
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => e.isIntersecting && set(e.target.dataset.theme));
      }, { rootMargin: `-38px 0px -${Math.max(0, innerHeight - 39)}px 0px` });
      sections.forEach((s) => io.observe(s));
    };
    watch();
    addEventListener("resize", watch, { passive: true });
  }
}

// Links y datos que salen de CONFIG
function bindConfig() {
  const wa = `https://wa.me/${CONFIG.whatsapp}`;
  document.querySelectorAll("[data-wa]").forEach((a) => {
    const text = a.dataset.wa;
    a.href = text ? `${wa}?text=${encodeURIComponent(text)}` : wa;
  });
  document.querySelectorAll("[data-config-href]").forEach((a) => {
    const url = CONFIG[a.dataset.configHref];
    if (url) a.href = url; else a.hidden = true;  // URL null → no se muestra
  });
  document.querySelectorAll("[data-config-text]").forEach((el) => {
    const v = CONFIG[el.dataset.configText];
    if (v) el.textContent = v;  // null → queda el texto por defecto
  });
  document.querySelectorAll("[data-ia-note]").forEach((el) => { el.hidden = !HAY_IA; });
}

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
const yieldTask = () => (window.scheduler?.yield ? window.scheduler.yield() : new Promise((r) => setTimeout(r, 0)));

async function deferMotion() {
  await nextFrame();
  initBuild();
  await yieldTask();
  await initSectionMotion();   // cede entre bloques y termina con ScrollTrigger.refresh()
  await yieldTask();
  initWipe();
  if (finePointer) initCursor();
  lazyPhysics();
}

// §6.10: Matter.js se carga solo cuando el cierre se acerca
function lazyPhysics() {
  const end = document.querySelector(".s-end");
  if (!end || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const s = document.createElement("script");
    s.src = "vendor/matter/matter.min.js";
    s.onload = () => import("./sections/end.js").then((m) => m.initPhysics({ coarse: matchMedia("(pointer: coarse)").matches }));
    document.head.append(s);
  }, { rootMargin: "600px" }).observe(end);
}

function init() {
  root.classList.remove("no-js");
  root.classList.add("js");
  if (finePointer) root.classList.add("has-cursor");
  renderAll();
  bindConfig();
  initSeo();
  const motion = initMotion();
  initTopbarTheme(motion);
  initCart({ lenis: () => lenis });
  initGallery({ reduce });
  // abrir o cerrar una categoría mueve todo lo de abajo: recalcular los triggers
  if (motion) document.querySelectorAll(".mp").forEach((d) => d.addEventListener("toggle", () => ScrollTrigger.refresh()));
  if (motion && !reduce) {
    root.classList.add("has-motion");
    initHero({ finePointer });   // lo único que se ve en el primer viewport: va ya
    deferMotion();               // el resto, después del primer frame y en tareas cortas
  }
  // Fases siguientes: secciones (hero, build, gallery, names, plan, end), carrito y fx.
  document.fonts?.ready.then(() => {
    // el texto en arco del sello se mide con la fuente de respaldo: volver a maquetarlo con Unbounded
    const tp = document.querySelector(".stamp textPath");
    if (tp) tp.textContent = tp.textContent;
    if (motion) ScrollTrigger.refresh();
  });
}

init();
