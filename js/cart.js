// Carrito: estado, localStorage, drawer (<dialog>), steppers y mensaje de WhatsApp (§6.9).
import { CONFIG, ITEMS, fmt } from "./data.js";

const KEY = "andare:pedido:v1";
const MAX = { u: 99, kg: 50 };
const ENTREGAS = ["a domicilio", "coordinar por WhatsApp"];
const LIM = { nombre: 80, entrega: 40, zona: 160, fecha: 10, notas: 300 };

export const stepOf = (it) => (it.unidad === "kg" ? (CONFIG.medioKilo ? 0.5 : 1) : 1);
const maxOf = (it) => MAX[it.unidad] || 99;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const icon = (n, cls = "ico") => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="assets/svg/iconos.svg#i-${n}"/></svg>`;

// 0,5 · 2
export const fmtQty = (q) => (Number.isInteger(q) ? String(q) : q.toLocaleString("es-CR", { maximumFractionDigits: 1 }));
const qtyLabel = (it, q) => `${fmtQty(q)}${it.unidad === "kg" ? " kg" : ""}`;

// fecha de hoy en formato del input (hora local)
function hoyISO() {
  const d = new Date(); const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
// "2026-12-18" válido (sin desbordes tipo 31-feb) y desde hoy
function fechaValida(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const f = new Date(y, m - 1, d);
  return f.getFullYear() === y && f.getMonth() === m - 1 && f.getDate() === d && iso >= hoyISO();
}
function limpiarCampo(k, v) {
  let s = String(v ?? "").slice(0, LIM[k] || 300);
  if (k === "entrega" && !ENTREGAS.includes(s)) s = ENTREGAS[0];
  if (k === "fecha" && s && !fechaValida(s)) s = "";
  return s;
}

// ---------- estado ----------
const state = { items: new Map(), form: { nombre: "", entrega: ENTREGAS[0], zona: "", fecha: "", notas: "" } };
const subs = new Set();

function clamp(it, q) {
  const step = stepOf(it);
  const snapped = Math.round(q / step) * step;
  return Math.min(Math.max(0, +snapped.toFixed(2)), maxOf(it));
}
function load() {
  state.items.clear();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.items)) {
      for (const entry of data.items) {
        if (!Array.isArray(entry)) continue;
        const it = ITEMS[entry[0]];
        const n = Number(entry[1]);
        if (!it || !Number.isFinite(n)) continue;
        const q = clamp(it, n);
        if (q > 0) state.items.set(it.id, q);
      }
    }
    if (data.form && typeof data.form === "object") {
      for (const k of Object.keys(state.form)) if (typeof data.form[k] === "string") state.form[k] = limpiarCampo(k, data.form[k]);
    }
  } catch { /* sin storage o JSON roto: queda en memoria */ }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ items: [...state.items], form: state.form })); } catch { /* en memoria */ }
}
function emit(meta) { save(); subs.forEach((fn) => fn(meta)); }

export const cart = {
  get(id) { return state.items.get(id) || 0; },
  set(id, qty, meta = {}) {
    const it = ITEMS[id]; if (!it) return;
    const q = clamp(it, qty);
    if (q <= 0) state.items.delete(id); else state.items.set(id, q);
    emit({ id, ...meta });
  },
  add(id, dir = 1, meta) { const it = ITEMS[id]; if (it) this.set(id, this.get(id) + dir * stepOf(it), meta); },
  clear() { const snap = [...state.items]; state.items.clear(); emit({ cleared: true }); return snap; },
  restore(snap) { state.items.clear(); for (const [id, q] of snap) state.items.set(id, q); emit({ restored: true }); },
  lines() { return [...state.items].map(([id, qty]) => ({ ...ITEMS[id], qty })); },
  total() { return this.lines().reduce((s, l) => s + l.qty * l.precio, 0); },
  count() { return state.items.size; },
  form: state.form,
  setForm(k, v) { if (k in state.form) { state.form[k] = limpiarCampo(k, v); save(); subs.forEach((fn) => fn({ form: true })); } },
  on(fn) { subs.add(fn); return () => subs.delete(fn); },
};

// ---------- mensaje de WhatsApp ----------
function fechaLarga(iso) {
  if (!fechaValida(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("es-CR", { weekday: "long", day: "numeric", month: "long" });
}
export function waMessage(lines = cart.lines(), form = cart.form) {
  const rows = lines.map((l) =>
    `• ${fmtQty(l.qty)}${l.unidad === "kg" ? " kg" : " ×"} ${l.pedido || l.nombre}: ${fmt(l.qty * l.precio)}`);
  const total = lines.reduce((s, l) => s + l.qty * l.precio, 0);
  const entrega = ENTREGAS.includes(form.entrega) ? form.entrega : ENTREGAS[0];
  return [
    "¡Hola ANDARE! Quiero hacer este pedido:", "", ...rows, "",
    `Total: ${fmt(total)} (sin envío)`,
    `Nombre: ${form.nombre.trim() || "-"}`,
    `Entrega: ${entrega}${form.zona.trim() ? " · " + form.zona.trim() : ""}`,
    `Para: ${fechaLarga(form.fecha) || "por coordinar"}`,
    form.notas.trim() ? `Notas: ${form.notas.trim()}` : null,
  ].filter((x) => x !== null).join("\n");
}
export const waLink = (lines, form) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(waMessage(lines, form))}`;

