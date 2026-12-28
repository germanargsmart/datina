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
// - los doce datos destacados de la portada (1 de diciembre de 2026, revisión de la portada, pedido del autor): la cifra, qué mide y sus filas,
//   sin provincia elegida. Sin esto, sin JavaScript las tarjetas quedaban vacías y la portada no tenía ninguna cifra escrita. Si una tarjeta
//   no se puede escribir, el armado frena. datina.js las vuelve a escribir al cargar (con una provincia guardada, con la suya)
// - la edición en inglés (docs/roadmap/INGLES.md, 28 de noviembre de 2026) va en una corrida aparte, con --en: solo las páginas de sitio/en/,
//   después de todo el castellano (03 la corre al final, y si falla, el castellano ya está escrito). Sin lo de los artículos: sus páginas
//   están en castellano y lo calculan ellas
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
    /<article class="ficha/.test(h) || /\sid="art-grid-home"/.test(h) || /<span class="art-resp"/.test(h));
}).sort();

// lo que corre en la página antes que datina.js: el reloj fijo y el registro de lo primero que se escribe en cada artículo
const ANTES = `{
  const D = Date, T = ${RELOJ};
  function F(...a) { if (!new.target) return new D(T).toString(); return new D(...(a.length ? a : [T])); }
  F.prototype = D.prototype; F.now = () => T; F.UTC = D.UTC; F.parse = D.parse; window.Date = F;
  window.__notas = {}; window.__secciones = {};
  const ih = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  Object.defineProperty(Element.prototype, "innerHTML", {configurable: true, get() { return ih.get.call(this); }, set(v) {
    if (this.matches && this.matches("article.nota") && this.id && !(this.id in window.__notas)) window.__notas[this.id] = String(v);
    // de las secciones de la provincia que datina.js escribe con yaEscrito(), lo último que escribió (para su huella)
    if (this.id && ${JSON.stringify(["prov-destaca", "prov-puestos", "prov-censos"])}.includes(this.id) && v) window.__secciones[this.id] = String(v);
    ih.set.call(this, v);
  }});
}`;

// las secciones de la página fija de cada provincia que arma datina.js con sus datos
const PROV = ["prov-grid", "prov-destaca", "prov-puestos", "prov-censos"];
const LEER = `(() => ({notas: window.__notas, secciones: window.__secciones, dt: [...document.querySelectorAll("[data-t]")].map(e => [e.dataset.t, e.textContent]),
  dest: [...document.querySelectorAll(".destacado[data-clave]")].map(a => [a.dataset.clave, a.querySelector(".c-num")?.innerHTML || "",
    a.querySelector(".c-txt")?.innerHTML || "", a.querySelector(".c-rango")?.innerHTML || "", !!a.querySelector(".c-rango.con-filas")]),
  arts: window.DATINA_ARMADO_ARTICULOS ? window.DATINA_ARMADO_ARTICULOS() : null,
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
  }
}));
await ch.cerrar();
servidor.close();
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
let nArt = 0, nPar = 0, nProv = 0, nPies = 0, nResp = 0, nPortada = 0, nDest = 0;
for (const f of PAGINAS) {
  let h = leer(f);
  // lo de los artículos (DATINA_ARMADO_ARTICULOS): las tarjetas de la portada antes de las piezas del Laboratorio, la respuesta de cada
  // tarjeta de Artículos (sin respuesta, la tarjeta va sin su lugar, como cuando la escribía datina.js) y los pies de las fichas
  if (!EN) {
    h = h.replace(/(<div class="art-grid" id="art-grid-home">)/, (_, a) => { nPortada++; return a + ARTS.portada; });
    h = h.replace(/<span class="art-resp" data-art="(a-[\w-]+)"><\/span>/g, (_, id) => { nResp++;
      return ARTS.respuestas[id] == null ? "" : `<span class="art-resp" data-art="${id}">${esc(ARTS.respuestas[id])}</span>`; });
    for (const [id, html] of Object.entries(ARTS.pies)) { const h2 = pieArts(h, id, html); if (h2 !== h) nPies++; h = h2; }
  }
  const {notas, secciones, dt, prov, dest} = resultado[f];
  // los datos destacados: cada tarjeta, en su lugar vacío de la plantilla. Las doce tienen que quedar escritas, con su cifra
  for (const [id, num, txt, rango, filas] of dest) {
    const re = new RegExp(`(<a class="tarjeta destacado"[^>]*\\sdata-clave="${reEsc(id)}"[^>]*>(?:(?!</a>)[\\s\\S])*?<span class="c-num">)</span>` +
      `<span class="c-pie"><span class="c-txt"></span><span class="c-rango"></span>`);
    const h2 = num.trim() ? h.replace(re, (_, a) => `${a}${num}</span><span class="c-pie"><span class="c-txt">${txt}</span>` +
      `<span class="c-rango${filas ? " con-filas" : ""}">${rango}</span>`) : h;
    if (h2 === h) { console.error(`${f}: el dato destacado ${id} no se pudo escribir (${num.trim() ? "no está su lugar vacío en la plantilla" : "sin cifra"})`); process.exit(1); }
    h = h2; nDest++;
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
// la 404 no se abre en Chrome, pero lleva los mismos menús de la barra: el menú Historias en cajas (30 de noviembre de 2026) tiene respuestas de
// artículos (span.art-resp), que van escritas igual que en las demás páginas
if (!EN) {
  const f404 = CARPETA + "404.html";
  try {
    const h = leer(f404).replace(/<span class="art-resp" data-art="(a-[\w-]+)"><\/span>/g, (_, id) =>
      ARTS.respuestas[id] == null ? "" : `<span class="art-resp" data-art="${id}">${esc(ARTS.respuestas[id])}</span>`);
    writeFileSync(join(SITIO, f404), h);
  } catch (err) { if (err.code !== "ENOENT") throw err; }
}
// la portada tiene que quedar con sus doce datos destacados escritos (en castellano y en inglés)
const conDest = PAGINAS.filter(f => /<a class="tarjeta destacado"/.test(leer(f)));
const vacias = conDest.filter(f => (leer(f).match(/<span class="c-cifra">[^<]+<\/span>/g) || []).length < (leer(f).match(/<a class="tarjeta destacado"/g) || []).length);
if (vacias.length) { console.error(`Datos destacados sin su cifra escrita en ${vacias.join(", ")}: el texto no quedó completo.`); process.exit(1); }
console.log(`Texto en el HTML${EN ? " (inglés)" : ""}: ${PAGINAS.length} páginas, ${nArt} artículos, ${nPar} párrafos calculados, ${nProv} secciones de las provincias y ${nDest} datos destacados. ` +
  `De los artículos (calculado en ${conArts.length} páginas): ${nPortada} portada, ${nResp} respuestas y ${nPies} pies de fichas.`);
