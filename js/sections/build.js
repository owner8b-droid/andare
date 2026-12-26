// Bowl que se arma junto al carrusel (§4.4, versión compacta). Lo avanza el scroll de la página, sin pin:
// el scroll decide cuántas capas hay y cada capa cae con su propia duración, así nunca queda a medio caer.
const { gsap, ScrollTrigger } = window;

export function initBuild() {
  const box = document.querySelector("[data-build]");
  if (!box) return;
  const scene = box.querySelector(".build__scene");
  const layers = gsap.utils.toArray(box.querySelectorAll(".build__layer"));
  const steps = gsap.utils.toArray(box.querySelectorAll(".build__step"));
  const fill = box.querySelector(".build__fill");
  const N = layers.length;
  const rot = [-14, 11, -8, 15, -10];
  box.classList.add("is-live");

  const drops = layers.map((l, i) => gsap.fromTo(l,
    { yPercent: -45, scale: 1.18, rotation: rot[i % rot.length], autoAlpha: 0 },
    { yPercent: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.7, ease: "back.out(1.6)", paused: true }));

  let n = -1;
  const show = (k) => {
    if (k === n) return;
    n = k;
    drops.forEach((d, i) => (i < k ? d.timeScale(1).play() : d.timeScale(1.8).reverse()));
    steps.forEach((s, i) => s.classList.toggle("is-active", i === Math.max(0, k - 1)));
    fill.style.transform = `scaleX(${k / N})`;
  };
  // Completo cuando el bowl llega al 42 % de la pantalla: quien salta directo a #menu ya lo ve armado
  const update = (self) => show(Math.min(N, Math.ceil(self.progress * N)));
  ScrollTrigger.create({ trigger: scene, start: "top 92%", end: "top 42%", onUpdate: update, onRefresh: update });
}
