// Hero (§4.1): intro, parallax con el mouse (capas 0.2 · 0.5 · 1×) y dispersión con scrub al salir.
const { gsap } = window;

export function initHero({ finePointer }) {
  const hero = document.querySelector(".s-hero");
  if (!hero) return;
  const word = hero.querySelector(".hero__word");
  const letters = hero.querySelectorAll(".hero__letters > span");
  const bowl = hero.querySelector(".hero__bowl");
  const back = hero.querySelector(".hero__layer--back");
  const front = hero.querySelector(".hero__layer--front");
  const ings = hero.querySelectorAll(".ing");
  const stamp = hero.querySelector(".hero__stamp");
  const foot = hero.querySelectorAll(".hero__nav, .hero__foot > *");

  const mm = gsap.matchMedia();
  mm.add({ desktop: "(min-width: 761px)", mobile: "(max-width: 760px)" }, (ctx) => {
    const { desktop } = ctx.conditions;
    // El bowl de escritorio se centra con xPercent/yPercent (GSAP es dueño del transform)
    gsap.set(bowl, desktop ? { xPercent: -50, yPercent: -4, x: 0, y: 0 } : { xPercent: 0, yPercent: 0, x: 0, y: 0 });

    // ---- intro ----
    // Los "from" usan opacity explícita: el CSS .intro ya los dejó en 0 antes de pintar.
    const restY = desktop ? -4 : 0;
    const intro = gsap.timeline({ defaults: { ease: "andare" } });
    intro
      .fromTo(letters, { yPercent: 70, opacity: 0, filter: "blur(10px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 1, stagger: 0.06, clearProps: "filter" })
      .fromTo(bowl, { yPercent: restY - (desktop ? 18 : 14), scale: 0.9 }, { yPercent: restY, scale: 1, duration: 1.1, ease: "back.out(1.4)" }, 0.15)
      .fromTo(ings, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.6)", stagger: { each: 0.05, from: "random" } }, 0.5)
      .fromTo(stamp, { scale: 0.6, opacity: 0, rotation: -40 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.9, ease: "back.out(1.6)" }, 0.7)
      .fromTo(foot, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06 }, 0.55);
    document.documentElement.classList.remove("intro");

    // ---- salida con scrub ----
    const out = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero, start: "top top", end: "bottom top", scrub: 0.6,
        // si el usuario scrollea durante el intro, el intro termina y el scrub toma el control
        onUpdate: (self) => { if (self.progress > 0 && intro.progress() < 1) intro.progress(1); },
      },
    });
    const box = hero.getBoundingClientRect();
    const cx = box.width / 2;
    ings.forEach((el) => {
      const r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - cx;
      const s = dx >= 0 ? 1 : -1;
      out.to(el, { xPercent: s * gsap.utils.random(90, 180), yPercent: gsap.utils.random(-160, -60), rotation: `+=${s * gsap.utils.random(40, 120)}` }, 0);
    });
    out.fromTo(word, { yPercent: 0, scale: 1 }, { yPercent: -18, scale: 0.9, transformOrigin: "50% 50%", immediateRender: false }, 0)
      .fromTo(bowl, { yPercent: restY }, { yPercent: desktop ? 22 : 18, immediateRender: false }, 0)
      .fromTo(stamp, { yPercent: 0, rotation: 0 }, { yPercent: -60, rotation: 90, immediateRender: false }, 0);

    return () => { gsap.set([bowl, word, ...ings, stamp, ...letters], { clearProps: "all" }); };
  });

  // ---- parallax con el mouse (solo puntero fino) ----
  if (finePointer) {
    const layers = [
      { el: back, k: 0.2 },
      { el: bowl, k: 0.5 },
      { el: front, k: 1 },
    ].map(({ el, k }) => ({
      k,
      x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
      y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
    }));
    const AMP = 36;
    let raf = 0;
    hero.addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach((l) => { l.x(-nx * AMP * l.k * 2); l.y(-ny * AMP * l.k * 2); });
      });
    });
    hero.addEventListener("pointerleave", () => layers.forEach((l) => { l.x(0); l.y(0); }));
  }
}
