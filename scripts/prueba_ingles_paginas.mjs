// Prueba de las páginas en inglés en Chrome (docs/roadmap/INGLES.md, etapa 1, paso 4, 28 de noviembre de 2026). Para cada página de "paginas"
// en scripts/en/textos.json, con el sitio armado y sin red:
//
// - La recorre en inglés en 1440 píxeles, sin provincia y con una elegida (?prov=02, CABA: un nombre que no pasa por EN.nom queda "CABA" y lo marca el control de CABA), y su gemela en castellano sin provincia: cada
//   vista de cada ficha (botones, opciones y OCDE), su "Ver tabla", el cuadro de la primera fila de cada gráfico, "Sobre los datos",
//   "Compartir y descargar", los minigráficos de "En cifras" y la lupa (con resultados, sin resultados y vacía). Con movimiento reducido, para
//   no esperar las animaciones.
// - Ningún error, ningún pedido fallido y ningún enlace a un archivo que no existe (resuelto desde la carpeta de cada página).
// - Nada en castellano a la vista: un texto que es igual en las dos páginas, o uno de la página en inglés con palabras que solo son castellanas,
//   es castellano que quedó, salvo los nombres de lugares de las tablas de la página y las siglas. Quedan afuera, por decisión del autor, los
//   resultados de la lupa y los nombres de los documentos de las fuentes (enlaces que abren otra pestaña).
// - Las mismas cifras en las dos páginas, en la vista inicial de cada ficha: la cifra destacada, los rótulos del gráfico y las celdas de "Ver
//   tabla", leídos con el formato de cada idioma (1.234,5 y 1,234.5; "50 mil" y "50,000").
// - En inglés: html lang="en", cada gráfico con su nombre ("Chart: ...") y CABA siempre como Buenos Aires City.
//
// El ancho de 320 a 390 píxeles lo mira prueba_320.mjs, que recorre también sitio/en/. Las palabras prohibidas y el glosario de los textos
// fuente, scripts/prueba_ingles.py. El Explorador de relaciones no usa
// datina.js y tiene su propio recorrido (scripts/recorrido_relaciones.mjs). Unos 2 minutos por página. Uso: node scripts/prueba_ingles_paginas.mjs [página...]
// Node 22 o más y Google Chrome (otra ruta: variable CHROME). Termina con 1 si algo falla.
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome, espera } from "./cdp.mjs";
import { HERRAMIENTAS_ENCUESTAS, recorrerEncuestas } from "./recorrido_encuestas.mjs";
import { paridad, recorrerArticulo, respuestas, servir } from "./recorrido_articulos.mjs";
import { compararRelaciones, recorrerRelaciones } from "./recorrido_relaciones.mjs";
import { HERRAMIENTAS_TABLERO, IGUAL_TABLERO, recorrerTablero } from "./recorrido_tableros.mjs";

const SITIO = normalize(fileURLToPath(new URL("../sitio/", import.meta.url)));
const TEXTOS = JSON.parse(readFileSync(fileURLToPath(new URL("./en/textos.json", import.meta.url)), "utf8"));
// el resumen de los datos (sitio/datos/fichas.js), y las filas de un CSV con sus comillas ("Allegrone de Fonte, Norma")
const RESUMEN = (t => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).resumen)(readFileSync(join(SITIO, "datos", "fichas.js"), "utf8"));
const filasCsv = t => t.split(/\r?\n/).filter(Boolean).map(l => [...l.matchAll(/("([^"]|"")*"|[^,]*)(,|$)/g)].slice(0, -1)
  .map(m => m[1].startsWith('"') ? m[1].slice(1, -1).replace(/""/g, '"') : m[1]));
// el perfil de provincia (etapa 5): provincia.html y tres de sus 24 copias (la Ciudad, que se llama distinto en inglés, Tierra del Fuego, con la
// Antártida y las Malvinas, y Chaco, la que revisa la prueba de páginas). Las copias no están en "paginas": usan la entrada de "provincia"
const COPIAS_PROV = ["provincia-caba", "provincia-tierra-del-fuego", "provincia-chaco"];
const TODAS = Object.keys(TEXTOS.paginas).concat("provincia" in TEXTOS.paginas ? COPIAS_PROV : []);
// --parte 2/5: una de varias partes que no se pisan y entre todas suman todas las páginas (pruebas.yml las corre a la vez, desde el 28 de
// diciembre de 2026). Van de la que más fichas tiene a la que menos, repartidas de a una, para que ninguna parte se lleve todas las largas
const parteDe = arg => {
  const m = /^(\d+)\/(\d+)$/.exec(arg || ""), k = m && +m[1], n = m && +m[2];
  if (!m || k < 1 || k > n) { console.error(`--parte pide algo como 2/5 y llegó "${arg}"`); process.exit(2); }
  const peso = pid => (TEXTOS.paginas[pid]?.fichas || []).length;
  return [...TODAS].sort((a, b) => peso(b) - peso(a) || (a < b ? -1 : 1)).filter((_, i) => i % n === k - 1);
};
const PEDIDAS = process.argv.slice(2);
const PAGS = PEDIDAS[0] === "--parte" ? parteDe(PEDIDAS[1]) : PEDIDAS.length ? PEDIDAS : TODAS;
if (!PAGS.length) { console.error("Ninguna página para revisar"); process.exit(2); }
const confDe = pid => TEXTOS.paginas[pid] || (pid.startsWith("provincia-") ? TEXTOS.paginas.provincia : null);
// los párrafos de la historia de las provincias en inglés: pueden nombrar en castellano lugares, personas e instituciones ("Juan de Garay",
// "cabildo"), así que no pasan por las palabras castellanas. Cada uno tiene que ser distinto del castellano y el armado controla que estén todos
const sinDuro = s => s.replace(/\u00a0/g, " ").normalize("NFC").trim();
const HISTORIA = new Set(Object.values(TEXTOS.historia || {}).filter(Array.isArray).flatMap(v => v.map(([, en]) => sinDuro(en))));
const TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".geojson": "application/json", ".csv": "text/csv; charset=utf-8", ".png": "image/png", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg"};
const archivoDe = ruta => {
  if (ruta.endsWith("/")) ruta += "index.html";
  else if (!/\.[a-z0-9]+$/i.test(ruta)) ruta += ".html";
  return normalize(join(SITIO, ruta));
};
const fallidos = [];
// las búsquedas de Google (Curiosidades, 29 de diciembre de 2026) llegan de una función de Cloudflare que acá no existe: se sirven unas de ejemplo.
// Con las horas antes del mediodía, que tienen el mismo número en los dos idiomas. null: Google no responde
const BUSQUEDAS = [{titulo: "river plate", fecha: "2026-12-29T14:05:00Z", trafico_n: 2000, noticias: [{titulo: "River presentó a su refuerzo", url: "https://ejemplo.com.ar/a", fuente: "Diario Ejemplo"},
  {titulo: "Cuándo juega River", url: "https://ejemplo.com.ar/b", fuente: "Otro diario"}]}, {titulo: "dólar hoy", fecha: "2026-12-29T13:30:00Z", trafico_n: 500, noticias: []},
  {titulo: "clima buenos aires", fecha: "2026-12-28T12:10:00Z", trafico_n: 0, noticias: null}];
let tendencias = null;
const servidor = createServer((req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, "http://local").pathname), archivo = archivoDe(ruta);
  if (ruta === "/api/tendencias") { res.writeHead(tendencias ? 200 : 503, {"Content-Type": "application/json"}); res.end(JSON.stringify(tendencias || {})); return; }
  if (!archivo.startsWith(SITIO)) { res.writeHead(403); res.end(); return; }
  try { const d = readFileSync(archivo); res.writeHead(200, {"Content-Type": TIPOS[extname(archivo)] || "application/octet-stream"}); res.end(d); }
  catch { fallidos.push(ruta); res.writeHead(404); res.end(); }
});
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const B = `http://127.0.0.1:${servidor.address().port}/`;
const ch = await abrirChrome(9700 + Math.floor(Math.random() * 200)), p = await ch.pestana();
await p.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: "reduce"}]});

// lo que se ve: los textos (sin los resultados de la lupa ni los nombres de los documentos de las fuentes), los cuadros y los atributos
const JUNTAR = `(() => {
  const fuera = e => e.closest && e.closest('a[target="_blank"], .busca-res [role="option"], .idioma-btn, .lupa-atajo, #tendencias [lang="es"], .creditos li, .cat-dic [lang="es"], .cat-filas [lang="es"], .cat-otros [lang="es"], #constitucion [lang="es"], script, style');
  const t = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const s = n.nodeValue.trim(); if (s && !fuera(n.parentElement) && n.parentElement.getClientRects().length) t.push(s); }
  document.querySelectorAll("[aria-label],[aria-roledescription],[title],[placeholder],[alt]").forEach(e => { if (!fuera(e)) ["aria-label", "aria-roledescription", "title", "placeholder", "alt"].forEach(a => e.getAttribute(a) && t.push(e.getAttribute(a))); });
  return t;
})()`;
// Deportes (28 de diciembre de 2026): los tableros con una lista ("Ver todos" y el panel de cada fila, con sus desplegables). Da los textos de
// cada panel, uno por uno, y deja la lista como estaba
const PANELES = id => `(async () => {
  const f = document.getElementById("${id}"), pausa = ms => new Promise(r => setTimeout(r, ms)), t = [];
  const juntar = r => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const s = n.nodeValue.trim(); if (s) t.push(s); }
    r.querySelectorAll("[aria-label],[title],[alt]").forEach(e => ["aria-label", "title", "alt"].forEach(a => e.getAttribute(a) && t.push(e.getAttribute(a)))); };
  const mas = f.querySelector(".dep-mas"), abrir = mas && mas.getAttribute("aria-expanded") === "false";
  if (abrir) { mas.click(); await pausa(350); }
  const n = f.querySelectorAll(".grafico [data-i]").length;
  for (let i = 0; i < n; i++) {
    const b = f.querySelectorAll(".grafico [data-i]")[i];
    if (b.getAttribute("aria-expanded") !== "true" && b.getAttribute("aria-pressed") !== "true") b.click();
    await pausa(15); juntar(f.querySelector(".grafico"));
  }
  if (abrir) { f.querySelector(".dep-mas")?.click(); await pausa(350); }
  return [...new Set(t)];
})()`;
// las cifras de la vista inicial de una ficha: la destacada, los rótulos del gráfico y las celdas de "Ver tabla"
const CIFRAS = id => `(async () => {
  const f = document.getElementById("${id}"), b = f.querySelector(".ver-tabla");
  if (b && b.getAttribute("aria-expanded") !== "true") { b.click(); await new Promise(r => setTimeout(r, 700)); }
  const r = {clave: f.querySelector(".clave .num")?.textContent || "", graf: [...f.querySelectorAll(".grafico svg text:not(.etq)")].map(t => t.textContent),
    tabla: [...f.querySelectorAll(".tabla-datos td.n")].map(t => t.textContent)};
  if (b && b.getAttribute("aria-expanded") === "true") b.click();
  f.querySelector(".tabla-datos")?.remove();
  return r;
})()`;
// los números de un texto, con el formato de cada idioma
// los ejes cortos del inglés ("600K", "1.2M") valen lo mismo que "600 mil" y "1,2 M", y las palabras de cada idioma ("737 mil millones" y
// "737 billion", "1.292 mil" y "1,292 thousand", "2,5 billones" y "2.5 trillion") valen lo mismo
const numeros = (s, idioma) => [...String(s).replace(/\d+\.[ªº]|\d+°(?= grado)|\d+(st|nd|rd|th)\b/g, " ").matchAll(/[−-]?\d[\d.,]*(\s*(?:mil millones\b|mil\b|millones\b|millón\b|billones\b|billón\b|million\b|billion\b|trillion\b|thousand\b)|\s?[KM](?![\p{L}\d]))?/gu)].map(m => {
  let t = m[0].replace(/\s*(mil millones|mil|millones|millón|billones|billón|million|billion|trillion|thousand|K|M)$/, "").replace("−", "-");
  t = idioma === "es" ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  let v = parseFloat(t);
  if (/mil millones$|billion$/.test(m[0])) v *= 1e9;
  else if (/billones$|billón$|trillion$/.test(m[0])) v *= 1e12;
  else if (/(mil|thousand|K)$/.test(m[0])) v *= 1000;
  else if (/(millones|millón|million|M)$/.test(m[0])) v *= 1e6;
  return Math.round(v * 1e4) / 1e4;
}).filter(v => !Number.isNaN(v));

