// Fuente única de datos de ANDARE. Todo precio se cambia acá y solo acá.
// Fuente: Instagram @an_da.re (revisado el 12-dic-2026). Lo que no aparece va en null = POR CONFIRMAR.

export const CONFIG = {
  whatsapp: "50671860485",
  whatsappLabel: "7186-0485",
  instagram: "https://www.instagram.com/an_da.re/",
  instagramHandle: "@an_da.re",
  uberEats: "https://www.ubereats.com/store/andare-san-jose-cr/hYuvBGp1V-mOLL79MrODmg",  // confirmado 12-dic-2026
  pedidosYa: null,    // POR CONFIRMAR: URL de la tienda
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Para%C3%ADso%2C+Cartago",
  zona: "Paraíso, Cartago",
  direccion: null,    // POR CONFIRMAR: dirección exacta o punto de retiro
  horario: null,      // POR CONFIRMAR. Formato: { lun:["11:00","14:00"], mar:[…], … }
  anticipacion: null, // POR CONFIRMAR: con cuánto tiempo hay que pedir
  envio: "costo adicional", // zonas y montos POR CONFIRMAR
  pagos: null,        // POR CONFIRMAR (¿SINPE Móvil?)
  medioKilo: false,   // POR CONFIRMAR: si venden medio kilo, pasar a true (paso 0.5 kg)
};

export const PILARES = [
  { id: "frescos", nombre: "Ingredientes frescos" },
  { id: "balanceadas", nombre: "Opciones balanceadas" },
  { id: "anticipados", nombre: "Pedidos anticipados" },
  { id: "domicilio", nombre: "Entrega a domicilio", nota: "costo adicional" },
];

// Frases propias de la marca (usar tal cual)
export const FRASES = {
  lema: "¡Comé rico, sentite bien y disfrutá con ANDARE!",
  promesa: "Alimentarte bien también puede ser delicioso, accesible y práctico.",
  comerBien: "No necesitás comer menos, solo comer bien.",
  cuidarse: "Cuidarse sin complicarse.",
  reserva: "¡Reservá tu almuerzo!",
};

const img = (name) => `assets/img/${name}`;