// ---------- UI ----------
let dialog, fab, live, liveIn, menuTarget, getLenis = () => null;
let lastTrigger = null, focusAfterClose = null;

// Con el <dialog> modal abierto, lo de afuera queda inerte: se anuncia en la región de adentro.
function announce(msg) {
  const el = dialog?.open ? liveIn : live;
  if (!el) return;
  el.textContent = "";
  requestAnimationFrame(() => { el.textContent = msg; });
}
const resumen = () => {
  const n = cart.count();
  return n ? `Tu pedido: ${n} ${n === 1 ? "producto" : "productos"}, ${fmt(cart.total())}.` : "Tu pedido está vacío.";
};

function stepperHTML(l) {
  const s = qtyLabel(l, stepOf(l));
  return `<div class="stepper" role="group" aria-label="Cantidad de ${esc(l.pedido || l.nombre)}" data-id="${l.id}" data-ctx="drawer">
    <button type="button" class="stepper__btn press" data-dec aria-label="Quitar ${s} de ${esc(l.pedido || l.nombre)}">${icon("menos")}</button>
    <span class="stepper__val cond num">${qtyLabel(l, l.qty)}</span>
    <button type="button" class="stepper__btn press" data-inc aria-label="Agregar ${s} de ${esc(l.pedido || l.nombre)}"${l.qty >= maxOf(l) ? ' aria-disabled="true"' : ""}>${icon("mas")}</button>
  </div>`;
}

function renderDrawer() {
  const lines = cart.lines();
  const empty = dialog.querySelector("[data-cart-empty]");
  empty.hidden = lines.length > 0;
  dialog.querySelectorAll("[data-cart-filled]").forEach((el) => (el.hidden = lines.length === 0));
  dialog.querySelector("[data-cart-lines]").innerHTML = lines.map((l) => `
    <li class="line" data-line="${l.id}">
      <div class="line__info">
        <span class="line__name">${esc(l.pedido || l.nombre)}</span>
        <span class="line__unit cond num">${fmt(l.precio)}${l.unidad === "kg" ? "/kg" : ""}</span>
      </div>
      ${stepperHTML(l)}
      <span class="line__total cond num">${fmt(l.qty * l.precio)}</span>
      <button type="button" class="line__del press" data-del="${l.id}" aria-label="Quitar ${esc(l.pedido || l.nombre)} del pedido">${icon("cerrar")}</button>
    </li>`).join("");
  dialog.querySelector("[data-cart-total]").textContent = fmt(cart.total());
  dialog.querySelector("[data-cart-count]").textContent = lines.length ? `(${lines.length})` : "";
  const send = dialog.querySelector("[data-cart-send]");
  send.href = waLink(lines, cart.form);
  send.setAttribute("aria-disabled", String(lines.length === 0));
}

function renderFab() {
  const n = cart.count();
  const on = n > 0;
  fab.hidden = false;
  fab.classList.toggle("is-on", on);
  fab.setAttribute("aria-hidden", String(!on));
  fab.tabIndex = on ? 0 : -1;
  fab.querySelector("[data-fab-count]").textContent = n;
  fab.querySelector("[data-fab-total]").textContent = fmt(cart.total());
  fab.setAttribute("aria-label", `Tu pedido: ${n} ${n === 1 ? "producto" : "productos"}, ${fmt(cart.total())}. Abrir`);
}

