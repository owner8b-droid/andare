// Texto en arco (§6.8): cada letra baja según t² y rota según t, con t de −1 a 1 (por línea si se pide).
// amp > 0 → arco (∩) · amp < 0 → sonrisa (∪). Escribe el estilo directo (sin leer el DOM por letra).
const { SplitText } = window;

export function arc(el, amp = 0.18, { rotate = 8, perLine = false, aria = "auto" } = {}) {
  if (!el || el.dataset.arc) return;
  el.dataset.arc = "1";
  const apply = (chars) => {
    const n = chars.length;
    if (n < 2) return;
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * 2 - 1;
      const c = chars[i];
      c.style.display = "inline-block";
      c.style.transform = `translateY(${(t * t * amp * 100).toFixed(1)}%) rotate(${(t * rotate).toFixed(2)}deg)`;
    }
  };
  SplitText.create(el, {
    type: perLine ? "lines,chars" : "chars", aria, autoSplit: perLine,
    onSplit(self) {
      if (!perLine) return apply(self.chars);
      const set = new Set(self.chars);
      self.lines.forEach((line) => apply([...line.querySelectorAll("*")].filter((n) => set.has(n))));
    },
  });
}