// lo que mostró la vista previa de una tabla del Catálogo en cada idioma: es el mismo archivo
const extraPrevia = {};
async function recorrer(url, idioma, completo, provGuardada = null) {
  const vistos = new Set(), rotos = new Set(), errores = [];
  await p.tamano(1440, 900);
  await p.ir(url, 2000);
  // la provincia elegida queda guardada en el navegador: sin ?prov=, la página se abre sin ninguna
  if (!url.includes("prov=")) { await p.eval(`localStorage.clear(); ${provGuardada ? `localStorage.setItem("prov", "${provGuardada}")` : ""}`); await p.ir(url, 2000); }
  await p.recorrer(900, 60); await espera(600);
  const juntar = async () => (await p.eval(JUNTAR)).forEach(s => vistos.add(s.normalize("NFC")));
  await juntar();
  const fichas = await p.eval(`[...document.querySelectorAll("article.ficha")].map(f => f.id)`);
  const cifras = {};
  for (const id of fichas) {
    // en las páginas con capítulos se ve uno por vez (.cap-fuera): se abre el de la ficha. Sin eso su gráfico no se dibuja y sus textos no se leen.
    // Por ahora solo en Deportes (28 de diciembre de 2026): falta en las demás páginas con capítulos, que nunca se revisaron así
    if (/\/deportes(\?|$)/.test(url)) { await p.eval(`(() => { const f = document.getElementById("${id}");
      for (const a of document.querySelectorAll('.tema > nav.capitulos a[href^="#g-"]')) { if (f.getClientRects().length) break; a.click(); } })()`); }
    await p.eval(`document.getElementById("${id}").scrollIntoView({block: "center"})`); await espera(500);
    if (completo !== "sin-cifras") cifras[id] = await p.eval(CIFRAS(id));
    const n = await p.eval(`document.querySelectorAll("#${id} .conmutador button, #${id} .ocde-conm button").length`);
    const sel = await p.eval(`[...document.querySelectorAll("#${id} select")].map(s => s.options.length)`);
    const pasos = [["nada"], ...[...Array(n).keys()].map(i => ["b", i])];
    // un selector largo (las 250 áreas de concesión de Petróleo y gas) se recorre con una muestra pareja de 30 opciones, la primera y la última
    // incluidas: recorrerlas todas tardaba 15 minutos. Las frases cambian con el dato ("no gas", miles o millones, "less than 0.1%"), así que
    // una variante que solo da un área puede quedar afuera de la muestra: una forma nueva de frase se prueba con un área que la dé
    const MUESTRA = 30;
    sel.forEach((k, s) => { const ops = k <= MUESTRA ? [...Array(k).keys()] : [...new Set([...Array(MUESTRA).keys()].map(i => Math.round(i * (k - 1) / (MUESTRA - 1))))];
      for (const o of ops) pasos.push(["s", s, o]); });
    for (const paso of pasos) {
      if (paso[0] === "b") await p.eval(`document.querySelectorAll("#${id} .conmutador button, #${id} .ocde-conm button")[${paso[1]}].click()`);
      if (paso[0] === "s") await p.eval(`(() => { const s = document.querySelectorAll("#${id} select")[${paso[1]}]; s.selectedIndex = ${paso[2]}; s.dispatchEvent(new Event("change", {bubbles: true})); })()`);
      await espera(350);
      await p.eval(`(() => { const g = document.querySelector("#${id} .grafico"); const f = g?.querySelector("g.f");
        f?.dispatchEvent(new PointerEvent("pointerenter", {bubbles: true, pointerType: "mouse"}));
        const r = g?.querySelector("svg rect[fill=transparent]"); if (r) { const b = r.getBoundingClientRect();
          r.dispatchEvent(new PointerEvent("pointermove", {bubbles: true, pointerType: "mouse", clientX: b.x + b.width / 2, clientY: b.y + b.height / 2})); }
        const b = document.querySelector("#${id} .ver-tabla"); if (b && b.getAttribute("aria-expanded") !== "true") b.click();
        document.querySelectorAll("#${id} details").forEach(d => d.open = true); })()`);
      await espera(450);
      await juntar();
      if (await p.eval(`!!document.querySelector("#${id} .grafico [data-i]")`)) (await p.eval(PANELES(id))).forEach(s => vistos.add(s.normalize("NFC")));
      await p.eval(`(() => { const b = document.querySelector("#${id} .ver-tabla"); if (b && b.getAttribute("aria-expanded") === "true") b.click();
        document.querySelector("#${id} .tabla-datos")?.remove(); document.querySelectorAll("#${id} details").forEach(d => d.open = false); })()`);
    }
    // el historial entre dos clubes, dado vuelta: el nombre del club de la izquierda pasa a la derecha, con sus textos
    if (await p.eval(`!!document.querySelector("#${id} #hc-cambiar")`)) {
      const izq = await p.eval(`document.getElementById("hc-a").value`);
      await p.eval(`document.getElementById("hc-cambiar").click()`); await espera(500); await juntar();
      if (await p.eval(`document.getElementById("hc-b").value`) !== izq) errores.push(`${id}: el botón de cambiar de lado no da vuelta los clubes`);
    }
  }
  // el perfil de provincia con una elegida: comparar con otra jurisdicción, las capas, los niveles y el fondo del mapa de escuelas y hospitales,
  // una búsqueda, la ficha de su primer resultado, una sin resultados y la tabla por departamento. Las cifras: las tarjetas, los censos y lo de las
  // escuelas y los hospitales (los puestos no: el castellano los da con número, "3.ª", y el inglés con letras, "third")
  if (await p.eval(`!!document.getElementById("prov-grid") && !!document.body.dataset.prov`)) {
    for (let k = 0; k < 60 && !(await p.eval(`!!document.querySelector("#est-lead")?.textContent.trim()`)); k++) await espera(250);
    await p.eval(`(() => { const s = document.getElementById("compara-sel"); if (s) { s.selectedIndex = 1; s.dispatchEvent(new Event("change", {bubbles: true})); } })()`);
    await espera(500); await juntar();
    const est = async () => (await p.eval(`[...document.querySelectorAll("#est-lead, #est-tabla td")].map(e => e.textContent)`));
    const cifrasEst = await est();
    for (const caja of ["est-capa", "est-nivel", "est-fondo"]) {
      const n = await p.eval(`document.querySelectorAll("#${caja} button").length`);
      for (let i = 0; i < n; i++) { await p.eval(`document.querySelectorAll("#${caja} button")[${i}].click()`); await espera(400); await juntar(); }
    }
    await p.eval(`document.querySelector('#est-capa button[data-m="e"]')?.click()`); await espera(300);
    for (const q of ["escuela", "zzqx"]) {
      await p.eval(`(() => { const e = document.getElementById("est-q"); e.value = ${JSON.stringify(q)}; e.dispatchEvent(new Event("input", {bubbles: true})); })()`);
      await espera(400); await juntar();
      await p.eval(`document.querySelector("#est-resultados button[data-i]")?.click()`); await espera(500); await juntar();
    }
    await p.eval(`document.querySelectorAll("#prov-est details, .est-tabla-desp, details").forEach(d => d.open = true)`); await espera(300); await juntar();
    if (completo !== "sin-cifras") cifras.perfil = await p.eval(`({clave: "", graf: [...document.querySelectorAll("#prov-grid .dp-num, #prov-destaca .dp-num, #prov-censos .dp-num, #prov-censos td")].map(e => e.textContent),
      tabla: ${JSON.stringify(cifrasEst)}})`);
  }
  // las tres herramientas (29 de diciembre de 2026), en los estados que sus botones no dan solos y con las cifras de cada uno. El grado ("6° grado",
  // "6th grade") no es una cifra: numeros() saca el inglés y acá sale el castellano
  const cambiar = async (sel, v, ev = "change") => { await p.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.value = ${JSON.stringify(v)};
    e.dispatchEvent(new Event("${ev}", {bubbles: true})); })()`); await espera(400); };
  // ("through Q3 2026" es "hasta el tercero de 2026": el número del trimestre no es una cifra)
  const estado = async (nombre, sel) => { await juntar(); if (completo !== "sin-cifras") cifras[nombre] = {clave: "", graf: [], tabla:
    await p.eval(`[...document.querySelectorAll(${JSON.stringify(sel)})].map(e => e.textContent.replace(/\\b6°/g, "").replace(/\\bthrough Q[1-4]\\b/g, ""))`)}; };
  const cuadro = async sel => { await p.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return; e.scrollIntoView({block: "center"}); const b = e.getBoundingClientRect();
    for (const t of ["pointerenter", "pointermove"]) e.dispatchEvent(new PointerEvent(t, {bubbles: true, pointerType: "mouse", clientX: b.x + b.width / 2, clientY: b.y + b.height / 2})); })()`); await espera(250); };
  // Diagnóstico educativo: cada tema sin provincias, con una de cada caso (la Ciudad, con comunas; Buenos Aires, con partidos; Neuquén, con su
  // aclaración; La Pampa, con la escolarización cerca de 100; Tierra del Fuego, con pocos departamentos), con dos y con las seis que entran
  if (await p.eval(`!!document.getElementById("dx-tema")`)) {
    const temas = await p.eval(`[...document.querySelectorAll("#dx-tema option")].map(o => o.value)`);
    for (const cods of [[], ["02"], ["06"], ["58"], ["42"], ["94"], ["22", "34"], ["02", "06", "10", "14", "18", "22"]]) {
      await p.eval(`(document.querySelector(".dx-limpiar") || document.querySelector(".dx-quitar"))?.click()`); await espera(200);
      for (const c of cods) await cambiar("#dx-sumar", c);
      const hay = await p.eval(`document.querySelectorAll(".dx-quitar").length`);
      if (hay !== cods.length) errores.push(`Diagnóstico: con ${cods.length} provincias pedidas hay ${hay}`);
      for (const t of temas) { await cambiar("#dx-tema", t); await estado(`dx-${t}-${cods.join("-") || "pais"}`, ".dx-cifra, .dx-pos, .dx-linea, .dx-lista li, .dx-tabla td.n, .dx-conjunto, .dx-contexto, #dx-no-dice li"); }
    }
  }
  // Departamentos: los indicadores en el país y con un departamento elegido en tres provincias (uno chico, un partido y una comuna), el cuadro de
  // un departamento, uno que no existe y la vuelta a todo el mapa
  if (await p.eval(`!!document.getElementById("mp-buscar")`)) {
    const inds = await p.eval(`[...document.querySelectorAll("#mp-ind option")].map(o => o.value)`), LADO = "#mp-elegido, #mp-lista li span, #mp-nota, #tip, .mp-ley";
    // la lista de departamentos se arma con el primer foco del buscador (sin ventana, focus() puede no avisar: se manda también el aviso)
    await p.eval(`(() => { const b = document.getElementById("mp-buscar"); b.focus(); b.dispatchEvent(new FocusEvent("focus")); })()`);
    for (let k = 0; k < 40 && !(await p.eval(`document.querySelectorAll("#mp-deps option").length`)); k++) await espera(250);
    await cambiar("#mp-buscar", "zzqx"); await estado("mp-no", "#mp-elegido");
    const deps = await p.eval(`[...document.querySelectorAll("#mp-deps option")].map(o => o.value)`);
    for (const d of [null, "Lihuel Calel (", "La Matanza (", "Comuna 1 ("]) {
      if (d) { const op = deps.find(x => x.startsWith(d)); if (!op) { errores.push(`Departamentos: no está ${d} en la lista`); continue; } await cambiar("#mp-buscar", op); }
      for (const k of inds) { await cambiar("#mp-ind", k); await cuadro("path.dep"); await estado(`mp-${d ? d.slice(0, -2) : "pais"}-${k}`, LADO); }
    }
    await p.eval(`document.getElementById("mp-pais").click()`); await espera(400); await estado("mp-vuelta", LADO);
  }
  // Ordenar las 24: los pesos en cero, uno solo, desparejos y otra vez iguales, con la lectura, el orden de las 24 y el cuadro de la primera
  if (await p.eval(`!!document.getElementById("ix-pesos")`)) {
    const IX = "#ix-lectura, #ix-nota, .ix-peso output, #tip, #f-indice .grafico g.f text";
    for (const w of [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 5], [5, 0, 0, 0, 0, 1, 2], [0, 5, 1, 1, 3, 0, 0]]) {
      await p.eval(`document.querySelectorAll("#ix-pesos input").forEach((e, i) => { e.value = ${JSON.stringify(w)}[i]; e.dispatchEvent(new Event("input", {bubbles: true})); })`);
      await espera(400); await cuadro("#f-indice .grafico g.f"); await estado("ix-" + w.join(""), IX);
    }
    await p.eval(`document.getElementById("ix-reset").click()`); await espera(400); await cuadro("#f-indice .grafico g.f"); await estado("ix-iguales", IX);
  }
  // Sobre nosotros (29 de diciembre de 2026): los créditos de las imágenes, abiertos. Los nombres de las personas, los clubes y los autores se escriben
  // igual en los dos idiomas, así que cada línea se mira aparte y no con los demás textos: en inglés, el nombre, el autor (sin lo que 03 escribe en
  // castellano) y una licencia de la lista, y tantas líneas como en castellano
  const cred = await p.eval(`(() => { const d = [...document.querySelectorAll("details.creditos")]; d.forEach(x => { x.open = true; });
    return d.map(x => [...x.querySelectorAll("li")].map(l => [l.textContent, l.querySelector("a").textContent])); })()`);
  if (cred.length) {
    await juntar();
    cred.forEach((l, i) => { cifras[`creditos-${i}`] = {clave: String(l.length), graf: [], tabla: []}; });
    if (idioma === "en") cred.flat().map(x => x.map(y => y.replace(/\u00a0/g, " "))).forEach(([t, autor]) => {
      const lic = t.slice(t.indexOf(": " + autor + ", ") + autor.length + 4);
      if (!/^(public domain|free use with attribution|CC0|CC BY(-SA)? \d\.\d( [a-z]{2})?)$/.test(lic) || /desconocido|registrada por|obra derivada|fotógrafo|autor sin/.test(t) || /Todo el país|^CABA/.test(t))
        errores.push(`créditos: «${t.slice(0, 160)}» no quedó en inglés`);
    });
  }
  // Contacto: el formulario con la ficha de "Report an error", cada aviso y el respaldo. Sin mandar nada: las respuestas de la función son de ejemplo, y no
  // se prueba la que abre el programa de correo
  if (await p.eval(`!!document.getElementById("form-correo")`)) {
    await p.ir(url + (url.includes("?") ? "&" : "?") + "ficha=f-salarios&p=" + encodeURIComponent(idioma === "en" ? "Where is pay higher?" : "¿Dónde se gana más?"), 1200); await juntar();
    for (const e of ["mensaje_corto", "mensaje_largo", "correo", "demasiado_rapido", ""]) {
      await p.eval(`(async () => { window.fetch = async () => ({ok: ${!e}, status: ${e ? 400 : 200}, json: async () => (${JSON.stringify(e ? {error: e} : {ok: true})})});
        const f = document.getElementById("form-correo"); f.querySelector(".form-respaldo").hidden = false; f.querySelector("textarea").value = "123456789012345678901234567890";
        f.requestSubmit(); await new Promise(r => setTimeout(r, 200)); })()`);
      if (e && !await p.eval(`document.querySelector("#form-correo .form-estado").textContent.trim()`)) errores.push(`Contacto: sin aviso para ${e}`);
      await juntar();
    }
    if (!await p.eval(`!document.getElementById("correo-gracias").hidden`)) errores.push("Contacto: no se ve el agradecimiento");
  }
  // Artículos (29 de diciembre de 2026): cada respuesta, por su artículo, los filtros por tema y los datos breves, con su gráfico
  // (el menú de Historias también tiene una respuesta, en todas las páginas)
  if (await p.eval(`!!document.getElementById("art-grid")`)) {
    if (completo !== "sin-cifras") (await p.eval(`[...document.querySelectorAll("#art-grid .art-resp")].map(e => [e.dataset.art, e.textContent])`))
      .forEach(([a, t]) => { if (!t.trim()) errores.push(`Artículos: ${a} sin respuesta`); cifras[`resp-${a}`] = {clave: t.replace(/(\d{4})[-–](?=\d{4})/g, "$1 "), graf: [], tabla: []}; });
    const n = await p.eval(`document.querySelectorAll(".art-filtros button").length`);
    if (n < 5) errores.push(`Artículos: ${n} botones de filtro`);
    for (let i = 0; i < n; i++) { await p.eval(`document.querySelectorAll(".art-filtros button")[${i}].click()`); await espera(120); await estado(`filtro-${i}`, ".art-cuenta"); }
    await p.eval(`document.querySelector(".art-filtros button").click(); document.getElementById("breves-lista").scrollIntoView()`); await p.recorrer(900, 60); await espera(800);
    // ("doce meses" y "12 months", y el inglés de los turistas dice los años de la serie, que en castellano están solo en la descripción)
    await juntar();
    if (completo !== "sin-cifras") cifras.breves = {clave: "", graf: [], tabla: (await p.eval(`[...document.querySelectorAll("#breves-lista svg text:not(.etq), #breves-lista p")].map(e => e.textContent)`))
      .map(t => t.replace(/\bdoce meses\b/g, "12 meses").replace(/From \d{4} through \d{4}, the highest annual number/, "the highest annual number"))};
    if (!(await p.eval(`document.querySelectorAll("#breves-lista svg").length`))) errores.push("Artículos: los datos breves no dibujaron ningún gráfico");
  }
  // el Catálogo: las 365 tablas a la vista con su diccionario abierto, los filtros, una búsqueda sin resultados y tres vistas previas. Lo que trae cada
  // archivo queda en castellano y marcado (lang="es"). Las cifras de cada tabla las compara scripts/prueba_ingles.py
  if (await p.eval(`!!document.getElementById("cat-lista")`)) {
    await estado("cat-inicio", "#cat-cuenta, #cat-mas");
    for (let k = 0; k < 40 && await p.eval(`!document.getElementById("cat-mas").hidden`); k++) await p.eval(`document.getElementById("cat-mas").click()`);
    await p.eval(`document.querySelectorAll("#cat-lista .cat-previa").forEach(d => d.hidden = false)`); await espera(300);
    await juntar();
    const dic = await p.eval(`[document.querySelectorAll("#cat-lista > .cat-item").length, [...document.querySelectorAll("#cat-lista .cat-dic")].filter(d => d.getClientRects().length).length]`);
    if (!dic[0] || dic[0] !== dic[1]) errores.push(`Catálogo: ${dic[1]} diccionarios a la vista para ${dic[0]} tablas`);
    await p.eval(`document.querySelectorAll("#cat-lista .cat-previa").forEach(d => d.hidden = true)`);
    const quedan = await p.eval(`document.querySelectorAll("#cat-lista > [hidden]").length`);
    if (quedan) errores.push(`Catálogo: quedan ${quedan} tablas sin mostrar`);
    (await p.eval(`[...document.querySelectorAll(".cat-filtros option, #cat-tema option, #cat-org option, #cat-cob option, #cat-anio option")].map(o => o.textContent)`)).forEach(s => vistos.add(s.normalize("NFC")));
    for (const [id, v] of [["cat-tema", 1], ["cat-org", 3], ["cat-cob", 1], ["cat-anio", 5]]) {
      await p.eval(`(() => { const s = document.getElementById("${id}"); s.selectedIndex = ${v}; s.dispatchEvent(new Event("change", {bubbles: true})); })()`); await estado(`cat-${id}`, "#cat-cuenta, #cat-mas");
    }
    await p.eval(`document.getElementById("cat-limpiar").click()`); await cambiar("#cat-q", "zzqx", "input"); await estado("cat-nada", "#cat-cuenta");
    await p.eval(`document.getElementById("cat-limpiar").click()`);
    for (const n of ["empleo_provincias", "rutas_exportaciones", "nombres_serie"]) {
      await cambiar("#cat-q", n, "input"); await p.eval(`document.querySelector("#cat-${n} .cat-ver").click()`);
      for (let k = 0; k < 40 && !(await p.eval(`!!document.querySelector("#cat-${n} .cat-filas table")`)); k++) await espera(250);
      await juntar();
      const v = await p.eval(`(() => { const x = document.querySelector("#cat-${n} .cat-filas table"); return x && {cap: x.caption.textContent, celdas: [...x.querySelectorAll("th, td")].map(c => c.textContent).join("|"),
        marcada: x.tHead.lang === "es" && x.tBodies[0].lang === "es"}; })()`);
      if (!v || !v.celdas) { errores.push(`Catálogo: la vista previa de ${n} no se armó`); continue; }
      if (idioma === "en" ? !v.marcada : v.marcada) errores.push(`Catálogo: lo que trae ${n} se marca con lang="es" en inglés y solo en inglés`);
      if (completo !== "sin-cifras") { cifras[`previa-${n}`] = {clave: v.cap, graf: [], tabla: []}; (extraPrevia[n] ||= {})[idioma] = v.celdas; }
      if (extraPrevia[n]?.es && extraPrevia[n]?.en && extraPrevia[n].es !== extraPrevia[n].en) errores.push(`Catálogo: la vista previa de ${n} no trae lo mismo en los dos idiomas`);
    }
    await p.eval(`document.getElementById("cat-limpiar").click()`);
  }
  // Salud democrática y Mapa de creencias (29 de diciembre de 2026): cada vista, pregunta, encuesta, período, punto y año, y la tabla, con las cifras de
  // cada estado. (Sin la provincia guardada nada más: no la usan.) Los años de un período no son un número negativo, y las cantidades que el castellano
  // escribe con letras, o la escala que el inglés aclara, van iguales en los dos
  const enc = HERRAMIENTAS_ENCUESTAS[url.split("?")[0].split("/").pop()];
  if (enc && completo !== "sin-cifras") {
    const estados = await recorrerEncuestas(p, enc), igual = t => t.replace(/(\d)[-–](?=\d)/g, "$1 ").replace(/\btrece puntos\b/, "13 puntos").replace(/\bseis puntos\b/, "6 puntos")
      .replace(/\bCC\sBY(-\w+)*\s4\.0\b/g, "")
      .replace(/5 to 7 on a scale of 1 to 7\) that/, "5 to 7 of 7) that");
    if (!(await p.eval(`document.getElementById("${enc}-falla").hidden`))) errores.push("la herramienta muestra su aviso de falla");
    if (estados.length < 300) errores.push(`el recorrido dio ${estados.length} estados: la herramienta no se armó entera`);
    for (const {k, textos} of estados) { textos.forEach(t => vistos.add(t.normalize("NFC"))); cifras[k] = {clave: "", graf: [], tabla: textos.map(igual)}; }
  }
  // Migración interna e Historia de los gobiernos (29 de diciembre de 2026): cada vista, jurisdicción, flujo y departamento, y cada época y gobierno con
  // sus pestañas y sus detalles, con las cifras de cada estado. IGUAL_TABLERO: lo que cada idioma escribe distinto y vale lo mismo
  const tab = HERRAMIENTAS_TABLERO[url.split("?")[0].split("/").pop()];
  if (tab && completo !== "sin-cifras") {
    const estados = await recorrerTablero(p, tab), igual = IGUAL_TABLERO[tab][idioma] || (t => t);
    if (!(await p.eval(`document.getElementById("${tab}-falla").hidden`))) errores.push("la herramienta muestra su aviso de falla");
    if (estados.length < 1000) errores.push(`el recorrido dio ${estados.length} estados: la herramienta no se armó entera`);
    for (const {k, textos} of estados) { textos.forEach(t => vistos.add(t.normalize("NFC"))); cifras[k] = {clave: "", graf: [], tabla: textos.map(igual)}; }
  }
  // Consultas con IA: la pregunta del enlace y el aviso de una pregunta corta (sin mandar nada). Las respuestas y los errores, en prueba_consulta_ia_pagina.mjs
  if (await p.eval(`!!document.getElementById("ia-form")`)) {
    await p.ir(url + (url.includes("?") ? "&" : "?") + "q=" + encodeURIComponent("¿Cuánto se gana en Neuquén?"), 800); await juntar();
    if (!(await p.eval(`document.getElementById("ia-estado").textContent.trim()`))) errores.push("Consultas con IA: no avisa que la pregunta quedó escrita");
    vistos.add(await p.eval(`document.getElementById("ia-estado").textContent`));
    await p.eval(`document.getElementById("ia-pregunta").value = "a"; document.getElementById("ia-enviar").click()`); await espera(150); vistos.add(await p.eval(`document.getElementById("ia-estado").textContent`));
  }
  // Usar los datos: todas las fechas del calendario
  if (await p.eval(`!!document.getElementById("cal-datos")`)) {
    await p.eval(`document.querySelector("#cal-datos + .ver-mas")?.click()`); await juntar();
    if (completo !== "sin-cifras") cifras["calendario"] = {clave: "", graf: [], tabla: await p.eval(`[...document.querySelectorAll("#cal-datos li")].map(l => l.querySelector(".cal-fecha").textContent + " " + l.querySelector(".cal-inf").textContent)`)};
  }
  // Cruces (29 de diciembre de 2026): sus tres pestañas, cada una con el panel a la vista (con el panel escondido no dibuja). La dispersión, con
  // cada indicador en los dos ejes en tres combinaciones (las frases de la lectura cambian con la fuerza, el valor p, los períodos y la
  // jurisdicción que más pesa), los logaritmos, el tamaño, lo que queda fuera del cálculo, el cuadro de un punto y los años. La matriz, con el
  // cuadro de sus celdas. Y la regresión, sin variables, con una, con cuatro, con una quinta y con dos que miden lo mismo. (NO_CIFRAS:
  // lo que un idioma escribe con números y el otro con letras: "6° grado", "segundo trimestre" y "doce meses")
  if (await p.eval(`!!document.getElementById("cx-x")`)) {
    const CX_LEER = `const NO_CIFRAS = /\\b6°|\\bQ[1-4]\\b|\\bin 12 months\\b/g, f = document.getElementById("f-cruces"), t = window.__cx ||= {textos: new Set(), cifras: []};
      const CX = "#cx-stats b, #cx-stats .aclara, #cx-lectura, #cx-residuos li, #cx-fuentes, #cx-tabla td, #cx-tabla th, #cx-anio-v, #cx-play, #cx-fuera-estado, .cx-r, #cm-matriz-nota, #cm-lectura, #cm-tabla td, #cm-tabla th, #cm-aviso, #tip";
      const leer = () => { const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const s = n.nodeValue.trim(); if (s && n.parentElement.getClientRects().length) t.textos.add(s); }
        f.querySelectorAll("[aria-label], optgroup[label]").forEach(e => t.textos.add(e.getAttribute("aria-label") || e.label));
        [...f.querySelectorAll(CX), document.getElementById("tip")].filter(e => e && (e.id !== "tip" || e.classList.contains("on")) && e.getClientRects().length).forEach(e => t.cifras.push(e.textContent.replace(NO_CIFRAS, "")));
        f.querySelectorAll(".cx-punto, .cx-celda").forEach(e => t.cifras.push(e.getAttribute("aria-label").replace(NO_CIFRAS, "")));
        const c = document.getElementById("tip"); if (c?.classList.contains("on")) { const v = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); for (let n; (n = v.nextNode());) if (n.nodeValue.trim()) t.textos.add(n.nodeValue.trim()); } };
      const $i = id => document.getElementById(id), poner = (id, v) => { $i(id).value = v; $i(id).dispatchEvent(new Event("change", {bubbles: true})); };
      const marcar = (id, v) => { if ($i(id).checked !== v) $i(id).click(); }, pausa = ms => new Promise(r => setTimeout(r, ms));`;
    // cada paso guarda lo que leyó en la página y lo entrega al final, con su nombre
    const paso = async (nombre, js) => {
      const r = await p.eval(`(async () => { window.__cx = null; ${CX_LEER} ${js}; return {textos: [...t.textos], cifras: t.cifras}; })()`);
      if (!r.cifras.length) errores.push(`Cruces, ${nombre}: no se leyó nada`);
      r.textos.forEach(s => vistos.add(s.normalize("NFC")));
      if (completo !== "sin-cifras") cifras[`cx-${nombre}`] = {clave: "", graf: [], tabla: r.cifras};
    };
    await p.eval(`document.getElementById("tab-cx-disp").click()`); await espera(400);
    for (const k of [1, 7, 23]) await paso(`pares-${k}`, `const ids = [...$i("cx-x").options].map(o => o.value);
      for (let i = 0; i < ids.length; i++) { poner("cx-x", ids[i]); poner("cx-y", ids[(i + ${k}) % ids.length]); leer(); if (i % 8 === 0) await pausa(0); }`);
    await paso("log", `poner("cx-x", "densidad"); poner("cx-y", "robos"); marcar("cx-logx", true); leer(); marcar("cx-logy", true); leer(); marcar("cx-logx", false); leer(); marcar("cx-logy", false); marcar("cx-tam", true); leer(); marcar("cx-tam", false)`);
    await paso("punto", `for (const q of [...f.querySelectorAll(".cx-punto")].slice(0, 24)) { q.dispatchEvent(new PointerEvent("pointerenter", {pointerType: "mouse"})); leer(); }`);
    await paso("fuera", `const punto = i => f.querySelectorAll(".cx-punto")[i].dispatchEvent(new MouseEvent("click", {bubbles: true}));
      $i("cx-caba").click(); await pausa(100); leer(); for (let i = 1; i < 21; i++) { const q = [...f.querySelectorAll(".cx-punto")].find(e => !/2 2/.test(e.querySelector("circle").getAttribute("stroke-dasharray") || "")); q.dispatchEvent(new MouseEvent("click", {bubbles: true})); if (i < 3 || i > 17) leer(); }
      f.querySelector("#cx-fuera-lista .dx-quitar").click(); leer(); $i("cx-reponer").click(); leer()`);
    // los años: la barra pide la tabla de las series, que tarda en llegar
    for (const [x, y] of [["natalidad", "mortalidad_infantil"], ["homicidios", "robos"], ["autonomia_fiscal", "exportaciones"]]) await paso(`anios-${x}`, `poner("cx-x", "${x}"); poner("cx-y", "${y}"); leer();
      const a = $i("cx-anio"), v = Math.round((+a.min + +a.max) / 2); a.value = v; a.dispatchEvent(new Event("input", {bubbles: true}));
      for (let k = 0; k < 80 && $i("cx-anio-v").textContent !== String(v); k++) await pausa(100);
      if ($i("cx-anio-v").textContent !== String(v)) throw new Error("los años de Cruces no llegaron"); leer();
      $i("cx-play").click(); await pausa(60); leer(); $i("cx-play").click(); leer(); $i("cx-ultimo").click(); await pausa(60); leer()`);
    await p.eval(`document.getElementById("tab-cx-matriz").click()`); await espera(600);
    await paso("matriz", `leer(); const cs = [...f.querySelectorAll(".cx-celda")]; for (let i = 0; i < cs.length; i += 41) { cs[i].dispatchEvent(new PointerEvent("pointerenter", {pointerType: "mouse"}));
      t.cifras.push($i("tip").textContent.replace(NO_CIFRAS, "")); $i("tip").innerHTML.split(/<[^>]*>/).forEach(s => s.trim() && t.textos.add(s.trim())); }`);
    await p.eval(`document.getElementById("tab-cx-multi").click()`); await espera(600);
    await paso("multi", `const xs = v => { f.querySelectorAll("#cm-x input").forEach(i => i.checked && i.click()); v.forEach(k => f.querySelector('#cm-x input[value="' + k + '"]').click()); };
      for (const [y, v] of [["mortalidad_infantil", []], ["mortalidad_infantil", ["madres_adolescentes"]], ["mortalidad_infantil", ["densidad"]], ["aprender_mat", ["madres_adolescentes", "nbi", "empleo_privado", "autos"]],
        ["homicidios", ["protegida", "turistas_eti"]], ["autos", ["empleo_privado", "madres_adolescentes"]], ["homicidios", ["sin_cobertura", "pct_pob_solo_cobertura_publica"]], ["salario", ["empleo_privado", "regalias", "exportaciones", "autos", "densidad"]]]) { xs([]); poner("cm-y", y); xs(v); leer(); }
      // y cada indicador, a explicar con el que le sigue
      const ids = [...$i("cm-y").options].map(o => o.value); xs([]); for (let i = 0; i < ids.length; i += 3) { poner("cm-y", ids[i]); xs([ids[(i + 5) % ids.length], ids[(i + 11) % ids.length]]); leer(); }`);
    await p.eval(`document.getElementById("tab-cx-disp").click()`); await espera(300); await juntar();
  }
  // la portada: la tarjeta del mapa de dos provincias con una aclaración por un dato distorsionado (CABA y Neuquén), con sus cifras, las cifras
  // de los datos destacados (la de arriba y las de las filas) y el buscador del encabezado
  if (await p.eval(`!!document.querySelector("#mapa .provs a")`)) {
    for (const c of ["02", "58"]) {
      await p.eval(`(() => { const a = document.querySelector('#mapa .provs a[data-c="${c}"]'); a.dispatchEvent(new PointerEvent("pointerenter", {bubbles: true}));
        a.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true})); })()`);
      await espera(400); await juntar();
      if (completo !== "sin-cifras") cifras["mapa-" + c] = await p.eval(`({clave: "", graf: [...document.querySelectorAll(".mapa-tarjeta li b")].map(b => b.textContent), tabla: []})`);
      await p.eval(`document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}))`);
    }
  }
  // Datos destacados (etapa 5): cada grupo, con sus textos y el nombre de cada minigráfico, que se dibujan al abrir el grupo, y la cifra de
  // cada celda. Solo la cifra: su texto y los rótulos de los minigráficos dicen lo mismo con otras cifras ("doce meses" y "12 months", "2.º sem."
  // y "July–Dec.", "oct 26" y "Oct. 2026"). Cuántos minigráficos se dibujan sí tiene que dar igual
  const ng = await p.eval(`document.querySelectorAll(".dd-grupos button").length`);
  for (let i = 0; i < ng; i++) {
    // hasta que cada celda del grupo tiene su minigráfico dibujado o lo descartó (sin-mini): una tabla que llega tarde no cambia la cuenta
    await p.eval(`document.querySelectorAll(".dd-grupos button")[${i}].click()`);
    for (let k = 0; k < 60 && !(await p.eval(`(() => { const g = [...document.querySelectorAll(".dd-grupo")].find(x => !x.hidden);
      return [...g.querySelectorAll(".dd-dato")].filter(d => !d.hidden).every(d => d.classList.contains("sin-mini") || d.querySelector(".dd-mini.lista")); })()`)); k++) await espera(250);
    await espera(300); await juntar();
    if (completo !== "sin-cifras") cifras["dd-" + i] = await p.eval(`(() => { const g = [...document.querySelectorAll(".dd-grupo")].find(x => !x.hidden);
      const ds = [...g.querySelectorAll(".dd-dato")].filter(d => !d.hidden);
      return {clave: ds.map(d => d.querySelector(".c-num").textContent), graf: [], tabla: [String(g.querySelectorAll(".dd-mini svg").length)]}; })()`);
  }
  if (completo !== "sin-cifras" && await p.eval(`!!document.querySelector(".pb-dato__cifra")`))
    cifras.destacados = await p.eval(`({clave: "", graf: [...document.querySelectorAll(".pb-dato__cifra, .pb-pie b")].map(t => t.textContent), tabla: []})`);
  if (await p.eval(`!!document.getElementById("busca-portada")`)) {
    for (const q of ["salario", "zzqx"]) {
      await p.eval(`(() => { const e = document.getElementById("busca-portada"); e.focus(); e.value = ${JSON.stringify(q)}; e.dispatchEvent(new Event("input", {bubbles: true})); })()`);
      await espera(300); await juntar();
    }
  }
  // Curiosidades (29 de diciembre de 2026): el juego, con cada barra en cinco lugares y con la respuesta justa
  if (await p.eval(`!!document.getElementById("juego-lista")`)) {
    for (const q of [0, .3, .5, 1, "justo"]) {
      await p.eval(`document.querySelectorAll(".juego-item").forEach((it, i) => { const b = it.querySelector("input");
        b.value = ${q === "justo" ? "[nv.censo.cloaca, nv.ev_pais, cu.carne_v, DSO.pais, cu.gl_total][i]" : `+b.min + (b.max - b.min) * ${q}`};
        b.dispatchEvent(new Event("input", {bubbles: true})); it.querySelector(".juego-ver").click(); })`);
      await estado(`juego-${q}`, "#juego-lista output, #juego-lista .juego-res");
    }
    const n = await p.eval(`document.querySelectorAll("#juego-lista .juego-res b").length`);
    if (n !== 5) errores.push(`el juego da ${n} respuestas y no 5`);
  }
  // Dato por dato y la Corte Suprema (29 de diciembre de 2026): sus gráficos no están en fichas. El cuadro (o la lectura) de cada fila, año, cuadrado,
  // línea y pozo, y las cifras de cada pieza con sus textos. También el mapa de los pozos de Petróleo y gas, que usa los mismos textos
  const barrer = async (g, nx, ny, minimo, lectura = "") => {
    if (!(await p.eval(`!!document.querySelector('.grafico[data-g="${g}"] svg')`))) { errores.push(`${g}: no está su gráfico`); return; }
    const cuadros = await p.eval(`(async () => { const el = document.querySelector('.grafico[data-g="${g}"]'), s = el.querySelector("svg"), v = new Set(); s.scrollIntoView({block: "center"});
      await new Promise(r => setTimeout(r, 200)); const b = s.getBoundingClientRect(), sup = [...s.querySelectorAll("rect")].filter(x => x.getAttribute("fill") === "transparent").at(-1) || s;
      for (let i = 0; i <= ${nx}; i++) for (let j = 0; j <= ${ny}; j++) {
        const xy = {clientX: b.x + b.width * (i + .5) / ${nx + 1}, clientY: b.y + b.height * (j + .5) / ${ny + 1}};
        for (const t of ["pointerenter", "pointermove"]) sup.dispatchEvent(new PointerEvent(t, {bubbles: true, pointerType: "mouse", ...xy}));
        const q = ${lectura ? `el.querySelector("${lectura}")` : `document.getElementById("tip")`}; if (q && (${!!lectura} || q.classList.contains("on"))) v.add(q.innerHTML); }
      return [...v]; })()`);
    sumarCuadros(g, cuadros, minimo);
  };
  // (la sigla de un pozo, en negrita, tiene números y puntos que no son cifras)
  const sumarCuadros = (g, cuadros, minimo) => {
    if (cuadros.length < minimo) errores.push(`${g}: ${cuadros.length} cuadros distintos, y se esperaban al menos ${minimo}`);
    cuadros.forEach(c => c.split(/<[^>]*>/).map(x => x.replace(/&amp;/g, "&").trim()).filter(Boolean).forEach(x => vistos.add(x.normalize("NFC"))));
    if (completo !== "sin-cifras") cifras[`cuadros-${g}`] = {clave: "", graf: [], tabla: cuadros.map(c => (/pozos/.test(g) ? c.replace(/<b>.*?<\/b>/, "") : c).replace(/<[^>]*>/g, " "))};
  };
  if (await p.eval(`!!document.querySelector('.grafico[data-g="lab-corte"]')`)) {
    await barrer("lab-corte", 180, 0, 160, ".lectura-serie"); await barrer("lab-pozos", 40, 40, 300); await barrer("lab-cruces", 60, 40, 20);
    await estado("lab-textos", "section.pagina p, section.pagina svg text:not(.etq)");
  }
  if (await p.eval(`!!document.querySelector('.grafico[data-g="cs-tiempo"]')`)) {
    await barrer("cs-tiempo", 0, 240, 112); await barrer("cs-composicion", 300, 0, 160, ".lectura-serie");
    sumarCuadros("cs-presidentes", await p.eval(`[...document.querySelectorAll('.grafico[data-g="cs-presidentes"] :is(.co-prot, .co-cuad)')].map(e => {
      e.dispatchEvent(new PointerEvent("pointerenter", {pointerType: "mouse"})); return document.getElementById("tip").innerHTML; })`), 140);
    await estado("cs-textos", "#l-corte p, #l-corte li, #l-corte svg text");
  }
  const nt = await p.eval(`document.querySelectorAll(".en-cifras .cifra").length`);
  for (let i = 0; i < nt; i++) { await p.eval(`document.querySelectorAll(".en-cifras .cifra")[${i}].focus()`); await espera(150); await juntar(); }
  for (const q of ["salario", "zzqx", ""]) {
    await p.eval(`(() => { document.getElementById("lupa-btn")?.click(); const e = document.getElementById("busca"); if (!e) return; e.value = ${JSON.stringify(q)};
      e.dispatchEvent(new Event("input", {bubbles: true})); })()`);
    await espera(300); await juntar();
    await p.eval(`document.getElementById("busca")?.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}))`);
  }
  // los enlaces, también los de la lupa (que se arman al escribir): con lo último escrito, la lista de sugerencias
  // los del mapa son SVG: su href no es texto, se resuelve desde la página
  const enlaces = await p.eval(`[...document.querySelectorAll("a[href]")].map(a => new URL(a.getAttribute("href"), location.href).href)`);
  enlaces.filter(u => u.startsWith(B)).forEach(u => { const pth = decodeURIComponent(new URL(u).pathname); if (!existsSync(archivoDe(pth))) rotos.add(pth); });
  // "de dónde sale", al pie de cada ficha, abre el Explorador en el idioma de la página (30 de diciembre de 2026)
  if (enlaces.some(u => u.startsWith(B) && /\/relaciones\?n=/.test(u) && u.startsWith(B + "en/") !== (idioma === "en"))) errores.push("un enlace de ficha lleva al Explorador de relaciones en el otro idioma");
  const extra = idioma === "en" ? await p.eval(`({lang: document.documentElement.lang, hechos: window.EN?.hechos?.() || [],
    sinNombre: [...document.querySelectorAll('svg[role="img"]')].filter(s => !s.getAttribute("aria-label") || /^(Gráfico|Mapa)\\b/.test(s.getAttribute("aria-label"))).length})`) : {};
  errores.push(...p.errores);
  // las búsquedas de Google de Curiosidades: en 127.0.0.1 la página avisa que no hay conexión (ya visto arriba) y no las pide, así que se abre con otro
  // nombre de la misma computadora. Los títulos llegan en castellano y se aceptan solo ahí, marcados con su idioma en la página en inglés
  if (await p.eval(`!!document.getElementById("tendencias")`)) {
    const leido = "2026-12-29T14:58:00Z", TODO = "#tend-estado, #tend-linea :not(.tend-q, a, a *)";
    // el reloj queda en la hora de lo leído: la página agrega el día a las búsquedas que no son de hoy, y con la hora de verdad las dos ediciones no daban lo
    // mismo cuando la medianoche caía entre una y otra (pasó el 30 de diciembre de 2026)
    const {identifier} = await p.send("Page.addScriptToEvaluateOnNewDocument", {source: `(() => { const D = Date, T = D.parse("${leido}");
      const F = function (...a) { return new.target ? (a.length ? new D(...a) : new D(T)) : new D(T).toString(); };
      F.prototype = D.prototype; F.now = () => T; F.UTC = D.UTC; F.parse = D.parse; window.Date = F; })()`});
    for (const [nombre, d] of [["varias", {items: BUSQUEDAS, leido}], ["respaldo", {items: BUSQUEDAS, leido, respaldo: true}], ["una", {items: BUSQUEDAS.slice(0, 1), leido}], ["ninguna", {items: []}], ["error", null]]) {
      tendencias = d;
      await p.ir(url.replace("127.0.0.1", "datina.localhost"), 1200); await p.eval(`document.getElementById("tendencias").scrollIntoView()`); await espera(300);
      await juntar();
      // (con innerText: la hora y el día van en dos renglones y con textContent se pegan, "09:1028 de diciembre")
      if (completo !== "sin-cifras") cifras[`tendencias-${nombre}`] = {clave: "", graf: [], tabla: await p.eval(`[...document.querySelectorAll(${JSON.stringify(TODO)})].map(e => e.innerText)`)};
      const t = await p.eval(`(() => { const x = [...document.querySelectorAll("#tend-linea .tend-q, #tend-linea a")]; return {n: document.querySelectorAll("#tend-linea .tend-q").length, sin: x.filter(e => e.lang !== "es").length, todos: x.length}; })()`);
      const dias = await p.eval(`[...document.querySelectorAll("#tend-linea .tend-hora")].map(e => !!e.querySelector("br"))`);
      if (dias.some((x, i) => x !== !BUSQUEDAS[i].fecha.startsWith("2026-12-29"))) errores.push(`búsquedas (${nombre}): el día va solo en las que no son de hoy`);
      if (t.n !== (d?.items.length || 0)) errores.push(`búsquedas (${nombre}): ${t.n} a la vista y no ${d?.items.length || 0}`);
      if (idioma === "en" ? t.sin : t.sin !== t.todos) errores.push(`búsquedas (${nombre}): los títulos en castellano se marcan con lang="es" en inglés y solo en inglés`);
      // (sin respuesta de Google el navegador anota el pedido fallido: es lo que se prueba)
      errores.push(...p.errores.filter(e => d || !/503/.test(e)));
    }
    await p.send("Page.removeScriptToEvaluateOnNewDocument", {identifier});
    tendencias = null;
  }
  return {vistos, rotos, errores, cifras, extra};
}

