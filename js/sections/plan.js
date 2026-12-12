// Wipe del plan (§4.7): la versión a color se revela sobre el duotono con clip-path en scrub;
// el divisor lima acompaña el corte.
const { gsap } = window;

export function initWipe() {
  const frame = document.querySelector(".wipe__frame");
  if (!frame) return;
  const over = frame.querySelector(".wipe__over");
  const divider = frame.querySelector(".wipe__divider");
  const state = { x: 92 }; // % desde la izquierda donde empieza la versión a color
  const render = () => {
    over.style.clipPath = `inset(0 0 0 ${state.x}%)`;
    divider.style.left = `${state.x}%`;
  };
  render();
  gsap.to(state, {
    x: 8, ease: "none", onUpdate: render,
    scrollTrigger: { trigger: frame, start: "top 80%", end: "bottom 30%", scrub: 0.7 },
  });
  frame.classList.add("is-wiping");
}
