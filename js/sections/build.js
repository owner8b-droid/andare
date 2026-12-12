// Build con pin (§4.4, §6.6): cada paso suelta su capa cenital sobre el bowl; al final el bowl
// sale a la izquierda y entra el vasito de avena. Escritorio +350 %, móvil +220 %.
const { gsap, ScrollTrigger } = window;

export function initBuild({ lenis }) {
  const sec = document.querySelector(".s-build");
  if (!sec) return;
  const pin = sec.querySelector(".s-build__pin");
  const bowlPanel = sec.querySelector(".build__panel--bowl");
  const avenaPanel = sec.querySelector(".build__panel--avena");
  const bowl = sec.querySelector(".build__bowl");
  const layers = gsap.utils.toArray(sec.querySelectorAll(".build__layer"));
  const steps = gsap.utils.toArray(sec.querySelectorAll(".build__step"));
  const fill = sec.querySelector(".build__fill");
  const ctas = sec.querySelector(".build__ctas");

  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    steps.forEach((s, k) => {
      s.classList.toggle("is-active", k === i);
      if (k === i) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current");
    });
  };

  const mm = gsap.matchMedia();
  mm.add({ desktop: "(min-width: 761px)", mobile: "(max-width: 760px)" }, (ctx) => {
    const { desktop } = ctx.conditions;
    sec.classList.add("is-pinned");
    // las capas parten arriba y fuera de cuadro; la rotación inicial es fija por capa (sin saltos al hacer refresh)
    const rot = [-14, 11, -8, 15, -10];

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      // paso activo según el tiempo de la línea (sigue al scrub y funciona igual al subir)
      onUpdate: () => {
        const t = tl.time();
        let i = 0;
        for (let k = 0; k < layers.length; k++) if (t >= tl.labels[`s${k}`] + 0.45) i = k;
        setActive(i);
        sec.classList.toggle("is-done", t >= tl.labels.s4 + 0.6);
      },
      scrollTrigger: {
        trigger: pin, pin: true, start: "top top", end: desktop ? "+=350%" : "+=220%",
        scrub: 0.6, refreshPriority: 10, anticipatePin: 1,
        pinType: desktop ? "transform" : "fixed",  // transform evita el layout shift; en táctil nativo, fixed no tiembla
        onToggle: (self) => sec.classList.toggle("is-live", self.isActive),
      },
    });

    layers.forEach((layer, i) => {
      tl.addLabel(`s${i}`, i * 1.15);
      tl.fromTo(layer,
        { yPercent: -160, scale: 1.3, rotation: rot[i % rot.length], autoAlpha: 0 },
        { yPercent: 0, scale: 1, rotation: 0, autoAlpha: 1, ease: "back.out(1.6)", duration: 1 }, `s${i}`)
        // el bowl acusa el golpe
        .fromTo(bowl, { scale: 1 }, { scale: 0.975, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut", immediateRender: false }, `s${i}+=0.85`)
        .to(fill, { scaleX: (i + 1) / layers.length, duration: 1 }, `s${i}`);
    });
    tl.addLabel("slide", "+=1")
      .to(bowlPanel, { xPercent: -110, duration: 1.2, ease: "power2.inOut" }, "slide")
      .fromTo(avenaPanel, { xPercent: 110 }, { xPercent: 0, duration: 1.2, ease: "power2.inOut" }, "slide")
      .to({}, { duration: 0.35 }); // respiro final antes de soltar el pin
    gsap.set(fill, { scaleX: 0 });
    setActive(0);

    // Teclado: si el foco entra a un panel que está fuera de cuadro, llevar el scroll hasta él
    const st = tl.scrollTrigger;
    // Puntos de reposo: bowl vacío, cada capa aterrizada (paso i activo) y el final con la avena.
    const restPoints = () => [tl.labels.s0, ...layers.map((_, i) => tl.labels[`s${i}`] + 1), tl.duration()];
    let snapping = false;
    const snapEnd = () => {
      // en los bordes del pin no se acomoda: el usuario puede estar entrando o saliendo
      if (!st.isActive || snapping || st.progress < 0.05 || st.progress > 0.95) return;
      const T = st.progress * tl.duration();
      const best = restPoints().reduce((a, x) => (Math.abs(x - T) < Math.abs(a - T) ? x : a));
      if (Math.abs(best - T) < 0.02) return;
      const y = st.start + (st.end - st.start) * (best / tl.duration());
      const l = lenis();
      snapping = true;
      setTimeout(() => { snapping = false; }, 700);  // también si el usuario interrumpe el snap
      if (l) l.scrollTo(y, { duration: 0.5 }); else window.scrollTo({ top: y, behavior: "smooth" });
    };
    ScrollTrigger.addEventListener("scrollEnd", snapEnd);
    const go = (y) => { const l = lenis(); if (l) l.scrollTo(y, { immediate: true }); else window.scrollTo(0, y); };
    const atLabel = (name) => st.start + (st.end - st.start) * (tl.labels[name] / tl.duration());
    const onAvena = () => { if (tl.progress() < 0.999) go(st.end + 2); };
    const onBowl = () => { if (tl.time() > tl.labels.slide) go(atLabel("slide") - 4); };
    avenaPanel.addEventListener("focusin", onAvena);
    bowlPanel.addEventListener("focusin", onBowl);

    return () => {
      sec.classList.remove("is-pinned", "is-done", "is-live");
      ScrollTrigger.removeEventListener("scrollEnd", snapEnd);
      avenaPanel.removeEventListener("focusin", onAvena);
      bowlPanel.removeEventListener("focusin", onBowl);
      gsap.set([bowlPanel, avenaPanel, bowl, fill, ...layers], { clearProps: "all" });
      steps.forEach((s, k) => s.classList.toggle("is-active", k === 0));
      active = -1;
    };
  });
}