// los nombres que pueden quedar igual: los lugares de las tablas de la página, las siglas y la marca
const SIGLAS = new Set(["Datina", "Dat", "i", "na", "INDEC", "EPH", "SIPA", "ANSES", "OPEX", "OEDE", "CUIL", "FOB", "US", "M", "Argentina", "Total", "Q1", "Q2", "Q3", "Q4", "PISA", "Mbps", "SAS", "Micro", "Original",
  // la yerba mate se llama así también en inglés (el complejo exportador de Sector externo)
  "Yerba", "mate",
  // las unidades de energía se escriben igual en los dos idiomas
  "kWh", "GWh", "MW",
  // la respuesta de una celda ("En el mapa: no") se escribe igual
  "no",
  // y los kilos (Curiosidades)
  "kg",
  // los metros cuadrados por habitante de las áreas protegidas (Naturaleza)
  "m²",
  // los meses abreviados que se escriben igual en inglés (el gráfico de los meses de Energía)
  "Feb", "Mar", "May", "Jun", "Jul", "Sep", "Oct", "Nov",
  // el fondo del mapa de escuelas y hospitales del perfil de provincia
  "Color",
  // la instancia de un partido y la columna de sí o no de Deportes ("no" es "no" y "sí" es "yes")
  "Final", "no"]);
