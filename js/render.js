// Render de contenido desde data.js: galería, avena, nombres, packs, meal prep, botones y placeholders.
import { CONFIG, MENU, GALERIA, ITEMS, PILARES, fmt } from "./data.js";
import { resetFlash, fmtQty } from "./cart.js";

// Fotos ya subidas: nombre → anchos disponibles (assets/img/{nombre}-{ancho}.webp), de menor a mayor.
// Mientras un nombre no esté acá, se dibuja un placeholder con el archivo final y la medida exacta.
export const FOTOS = {
  "chicken-fit": [600, 1086],
  "beef-balance": [400],
  "chicken-bowl": [432],
  "plato-ejecutivo": [428],
  "pinto-clasico": [600],
  "tostada-aguacate": [600, 920],
  "avena-banana": [600, 1003],
  "avena-frutos-rojos": [600, 1003],
  "avena-manzana": [420],
  "mealprep": [800, 1448],
  // Recortes provisionales de los flyers: reemplazar por las fotos originales
  "green-bowl": [460],
  "pinto-andare": [460],
  "pancakes": [470],
  "avena-tropical": [430],
  "pack-dupla": [440],
  "pack-5-proteinas": [600],
  "pack-easy": [480],
  "loncheras": [678],
};

// Placeholder: [ilustración de línea, tono de fondo, ancho, alto]
const PH = {
  "chicken-fit": ["bowl", "verde", 1200, 1500],
  "beef-balance": ["bowl", "tierra", 1200, 1500],
  "chicken-bowl": ["bowl", "rosa", 1200, 1500],
  "green-bowl": ["bowl", "lima", 1200, 1500],
  "plato-ejecutivo": ["plato", "verde-osc", 1200, 1500],
  "pinto-clasico": ["desayuno", "tierra", 1200, 1200],
  "pinto-andare": ["desayuno", "tierra", 1200, 1500],
  "tostada-aguacate": ["tostada", "lima", 1200, 1500],
  "pancakes": ["pancakes", "rosa-suave", 1200, 1500],
  "avena-banana": ["vaso", "lima", 1000, 1250],
  "avena-frutos-rojos": ["vaso", "rosa-suave", 1000, 1250],
  "avena-tropical": ["vaso", "tierra", 1000, 1250],
  "avena-manzana": ["vaso", "verde", 1000, 1250],
  "mealprep": ["recipientes", "rosa", 1600, 1200],
  "pack-dupla": ["pack", "tierra", 1000, 1250],
  "pack-5-proteinas": ["pack", "verde", 1000, 1250],
  "pack-easy": ["pack", "rosa", 1000, 1250],
  "loncheras": ["lonchera", "lima", 1200, 850],
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const icon = (name, cls = "ico") =>
  `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="assets/svg/iconos.svg#i-${name}"/></svg>`;

/** Foto o placeholder. path = "assets/img/chicken-fit" (sin extensión). */
export function media(path, alt, { sizes = "(max-width:760px) 80vw, 30vw", lazy = true } = {}) {
  const base = path.replace(/^assets\//, "");
  const key = base.split("/").pop();
  const [art, tono, w, h] = PH[key] || ["bowl", "verde", 1200, 1500];
  const anchos = FOTOS[key];
  if (anchos) {
    return `<img src="${path}-${anchos.at(-1)}.webp" srcset="${anchos.map((a) => `${path}-${a}.webp ${a}w`).join(", ")}" sizes="${sizes}"
      width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ""}>`;
  }
  return `<div class="ph ph--${tono}" role="img" aria-label="${esc(alt)} (imagen de referencia pendiente)" style="aspect-ratio:${w}/${h}">
    <svg class="ph__art" aria-hidden="true" focusable="false"><use href="assets/svg/platos.svg#p-${art}"/></svg>
    <span class="ph__file">${esc(base)}.webp · ${w}×${h}</span>
  </div>`;
}

const addBtn = (it, label = "Agregar") =>
  `<button class="btn-add press" type="button" data-add="${it.id}">${icon("mas")}<span>${label}</span><span class="visually-hidden"> ${esc(it.nombre)}</span></button>`;

// Rotaciones y desfases de la galería (−5° a +6°)
const TILT = [[-4, 0], [3, 3.5], [-2, -1.5], [5, 2.5], [-5, -0.5], [2, 4], [-3, 1], [6, -2]];

function gallery(el) {
  const cards = GALERIA.map((id, i) => {
    const it = ITEMS[id];
    const [r, y] = TILT[i % TILT.length];
    return `<li class="card" style="--r:${r}deg;--y:${y}rem">
      <article class="card__in" aria-labelledby="g-${it.id}">
        <span class="card__num cond num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
        <div class="card__media">
          ${media(it.img, it.nombre)}
          <h3 id="g-${it.id}" class="card__name cond">${esc(it.nombre)}</h3>
        </div>
        <p class="card__desc">${esc(it.desc)}</p>
        <div class="card__foot">
          <span class="price-pill cond num">${fmt(it.precio)}</span>
          ${addBtn(it)}
        </div>
      </article>
    </li>`;
  }).join("");
  const clasico = ITEMS["pinto-clasico"];
  el.innerHTML = cards + avenaCard(GALERIA.length) + `<li class="card card--end">
    <div class="gallery__end">
      <p class="display gallery__end-title">¡Pedí el tuyo!</p>
      <figure class="gallery__end-media">${media(clasico.img, clasico.nombre, { sizes: "340px" })}</figure>
      <p class="gallery__end-alt">¿Algo más clásico? <b>${esc(clasico.nombre)}</b>: ${esc(clasico.desc)}</p>
      <div class="card__foot"><span class="price-pill cond num">${fmt(clasico.precio)}</span>${addBtn(clasico)}</div>
      <button type="button" class="link-arrow gallery__end-cta" data-open-cart aria-haspopup="dialog">Ver tu pedido ${icon("flecha")}</button>
    </div>
  </li>`;
}

// Vasito de avena: una sola tarjeta con selector de sabor (cada sabor es un producto propio)
function avenaCard(i) {
  const it = MENU.avena[0];
  return `<li class="card" style="--r:4deg;--y:1.5rem">
    <article class="card__in" aria-labelledby="g-avena" data-avena>
      <span class="card__num cond num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
      <div class="card__media">
        <div data-avena-media></div>
        <h3 id="g-avena" class="card__name cond">Vasito de avena</h3>
      </div>
      <label class="card__pick">Elegí el sabor
        <select data-avena-pick>${MENU.avena.map((a) => `<option value="${a.id}">${esc(a.nombre)}</option>`).join("")}</select>
      </label>
      <p class="card__desc" data-avena-desc aria-live="polite"></p>
      <div class="card__foot"><span class="price-pill cond num" data-avena-price></span>${addBtn(it)}</div>
    </article>
  </li>`;
}

function avena(root) {
  const pick = root.querySelector("[data-avena-pick]");
  const btn = root.querySelector("[data-add]");
  const show = () => {
    const it = ITEMS[pick.value];
    resetFlash(btn);
    root.querySelector("[data-avena-media]").innerHTML = media(it.img, `Vasito de avena ${it.nombre}`);
    root.querySelector("[data-avena-desc]").textContent = it.desc;
    root.querySelector("[data-avena-price]").textContent = fmt(it.precio);
    btn.dataset.add = it.id;
    btn.querySelector(".visually-hidden").textContent = ` vasito ${it.nombre}`;
  };
  pick.addEventListener("change", show);
  show();
}

function names(root) {
  const list = MENU.semanal;
  root.querySelector("[data-semanal-list]").innerHTML = list.map((n) => `<li>${esc(n)}</li>`).join("");
  const row = (items) => {
    const one = items.map((n, i) => `<span class="name-item"><span class="name${i % 2 ? " name--alt" : ""}">${esc(n)}</span>${icon("flor", "ico name__sep")}</span>`).join("");
    return `<div class="names__track">${one}</div>`;  // Fase 3 duplica la pista para el marquee
  };
  const half = Math.ceil(list.length / 2);
  root.querySelector("[data-names-row='1']").innerHTML = row(list.slice(0, half));
  root.querySelector("[data-names-row='2']").innerHTML = row(list.slice(half));
}

const PACK_TILT = [-4, 2.5, -1.5];
function packs(el) {
  el.innerHTML = MENU.packs.map((it, i) => `
    <li class="polaroid" style="--r:${PACK_TILT[i % 3]}deg">
      <article aria-labelledby="pk-${it.id}">
        <div class="polaroid__media">${media(it.img, it.nombre, { sizes: "(max-width:760px) 80vw, 28vw" })}</div>
        <p class="sticker cond num"><span class="visually-hidden">Precio </span>${fmt(it.precio)}</p>
        <h4 id="pk-${it.id}" class="polaroid__name cond">${esc(it.nombre)}</h4>
        <p class="polaroid__desc">${esc(it.desc)}</p>
        ${addBtn(it)}
      </article>
    </li>`).join("");
}

const CAT = { proteinas: "Proteínas", cerdo: "Cerdo", arroces: "Arroces", especiales: "Especiales" };
function mealprep(el) {
  const step = CONFIG.medioKilo ? 0.5 : 1;
  // en escritorio la primera categoría ya viene abierta: los kilos se marcan sin un clic previo
  const abrir = matchMedia("(min-width: 1100px)").matches;
  el.innerHTML = Object.entries(MENU.mealprep).map(([cat, items], ci) => `
    <details class="mp"${abrir && ci === 0 ? " open" : ""}>
      <summary class="mp__sum">
        <span class="mp__cat display">${CAT[cat] || cat}</span>
        <span class="mp__count cond num">${items.length} ${items.length === 1 ? "opción" : "opciones"}</span>
        ${icon("mas", "ico mp__chev")}
      </summary>
      <ul class="mp__list" role="list">
        ${items.map((it) => `
        <li class="mp__row">
          <span class="mp__name">${esc(it.nombre)}</span>
          <span class="mp__lead" aria-hidden="true"></span>
          <span class="mp__price cond num">${fmt(it.precio)}<small>/kg</small></span>
          <div class="stepper" role="group" aria-label="Cantidad de ${esc(it.nombre)} en kilos" data-id="${it.id}" data-ctx="page">
            <button type="button" class="stepper__btn press" data-dec aria-disabled="true" aria-label="Quitar ${fmtQty(step)} kg de ${esc(it.nombre)}">${icon("menos")}</button>
            <span class="stepper__val cond num">0 kg</span>
            <button type="button" class="stepper__btn press" data-inc aria-label="Agregar ${fmtQty(step)} kg de ${esc(it.nombre)}">${icon("mas")}</button>
          </div>
        </li>`).join("")}
      </ul>
    </details>`).join("");
}

const DIAS = [["lun", "Lunes"], ["mar", "Martes"], ["mie", "Miércoles"], ["jue", "Jueves"], ["vie", "Viernes"], ["sab", "Sábado"], ["dom", "Domingo"]];
function horario(el) {
  if (!CONFIG.horario) {
    el.innerHTML = `<p class="pedidos__horario">Horario: <a class="link-arrow" data-wa="¡Hola ANDARE! ¿Cuál es el horario de pedidos y entregas?" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">consultá por WhatsApp<span class="visually-hidden"> (se abre en otra pestaña)</span></a></p>`;
    return;
  }
  const hoy = DIAS[(new Date().getDay() + 6) % 7][0];
  el.innerHTML = `<dl class="pedidos__horas">${DIAS.filter(([k]) => CONFIG.horario[k]).map(([k, n]) => `
    <div class="pedidos__row${k === hoy ? " is-hoy" : ""}"><dt>${n}${k === hoy ? ' <span class="chip-hoy">¡Hoy!</span>' : ""}</dt>
    <dd class="num">${CONFIG.horario[k].join(" → ")}</dd></div>`).join("")}</dl>`;
}

function visitBtns(el) {
  const wa = `https://wa.me/${CONFIG.whatsapp}`;
  const btns = [
    { href: wa, label: `WhatsApp ${CONFIG.whatsappLabel}`, ico: "whatsapp", cls: "btn--lima" },
    CONFIG.uberEats && { href: CONFIG.uberEats, label: "Uber Eats", ico: "flecha-ne", cls: "btn--ghost", ext: true },
    CONFIG.pedidosYa && { href: CONFIG.pedidosYa, label: "PedidosYa", ico: "flecha-ne", cls: "btn--ghost", ext: true },
    { href: CONFIG.instagram, label: CONFIG.instagramHandle, ico: "instagram", cls: "btn--ghost" },
  ].filter(Boolean);
  el.innerHTML = btns.map((b) => `<a class="btn ${b.cls} press" href="${b.href}" target="_blank" rel="noopener">
    ${b.ext ? "" : icon(b.ico)}<span>${esc(b.label)}</span>${b.ext ? icon(b.ico) : ""}<span class="visually-hidden"> (se abre en otra pestaña)</span></a>`).join("");
}

const PILAR_ICO = { frescos: "hoja", balanceadas: "balanza", anticipados: "calendario", domicilio: "moto" };
function pilares(el) {
  el.innerHTML = PILARES.map((p, i) => `<li class="bubble" style="--r:${[-6, 4, -3, 7][i]}deg">
    <span class="bubble__ico">${icon(PILAR_ICO[p.id])}</span>
    <span class="bubble__txt">${esc(p.nombre)}${p.nota ? `<small>${esc(p.nota)}</small>` : ""}</span></li>`).join("");
}

function apps(el) {
  const links = [["Uber Eats", CONFIG.uberEats], ["PedidosYa", CONFIG.pedidosYa]];
  const any = links.some(([, u]) => u);
  el.innerHTML = `<p class="end__q display">¿Preferís pedir por app?</p>
    <p class="end__sub">${any ? "Encontranos en:" : "También estamos en Uber Eats y PedidosYa."}</p>
    ${any ? `<div class="end__apps">${links.filter(([, u]) => u).map(([n, u]) =>
      `<a class="btn btn--verde press" href="${u}" target="_blank" rel="noopener"><span>${n}</span>${icon("flecha-ne")}<span class="visually-hidden"> (se abre en otra pestaña)</span></a>`).join("")}</div>`
      : `<a class="link-arrow" data-wa="¡Hola ANDARE! Quiero hacer un pedido." href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">O pedí directo por WhatsApp ${icon("flecha")}</a>`}`;
}

async function mapa(el) {
  try {
    const res = await fetch("assets/svg/mapa-paraiso.svg");
    if (!res.ok) throw 0;
    el.insertAdjacentHTML("afterbegin", await res.text());
    const svg = el.querySelector("svg");
    svg?.setAttribute("aria-hidden", "true");
    svg?.setAttribute("focusable", "false");
    svg?.classList.add("map__svg");
  } catch { /* el mapa queda con su fondo */ }
}

const RENDER = {
  gallery, packs, mealprep, horario, "visit-btns": visitBtns, pilares, apps, mapa,
};

export function renderAll(doc = document) {
  doc.querySelectorAll("[data-render]").forEach((el) => {
    const fn = RENDER[el.dataset.render];
    if (fn) fn(el);
  });
  doc.querySelectorAll("[data-media]").forEach((el) => {
    el.innerHTML = media(`assets/img/${el.dataset.media}`, el.dataset.alt || "", { lazy: el.dataset.lazy !== "false", ...(el.dataset.sizes && { sizes: el.dataset.sizes }) });
  });
  const av = doc.querySelector("[data-avena]");
  if (av) avena(av);
  const nm = doc.querySelector("[data-names]");
  if (nm) names(nm);
}
