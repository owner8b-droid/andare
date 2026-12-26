// Bowl que se arma al lado del carrusel (§4.4, versión compacta). Lo maneja la persona, no el scroll:
// arranca completo con una invitación; tocarlo lo vacía y cada toque (o las flechas) suma o quita un ingrediente.
const { gsap } = window;

export function initBuild() {
  const box = document.querySelector("[data-build]");
  if (!box) return;
  const $ = (s) => box.querySelector(s);
  const layers = gsap.utils.toArray(box.querySelectorAll(".build__layer"));
  const steps = [...box.querySelectorAll(".build__step")];
  const [scene, fill, start, prev, next, status] =
    [".build__scene", ".build__fill", "[data-build-start]", "[data-build-prev]", "[data-build-next]", "[data-build-status]"].map($);
  const N = layers.length;
  const rot = [-14, 11, -8, 15, -10];

  const drops = layers.map((l, i) => gsap.fromTo(l,
    { yPercent: -45, scale: 1.18, rotation: rot[i % rot.length], autoAlpha: 0 },
    { yPercent: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.7, ease: "back.out(1.6)", paused: true }).progress(1));
  box.classList.add("is-live", "is-idle");

  let n = 0;            // 0 = invitación (bowl completo); 1…N = paso visible
  let first = null;     // caída de la base cuando se empieza de nuevo
  const go = (k) => {
    const deCero = k === 1 && (n === 0 || n === N);
    n = k;
    first?.kill();
    drops.forEach((d, i) => (i < k && !deCero ? d.timeScale(1).play() : d.timeScale(2).reverse()));
    if (deCero) first = gsap.delayedCall(0.4, () => drops[0].timeScale(1).play());
    box.classList.remove("is-idle");
    steps.forEach((s, i) => s.classList.toggle("is-active", i === k - 1));
    fill.style.transform = `scaleX(${k / N})`;
    prev.setAttribute("aria-disabled", String(k === 1));
    next.setAttribute("aria-label", k === N ? "Ver otra vez desde el paso 1" : "Paso siguiente");
    status.textContent = `Paso ${k} de ${N}: ${steps[k - 1].querySelector(".build__name").textContent}. ${steps[k - 1].querySelector(".build__desc").textContent}`;
  };
  const avanzar = () => go(n >= N ? 1 : n + 1);

  scene.addEventListener("click", avanzar);
  next.addEventListener("click", avanzar);
  prev.addEventListener("click", () => n > 1 && go(n - 1));
  start.addEventListener("click", () => { go(1); next.focus({ preventScroll: true }); });
}