// nombres propios y términos en castellano que el inglés usa a propósito (con su explicación al lado). El atajo de la lupa (Ctrl K) es
// el mismo en los dos idiomas: queda afuera con .lupa-atajo
const PROPIOS = ["¿Cómo Votó?", "Carmen de Patagones", "TAC, Belgrano", "prestación por desempleo", "Santiago-La Banda", "San Nicolás-V. Const.", "Viedma-Patagones", "La Plata",
  "La Banda", "La Rioja", "La Pampa", "Mar del Plata", "Comodoro Rivadavia", "de facto", "de jure", "De jure", "Greater Buenos Aires suburbs", "Greater BA suburbs",
  // Salud: el nombre del centro de las líneas de ayuda y el del informe de los médicos, con su traducción al lado
  "Centro de Asistencia al Suicida", "Médicos activos en Argentina",
  // Educación: los nombres de los programas evaluados
  "Secundaria del Futuro", "Plan FinEs 2", "Conectar Igualdad", "Finalización de Estudios", "Operativos Nacionales de Evaluación",
  "Núcleos de Aprendizaje Prioritarios",
  // Pobreza y hogares: los programas sociales sin datos por provincia
  "Volver al Trabajo", "Acompañamiento Social", "Prestación Alimentar",
  // Naturaleza: el primer parque nacional, con su traducción al lado
  "Parque Nacional del Sud",
  // el nombre corto de la provincia elegida en la barra (CORTO_CHIP en datina.js), igual en los dos idiomas
  "T. del Fuego", "Sgo. del Estero",
  // el departamento de Tierra del Fuego (el nombre argentino, decisión del autor del 9 de diciembre de 2026) y la biblioteca del mapa, en sus créditos
  "Antártida Argentina", "Leaflet",
  // Deportes: dos sedes de los Juegos Olímpicos, la selección de hockey, el nombre de la Primera División, una copa, la lista de campeones de la
  // AFA y la dirección de la nota de la Liga sobre los títulos
  "Rio de Janeiro", "Los Angeles", "Las Leonas", "Liga Profesional de Fútbol", "Trofeo de Campeones", "Campeones de Primera",
  "todos-los-festejos-y-datos",
  // Trabajo: el régimen simplificado de los pequeños contribuyentes, explicado en el texto y en la nota de su ficha (12 de diciembre de 2026)
  "Monotributo",
  // Sector privado: los yacimientos, las áreas, las plantas y las localidades de las grandes empresas, con su inglés al lado ("El Corcobo
  // field", 29 de diciembre de 2026)
  "La Campagnola", "Pampa del Castillo", "El Trébol", "El Corcobo", "Agua del Cajón", "El Trapial", "El Mangrullo", "Cruz de Lorena",
  "Fortín de Piedra", "Bajada del Palo Oeste", "Señal Picada", "Los Caldenes", "El Esteco", "Cañadón de la Escondida-Las Heras", "Los Juríes",
  "Río Cullen", "Cañadón Alfa"];
