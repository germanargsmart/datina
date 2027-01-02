// El texto en el HTML (plan técnico, fase 4, 16 de noviembre de 2026, aprobado por el autor el 11 de noviembre): los rastreadores de los
// buscadores de IA no ejecutan JavaScript, y el texto con cifras de Datina (el cuerpo de los artículos y la interpretación de cada ficha) lo
// escribe datina.js al cargar. Este paso, el último del armado (lo corre 03_construir_sitio.py), abre cada página en Chrome sin ventana, toma
// ese texto y lo deja escrito en el HTML. Al cargar, datina.js lo vuelve a escribir igual, así que la página no cambia a la vista.
// Para que armar dos veces dé los mismos archivos (pruebas.yml lo controla):
// - el reloj de la página queda fijo en la fecha de los datos (el argumento, AAAA-MM-DD), no en el día del armado,
// - Chrome arranca sin nada guardado (ninguna provincia elegida), no baja por la página (no se dibuja ningún gráfico fuera de la primera
//   pantalla) y espera a que no quede nada por bajar,
// - de cada artículo se guarda lo primero que datina.js escribe en él, antes de que se dibujen sus gráficos, y de cada párrafo con su texto
//   calculado (data-t), su texto sin marcas,
// - en las 24 páginas fijas de las provincias (tercera parte, el mismo día), las tarjetas del perfil, "Dónde se destaca", "Cómo cambió su
//   puesto" y los censos, ya completos y sin sus gráficos (cada svg queda vacío: los dibuja datina.js, que al cargar vuelve a escribir todo).
//   "Comparar con otra provincia" no entra: es un selector.
// - lo que se ve de los artículos fuera de sus páginas (plan técnico, fase 5, 25 de noviembre de 2026): las tres tarjetas de la portada, la
//   respuesta de cada artículo en la página Artículos y "Artículos con este dato" en el pie de cada ficha. Lo calcula, con el código de los
//   artículos, window.DATINA_ARMADO_ARTICULOS() en cada página que lo tiene: todas tienen que dar lo mismo (si no, el armado frena), así que el
//   resultado no depende de qué página se abre primero. Se escribe en todas las páginas cuando ya se leyeron todas.
// - los doce datos destacados de la portada (1 de diciembre de 2026, revisión de la portada, pedido del autor): la fecha, la cifra, el contexto y su pie,
//   sin provincia elegida. Sin esto, sin JavaScript las tarjetas quedaban vacías y la portada no tenía ninguna cifra escrita. Si una tarjeta
//   no se puede escribir, el armado frena. datina.js las vuelve a escribir al cargar (con una provincia guardada, con la suya)
// - la entrada del laboratorio de problemas (2 de enero de 2027), que dibuja scripts/laboratorio/ con sus datos: el título, los lugares y los temas, sin
//   provincia elegida ni nada empezado. Sin esto, la página llegaba vacía y se llenaba recién con el código y los datos. Al cargar, si no hay nada guardado
//   el laboratorio la deja como está. Si sale vacía, el armado frena
// - la edición en inglés (docs/roadmap/INGLES.md, 28 de noviembre de 2026) va en una corrida aparte, con --en: solo las páginas de sitio/en/,
//   después de todo el castellano (03 la corre al final, y si falla, el castellano ya está escrito). Los artículos que están en inglés quedan escritos
//   como en castellano (30 de diciembre de 2026). Lo de los artículos fuera de sus páginas no se calcula otra vez: ya lo escribió scripts/ingles.py. Si solo
//   fallan páginas de artículos, lo dice con una línea aparte ("ARTICULOS EN INGLES CON FALLA: ..."), y en la actualización automática 03 sigue sin ellos
// Uso: node scripts/texto_en_html.mjs 2026-11-15 [--en]   (Node 22 o más y Google Chrome: otra ruta, variable CHROME)
import { createServer } from "node:http";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome, espera } from "./cdp.mjs";

const SITIO = normalize(fileURLToPath(new URL("../sitio/", import.meta.url)));
const fecha = process.argv[2] || "", EN = process.argv.includes("--en"), CARPETA = EN ? "en/" : "";
if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) { console.error("Uso: node scripts/texto_en_html.mjs AAAA-MM-DD (la fecha de los datos)"); process.exit(2); }
const [a, m, d] = fecha.split("-").map(Number);
// las 12 del mediodía de la Argentina
const RELOJ = Date.UTC(a, m - 1, d, 15);

const TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".geojson": "application/json", ".csv": "text/csv; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8"};
const servidor = createServer((req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, "http://local").pathname);
  if (ruta.endsWith("/")) ruta += "index.html";
  else if (!/\.[a-z0-9]+$/i.test(ruta)) ruta += ".html";
  const archivo = normalize(join(SITIO, ruta));
  if (!archivo.startsWith(SITIO)) { res.writeHead(403); res.end(); return; }
  try { const b = readFileSync(archivo); res.writeHead(200, {"Content-Type": TIPOS[extname(archivo)] || "application/octet-stream"}); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const B = `http://127.0.0.1:${servidor.address().port}/`;

// las páginas con algo para escribir: un artículo, un párrafo calculado, una ficha (sus artículos), las tarjetas de la portada o las respuestas
// de la página Artículos. Sin las redirecciones ni la 404
const leer = f => readFileSync(join(SITIO, f), "utf8");
const PAGINAS = readdirSync(join(SITIO, CARPETA)).filter(f => f.endsWith(".html") && f !== "404.html").map(f => CARPETA + f).filter(f => {
  const h = leer(f);
  return !h.includes("Esta página se mudó") && (/<article class="nota"/.test(h) || /\sdata-t="/.test(h) || /<body[^>]*\sdata-prov="/.test(h) ||
    /<article class="ficha/.test(h) || /\sid="art-grid-home"/.test(h) || /<span class="art-resp"/.test(h) || /\sid="lab"/.test(h));
}).sort();

// lo que corre en la página antes que datina.js: el reloj fijo y el registro de lo primero que se escribe en cada artículo
// ninguna página lee ni guarda nada en el navegador (30 de diciembre de 2026): las cuatro pestañas comparten lo guardado, y con la computadora cargada la
// portada en inglés quedó escrita con el dato de Chaco, que había elegido la página de esa provincia abierta al lado
const ANTES = `{
  Storage.prototype.getItem = () => null; Storage.prototype.setItem = () => {};
  const D = Date, T = ${RELOJ};
  function F(...a) { if (!new.target) return new D(T).toString(); return new D(...(a.length ? a : [T])); }
  F.prototype = D.prototype; F.now = () => T; F.UTC = D.UTC; F.parse = D.parse; window.Date = F;
  window.__notas = {}; window.__secciones = {};
  const ih = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  Object.defineProperty(Element.prototype, "innerHTML", {configurable: true, get() { return ih.get.call(this); }, set(v) {
    if (this.matches && this.matches("article.nota") && this.id && !(this.id in window.__notas)) window.__notas[this.id] = String(v);
    // de las secciones de la provincia que datina.js escribe con yaEscrito(), lo último que escribió (para su huella)
    if (this.id && ${JSON.stringify(["prov-destaca", "prov-puestos", "prov-censos", "prov-empresas"])}.includes(this.id) && v) window.__secciones[this.id] = String(v);
    ih.set.call(this, v);
  }});
}`;

// las secciones de la página fija de cada provincia que arma datina.js con sus datos
const PROV = ["prov-grid", "prov-destaca", "prov-puestos", "prov-censos", "prov-empresas"];
// en la entrada del laboratorio se repite el ajuste de las últimas palabras de cada texto (atar, en datina.js) hasta que no cambia nada: al cargar da una pasada
// y a lo que se escribe después le da más, y según qué llegaba primero la página quedaba distinta en cada computadora (2 de enero de 2027)
const LEER = `(() => ({notas: window.__notas, secciones: window.__secciones, dt: [...document.querySelectorAll("[data-t]")].map(e => [e.dataset.t, e.textContent]),
  dest: [...document.querySelectorAll(".pb-dato[data-clave]")].map(a => [a.dataset.clave, a.innerHTML,
    [".pb-dato__fecha", ".pb-dato__cifra", ".pb-dato__ctx", ".pb-pie"].filter(s => !a.querySelector(s)?.textContent.trim())]),
  arts: ${EN ? "null" : "window.DATINA_ARMADO_ARTICULOS ? window.DATINA_ARMADO_ARTICULOS() : null"},
  lab: (() => { const e = document.querySelector("#lab > #app"); if (!e) return null;
    for (let i = 0, h = ""; i < 20 && h !== e.innerHTML; i++) { h = e.innerHTML; atar(e); } return e.innerHTML; })(),
  prov: document.body.dataset.prov ? Object.fromEntries(${JSON.stringify(PROV)}.map(id => document.getElementById(id)).filter(Boolean).map(e => {
    const c = e.cloneNode(true); c.querySelectorAll("svg").forEach(s => s.replaceChildren());
    // los enlaces a una ficha de otra página (#f-empleo) los resuelve datina.js al tocarlos: en el HTML van con la dirección de su página,
    // como hace destinoDe en datina.js (en inglés, con enlaceIdioma: una página que no está en inglés lleva a la castellana)
    const I = window.DATINA.indice, pag = id => I.ubic[id] || I.ubic[(I.alias || {})[id]];
    c.querySelectorAll('a[href^="#"]').forEach(a => { const id = a.getAttribute("href").slice(1).split("?")[0], p = id && pag(id);
      if (!p || p === document.body.dataset.pagina) return;
      const u = enlaceIdioma((p === "inicio" ? "./" : p) + (p === id ? "" : "#" + id));
      a.setAttribute("href", u);
      // en inglés, "../" es una página que sigue en castellano (scripts/ingles.py, _avisar_castellano)
      if (u.startsWith("../")) a.setAttribute("hreflang", "es"); });
    return [e.id, {html: c.innerHTML, oculto: e.hidden}]; })) : {}}))()`;

async function pestana(ch) {
  const p = await ch.pestana();
  await p.send("Network.enable");
  // lo que falta bajar, por su número de pedido. Sin lo que la página arma ella misma (blob: y data:), que no es una descarga: del programa auxiliar
  // de MapLibre (Rutas comerciales) Chrome no avisa nunca que terminó
  const enVuelo = new Set();
  let ultimo = Date.now();
  p.on("Network.requestWillBeSent", e => { if (/^(blob|data):/.test(e.request.url)) return; enVuelo.add(e.requestId); ultimo = Date.now(); });
  const fin = e => { if (enVuelo.delete(e.requestId)) ultimo = Date.now(); };
  p.on("Network.loadingFinished", fin); p.on("Network.loadingFailed", fin);
  await p.send("Page.addScriptToEvaluateOnNewDocument", {source: ANTES});
  await p.tamano(1440, 900);
  // espera a que no quede nada por bajar durante medio segundo (hasta 60 segundos). Si no llega, la página no está completa: hasta el 28 de diciembre
  // de 2026 eran 15 segundos y seguía sin avisar, y una página en inglés quedó guardada sin una de sus secciones (la computadora se había suspendido)
  p.quieta = async () => { const t0 = Date.now(); while (Date.now() - t0 < 60000) { if (!enVuelo.size && Date.now() - ultimo > 500) return true; await espera(100); } return false; };
  p.reiniciar = () => { enVuelo.clear(); ultimo = Date.now(); };
  return p;
}

// un puerto al azar, como las pruebas (28 de diciembre de 2026): con uno fijo, dos armados a la vez en la misma computadora, cada uno en su
// copia del repositorio, se colgaban
const ch = await abrirChrome(9351 + Math.floor(Math.random() * 140));
const resultado = {}, problemas = [];
const cola = [...PAGINAS];
await Promise.all(Array.from({length: 4}, async () => {
  const p = await pestana(ch);
  for (let f; (f = cola.shift()); ) {
    p.reiniciar();
    await p.ir(B + f.replace(/\.html$/, "").replace(/^index$/, ""), 300);
    // una página que no terminó de cargar se abre otra vez, y si tampoco termina, el armado frena
    if (!await p.quieta()) {
      p.reiniciar();
      await p.ir(B + f.replace(/\.html$/, "").replace(/^index$/, ""), 300);
      if (!await p.quieta()) problemas.push(`${f}: no terminó de cargar en 60 segundos`);
    }
    resultado[f] = await p.eval(LEER);
    if (p.errores.length) problemas.push(`${f}: ${p.errores.slice(0, 3).join(" | ")}`);
    // la página de un artículo sin su título escrito: no se armó
    else if (/^(en\/)?a-/.test(f) && !Object.values(resultado[f].notas).some(x => x.includes("<h1"))) problemas.push(`${f}: el artículo no se escribió`);
  }
}));
await ch.cerrar();
servidor.close();
const conFalla = problemas.map(x => /^en\/(a-[\w-]+)\.html:/.exec(x)?.[1]);
if (problemas.length && conFalla.every(Boolean)) console.error("ARTICULOS EN INGLES CON FALLA: " + [...new Set(conFalla)].join(" "));
if (problemas.length) { console.error("Errores en las páginas al tomar su texto: el texto no se escribió.\n" + problemas.join("\n")); process.exit(1); }
// lo de los artículos: el mismo en todas las páginas que lo calculan
const conArts = PAGINAS.filter(f => resultado[f].arts);
if (!conArts.length && !EN) { console.error("Ninguna página calculó lo de los artículos (DATINA_ARMADO_ARTICULOS): el texto no se escribió."); process.exit(1); }
const ARTS = EN ? {portada: "", respuestas: {}, pies: {}} : resultado[conArts[0]].arts, artsJSON = JSON.stringify(ARTS);
const artsDistintas = conArts.filter(f => JSON.stringify(resultado[f].arts) !== artsJSON);
if (artsDistintas.length) { console.error(`Lo de los artículos sale distinto en ${artsDistintas.join(", ")} que en ${conArts[0]}: el texto no se escribió.`); process.exit(1); }

// la huella de lo que escribió datina.js (FNV-1a de 32 bits sobre el texto, la misma función que huellaHTML en datina.js): con data-pre, datina.js
// no vuelve a escribir lo que ya está (fase 5). Si las dos funciones dejaran de coincidir, datina.js escribe todo como antes
const huella = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const conPre = (abre, html) => abre.replace(/\sdata-pre="[^"]*"/, "").replace(/>$/, ` data-pre="${huella(html)}">`);
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// el contenido de un elemento con su id: desde su etiqueta hasta la que la cierra, contando las del mismo nombre que se abren adentro
function reemplazar(h, id, html, oculto) {
  const m = new RegExp(`<([a-z]+)\\b[^>]*\\sid="${reEsc(id)}"[^>]*>`).exec(h);
  if (!m) return null;
  const tag = m[1], ini = m.index + m[0].length, re = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  re.lastIndex = ini;
  let n = 1, x;
  while ((x = re.exec(h))) { n += x[0].startsWith("</") ? -1 : 1; if (!n) break; }
  if (n) return null;
  const abre = m[0].replace(/\shidden(?=[\s>])/, "").replace(/>$/, oculto ? " hidden>" : ">");
  return {antes: h.slice(0, m.index), abre, resto: h.slice(x.index), html};
}
function reemplazarTodo(h, id, html, oculto, escrito) {
  const r = reemplazar(h, id, html, oculto);
  if (!r) return null;
  return r.antes + (escrito ? conPre(r.abre, escrito) : r.abre) + html + r.resto;
}
// "Artículos con este dato": al final del pie de la ficha, el primer elemento con la clase pie adentro de ella (como f.querySelector(".pie"))
function pieArts(h, id, html) {
  const m = new RegExp(`<article class="ficha[^"]*"[^>]*\\sid="${reEsc(id)}"[^>]*>`).exec(h);
  if (!m) return h;
  const fin = h.indexOf("</article>", m.index);
  const re = /<([a-z]+)\b[^>]*\sclass="(?:[^"]*\s)?pie(?:\s[^"]*)?"[^>]*>/g;
  re.lastIndex = m.index + m[0].length;
  const p = re.exec(h);
  if (!p || p.index > fin || p[0] !== '<div class="pie">') { console.error(`${id}: no se encontró el pie de la ficha`); process.exit(1); }
  const r = /<div\b|<\/div>/g;
  r.lastIndex = p.index + p[0].length;
  let n = 1, x;
  while ((x = r.exec(h))) { n += x[0].startsWith("</") ? -1 : 1; if (!n) break; }
  if (n || x.index > fin) { console.error(`${id}: no se encontró dónde termina el pie de la ficha`); process.exit(1); }
  return h.slice(0, x.index) + html + h.slice(x.index);
}
let nArt = 0, nPar = 0, nProv = 0, nPies = 0, nResp = 0, nPortada = 0, nDest = 0, nLab = 0;
for (const f of PAGINAS) {
  let h = leer(f);
  // lo de los artículos (DATINA_ARMADO_ARTICULOS): la primera fila de la lista de Historias de la portada, la respuesta de cada
  // tarjeta de Artículos (sin respuesta, la tarjeta va sin su lugar, como cuando la escribía datina.js) y los pies de las fichas
  if (!EN) {
    h = h.replace(/(<div class="pb-lista") data-art-fuerte>/, (_, a) => { nPortada++; return `${a}>${ARTS.portada}`; });
    h = h.replace(/<span class="art-resp" data-art="(a-[\w-]+)"><\/span>/g, (_, id) => { nResp++;
      return ARTS.respuestas[id] == null ? "" : `<span class="art-resp" data-art="${id}">${esc(ARTS.respuestas[id])}</span>`; });
    for (const [id, html] of Object.entries(ARTS.pies)) { const h2 = pieArts(h, id, html); if (h2 !== h) nPies++; h = h2; }
  }
  const {notas, secciones, dt, prov, dest, lab} = resultado[f];
  // la entrada del laboratorio de problemas
  if (lab != null) {
    const nuevo = /<h1\b/.test(lab) ? reemplazarTodo(h, "app", lab, false) : null;
    if (nuevo == null) { console.error(`${f}: la entrada del laboratorio no se dibujó: el texto no quedó completo.`); process.exit(1); }
    h = nuevo; nLab++;
  }
  // los datos destacados: cada ficha de la portada, entera (la fecha, la pregunta, la cifra, el contexto y el pie). Las doce tienen que quedar
  // escritas, sin ningún lugar vacío
  for (const [id, html, vacios] of dest) {
    const re = new RegExp(`(<a class="pb-dato"[^>]*\\sdata-clave="${reEsc(id)}"[^>]*>)(?:(?!</a>)[\\s\\S])*</a>`);
    if (/pb-pie__prov/.test(html)) { console.error(`${f}: el dato destacado ${id} salió con una provincia elegida: el texto no quedó completo.`); process.exit(1); }
    if (vacios.length || !re.test(h)) { console.error(`${f}: el dato destacado ${id} no se pudo escribir (${vacios.length ? `sin ${vacios.join(", ")}` : "no está su lugar en la plantilla"})`); process.exit(1); }
    h = h.replace(re, (_, a) => `${a}${html}</a>`); nDest++;
  }
  for (const [id, {html, oculto}] of Object.entries(prov)) {
    const nuevo = reemplazarTodo(h, id, html, oculto, secciones[id]);
    if (nuevo == null) { console.error(`${f}: no se encontró dónde termina #${id}`); process.exit(1); }
    h = nuevo; nProv++;
  }
  for (const [id, html] of Object.entries(notas)) {
    const re = new RegExp(`(<article class="nota"[^>]*\\bid="${reEsc(id)}"[^>]*>)(</article>)`);
    if (re.test(h)) { h = h.replace(re, (_, a, b) => conPre(a, html) + html + b); nArt++; }
  }
  // un párrafo por clave: si la página tiene dos con la misma, no se escribe ninguno (no se sabe cuál es cuál)
  const cuenta = {};
  dt.forEach(([k]) => { cuenta[k] = (cuenta[k] || 0) + 1; });
  for (const [k, t] of dt) {
    if (cuenta[k] !== 1 || !t.trim()) continue;
    const re = new RegExp(`(<([a-z0-9]+)\\b[^>]*\\sdata-t="${reEsc(k)}"[^>]*>)(</\\2>)`);
    if ((h.match(new RegExp(re.source, "g")) || []).length === 1) { h = h.replace(re, (_, a, _t, b) => a + esc(t) + b); nPar++; }
  }
  writeFileSync(join(SITIO, f), h);
}
// la portada tiene que quedar con sus doce datos destacados escritos (en castellano y en inglés)
const conDest = PAGINAS.filter(f => /<a class="pb-dato"/.test(leer(f)));
// (sin contar las fichas de los menús, que todavía van vacías)
const vacias = conDest.filter(f => (leer(f).match(/<span class="pb-dato__cifra">[^<]+<\/span>/g) || []).length < (leer(f).match(/<a class="pb-dato"/g) || []).length);
if (!conDest.length || vacias.length) { console.error(`Datos destacados sin su cifra escrita en ${vacias.join(", ") || "la portada"}: el texto no quedó completo.`); process.exit(1); }
// Los menús de la barra ("Menú B", 29 de diciembre de 2026) son los mismos en todas las páginas, también en las que este paso no abre (la 404). La ficha de
// cada tema del menú Temas (data-mn-dato) copia lo de adentro de su dato destacado de la portada, ya escrito, con la pregunta en un párrafo para no
// sumar títulos a cada página. La respuesta de cada artículo va en su fila (data-txt, que lee menu-b.js) y en la ficha del último. En inglés salen de la
// página Artículos en inglés, donde las dejó escritas scripts/ingles.py. Si queda un lugar sin escribir, el armado frena
const deLaPortada = Object.fromEntries((resultado[CARPETA + "index.html"]?.dest || []).map(([id, html]) =>
  [id, html.replace(/<h3 class="pb-dato__preg">([\s\S]*?)<\/h3>/, '<p class="pb-dato__preg">$1</p>')]));
const deHtml = t => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#(?:39|x27);/g, "'").replace(/&nbsp;/g, "\u00a0").replace(/&amp;/g, "&");
const respMenu = EN ? Object.fromEntries([...leer(CARPETA + "articulos.html").matchAll(/<span class="art-resp" data-art="(a-[\w-]+)"[^>]*>([^<]+)<\/span>/g)].map(([, id, t]) => [id, deHtml(t)]))
  : ARTS.respuestas;
if (!EN && nPortada !== 1) { console.error(`La fila de Historias que se calcula con los datos se escribió ${nPortada} veces en la portada, y va una: el texto no quedó completo.`); process.exit(1); }
if (!EN && nLab !== 1) { console.error(`La entrada del laboratorio se escribió ${nLab} veces, y va una: el texto no quedó completo.`); process.exit(1); }
let nMenus = 0;
for (const f of readdirSync(join(SITIO, CARPETA)).filter(f => f.endsWith(".html")).map(f => CARPETA + f)) {
  const antes = leer(f);
  if (!/\sdata-mn-(dato|art)="/.test(antes)) continue;
  const h = antes
    .replace(/\sdata-mn-dato="(f-[\w-]+)">(?=<\/a>)/g, (x, id) => deLaPortada[id] ? ">" + deLaPortada[id] : x)
    .replace(/(<span class="mn-ficha__txt") data-mn-art="(a-[\w-]+)">(?=<\/span>)/g, (x, a, id) => respMenu[id] ? `${a}>${esc(respMenu[id])}` : x)
    .replace(/(<a class="mn-item[^>]*?) data-mn-art="(a-[\w-]+)"/g, (x, a, id) => respMenu[id] ? `${a} data-txt="${esc(respMenu[id]).replace(/"/g, "&quot;")}"` : x);
  const falta = /\sdata-mn-(?:dato|art)="([^"]+)"/.exec(h);
  if (falta || /<h3 class="pb-dato__preg">/.test(h.replace(/<a class="pb-dato"[\s\S]*?<\/a>/g, ""))) {
    console.error(`${f}: ${falta ? `la ficha de ${falta[1]} de los menús quedó sin escribir` : "una ficha de los menús quedó con su pregunta como título"}`); process.exit(1); }
  writeFileSync(join(SITIO, f), h); nMenus++;
}
if (!nMenus) { console.error("Ninguna página tiene los menús de la barra con sus fichas (data-mn-dato): el texto no quedó completo."); process.exit(1); }
console.log(`Texto en el HTML${EN ? " (inglés)" : ""}: ${PAGINAS.length} páginas, ${nArt} artículos, ${nPar} párrafos calculados, ${nProv} secciones de las provincias, ${nDest} datos destacados${nLab ? " y la entrada del laboratorio" : ""}. ` +
  `De los artículos (calculado en ${conArts.length} páginas): ${nPortada} portada, ${nResp} respuestas y ${nPies} pies de fichas. Los menús, en ${nMenus} páginas.`);
