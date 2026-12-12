// Texto en arco (§6.8): cada letra baja según t² y rota según t, con t de −1 a 1 por línea.
// amp > 0 → arco (∩) · amp < 0 → sonrisa (∪)
const { gsap, SplitText } = window;

export function arc(el, amp = 0.18, { rotate = 8, perLine = false } = {}) {
  if (!el || el.dataset.arc) return;
  el.dataset.arc = "1";
  const apply = (chars) => {
    const n = chars.length;
    if (n < 2) return;
    chars.forEach((c, i) => {
      const t = (i / (n - 1)) * 2 - 1;
      gsap.set(c, { display: "inline-block", yPercent: t * t * amp * 100, rotation: t * rotate });
    });
  };
  SplitText.create(el, {
    type: perLine ? "lines,chars" : "chars", aria: "auto", autoSplit: perLine,
    onSplit(self) {
      if (!perLine) return apply(self.chars);
      self.lines.forEach((line) => apply([...line.querySelectorAll("div, span")].filter((n) => self.chars.includes(n))));
    },
  });
}
