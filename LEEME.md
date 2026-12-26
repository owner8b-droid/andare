# ANDARE · propuesta visual (Structura)

Landing de una sola página para **ANDARE** (@an_da.re), comida saludable y variada en Paraíso, Cartago.
HTML/CSS/JS plano, sin build. El brief completo está en `CLAUDE.md`.

## Ver en local
Los módulos ES no corren con `file://`. Levantá un servidor en la raíz:

```sh
python3 -m http.server 5173   # → http://localhost:5173
```
(o Live Server en VS Code)

## Dónde se cambia qué
- **Precios, platos, links y datos del negocio:** `js/data.js` (`CONFIG` y `MENU`). Es la única fuente.
- **Colores y tipografía:** `css/tokens.css`.
- Un link con `null` en `CONFIG` (Uber Eats, PedidosYa) no se muestra.

## Estado por fase
- [x] Fase 0: base (estructura, vendors, fuentes, tokens, Lenis + GSAP, topbar con tema)
- [x] Fase 1: layout estático de las 10 secciones (contenido desde `data.js`, olas, estampilla, sello)
- [x] Fase 2: carrito y pedido por WhatsApp (falta probar el mensaje real en un teléfono)
- [x] Fase 3: motion base (reveals, hero, marquees con velocidad, def, disco de pedidos)
- [x] Fase 4: pins (build cenital con avena, galería horizontal)
- [x] Fase 5: detalles (nombres en arco, wipe del plan, física del cierre, cursor)
- [x] Fase 6: QA (Lighthouse, accesibilidad, contraste, teclado, reduced motion, CLS, revisión de diseño)
- [x] Fase 7: entrega (repo `owner8b-droid/andare`, Pages en `main` / root → https://andarecr.com/)

## Cómo funciona el pedido
- `js/cart.js`: estado en `localStorage` (`andare:pedido:v1`, con respaldo en memoria), sincronizado entre pestañas.
- "+ Agregar" suma 1 unidad. El meal prep va por kilo (paso de 1 kg; con `CONFIG.medioKilo = true` pasa a 0,5 kg).
- El drawer es un `<dialog>`: foco atrapado, Esc para cerrar, anuncios para lectores de pantalla.
- El botón "Enviar pedido por WhatsApp" abre `wa.me/50671860485` con el mensaje armado y el total sin envío.
- Fechas pasadas o inválidas no se envían: el mensaje dice "Para: por coordinar".

## Ajustes pedidos por el cliente (26-dic-2026)
Reemplazan lo que dice el brief en §4.4, §4.5 y §4.7:
- Se quitaron los dos pins (build y galería). El bowl pasó a ser un acompañante pequeño del menú.
- Orden nuevo: hero → bandas → definición → menú → **meal prep y packs** → menú semanal → plan → pedidos → visita → cierre.
- Botón "Armá tu meal prep" en el hero. En escritorio, "Proteínas" ya viene abierta.
- Los vasitos de avena son una tarjeta del carrusel con selector de sabor.
- Los resultados de QA de abajo son del 12-dic, anteriores a este cambio.

## Motion (Fase 3)
- `js/fx/reveal.js`: grupos con `data-reveal` (cascada) o `data-reveal="self"`. Solo opacity: nada sale del orden de tabulación.
- `js/fx/marquee.js`: bandas y nombres; velocidad × scroll, se invierten al subir, se pausan fuera de pantalla.
- `js/sections/hero.js`: intro (estado inicial puesto antes de pintar por un script en `<head>`), parallax con mouse y salida con scrub.
- `js/sections/build.js`: bowl compacto al lado del carrusel. Arranca completo; al tocarlo se vacía y cada toque (o las flechas) suma o quita un ingrediente. No depende del scroll.
- `js/sections/gallery.js`: carrusel del menú con scroll horizontal nativo, flechas y arrastre (escritorio) y swipe (móvil). Nunca frena el scroll vertical.
- `js/fx/arc-text.js`: nombres del menú semanal y títulos de tarjetas en arco (SplitText).
- `js/sections/plan.js`: wipe duotono ↔ color con scrub.
- `js/sections/end.js`: física con Matter.js (carga diferida). Arrastre en escritorio, toque en móvil; nunca bloquea el scroll; duerme cuando todo está quieto.
- `js/fx/cursor.js`: solo con mouse. "+ Agregar" sobre las tarjetas; un clic en la tarjeta agrega el plato (no cuenta si seleccionás texto).
- Con `prefers-reduced-motion` no corre nada de esto: queda el layout estático y el muro de nombres completo.

## Resultados de QA (12-dic-2026, sitio en vivo)
| Prueba | Resultado |
|---|---|
| Lighthouse móvil (3 corridas) | Performance 98 · Accessibility 100 · Best Practices 100 · SEO 100 (TBT 110–120 ms, LCP 1,6–1,9 s, CLS 0) |
| Lighthouse escritorio | 100 · 100 · 100 · 100 |
| axe-core (8 configuraciones) | 0 violaciones |
| CLS durante el scroll | escritorio 0,012 · móvil (scroll táctil) 0,006 |
| Teclado | 73 paradas de tab, ninguna sobre un elemento invisible; drawer con foco atrapado y Esc |
| Reduced motion | sin scrub, bowl armado con sus 5 pasos en lista, menú en grilla, marquees quietos |

Capturas por sección (1440×900 y 390×844): `qa/screens/` (carpeta local, no se publica).

## Vendors (copiados de npm, sin CDN)
gsap 3.15.1 (ScrollTrigger, SplitText, CustomEase) · lenis 1.3.30 · matter-js 0.20.0

## Fuentes (OFL, subset latino woff2)
Unbounded (variable 200–900) · Barlow Condensed 800 · Nunito Sans (variable 400–700) · Kaushan Script.
Barlow Condensed **no trae el glifo ₡**: se le agregó uno (la C con dos trazos) antes de hacer el subset.
Unbounded y Nunito Sans llevan el flag OVERLAP en sus glifos (lo exigen los rasterizadores de macOS en fuentes variables). La muesca de la E de Unbounded es parte del diseño de la fuente.
Ninguna de las 4 trae ✿ ✱ ●, y Barlow/Nunito no traen → ↗: separadores de marquee, flechas y puntos van como **SVG inline**.

## Contraste
`--rosa` (#E5337E) sobre crema da 3.70:1, así que solo va en texto grande o rellenos.
Para texto chico en magenta se usa `--rosa-texto` (#C2185B, 5.29:1).
`--lima` sobre verde (3.26:1) solo va en texto grande.

---

## POR CONFIRMAR con el dueño
- [ ] Dirección exacta o punto de retiro → `CONFIG.direccion`
- [ ] Horario de pedidos y entregas → `CONFIG.horario`; anticipación → `CONFIG.anticipacion`
- [ ] Zonas y costo de envío
- [ ] Formas de pago (¿SINPE Móvil?) → `CONFIG.pagos`
- [x] URL de Uber Eats → `CONFIG.uberEats` (confirmada el 12-dic-2026)
- [ ] URL de PedidosYa → `CONFIG.pedidosYa`
- [ ] Vigencia de precios del meal prep (post de abril) → `MENU.mealprepVigente`
- [ ] Vigencia de los packs → `MENU.packsVigente`
- [ ] ¿Venden medio kilo? → `CONFIG.medioKilo`
- [ ] Precio de loncheras infantiles y del plan nutricional
- [ ] Logo original en alta (SVG o PNG grande) → `assets/brand/logo.png` (hoy: `logo-provisional.webp`, recortado del flyer de meal prep)
- [ ] Re-muestrear la paleta del logo original y volver a medir contraste
- [ ] Aprobación del copy *(propuesto)*: definición de diccionario, "RICO DE VERDAD.", "¡A COMEEER!"

## Placeholders actuales
- **Fotos** (`img/*`): bloque de color con ilustración de línea y el nombre de archivo final con su medida. Los dibuja `js/render.js` (`media()`).
  Cuando subas una foto, guardala como `assets/img/<nombre>-<ancho>.webp` y agregá el nombre con sus anchos a `FOTOS` en `js/render.js`.
- **Recortes** (`cut/*`): ilustraciones propias, rasterizadas a WebP con alfa (`assets/cut/*-{400,600,700,1200,1400}.webp`); los SVG fuente están en `assets/cut/src/`.
  Para reemplazarlas por recortes reales, exportá los WebP con los mismos nombres y medidas.
- **Íconos, motivo, flor-sol, mapa y dibujos de línea:** `assets/svg/` (originales, no son placeholders).

## Fotos del cliente ya puestas (26-dic-2026)
| Archivo | Original (carpeta `andarex`) | Nota |
|---|---|---|
| `chicken-fit` | `…56-27.jpg` | |
| `beef-balance` | `…56-28 5.jpg` | baja resolución (400 px): pedir original |
| `chicken-bowl` | `…56-28 4.jpg` | baja resolución (432 px): pedir original |
| `plato-ejecutivo` | `…56-28 3.jpg` | baja resolución (428 px). CONFIRMAR que sea este plato |
| `tostada-aguacate` | `…56-27 3.jpg` | trae huevo y la descripción no lo menciona: CONFIRMAR |
| `avena-banana`, `avena-frutos-rojos` | `…56-28.jpg`, `frutosrojos.jpg` | |
| `avena-manzana`, `pinto-clasico`, `mealprep` | `…56-29 3.jpg` | recortes de la foto grupal. CONFIRMAR el pinto (trae hash brown) |

Sin usar, porque no hay plato en el menú: batido verde (`…56-27 2.jpg`), bowl de salmón (`…56-29 2.jpg`), "Opciones vegetarianas" (`…56-29.jpg`).

**Provisionales, recortados de los flyers de `andare2` (430–680 px): pedir las fotos originales.**
`green-bowl`, `pinto-andare`, `pancakes`, `avena-tropical` (platos aislados del texto), `loncheras`, y los packs como collage de fotos redondas (`-960.webp`, casi a tamaño real para que no se pixelen): `pack-5-proteinas` y `pack-easy` con las fotos de su propio flyer.
`pack-dupla` no tiene flyer: usa la res y el pollo mechado del flyer de 5 proteínas. CONFIRMAR.
Los `ia:true` se dejaron igual: CONFIRMAR con el dueño cuáles de estas fotos son reales.

## Assets pendientes (IA para reemplazar por fotos reales)
Todos los ítems con `ia:true` en `js/data.js`. Mientras quede alguno, el footer muestra "Imágenes de referencia".

| Archivo | Tipo | Medida |
|---|---|---|
| `img/chicken-fit`, `beef-balance`, `chicken-bowl`, `green-bowl`, `plato-ejecutivo`, `tostada-aguacate`, `pancakes` | foto 45° | 1200×1500 |
| `img/pinto-andare` | foto cenital | 1200×1500 |
| `img/avena-{banana,frutos-rojos,tropical,manzana}` | foto lateral | 1000×1250 |
| `img/mealprep` | foto cenital | 1600×1200 |
| `img/pack-{dupla,5-proteinas,easy}` | foto 45° | 1000×1250 |
| `img/loncheras` | foto 45° | 1200×900 |
| `cut/bowl-hero` | recorte 3/4 | 1400 px |
| `cut/bowl-vacio`, `cut/capa-{base,proteina,vegetales,semillas,salsa}` | recortes cenitales | 1200 px |
| `cut/{aguacate,tomate,brocoli,garbanzo,fresa,albahaca,limon,granola}` | recortes | 600 px |

## Dominio (26-dic-2026)
- **https://andarecr.com** (Namecheap, vence el 26-dic-2027). `www` y `owner8b-droid.github.io/andare/` redirigen ahí.
- DNS en Namecheap: 4 registros A en `@` (185.199.108–111.153) y CNAME `www` → `owner8b-droid.github.io`.
- El archivo `CNAME` de la raíz conecta el dominio con GitHub Pages: no borrarlo.

## SEO (26-dic-2026)
- `js/seo.js`: datos estructurados del negocio y del menú, generados desde `data.js`. Dirección y horario se agregan solos al llenar `CONFIG`; meal prep y packs, al poner `mealprepVigente` / `packsVigente` en `true`. Al cambiar el logo, actualizar también la ruta ahí.
- `sitemap.xml` (actualizar `lastmod` con cambios grandes), `robots.txt` y `404.html`.
- `_config.yml` evita que este archivo se publique en andarecr.com (sigue visible en el repo).
- Falta, con la cuenta del cliente: Perfil de Empresa en Google y Search Console (registro TXT en Namecheap + enviar el sitemap).
