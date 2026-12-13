// Física del cierre (§4.10, §6.10): ingredientes que caen y se pueden empujar.
// Matter.js se carga solo cuando la sección se acerca. El puntero lo manejamos nosotros
// (sin Matter.Mouse, que bloquea la rueda y el scroll táctil).
const INGREDIENTES = [
  { src: "assets/cut/aguacate-400.webp", size: 1.15 },
  { src: "assets/cut/tomate-400.webp", size: 0.75 },
  { src: "assets/cut/fresa-400.webp", size: 0.85 },
  { src: "assets/cut/garbanzo-400.webp", size: 0.5 },
  { src: "assets/cut/limon-400.webp", size: 0.8 },
];

export function initPhysics({ coarse = false } = {}) {
  const M = window.Matter;
  const stage = document.querySelector(".end__pile");
  if (!M || !stage || stage.dataset.physics) return;
  stage.dataset.physics = "1";
  const { Engine, Bodies, Body, Composite, Constraint, Query, Vector, Sleeping } = M;
  const rand = (a, b) => a + Math.random() * (b - a);

  const maxBodies = () => (coarse || innerWidth <= 760 ? 8 : 14);
  const engine = Engine.create({ gravity: { x: 0, y: 1.1 }, enableSleeping: true });
  const world = engine.world;

  stage.classList.add("is-physics");
  const W = () => stage.clientWidth;
  const H = () => stage.clientHeight;
  const unit = () => Math.min(170, Math.max(64, W() * 0.11));
  let u0 = unit();

  // Paredes altas y techo: nada puede quedar apoyado arriba de una pared ni salir volando
  let walls = [];
  const buildWalls = () => {
    walls.forEach((w) => Composite.remove(world, w));
    const t = 400, w = W(), h = H();
    walls = [
      Bodies.rectangle(w / 2, h + t / 2, w * 3, t, { isStatic: true }),               // piso
      Bodies.rectangle(-t / 2, -3 * h, t, h * 8 + t, { isStatic: true }),            // pared izq
      Bodies.rectangle(w + t / 2, -3 * h, t, h * 8 + t, { isStatic: true }),         // pared der
      Bodies.rectangle(w / 2, -7 * h - t / 2, w * 3, t, { isStatic: true }),         // techo
    ];
    Composite.add(world, walls);
  };
  buildWalls();

  stage.querySelectorAll("img:not(.phys)").forEach((i) => (i.hidden = true));  // la leyenda (un <p>) queda
  const items = [];
  const sizeImg = (it) => {
    it.img.style.width = it.img.style.height = `${it.size}px`;
    it.img.style.marginLeft = it.img.style.marginTop = `${-it.size / 2}px`;
  };
  const spawn = (k) => {
    const ing = INGREDIENTES[k % INGREDIENTES.length];
    const size = unit() * ing.size;
    const r = size * 0.4;
    // nacen justo arriba del borde del pozo (que recorta con overflow) y caen escalonados
    const body = Bodies.circle(rand(r + 10, W() - r - 10), -size * 0.6 - k * 45, r,
      { restitution: 0.45, friction: 0.08, frictionAir: 0.012, density: 0.0016, sleepThreshold: 45 });
    Body.setAngle(body, Math.random() * Math.PI * 2);
    Body.setAngularVelocity(body, rand(-0.08, 0.08));
    const img = new Image();
    img.src = ing.src; img.alt = ""; img.className = "phys"; img.decoding = "async";
    const it = { body, img, size, r };
    sizeImg(it);
    stage.append(img);
    Composite.add(world, body);
    items.push(it);
  };
  for (let k = 0; k < maxBodies(); k++) spawn(k);

  const respawn = (it) => {
    Body.setPosition(it.body, { x: rand(it.r + 10, W() - it.r - 10), y: -1.5 * it.r });
    Body.setVelocity(it.body, { x: 0, y: 0 });
    Sleeping.set(it.body, false);
  };

  // ---- loop: solo mientras se ve, la pestaña está activa y algo se mueve ----
  let visible = false, raf = 0, last = 0, drag = null, pendingPush = null;
  const step = (t) => {
    raf = requestAnimationFrame(step);
    const dt = Math.min(33.3, t - (last || t)); last = t;
    if (pendingPush) { Body.applyForce(pendingPush.b, pendingPush.p, pendingPush.f); pendingPush = null; }
    const n = dt > 20 ? 2 : 1;  // un solo paso por frame a 60 Hz
    for (let k = 0; k < n; k++) Engine.update(engine, Math.min(16.66, (dt || 16.66) / n));
    const vmax = unit() * 0.35, w = W(), h = H();
    let awake = 0;
    for (const it of items) {
      const b = it.body;
      // tope de velocidad y red de seguridad si algo escapa del escenario
      const s = Vector.magnitude(b.velocity);
      if (s > vmax) Body.setVelocity(b, Vector.mult(b.velocity, vmax / s));
      const { x, y } = b.position;
      if (x < -it.r || x > w + it.r || y > h + 2 * it.r || y < -6 * h) respawn(it);
      if (b.isSleeping) continue;
      awake++;
      it.img.style.transform = `translate3d(${b.position.x}px, ${b.position.y}px, 0) rotate(${b.angle}rad)`;
    }
    if (!awake && !drag) stop();  // todo quieto: el loop se apaga hasta el próximo toque
  };
  const run = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const wake = (list) => { list.forEach((b) => Sleeping.set(b, false)); run(); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : stop(); }, { rootMargin: "100px" }).observe(stage);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : run()));

  // ---- puntero ----
  const local = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const bodies = () => items.map((i) => i.body);
  const kick = (p, power) => {
    // empujón radial a lo que esté cerca del punto
    const near = [];
    for (const b of bodies()) {
      const d = Vector.sub(b.position, p);
      const dist = Math.max(20, Vector.magnitude(d));
      if (dist > unit() * 1.6) continue;
      near.push(b);
      Sleeping.set(b, false);
      Body.applyForce(b, b.position, Vector.mult(Vector.normalise({ x: d.x, y: d.y - dist * 0.6 }), power * b.mass / (dist / unit())));
    }
    wake(near);
  };

  if (coarse) {
    // táctil: tocar = saltito; listener pasivo, el scroll nunca se bloquea
    stage.addEventListener("pointerdown", (e) => { kick(local(e), 0.05); hint(); }, { passive: true });
  } else {
    let lastP = null;
    const clampP = (p) => ({ x: Math.max(0, Math.min(W(), p.x)), y: Math.max(-H(), Math.min(H(), p.y)) });
    stage.addEventListener("pointerdown", (e) => {
      const p = local(e);
      const hit = Query.point(bodies(), p)[0];
      if (!hit) { kick(p, 0.04); hint(); return; }
      wake([hit]);
      drag = Constraint.create({ pointA: p, bodyB: hit, pointB: Vector.sub(p, hit.position), stiffness: 0.12, damping: 0.08, length: 0 });
      Composite.add(world, drag);
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-grabbing");
      hint();
    });
    stage.addEventListener("pointermove", (e) => {
      const p = local(e);
      if (drag) { drag.pointA = clampP(p); return; }
      // pasar el mouse por encima los empuja (fuerza con tope, una vez por frame)
      if (lastP) {
        const v = Vector.sub(p, lastP);
        const m = Math.min(Vector.magnitude(v), 24);
        if (m > 6) {
          const hit = Query.point(bodies(), p)[0];
          if (hit) { pendingPush = { b: hit, p, f: Vector.mult(Vector.normalise(v), 0.00006 * hit.mass * 60 * m) }; wake([hit]); }
        }
      }
      lastP = p;
      stage.classList.toggle("is-over", !!Query.point(bodies(), p)[0]);
    });
    const end = () => { if (drag) { Composite.remove(world, drag); drag = null; stage.classList.remove("is-grabbing"); } };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    stage.addEventListener("pointerleave", () => { lastP = null; stage.classList.remove("is-over"); });
  }

  // leyenda "PSST… TOCÁ LOS AGUACATES.": se va después del primer toque
  const caption = stage.querySelector(".end__psst");
  if (caption) caption.hidden = false;
  let hinted = false;
  function hint() { if (!hinted && caption) { hinted = true; caption.classList.add("is-done"); } }

  // ---- resize: paredes nuevas, tamaño y cantidad acordes al ancho ----
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      buildWalls();
      const k = unit() / u0;
      if (Math.abs(k - 1) > 0.1) {
        for (const it of items) { Body.scale(it.body, k, k); it.size *= k; it.r *= k; sizeImg(it); }
        u0 = unit();
      }
      while (items.length > maxBodies()) { const it = items.pop(); Composite.remove(world, it.body); it.img.remove(); }
      for (const it of items) {
        const { x, y } = it.body.position;
        if (x > W() - it.r || x < it.r || y > H()) respawn(it);
      }
      wake(bodies());
    }, 150);
  });
}