// Steppers del meal prep en la página: el botón en el límite queda con aria-disabled (conserva el foco).
function renderPageSteppers() {
  document.querySelectorAll('.stepper[data-ctx="page"]').forEach((st) => {
    const it = ITEMS[st.dataset.id]; if (!it) return;
    const q = cart.get(it.id);
    st.querySelector(".stepper__val").textContent = qtyLabel(it, q);
    st.querySelector("[data-dec]").setAttribute("aria-disabled", String(q <= 0));
    st.querySelector("[data-inc]").setAttribute("aria-disabled", String(q >= maxOf(it)));
    st.closest(".mp__row")?.classList.toggle("is-in", q > 0);
  });
}

// Feedback de "+ Agregar": ancho fijo, ícono ✓ y etiqueta "Agregado" durante 1,3 s.
export function resetFlash(btn) {
  if (!btn?._flash) return;
  clearTimeout(btn._flash.t);
  const { label, prev, use, href } = btn._flash;
  if (label) label.textContent = prev;
  if (use) use.setAttribute("href", href);
  btn.style.minWidth = "";
  btn.classList.remove("is-added");
  btn._flash = null;
}
function flashAdd(btn) {
  resetFlash(btn);
  const label = btn.querySelector("span:not(.visually-hidden):not(.btn__price)");
  const use = btn.querySelector("use");
  btn._flash = { label, prev: label?.textContent, use, href: use?.getAttribute("href") };
  btn.style.minWidth = btn.offsetWidth + "px";
  btn.classList.add("is-added");
  if (label) label.textContent = "Agregado";
  if (use) use.setAttribute("href", "assets/svg/iconos.svg#i-check");
  btn._flash.t = setTimeout(() => resetFlash(btn), 1300);
}

function open(trigger) {
  lastTrigger = trigger || document.activeElement;
  focusAfterClose = null;
  renderDrawer();
  dialog.showModal();
  document.documentElement.classList.add("has-dialog");
  getLenis()?.stop();
}
function close(target) { if (target) focusAfterClose = target; dialog.close(); }

// Foco estable después de quitar una línea: la siguiente, la anterior o el botón de cerrar.
function focusLineNear(idx) {
  const lines = dialog.querySelectorAll(".line");
  const line = lines[idx] || lines[idx - 1];
  (line?.querySelector("[data-del]") || (cart.count() ? dialog.querySelector("[data-cart-close]") : dialog.querySelector("[data-cart-browse]"))).focus();
}

function onClick(e) {
  const t = e.target;
  const add = t.closest("[data-add]");
  if (add && add.dataset.add) {
    const it = ITEMS[add.dataset.add];
    if (!it) return;
    cart.add(it.id, 1, { source: "add" });
    flashAdd(add);
    announce(`Agregaste ${it.pedido || it.nombre} (${qtyLabel(it, cart.get(it.id))} en el pedido). ${resumen()}`);
    fab.classList.remove("bump"); void fab.offsetWidth; fab.classList.add("bump");
    return;
  }
  const btn = t.closest(".stepper [data-inc], .stepper [data-dec]");
  if (btn) {
    if (btn.getAttribute("aria-disabled") === "true") return;
    const st = btn.closest(".stepper");
    const it = ITEMS[st.dataset.id];
    if (!it) return;
    const dir = btn.hasAttribute("data-inc") ? 1 : -1;
    const inDrawer = st.dataset.ctx === "drawer";
    const idx = inDrawer ? [...dialog.querySelectorAll(".line")].findIndex((l) => l.dataset.line === it.id) : -1;
    cart.add(it.id, dir, { source: st.dataset.ctx || "page" });
    const q = cart.get(it.id);
    const name = it.pedido || it.nombre;
    announce(q === 0 ? `Quitaste ${name}. ${resumen()}` : `${name}: ${qtyLabel(it, q)}. ${resumen()}`);
    if (inDrawer) {
      if (q === 0) { focusLineNear(idx); return; }
      dialog.querySelector(`.stepper[data-id="${it.id}"] ${dir > 0 ? "[data-inc]" : "[data-dec]"}`)?.focus();
    }
    return;
  }
  const del = t.closest("[data-del]");
  if (del) {
    const it = ITEMS[del.dataset.del];
    const idx = [...dialog.querySelectorAll(".line")].findIndex((l) => l.dataset.line === del.dataset.del);
    cart.set(del.dataset.del, 0, { source: "drawer" });
    announce(`Quitaste ${it?.pedido || it?.nombre || "el producto"}. ${resumen()}`);
    focusLineNear(idx);
  }
}