const ES_SOLO = /(?<!\p{L})(de|del|los|las|el|la|que|para|con|una|cada|años|año|país|más|también|según|sobre|desde|hasta|entre|y|o|en)(?!\p{L})|[¿¡ñÑ]|ciones?(?!\p{L})|(?<!\p{L})(fuerte|moderada|débil|casi nula)(?!\p{L})/iu;
const problemas = [];
// los artículos, con su propio servidor (cambia los datos de cada escenario)
const servArt = PAGS.some(x => x.startsWith("a-")) ? servir(SITIO, fallidos) : null;
if (servArt) await new Promise(r => servArt.listen(0, "127.0.0.1", r));
const BART = servArt && `http://127.0.0.1:${servArt.address().port}/`;
for (const pid of PAGS) {
  const t0 = Date.now();
  // el Explorador de relaciones no usa datina.js: ni lupa, ni provincia, ni fichas. Tiene su propio recorrido, con el diagrama, la tabla y el detalle de
  // cada punto, y su comparación (30 de diciembre de 2026)
  if (pid === "relaciones") {
    const estados = {}, datos = {};
    for (const [idioma, ruta] of [["es", ""], ["en", "en/"]]) {
      await p.tamano(1440, 900); await p.ir(`${B}${ruta}relaciones`, 1500);
      estados[idioma] = await recorrerRelaciones(p);
      datos[idioma] = JSON.parse(readFileSync(join(SITIO, ruta, "datos", "relaciones.json"), "utf8"));
      p.errores.forEach(e => problemas.push(`relaciones (${idioma}): ${e.slice(0, 300)}`));
      const {enlaces, html} = await p.eval(`({html: document.documentElement.lang, enlaces: [...document.querySelectorAll("a[href]")].map(a => [new URL(a.getAttribute("href"), location.href).href, a.hreflang, a.className])})`);
      if (html !== idioma) problemas.push(`relaciones: <html lang="${html}">`);
      // los enlaces de los puntos: cada ficha abierta desde su detalle
      const deFichas = estados[idioma].flatMap(x => x.enlaces).map(u => [new URL(u, `${B}${ruta}relaciones`).href]);
      for (const [u, hl, c] of [...enlaces, ...deFichas]) { if (!u.startsWith(B)) continue;
        const pth = decodeURIComponent(new URL(u).pathname); if (!existsSync(archivoDe(pth))) problemas.push(`relaciones: enlace a un archivo que no existe: ${pth}`);
        // las que están solo en castellano, como el laboratorio de problemas (2 de enero de 2027), sí: su enlace lo avisa con hreflang="es"
        if (idioma === "en" && hl === "es" && c !== "idioma-btn" && confDe(pth.slice(1) || "inicio"))
          problemas.push(`relaciones: un enlace lleva al castellano de una página que está en inglés: ${pth}`); }
    }
    compararRelaciones(estados.es, estados.en, datos.es, datos.en, new Set(Object.keys(TEXTOS.paginas)), numeros).forEach(x => problemas.push(`relaciones: ${x}`));
    console.log(`relaciones: ${estados.en.length} estados en cada idioma, ${Math.round((Date.now() - t0) / 1000)} s`);
    continue;
  }
  // la portada es index.html ("inicio" en textos.json)
  const ruta = pid === "inicio" ? "" : pid;
  const en = await recorrer(`${B}en/${ruta}`, "en", "completo");
  // con ?prov= la portada lleva al perfil de la provincia (también en castellano): ahí la provincia queda elegida como la deja el lector, guardada.
  // Una copia del perfil ya tiene su provincia (?prov= la cambiaría por otra): se recorre una sola vez
  const enProv = pid.startsWith("provincia-") ? {vistos: new Set(), rotos: new Set(), errores: []}
    : pid === "inicio" ? await recorrer(`${B}en/`, "en", "sin-cifras", "02") : await recorrer(`${B}en/${ruta}?prov=02`, "en", "sin-cifras");
  const es = await recorrer(`${B}${ruta}`, "es", "completo");
  const html = readFileSync(join(SITIO, "en", `${pid === "inicio" ? "index" : pid}.html`), "utf8");
  // los lugares de las tablas de la página (sus fichas): las palabras de sus nombres pueden quedar como están
  const lugares = new Set();
  // (la columna "clave" de la pobreza son códigos: "gba", "a32")
  // siempre, las 24 jurisdicciones, los 31 aglomerados y los 527 departamentos (la portada no tiene tablas en el pie, y los mapas por
  // departamento bajan su tabla al dibujarse)
  for (const n of new Set([...html.matchAll(/href="\.\.\/datos\/(\w+)\.csv"/g)].map(m => m[1]).concat(["empleo_provincias", "desocupacion_aglomerados", "migraciones_departamentos"], pid === "naturaleza" ? ["parques_nacionales_lista"] : []))) {
    const filas = readFileSync(join(SITIO, "datos", `${n}.csv`), "utf8").split(/\r?\n/);
    const cab = filas[0].split(","), cols = cab.map((c, i) => /^(territorio|nombre|provincia|departamento|clave)$/.test(c) ? i : -1).filter(i => i >= 0);
    filas.slice(1).forEach(f => { const c = f.split(","); cols.forEach(i => c[i] && c[i] !== "CABA" && lugares.add(c[i].normalize("NFC"))); });
  }
  // también con su nombre en inglés (EN.nom: "Gran" es "Greater"), y los nombres propios que aparecen en los textos sin estar en las tablas
  // en el perfil de provincia, las capitales y los nombres, las localidades y los domicilios de sus escuelas y hospitales (CABA en ?prov=02)
  if (pid === "provincia" || pid.startsWith("provincia-")) {
    filasCsv(readFileSync(join(SITIO, "datos", "capitales.csv"), "utf8")).slice(1).forEach(f => f[2] && lugares.add(f[2].normalize("NFC")));
    // y las grandes empresas de la provincia, con el lugar de su establecimiento (29 de diciembre de 2026)
    const [cabG, ...filasG] = filasCsv(readFileSync(join(SITIO, "datos", "grandes_empresas.csv"), "utf8"));
    filasG.forEach(f => ["empresa", "lugar"].forEach(c => { const v = f[cabG.indexOf(c)]; if (v && !(v in TEXTOS.valores)) lugares.add(v.normalize("NFC")); }));
    const cod = (html.match(/<body[^>]*data-prov="(\d\d)"/) || [, "02"])[1];
    const [cab, ...filas] = filasCsv(readFileSync(join(SITIO, "datos", "establecimientos", `${cod}.csv`), "utf8"));
    const cols = ["nombre", "loc", "dom"].map(c => cab.indexOf(c));
    filas.forEach(f => cols.forEach(i => f[i] && lugares.add(f[i].normalize("NFC"))));
  }
  // quién lidera en cada provincia: los nombres de las empresas, los bancos y las marcas
  if (pid === "empresas" || pid === "provincia" || pid.startsWith("provincia-")) {
    const [cabL, ...filasL] = filasCsv(readFileSync(join(SITIO, "datos", "empresas_lideres.csv"), "utf8"));
    filasL.forEach(f => f[cabL.indexOf("puesto")] && lugares.add(f[cabL.indexOf("empresa")].normalize("NFC")));
  }
  // y los nombres de los departamentos del mapa (departamentos.topo.json: "1° de Mayo", "Antártida Argentina")
  if (pid === "provincia" || pid.startsWith("provincia-") || ["departamentos", "a-empleo-mujeres", "a-migracion-interna"].includes(pid)) {
    const topo = JSON.parse(readFileSync(join(SITIO, "datos", "departamentos.topo.json"), "utf8"));
    Object.values(topo.objects).forEach(o => (o.geometries || []).forEach(g => Object.values(g.properties || {}).forEach(v => typeof v === "string" && /\p{L}/u.test(v) && v.length > 2 && lugares.add(v.normalize("NFC")))));
  }
  for (const l of [...lugares]) if (l.startsWith("Gran ")) lugares.add("Greater " + l.slice(5));
  PROPIOS.forEach(l => lugares.add(l));
  // los clubes de fútbol (Deportes, 14 de diciembre de 2026): sus nombres quedan como están (regla 6 de INGLES.md), y las cifras destacadas
  // de la temporada y de los títulos los nombran en Datos destacados y en la portada ("Unión de Santa Fe", "Gimnasia y Esgrima La Plata")
  for (const n of ["futbol_temporada_tabla", "futbol_titulos_clubes"]) {
    const [cab, ...filas] = filasCsv(readFileSync(join(SITIO, "datos", `${n}.csv`), "utf8")), i = cab.indexOf("club");
    filas.forEach(f => f[i] && lugares.add(f[i].normalize("NFC")));
  }
  // los nombres propios que quedan como están ("tal_cual" de textos.json: personas, partidos, bloques y lugares de nacimiento de Instituciones
  // políticas), de las tablas de la página, y los candidatos, las fuerzas y las listas de las elecciones presidenciales del resumen
  // (solo los de las fichas de esta página, como los usa ingles.py: "id" y "fuente" son nombres propios en Naturaleza y códigos en otras)
  const talCual = new Set(Object.entries(TEXTOS.tal_cual || {}).filter(([f, v]) => Array.isArray(v) && html.includes(`id="${f}"`)).flatMap(([, v]) => v));
  for (const n of new Set([...html.matchAll(/href="\.\.\/datos\/(\w+)\.csv"/g)].map(m => m[1]))) {
    const [cab, ...filas] = filasCsv(readFileSync(join(SITIO, "datos", `${n}.csv`), "utf8"));
    const cols = cab.map((c, i) => talCual.has(c) ? i : -1).filter(i => i >= 0);
    // (no los que tienen su inglés en "valores": "Militar" es "Military")
    // (ni las letras sueltas, como "L", "E" y "V" de los partidos de Deportes: borrarían esas letras de los textos)
    filas.forEach(f => cols.forEach(i => f[i]?.length > 1 && !(f[i] in TEXTOS.valores && TEXTOS.valores[f[i]] !== f[i]) && lugares.add(f[i].normalize("NFC"))));
  }
  // Deportes: los nombres de las personas y de los clubes, uno por uno (en las tablas van juntos, "Arturo Kenny · Guillermo Naylor"), los de los goles
  // y las asistencias de los Mundiales, que ninguna ficha ofrece en su pie, los de quienes tienen un apodo en la fuente, los clubes del historial y
  // los nombres cortos de los gráficos
  // el salario real: los presidentes que marca su gráfico, por el apellido
  if (pid === "a-salario-real") for (const g of RESUMEN.economia.salarios.gobiernos) lugares.add(g.corto);
  // la fórmula más votada: los candidatos, por el apellido, y las alianzas que quedan con su nombre
  if (pid === "a-ganador-provincias") ["Cambiemos", "Juntos por el Cambio", ...RESUMEN.elecciones.flatMap(e => [e.ganador, ...Object.values(e.gan_prov || {})])].forEach(x => x && lugares.add(x));
  const INICIALES = new Set();
  if (pid === "deportes") {
    for (const l of [...lugares]) if (l.includes(" · ")) l.split(" · ").forEach(x => lugares.add(x.replace(/ \(no jugó\)$/, "")));
    for (const [n, cs] of [["futbol_mundiales_goles", ["goleador", "en_contra_de"]], ["futbol_mundiales_asistencias", ["goleador", "asistente"]]]) {
      const [cab, ...filas] = filasCsv(readFileSync(join(SITIO, "datos", `${n}.csv`), "utf8"));
      filas.forEach(f => cs.forEach(c => f[cab.indexOf(c)] && lugares.add(f[cab.indexOf(c)].normalize("NFC"))));
    }
    Object.values(RESUMEN.deportes.olim_apodos).forEach(x => lugares.add(x.normalize("NFC")));
    const clubes = JSON.parse(readFileSync(join(SITIO, "datos", "historial", "indice.json"), "utf8")).clubes.map(c => c.nombre);
    [...clubes, ...await p.eval(`${JSON.stringify(clubes)}.map(TXP.deportes.clubCorto)`)].forEach(x => lugares.add(x.normalize("NFC")));
    // y las iniciales de cada nombre, que van en el círculo de quien no tiene foto o escudo (iniciales() en scripts/partes/deportes.js)
    lugares.forEach(x => INICIALES.add(x.replace(/['’.]/g, "").split(/[\s-]+/).filter(w => w && !/^(de|del|la|las|los|el|y)$/i.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase()));
  }
  // la Corte Suprema y Dato por dato: los jueces, los presidentes que los designaron, los partidos, y las siglas, las áreas y las empresas de los pozos
  if (pid === "corte-suprema" || pid === "dato-por-dato") {
    for (const [n, cs] of [["corte_jueces", ["nombre", "designado_por"]], ["corte_presidentes", ["presidente"]], ["corte_no_asumieron", ["nombre"]],
      ...(pid === "dato-por-dato" ? [["pozos_no_convencionales", ["sigla", "area", "empresa"]], ["areas_produccion", ["area", "nombre", "empresa"]]] : [])]) {
      const [cab, ...filas] = filasCsv(readFileSync(join(SITIO, "datos", `${n}.csv`), "utf8"));
      cs.map(c => cab.indexOf(c)).filter(i => i >= 0).forEach(i => filas.forEach(f => f[i]?.length > 1 && lugares.add(f[i].trim().normalize("NFC"))));
    }
    // las áreas de concesión sin pozos no convencionales están solo en el mapa
    if (pid === "dato-por-dato") JSON.parse(readFileSync(join(SITIO, "datos", "concesiones.topo.json"), "utf8")).objects.concesiones.geometries
      .forEach(g => Object.values(g.properties || {}).forEach(v => typeof v === "string" && v.length > 3 && /\p{L}/u.test(v) && lugares.add(v.normalize("NFC"))));
    ["UCR", "Justo José de Urquiza", "PAN", "Concordancia", "La Libertad Avanza", "Boletín Oficial", "InfoLEG", "Casa Rosada", "Vaca Muerta"].forEach(x => lugares.add(x));
  }
  // Cruces, Nosotros, Usar los datos y Contacto: las medidas que se llaman igual en los dos idiomas, los nombres de archivos, las direcciones para programas, el correo, la fuente ¿Cómo Votó? (con su traducción al
  // lado) y la dirección de la cita de ejemplo, que acá es la del servidor de la prueba
  const LITERALES = {cruces: ["R²", "VIF", "Variable", "¿Cómo Votó?"], nosotros: ["tabla_larga.csv", ".metadata.json", "datos/empleo_provincias.metadata.json", "¿Cómo Votó?"], contacto: ["contacto@datina.com.ar"],
    // la pregunta de ejemplo, en castellano como pide la página y con su traducción al lado
    "consulta-ia": ["¿cuánto se gana en Neuquén?"],
    "usar-datos": [".metadata.json", "https://datina.com.ar/datos/catalogo.json", "https://datina.com.ar/api/datos", "https://datina.com.ar/api/mcp", `${B}en/trabajo#f-salarios`]};
  (LITERALES[pid] || []).forEach(x => lugares.add(x));
  // las encuestas, los organismos y las citas de los trabajos académicos, que quedan como se publicaron
  if (pid in HERRAMIENTAS_ENCUESTAS) {
    ["Latinobarómetro", "LAPOP", "Pew", "CONICET", "CEIL-CONICET", "V-Dem", "AMBA", "AMBA:", "Pew Research Center", "V-Dem (CSV)", "CEIL-CONICET (CSV)", "Sociedad y Religión"].forEach(x => lugares.add(x));
    JSON.parse(readFileSync(join(SITIO, "datos", `${pid.replace(/-/g, "_").replace("mapa_de", "mapa")}.json`), "utf8")).notas.forEach(n => n.citas.forEach(([c]) => lugares.add(c.normalize("NFC"))));
  }
  // las otras herramientas: los nombres de las personas y lo que "datos" de textos.json deja igual, y las jurisdicciones abreviadas del mapa
  if (pid in HERRAMIENTAS_TABLERO) {
    Object.entries(TEXTOS.datos).forEach(([k, v]) => k === v && k.length > 2 && lugares.add(k.normalize("NFC")));
    // los jueces de cada Corte, que ingles.py no manda a traducir, y dos apellidos que se parecen a una palabra en castellano
    if (pid === "gobiernos") { ["De Riz", "O'Donnell"].forEach(x => lugares.add(x));
      Object.values(JSON.parse(readFileSync(join(SITIO, "datos", "gobiernos.json"), "utf8")).g).forEach(g => (g.est?.cor?.j || []).forEach(([n]) => lugares.add(n.normalize("NFC")))); }
    // Elecciones por mesa: las listas, las fuerzas y los lugares que quedan con su nombre (scripts/prueba_mesas.py los controla uno por uno)
    // y lo que sus notas citan en castellano (títulos, organismos y personas: scripts/en/mesas_citas.txt). Un nombre de una o dos letras ("Fe") vale
    // solo como palabra entera, y los barrios de una comuna y el nombre de una circunscripción van también sueltos, porque el inglés escribe "and" y "Constituency"
    if (pid === "mesas") { for (const f of ["nombres", "citas"]) readFileSync(fileURLToPath(new URL(`./en/mesas_${f}.txt`, import.meta.url)), "utf8").split(/\r?\n/)
      .filter(l => l && !/^[#[]/.test(l)).forEach(l => { const x = l.normalize("NFC"); if (x.length < 3) SIGLAS.add(x); else lugares.add(x); });
      // cada partido de los que llevaron los mismos candidatos ("A, con B, C y D"), que el inglés une con "with" y "and"
      for (const e of JSON.parse(readFileSync(join(SITIO, "datos", "mesas", "indice.json"), "utf8")).elecciones)
        filasCsv(readFileSync(join(SITIO, "datos", "mesas", e.id, "pais.csv"), "utf8")).flat().filter(x => x.includes(", con ")).forEach(x => {
          const [a, ...r] = x.normalize("NFC").split(", con "), l = r.join(", con ").split(", "), u = l.pop(), i = u.lastIndexOf(" y ");
          [a, ...l, u, ...(i < 0 ? [] : [u.slice(0, i), u.slice(i + 3)])].forEach(z => z.length > 2 && lugares.add(z)); });
      for (const e of ["1983-general-presidente", "2009-general-diputados"]) filasCsv(readFileSync(join(SITIO, "datos", "mesas", e, "02.csv"), "utf8")).forEach(f => f[1]?.includes(" · ")
        && f[1].split(" · ")[1].split(/, | y /).forEach(x => x.length > 2 && lugares.add(x.normalize("NFC"))));
      lugares.add("Comuna"); }
    if (pid === "migracion-interna") ["Sgo. del Estero", "T. del Fuego", "partidos", "comunas"].forEach(x => lugares.add(x));
    // Rutas comerciales: los puertos y los pasos argentinos, y los departamentos y las provincias de la cosecha, que quedan con su nombre
    if (pid === "rutas") {
      const lee = n => JSON.parse(readFileSync(join(SITIO, "datos", `${n}.json`), "utf8")), mas = x => typeof x === "string" && x.length > 2 && lugares.add(x.normalize("NFC"));
      for (const n of ["rutas", "rutas_imp"]) { const D = lee(n); [D.salidas, D.pasos].forEach(o => Object.keys(o || {}).forEach(mas)); }
      Object.values(lee("rutas_cosecha").deps).forEach(d => d.forEach(mas));
      ["partidos", "Partido", "UN Comtrade", "searoute", "circle-flags", "Natural Earth", "Eurostat"].forEach(mas);
      // los nombres accesibles que escribe MapLibre, en inglés también en la página castellana
      ["Map", "Map marker", "Toggle attribution"].forEach(mas);
    }
  }
  // Gobiernos: los nombres propios dentro de una oración ("Benito María de la Mata Linares", "Río de la Plata", "La Nación"), los términos que quedan en
  // castellano con su explicación al lado y las direcciones de las fuentes. Una frase en castellano no se tapa: sus otras palabras quedan a la vista
  const PROPIO = /\p{Lu}[\p{L}.]*(?: (?:de|del|la|las|los|el|y))+ \p{Lu}[\p{L}.]*|(?<!\p{L})(?:El|La|Las|Los) \p{Lu}\p{L}+|\p{Lu}\p{L}*ñ\p{L}*|de facto|“suma del poder público|“?[Pp]liego de providencia|“juicio de residencia|mariscal de campo|salario mínimo, vital y móvil|“ley de lemas|17 de Octubre|“Las ideas políticas|“Breve historia de la Argentina/gu;
  // (un circuito electoral se llama "13O": la letra no es la palabra "o")
  const sinPropios = s => { if (pid === "mesas") return s.replace(/\bCircuit \d+\p{L}+(?!\p{L})/gu, "Circuit"); if (pid !== "gobiernos") return s; let t = s.replace(/\u00a0/g, " "), a; do { a = t; t = t.replace(PROPIO, "X"); } while (t !== a); return t; };
  // y ningún texto castellano de gobiernos.json que tenga su inglés puede quedar dentro de una frase, salvo los que el inglés cita ("Cordobazo, the
  // uprising in Córdoba") y los de una sola palabra, que pueden ser parte de un nombre propio ("Casa de Gobierno"): agarra lo que PROPIO deja pasar ("Batalla de Caseros")
  const SIN_TRADUCIR = new Map(); if (pid === "gobiernos") (function mira(o) {
    if (typeof o === "string") { const en = TEXTOS.datos[o]; if (en && o.includes(" ") && !en.includes(o)) SIN_TRADUCIR.set(o, new RegExp(`(?<!\\p{L})${o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "u")); }
    else if (o && typeof o === "object") Object.values(o).forEach(mira); })(JSON.parse(readFileSync(join(SITIO, "datos", "gobiernos.json"), "utf8")));
  // lo mismo en Elecciones por mesa, con las notas y las fuentes de sus datos
  const DE_MESAS = pid === "mesas" ? readFileSync(join(SITIO, "en", "partes", "mesas.js"), "utf8") : "";
  if (pid === "mesas") Object.entries(TEXTOS.datos).forEach(([o, en]) => { if (o.includes(" ") && !en.includes(o) && !lugares.has(o) && DE_MESAS.includes(JSON.stringify(o))) SIN_TRADUCIR.set(o, new RegExp(`(?<!\\p{L})${o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "u")); });
  const sinTraducir = s => { const t = s.replace(/\u00a0/g, " "); for (const [k, re] of SIN_TRADUCIR) if (t.includes(k) && re.test(t)) return k; return null; };
  const esDireccion = s => pid === "gobiernos" && /^[\w-]+(\.[\w-]+)+\//.test(s);
  // el Catálogo: los nombres de los archivos, y los de un registro y una revista que van en castellano dentro de su fuente
  if (pid === "catalogo") { JSON.parse(readFileSync(join(SITIO, "datos", "catalogo.json"), "utf8")).tablas.forEach(t => lugares.add(`${t.tabla}.csv`));
    ["Registro de las Personas", "Notas de Población", "¿Cómo Votó?", "Consejo del Salario", "calendario_indec", "elecciones_oficiales_totales", "Juntos por el Cambio", "Otros servicios (confidencial)", "Sin país informado", "en_duda", "BAS (British Antarctic Survey)",
      "COMNAP (Council of Managers of National Antarctic Programs)", "IAATO (International Association of Antarctica Tour Operators)", "MapBiomas Argentina", "NSIDC (National Snow and Ice Data Center)"].forEach(x => lugares.add(x)); }
  // Curiosidades: las búsquedas de ejemplo que la línea de estado nombra
  if (pid === "curiosidades") BUSQUEDAS.forEach(x => { lugares.add(x.titulo); (x.noticias || []).forEach(n => lugares.add(n.fuente)); });
  if (pid === "politica") RESUMEN.elecciones.forEach(e => e.candidatos.forEach(c => [c.c, c.fuerza, ...(c.listas || []).map(l => l.n)]
    .forEach(x => x && lugares.add(x.normalize("NFC")))));
  // los presidentes: sus apellidos (en los textos) y sus iniciales (en la línea de tiempo, como iniciales() en scripts/partes/politica.js)
  if (pid === "politica") filasCsv(readFileSync(join(SITIO, "datos", "presidentes.csv"), "utf8")).slice(1).forEach(([n]) => {
    const w = n.split(" ").filter(x => /^[A-ZÁÉÍÓÚÑ]/.test(x));
    w.forEach(x => x.length > 2 && lugares.add(x));
    SIGLAS.add(w.map(x => x[0]).join(""));
  });
  // y el nombre corto de la línea de tiempo, en los gráficos angostos (corto en scripts/partes/politica.js)
  if (pid === "politica") lugares.add("Fernández de K.");
  // los países que se escriben igual en los dos idiomas ("Paraguay", "Chile"), de "valores" de textos.json
  // (no las letras sueltas, como los códigos de los sectores: "B" borraría la letra de "By", ni las de dos: "no" borraría la sílaba de "denominator")
  Object.entries(TEXTOS.valores).forEach(([k, v]) => k === v && k.length > 2 && lugares.add(k));
  // con los espacios que no cortan de sinViuda() (la última palabra de un párrafo) como espacios comunes: "Tierra del Fuego" al final
  // ordenados una sola vez: en Petróleo y gas son unos 10.000 (los pozos y las áreas de concesión), y ordenarlos en cada texto tardaba 15 minutos
  const LUGARES = [...lugares].sort((a, b) => b.length - a.length);
  // un nombre de una tabla escrito con otras mayúsculas o con tildes ("FORTIN DE PIEDRA" es "Fortín de Piedra" en el mapa de pozos) o
  // cortado ("Bajo del Choique - La Inver…"). Sin tildes cada letra sigue en su lugar: los textos llegan en NFC
  const plano = t => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const LUGARES_MIN = LUGARES.map(plano);
  // sin mirar mayúsculas ni tildes solo los nombres largos: un código de tres letras ("CON", "SAL") taparía palabras en castellano
  let ultimo = null, ultimoPlano = "";
  const sinMayus = (t, l) => { if (t !== ultimo) { ultimo = t; ultimoPlano = plano(t); } const tl = ultimoPlano; if (!tl.includes(l) || tl.length !== t.length) return t;
    let out = "", k = 0, j; while ((j = tl.indexOf(l, k)) >= 0) { out += t.slice(k, j) + " "; k = j + l.length; } return out + t.slice(k); };
  const sinLugares = s => LUGARES.reduce((t, l, i) => l.length >= 8 && l.includes(" ") ? sinMayus(t, LUGARES_MIN[i])
    : t.includes(l) ? t.split(l).join(" ") : t, s.replace(/\u00a0/g, " "));
  // con los espacios seguidos como uno solo: un nombre de la tabla con dos espacios ("Archipiélago de Año  Nuevo") se ve con uno y otro que no corta
  const unEspacio = x => x.replace(/\s+/g, " ").trim(), LUGARES_UNO = new Set(LUGARES_MIN.map(unEspacio));
  const esLugar = s => { if (INICIALES.has(s)) return true; const t = unEspacio(plano(s)), corto = t.endsWith("…") ? t.slice(0, -1).trim() : null;
    return corto ? corto.length > 3 && LUGARES_MIN.some(l => l.startsWith(corto)) : LUGARES_UNO.has(t); };
  const quedan = s => esLugar(s) ? [] : sinLugares(s).replace(/[\d.,%:;()\-−–+$/|·…“”"'?!]+/g, " ").split(/\s+/).filter(w => w.length > 1 && !SIGLAS.has(w) && /\p{L}/u.test(w));
  for (const r of [en, enProv]) {
    r.errores.forEach(e => problemas.push(`${pid}: ${e.slice(0, 300)}`));
    r.rotos.forEach(x => problemas.push(`${pid}: enlace a un archivo que no existe: ${x}`));
    for (const v of r.vistos) {
      if (esDireccion(v)) continue;
      const falta = sinTraducir(v); if (falta) { problemas.push(`${pid}: quedó un texto de los datos en castellano («${falta.slice(0, 80)}»): «${v.slice(0, 120)}»`); continue; }
      const s = es.vistos.has(v) ? v : sinPropios(v);
      if (es.vistos.has(s) && quedan(s).length) problemas.push(`${pid}: igual que en castellano: «${s.slice(0, 120)}»`);
      else if (!esLugar(s) && !HISTORIA.has(sinDuro(s)) && ES_SOLO.test(sinLugares(s))) { const sl = sinLugares(s), i = sl.search(ES_SOLO);
        problemas.push(`${pid}: parece castellano («…${sl.slice(Math.max(0, i - 40), i + 20)}…»): «${s.slice(0, 120)}»`); }
      if (/\bCABA\b/.test(s)) problemas.push(`${pid}: CABA en inglés (va Buenos Aires City): «${s.slice(0, 120)}»`);
    }
  }
  if (en.extra.lang !== "en") problemas.push(`${pid}: <html lang="${en.extra.lang}">`);
  // lo que el inglés reemplaza en datina.js tiene que estar en "js" de la página, que guarda las huellas de su castellano (inglés viejo)
  const js = new Set([...(confDe(pid).js || []), ...(TEXTOS.js_comun || [])]);
  // una medida que lleva el año del dato se anota con el nombre de su constante en datina.js (k:ADO_ULT, "pct_" y el año: _entradas_js de ingles.py)
  const anotada = k => k.replace(/^INDP\.f-adolescentes\|pct_\d{4}$/, "INDP.f-adolescentes|ADO_ULT");
  en.extra.hechos.filter(k => /^(TX|LEAD|CLAVE|INDP|SERIE_CIFRA|EXTRA)\./.test(k) && !js.has(anotada(k)))
    .forEach(k => problemas.push(`${pid}: el inglés reemplaza ${k}, que no está en "js" de la página en scripts/en/textos.json (sin huella, no avisaría si el castellano cambia)`));
  if (en.extra.sinNombre) problemas.push(`${pid}: ${en.extra.sinNombre} gráficos o dibujos sin su nombre en inglés (sin nombre, o con "Gráfico" o "Mapa")`);
  es.errores.forEach(e => problemas.push(`${pid} (castellano): ${e.slice(0, 300)}`));
  // las mismas cifras
  for (const [id, c] of Object.entries(es.cifras)) {
    const e = en.cifras[id];
    if (!e) { problemas.push(`${pid}: la ficha ${id} no está en inglés`); continue; }
    for (const k of ["clave", "graf", "tabla"]) {
      const a = (Array.isArray(c[k]) ? c[k] : [c[k]]).flatMap(x => numeros(x, "es")).sort((x, y) => x - y);
      const b = (Array.isArray(e[k]) ? e[k] : [e[k]]).flatMap(x => numeros(x, "en")).sort((x, y) => x - y);
      if (JSON.stringify(a) !== JSON.stringify(b)) { const resta = (u, v) => { const c = new Map(); v.forEach(x => c.set(x, (c.get(x) || 0) + 1)); return u.filter(x => { const n = c.get(x) || 0; if (n) c.set(x, n - 1); return !n; }); }, sa = resta(a, b), sb = resta(b, a);
        // y el primer texto que no da igual, si los dos idiomas leyeron la misma cantidad
        const L = Array.isArray(c[k]) && c[k].length === e[k].length ? c[k].findIndex((x, i) => JSON.stringify(numeros(x, "es").sort()) !== JSON.stringify(numeros(e[k][i], "en").sort())) : -1;
        problemas.push(`${pid}: ${id}, ${k}: las cifras no son las mismas (solo en castellano: ${sa.slice(0, 8).join(" ") || "-"}; solo en inglés: ${sb.slice(0, 8).join(" ") || "-"}; ${a.length} y ${b.length} cifras)${L < 0 ? "" : `, por ejemplo: «${String(c[k][L]).slice(0, 160)}» y «${String(e[k][L]).slice(0, 160)}»`}`); }
    }
  }
  // un artículo: además, sus dos versiones párrafo por párrafo, con los datos de hoy y con los cambios de datos que hacen salir las frases que hoy no se ven
  // (ESCENARIOS en scripts/recorrido_articulos.mjs), y sus respuestas, iguales a las de su tarjeta en la página Artículos
  if (pid.startsWith("a-")) {
    const [x, y] = [await recorrerArticulo(p, BART, pid), await recorrerArticulo(p, BART + "en/", pid)];
    problemas.push(...paridad(pid, x, y, {soloEs: ES_SOLO, nombres: [...LUGARES, "¿Cómo Votó?"]}));
    const rx = respuestas(x), ry = respuestas(y, x);
    if (Object.values(rx).some(l => !l.length)) problemas.push(`${pid}: un estado sin su respuesta`);
    const tarjetas = JSON.parse(execFileSync(process.env.PYTHON || (process.platform === "win32" ? "python" : "python3"), [fileURLToPath(new URL("./ingles_listas.py", import.meta.url)), "--respuestas"], {input: JSON.stringify(rx), encoding: "utf8"}));
    for (const k of Object.keys(rx)) tarjetas[k].forEach((t, i) => { if (t !== ry[k][i]) problemas.push(`${pid} (${k}): la respuesta no es la de su tarjeta: «${ry[k][i]}» y «${t}»`); });
    console.log(`${pid}: ${Object.keys(x).length} estados iguales en los dos idiomas`);
  }
  console.log(`${pid}: ${en.vistos.size + enProv.vistos.size} textos en inglés, ${Object.keys(en.cifras).length} fichas con sus cifras, ${Math.round((Date.now() - t0) / 1000)} s`);
}
fallidos.forEach(f => problemas.push(`pedido fallido: ${f}`));
await ch.cerrar(); servidor.close(); servArt?.close();
const unicos = [...new Set(problemas)];
if (unicos.length) {
  console.log(`\n${unicos.length} problemas en las páginas en inglés:\n` + unicos.slice(0, +(process.env.MOSTRAR || 80)).map(x => "  " + x).join("\n"));
  process.exit(1);
}
console.log(`Inglés en Chrome: ${PAGS.length} páginas sin errores, sin pedidos fallidos ni enlaces rotos, sin castellano a la vista y con las mismas cifras que en castellano.`);
