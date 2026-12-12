// Galería horizontal con pin (§4.5, §6.7). Solo escritorio con motion; en móvil queda la fila con snap.
const { gsap, ScrollTrigger } = window;

export function initGallery({ lenis }) {
  const sec = document.querySelector(".s-gallery");
  if (!sec) return;
  const pin = sec.querySelector(".s-gallery__pin");
  const track = sec.querySelector(".gallery__track");
  const ghost = sec.querySelector(".gallery__ghost");

  const mm = gsap.matchMedia();
  mm.add("(min-width: 761px)", () => {
    sec.classList.add("is-pinned");
    track.scrollLeft = 0;
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    let skew = null;

    const tween = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: pin, pin: true, start: "top top", end: () => "+=" + dist(),
        scrub: 0.8, invalidateOnRefresh: true, refreshPriority: 9, anticipatePin: 1, pinType: "transform",
        onUpdate: (self) => skew && skew(gsap.utils.clamp(-6, 6, self.getVelocity() / -300)),
        onToggle: (self) => sec.classList.toggle("is-live", self.isActive),
      },
    });
    const st = tween.scrollTrigger;
    // palabra fantasma a 0.4× del track
    const g = gsap.fromTo(ghost, { x: 0 }, {
      x: () => -dist() * 0.4, ease: "none",
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + dist(), scrub: true, invalidateOnRefresh: true },
    });
    // las tarjetas se enderezan un poco con la velocidad (sin perder su inclinación)
    const cards = gsap.utils.toArray(track.querySelectorAll(".card:not(.card--end)"));
    skew = gsap.quickTo(cards, "skewX", { duration: 0.5, ease: "power3.out" });
    const rest = () => skew && skew(0);
    ScrollTrigger.addEventListener("scrollEnd", rest);

    // Teclado: llevar el scroll hasta la tarjeta que recibe foco
    const onFocus = (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const d = dist();
      if (!d) return;
      const target = gsap.utils.clamp(0, 1, (card.offsetLeft - innerWidth * 0.3) / d);
      const y = st.start + (st.end - st.start) * target;
      const l = lenis();
      if (l) l.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
    };
    track.addEventListener("focusin", onFocus);

    return () => {
      sec.classList.remove("is-pinned", "is-live");
      track.removeEventListener("focusin", onFocus);
      ScrollTrigger.removeEventListener("scrollEnd", rest);
      skew = null;
      g.scrollTrigger?.kill();
      gsap.set([track, ghost, ...cards], { clearProps: "transform" });
    };
  });
}