function syncFormInputs(form) {
  for (const [k, v] of Object.entries(cart.form)) {
    form.querySelectorAll(`[name="${k}"]`).forEach((el) => {
      if (el.type === "radio") el.checked = el.value === v; else if (el.value !== v) el.value = v;
    });
  }
}

export function initCart({ lenis } = {}) {
  if (lenis) getLenis = lenis;
  load();
  dialog = document.querySelector("[data-cart]");
  fab = document.querySelector("[data-fab]");
  live = document.querySelector("[data-cart-live]");
  liveIn = document.querySelector("[data-cart-live-in]");
  menuTarget = document.getElementById("menu");
  if (!dialog || !fab) return;

  document.querySelectorAll(".mealprep .stepper").forEach((st) => (st.dataset.ctx = "page"));
  document.addEventListener("click", onClick);
  fab.addEventListener("click", () => open(fab));
  document.querySelectorAll("[data-open-cart]").forEach((b) => b.addEventListener("click", () => open(b)));
  dialog.querySelector("[data-cart-close]").addEventListener("click", () => close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); }); // clic en el backdrop
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("has-dialog");
    getLenis()?.start();
    // Nunca dejar el foco en el carrito flotante oculto
    const target = focusAfterClose
      || (lastTrigger && document.contains(lastTrigger) && (lastTrigger !== fab || cart.count()) ? lastTrigger : null)
      || (cart.count() ? fab : menuTarget);
    requestAnimationFrame(() => target?.focus({ preventScroll: target === menuTarget }));
  });
  // Vaciar con "Deshacer" durante 6 s
  const undo = dialog.querySelector("[data-cart-undo]");
  const undoBtn = dialog.querySelector("[data-cart-undo-btn]");
  let snap = null, undoT;
  dialog.querySelector("[data-cart-clear]").addEventListener("click", () => {
    snap = cart.clear();
    undo.hidden = false;
    announce("Vaciaste el pedido. Podés deshacerlo.");
    undoBtn.focus();
    clearTimeout(undoT);
    undoT = setTimeout(() => { undo.hidden = true; snap = null; }, 6000);
  });
  undoBtn.addEventListener("click", () => {
    if (!snap) return;
    cart.restore(snap); snap = null; undo.hidden = true; clearTimeout(undoT);
    announce(`Pedido recuperado. ${resumen()}`);
    dialog.querySelector("[data-cart-send]").focus();
  });
  dialog.querySelector("[data-cart-browse]").addEventListener("click", (e) => {
    e.preventDefault();
    close(menuTarget);
    const l = getLenis();
    l?.start();  // el evento close (que reactiva Lenis) llega después
    if (l) l.scrollTo(menuTarget, { force: true }); else menuTarget?.scrollIntoView();
  });
  const send = dialog.querySelector("[data-cart-send]");
  send.addEventListener("click", (e) => {
    if (!cart.count()) { e.preventDefault(); return; }
    send.href = waLink();  // último estado del formulario
  });

  // formulario
  const form = dialog.querySelector("[data-cart-form]");
  const fecha = form.querySelector('[name="fecha"]');
  const fechaHint = form.querySelector("[data-fecha-hint]");
  const HINT = fechaHint?.textContent || "";
  if (fecha) fecha.min = hoyISO();
  syncFormInputs(form);
  const onField = (e) => {
    const el = e.target;
    if (!el.name) return;
    if (el.name === "fecha") {
      const bad = el.value && !fechaValida(el.value);
      el.setAttribute("aria-invalid", String(!!bad));
      if (fechaHint) { fechaHint.textContent = bad ? "Elegí una fecha desde hoy." : HINT; fechaHint.classList.toggle("is-error", !!bad); }
      cart.setForm("fecha", bad ? "" : el.value);
      return;
    }
    cart.setForm(el.name, el.value);
  };
  form.addEventListener("input", onField);
  form.addEventListener("change", onField);
  form.addEventListener("submit", (e) => e.preventDefault());

  // Otra pestaña cambió el pedido: recargar sin volver a guardar
  addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    load();
    syncFormInputs(form);
    subs.forEach((fn) => fn({ sync: true }));
  });

  cart.on((meta) => {
    if (meta.form) { send.href = waLink(); return; }
    if (dialog.open) renderDrawer();
    renderFab();
    renderPageSteppers();
  });
  renderFab();
  renderPageSteppers();
  renderDrawer();
}
