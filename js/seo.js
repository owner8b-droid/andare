// Datos estructurados (schema.org) para Google. Salen de data.js, así un precio se cambia en un solo lugar.
// Lo que está en null (dirección, horario) no se declara. Meal prep y packs entran cuando se confirme su vigencia.
import { CONFIG, MENU } from "./data.js";

const URL_SITIO = "https://andarecr.com/";
const DIAS = { lun: "Monday", mar: "Tuesday", mie: "Wednesday", jue: "Thursday", vie: "Friday", sab: "Saturday", dom: "Sunday" };

const plato = (it) => ({
  "@type": "MenuItem",
  name: it.pedido || it.nombre,
  ...(it.desc && { description: it.desc }),
  offers: { "@type": "Offer", price: it.precio, priceCurrency: "CRC" },
});
const seccion = (name, items) => ({ "@type": "MenuSection", name, hasMenuItem: items.map(plato) });

export function datosNegocio() {
  const secciones = [
    seccion("Almuerzos", MENU.almuerzos),
    seccion("Desayunos y brunch", MENU.desayunos),
    seccion("Vasitos de avena", MENU.avena),
  ];
  if (MENU.mealprepVigente) secciones.push(seccion("Meal prep por kilo", Object.values(MENU.mealprep).flat()));
  if (MENU.packsVigente) secciones.push(seccion("Packs", MENU.packs));

  return {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    "@id": `${URL_SITIO}#negocio`,
    name: "ANDARE",
    slogan: "Comida saludable y variada",
    description: "Almuerzos, desayunos, vasitos de avena y meal prep por kilo en Paraíso, Cartago. Pedidos anticipados por WhatsApp y entrega a domicilio.",
    url: URL_SITIO,
    image: `${URL_SITIO}assets/og.jpg`,
    logo: `${URL_SITIO}assets/brand/logo-provisional.webp`,
    telephone: `+${CONFIG.whatsapp}`,
    address: {
      "@type": "PostalAddress",
      ...(CONFIG.direccion && { streetAddress: CONFIG.direccion }),
      addressLocality: "Paraíso", addressRegion: "Cartago", addressCountry: "CR",
    },
    ...(CONFIG.horario && {
      openingHoursSpecification: Object.entries(CONFIG.horario).filter(([d, h]) => DIAS[d] && h).map(([d, [opens, closes]]) => (
        { "@type": "OpeningHoursSpecification", dayOfWeek: DIAS[d], opens, closes })),
    }),
    servesCuisine: "Comida saludable",
    currenciesAccepted: "CRC",
    sameAs: [CONFIG.instagram, CONFIG.uberEats, CONFIG.pedidosYa].filter(Boolean),
    hasMenu: { "@type": "Menu", name: "Menú ANDARE", inLanguage: "es-CR", hasMenuSection: secciones },
  };
}

export function initSeo() {
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(datosNegocio());
  document.head.append(s);
}