export const MENU = {
  almuerzos: [
    { id: "chicken-fit", nombre: "Chicken Fit", desc: "Pollo a la plancha, arroz y vegetales salteados.", precio: 3900, unidad: "u", img: img("chicken-fit"), ia: true },
    { id: "beef-balance", nombre: "Beef Balance", desc: "Carne magra en tiras, arroz y vegetales frescos.", precio: 4700, unidad: "u", img: img("beef-balance"), ia: true },
    { id: "chicken-bowl", nombre: "Chicken Bowl", desc: "Pollo mechado, carbohidrato a elección, vegetales y salsa de la casa.", precio: 4200, unidad: "u", img: img("chicken-bowl"), ia: true },
    { id: "green-bowl", nombre: "Green Bowl", desc: "Garbanzos o lentejas, arroz, vegetales variados y semillas.", precio: 3600, unidad: "u", img: img("green-bowl"), ia: true },
    { id: "plato-ejecutivo", nombre: "Plato Ejecutivo", desc: "Arroz en mayor porción, frijoles, maduro, picadillo o ensalada del día y proteína en porción balanceada.", precio: 2800, unidad: "u", img: img("plato-ejecutivo"), ia: true },
  ],

  desayunos: [
    { id: "pinto-clasico", nombre: "Pinto Clásico", desc: "2 huevos, salchichón, salchichas o queso fresco, tortilla y maduro.", precio: 2800, unidad: "u", img: img("pinto-clasico"), ia: true },
    { id: "pinto-andare", nombre: "Pinto ANDARE", desc: "2 huevos, carne mechada, tortillas, tostada o papa hash brown y maduro.", precio: 4000, unidad: "u", img: img("pinto-andare"), ia: true },
    { id: "tostada-aguacate", nombre: "Tostada de Aguacate", desc: "Tostada fresca con aguacate, semillas y toque de limón.", precio: 3500, unidad: "u", img: img("tostada-aguacate"), ia: true },
    { id: "pancakes-fruta", nombre: "Pancakes con Fruta", desc: "Pancakes suaves con fruta fresca y miel.", precio: 4000, unidad: "u", img: img("pancakes"), ia: true },
  ],

  avena: [
    { id: "avena-banana", nombre: "Banana & Canela", pedido: "Vasito de avena Banana & Canela", desc: "Avena, banano, canela y chía.", precio: 1800, unidad: "u", img: img("avena-banana"), ia: true },
    { id: "avena-frutos-rojos", nombre: "Frutos Rojos", pedido: "Vasito de avena Frutos Rojos", desc: "Avena, yogur y fresas.", precio: 2000, unidad: "u", img: img("avena-frutos-rojos"), ia: true },
    { id: "avena-tropical", nombre: "Tropical", pedido: "Vasito de avena Tropical", desc: "Avena, mango y chía.", precio: 1800, unidad: "u", img: img("avena-tropical"), ia: true },
    { id: "avena-manzana", nombre: "Manzana & Canela", pedido: "Vasito de avena Manzana & Canela", desc: "Avena, manzana, canela y semillas.", precio: 1800, unidad: "u", img: img("avena-manzana"), ia: true },
  ],

  // Post del 3-abr ("menú actualizado"): CONFIRMAR que los precios sigan vigentes.
  mealprepVigente: false,
  mealprep: {
    proteinas: [
      { id: "mp-pollo-mechado", nombre: "Pollo mechado", precio: 8500, unidad: "kg" },
      { id: "mp-pollo-naranja", nombre: "Pollo naranja", precio: 8500, unidad: "kg" },
      { id: "mp-pollo-curry", nombre: "Pollo al curry", precio: 8500, unidad: "kg" },
      { id: "mp-pollo-teriyaki", nombre: "Pollo teriyaki", precio: 8500, unidad: "kg" },
      { id: "mp-chicken-tenders", nombre: "Chicken tenders", precio: 10000, unidad: "kg" },
      { id: "mp-salmon-chimichurri", nombre: "Salmón al chimichurri", precio: 11000, unidad: "kg" },
      { id: "mp-molida-vegetales", nombre: "Molida con vegetales", precio: 9000, unidad: "kg" },
      { id: "mp-albondigas", nombre: "Albóndigas en salsa", precio: 9500, unidad: "kg" },
      { id: "mp-tortas-res", nombre: "Tortas de res", precio: 9500, unidad: "kg" },
      { id: "mp-chuleta", nombre: "Chuleta lista", precio: 6000, unidad: "kg" },
      { id: "mp-muslitos", nombre: "Muslitos en salsa", precio: 6000, unidad: "kg" },
      { id: "mp-fajitas", nombre: "Fajitas mixtas", precio: 10000, unidad: "kg" },
      { id: "mp-milanesas", nombre: "Milanesas", precio: 11000, unidad: "kg" },
      { id: "mp-bistec", nombre: "Bistec arreglado", precio: 11000, unidad: "kg" },
      { id: "mp-res-estofado", nombre: "Trozos de res estofado", precio: 14000, unidad: "kg" },
      { id: "mp-carne-parrilla", nombre: "Carne parrilla", precio: 15000, unidad: "kg" },
      { id: "mp-carne-mechada", nombre: "Carne mechada", precio: 11000, unidad: "kg" },
      { id: "mp-birria", nombre: "Birria", precio: 12500, unidad: "kg" },
    ],
    cerdo: [
      { id: "mp-cerdo-agridulce", nombre: "Trozos de cerdo agridulce", precio: 8000, unidad: "kg" },
      { id: "mp-cerdo-frijol", nombre: "Trozos de cerdo con frijol", precio: 8000, unidad: "kg" },
      { id: "mp-pulled-pork", nombre: "Pulled pork", precio: 11000, unidad: "kg" },
      { id: "mp-frita", nombre: "Frita", precio: 9500, unidad: "kg" },
      { id: "mp-ahumada", nombre: "Ahumada", precio: 14000, unidad: "kg" },
      { id: "mp-cochinita", nombre: "Cochinita", precio: 9000, unidad: "kg" },
    ],
    arroces: [
      { id: "mp-arroz-pollo", nombre: "Arroz con pollo", precio: 6000, unidad: "kg" },
      { id: "mp-arroz-cantones", nombre: "Arroz cantonés", precio: 8000, unidad: "kg" },
      { id: "mp-arroz-cerdo", nombre: "Arroz con cerdo", precio: 7000, unidad: "kg" },
      { id: "mp-pinto", nombre: "Pinto", precio: 5500, unidad: "kg" },
    ],
    especiales: [
      { id: "mp-ceviche", nombre: "Ceviche", precio: 7000, unidad: "kg" },
    ],
  },

  // Fecha sin confirmar: CONFIRMAR vigencia.
  packsVigente: false,
  packs: [
    { id: "pack-dupla", nombre: "Pack Dupla/Mechada", desc: "1 kg de res + 1 kg de pollo mechado.", precio: 14500, unidad: "u", img: img("pack-dupla"), ia: true },
    { id: "pack-5-proteinas", nombre: "5 Proteínas de 500 g", desc: "Cinco proteínas en porciones de 500 g.", precio: 30000, unidad: "u", img: img("pack-5-proteinas"), ia: true },
    { id: "pack-easy", nombre: "Pack Easy", desc: "Desayuno: 1 kg de pinto + 500 g de mechada. Almuerzo: 1 kg de arroz con pollo, 600 g de ensalada rusa y 500 g de frijol molido.", precio: 22000, unidad: "u", img: img("pack-easy"), ia: true },
  ],

  servicios: {
    plan: ["Menú semanal preparado", "Menú personalizado", "Packs listos para calentar"], // precio POR CONFIRMAR
    loncheras: { nombre: "Loncheras infantiles saludables", precio: null, img: img("loncheras"), ia: true }, // precio POR CONFIRMAR
  },

  // Menú semanal (rota). Muro de nombres de §4.6.
  semanal: [
    "Trozos de cerdo con piña", "Muslitos en salsa", "Carne mechada", "Churrasco",
    "Trozos de pollo al pesto", "Pollo a la naranja", "Trocitos de lomo", "Bistec encebollado",
    "Filet de pollo grill", "Albóndigas a la boloñesa", "Tacos de pulled pork", "Ejecutivo con pollo maracuyá",
    "Trocitos de res en salsa gravy", "Muslitos de pollo en salsa roja", "Casado con chuleta", "Zucchini relleno",
    "Pollo napolitano", "Casado con pescado", "Guiso de costilla de res", "Pulled pork",
  ],
};

// Platos de la galería (§4.5), en orden.
export const GALERIA = [
  "chicken-fit", "beef-balance", "chicken-bowl", "green-bowl",
  "plato-ejecutivo", "pinto-andare", "tostada-aguacate", "pancakes-fruta",
];

// Índice plano por id: lo usan el carrito y los botones "+ Agregar".
export const ITEMS = (() => {
  const all = [
    ...MENU.almuerzos, ...MENU.desayunos, ...MENU.avena, ...MENU.packs,
    ...Object.values(MENU.mealprep).flat(),
  ];
  return Object.fromEntries(all.map((it) => [it.id, it]));
})();

// ¿Queda algún asset de IA? (el footer muestra "Imágenes de referencia")
export const HAY_IA = Object.values(ITEMS).some((it) => it.ia) || MENU.servicios.loncheras.ia;

// ₡3.900, como en sus flyers
export const fmt = (n) => "₡" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
