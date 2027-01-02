// Prueba de fallas a propósito (plan de estabilización, P2-17, P2-18 y P2-19, 24 de octubre de 2026). Abre páginas del sitio armado en
// Chrome sin ventana, corta archivos a propósito o sirve datina.js (o una de sus partes, sitio/partes/) con un error a propósito, y controla que:
// - sin D3, el Explorador de relaciones muestre su aviso (en inglés, también sin sus datos y sin sus textos);
// - un gráfico que falla deje su aviso, los demás se dibujen y el error quede en la consola (así la prueba de páginas no deja publicar);
// - un artículo que falla no corte la portada ni los otros artículos, y su página lo diga;
// - "Ver tabla" vuelva a pedir la tabla después de una falla, y la comparación con la OCDE y el mapa de departamentos avisen si su archivo
//   no llega y vuelvan a intentar.
// No la corre la actualización mensual. La corre cada PR (.github/workflows/pruebas.yml, desde el 27 de octubre de 2026), y conviene correrla
// a mano antes de subir un cambio en cómo se cargan los datos o se dibujan los gráficos en datina.js.
// Si dice "no está: ...", cambió el código que la prueba rompe a propósito: hay que actualizar ese texto acá.
// Uso: node scripts/prueba_fallas.mjs   (Node 22 o más y Google Chrome. Otra ruta de Chrome: variable CHROME)
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome, espera } from "./cdp.mjs";

const SITIO = normalize(fileURLToPath(new URL("../sitio/", import.meta.url)));
const TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".geojson": "application/json", ".csv": "text/csv; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml"};
const servidor = createServer((req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, "http://local").pathname);
  if (ruta.endsWith("/")) ruta += "index.html";
  // como Cloudflare Pages: /trabajo sirve trabajo.html (los enlaces van sin el .html desde el 16 de noviembre de 2026)
  else if (!/\.[a-z0-9]+$/i.test(ruta)) ruta += ".html";
  const archivo = normalize(join(SITIO, ruta));
  if (!archivo.startsWith(SITIO)) { res.writeHead(403); res.end(); return; }
  try { const d = readFileSync(archivo); res.writeHead(200, {"Content-Type": TIPOS[extname(archivo)] || "application/octet-stream"}); res.end(d); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${servidor.address().port}/`;
const ch = await abrirChrome(9500 + Math.floor(Math.random() * 400)), p = await ch.pestana();
await p.tamano(1440, 900);
// qué hacer con cada pedido: fallar (los que contienen un texto de FALLAR) o cambiar datina.js (CAMBIOS: [texto, reemplazo] o, para una parte
// de datina.js, desde el 25 de noviembre de 2026, [texto, reemplazo, "partes/articulos.js"] o la de otra página)
let FALLAR = [], CAMBIOS = [], CORTAR = [];
await p.send("Fetch.enable", {patterns: [{urlPattern: "*datina.js*"}, {urlPattern: "*/partes/*"}, {urlPattern: "*/lib/*"}, {urlPattern: "*/datos/*"}, {urlPattern: "*/encuestas.js*"}, {urlPattern: "*/portada-b.js*"}, {urlPattern: "*/laboratorio.js*"}]});
p.on("Fetch.requestPaused", ev => {
  const u = ev.request.url;
  if (FALLAR.some(f => u.includes(f))) return p.send("Fetch.failRequest", {requestId: ev.requestId, errorReason: "Failed"});
  if (CORTAR.some(f => u.includes(f))) {
    const d = readFileSync(join(SITIO, new URL(u).pathname));
    return p.send("Fetch.fulfillRequest", {requestId: ev.requestId, responseCode: 200, body: d.subarray(0, d.length >> 1).toString("base64"),
      responseHeaders: [{name: "Content-Type", value: "text/csv; charset=utf-8"}]});
  }
  const archivo = /\/datina\.js/.test(u) ? "datina.js" : (u.match(/\/(partes\/[\w-]+\.js)/) || [])[1];
  const cambios = CAMBIOS.filter(([, , f = "datina.js"]) => f === archivo);
  if (cambios.length) {
    let s = readFileSync(join(SITIO, archivo), "utf8");
    for (const [a, b] of cambios) { if (!s.includes(a)) throw new Error("no está: " + a); s = s.replace(a, b); }
    return p.send("Fetch.fulfillRequest", {requestId: ev.requestId, responseCode: 200, body: Buffer.from(s).toString("base64"),
      responseHeaders: [{name: "Content-Type", value: "text/javascript; charset=utf-8"}]});
  }
  p.send("Fetch.continueRequest", {requestId: ev.requestId});
});
// el sitio junta las últimas palabras de cada texto con espacios que no se cortan (sinViuda): se comparan como espacios comunes
const sinNbsp = t => t.replace(/\s+/g, " ");
const res = [];
const caso = (nombre, ok, detalle = "") => { res.push(ok); console.log((ok ? "bien  " : "MAL   ") + nombre + (detalle ? " (" + detalle + ")" : "")); };

// 1. P2-19: sin D3, el Explorador avisa
FALLAR = ["/lib/d3"];
await p.ir(BASE + "relaciones.html", 1500);
let r = await p.eval(`(() => { const e = document.getElementById("rx-error"); return JSON.stringify({vis: !e.hidden, t: e.textContent}); })()`);
r = JSON.parse(r); caso("Explorador sin D3: aviso a la vista", r.vis && /No se pudo cargar el programa/.test(r.t), r.t);
FALLAR = [];
await p.ir(BASE + "relaciones.html", 1500);
r = await p.eval(`document.getElementById("rx-error").hidden`); caso("Explorador con D3: sin aviso", r === true);
// El Explorador en inglés (30 de diciembre de 2026): sin sus datos, sin sus textos y sin D3, el aviso en inglés, y nada en castellano a la vista
for (const [que, f, dice] of [["sin sus datos", "/en/datos/relaciones.json", /data could not be loaded/], ["sin sus textos en inglés", "/en/partes/relaciones.js", /program that draws the explorer could not be loaded/], ["sin D3", "/lib/d3", /program that draws the explorer could not be loaded/]]) {
  FALLAR = [f];
  await p.ir(BASE + "en/relaciones.html", 1500);
  r = JSON.parse(await p.eval(`(() => { const e = document.getElementById("rx-error"); return JSON.stringify({vis: !e.hidden, t: e.textContent, todo: document.querySelector("main").innerText}); })()`));
  caso(`Explorador en inglés ${que}: aviso en inglés`, r.vis && dice.test(r.t) && !/[¿¡]|\b(datos|tabla|según|relaciones|cargar|archivo|organismo)\b/i.test(r.todo), r.t);
}
FALLAR = [];

// 2. P2-17: un gráfico que falla (hogares, en energia.html)
// desde el 25 de noviembre de 2026 (fase 5, los textos y los gráficos de cada sección) el dibujo está en la parte de Energía
CAMBIOS = [['hogares: a => lineas(G("hogares")', 'hogares: a => null.x || lineas(G("hogares")', "partes/energia.js"]];
await p.ir(BASE + "energia.html", 1500); await p.recorrer();
// se espera a que el gráfico que falla muestre su aviso (hasta 5 segundos): en una máquina lenta la página puede no haber terminado de dibujar
for (let i = 0; i < 50 && !(await p.eval(`document.querySelector('.grafico[data-g="hogares"]')?.textContent || ""`)); i++) await espera(100);
r = JSON.parse(await p.eval(`(() => { const g = [...document.querySelectorAll(".grafico[data-g]")].filter(e => e.offsetParent);
  return JSON.stringify({hog: document.querySelector('.grafico[data-g="hogares"]').textContent, otros: g.filter(e => e.dataset.g !== "hogares" && e.querySelector("svg")).length, total: g.length}); })()`));
caso("Gráfico que falla: su aviso", /No se pudo dibujar este gráfico/.test(sinNbsp(r.hog)), r.hog);
caso("Gráfico que falla: los demás se dibujan", r.otros === r.total - 1, `${r.otros} de ${r.total - 1}`);
caso("Gráfico que falla: la consola lo anota (la prueba de páginas lo ve)", p.errores.some(e => /no se pudo dibujar el gráfico hogares/.test(e)), p.errores.length + " errores");

// 2 bis. sin portada-b.js (28 de diciembre de 2026), los cinco temas de la portada se ven abiertos, con sus 15 enlaces y sin pestañas que no andan
FALLAR = ["/portada-b.js"];
await p.ir(BASE + "index.html", 1500);
r = JSON.parse(await p.eval(`JSON.stringify({enlaces: [...document.querySelectorAll(".pb-temas a.pb-item")].filter(a => a.offsetParent).length, riel: !!document.querySelector(".pb-temas__riel").offsetParent})`));
caso("Portada sin sus pestañas: los cinco temas abiertos", r.enlaces === 15 && !r.riel, JSON.stringify(r));
FALLAR = [];

// 3. P2-17: un artículo que falla (a-alquiler-pobreza). Desde el 25 de noviembre de 2026 (plan técnico, fase 5) su código está en
// sitio/partes/articulos.js, que piden solo las páginas de los artículos: la portada ya no hace sus cuentas (sus tarjetas vienen escritas en
// el HTML desde el armado) y la consola lo anota en la página del artículo, que es donde corre
await p.ir(BASE + "index.html", 1500);
const tarjetasAntes = await p.eval(`[...document.querySelectorAll("#art-grid-home .pb-historia")].map(a => a.getAttribute("href")).join(" ")`);
CAMBIOS = [['try { conTextos("nota", "cruce", "art:" + a.id); textosDe("art:" + a.id, a); a.titulo = NOTA.titulo(a); a.c = partesArt(a)', 'try { a.c = a.id === "a-alquiler-pobreza" ? null.x : partesArt(a)', "partes/articulos.js"]];
await p.ir(BASE + "index.html", 1500);
r = JSON.parse(await p.eval(`JSON.stringify({tarjetas: [...document.querySelectorAll("#art-grid-home .pb-historia")].map(a => a.getAttribute("href")).join(" "), destacados: [...document.querySelectorAll(".pb-dato .pb-dato__cifra")].filter(e => e.textContent.trim()).length})`));
caso("Artículo que falla: la portada sigue (las mismas tarjetas de artículos y los datos destacados)", r.tarjetas.split(" ").length === tarjetasAntes.split(" ").length && r.destacados === 12, "antes " + tarjetasAntes + " | ahora " + r.tarjetas);
await p.ir(BASE + "a-alquiler-pobreza.html", 1500);
caso("Artículo que falla: la consola lo anota", p.errores.some(e => /no se pudo armar el artículo a-alquiler-pobreza/.test(e)) && !p.errores.some(e => /^excepción/.test(e)), p.errores.join(" | ").slice(0, 200));
r = await p.eval(`document.getElementById("a-alquiler-pobreza").textContent`);
caso("Artículo que falla: su página lo dice", /No se pudo armar este artículo/.test(r), r.slice(0, 80));
await p.ir(BASE + "a-pobreza-desocupacion.html", 1500); await p.recorrer();
r = JSON.parse(await p.eval(`JSON.stringify({bajada: !!document.querySelector("#a-pobreza-desocupacion .nota-frase mark"), svg: !!document.querySelector("#a-pobreza-desocupacion .grafico svg")})`));
caso("Artículo que falla: otro artículo se arma entero", r.bajada && r.svg, JSON.stringify(r));
// lo mismo en inglés (30 de diciembre de 2026): el aviso en inglés, y nunca un artículo mitad en castellano si no llega el archivo de sus textos
const AVISO_ART = "This article could not be loaded. Try reloading the page.";
const articuloEn = async id => { await p.ir(BASE + "en/" + id, 1500); return sinNbsp(await p.eval(`document.getElementById("${id}").textContent`)).trim(); };
r = await articuloEn("a-alquiler-pobreza");
caso("Artículo en inglés que falla: su página lo dice en inglés", r === AVISO_ART && p.errores.some(e => /no se pudo armar el artículo a-alquiler-pobreza/.test(e)), r.slice(0, 80));
CAMBIOS = [];
for (const [que, f] of [["los suyos", "/en/partes/a-alquiler-pobreza.js"], ["los comunes de los cruces", "/en/partes/cruce.js"], ["los nombres de los datos", "/en/partes/indicadores.js"], ["los comunes de los artículos", "/en/partes/articulo.js"]]) {
  FALLAR = [f];
  r = await articuloEn("a-alquiler-pobreza");
  caso(`Artículo en inglés sin sus textos (${que}): aviso en inglés`, r === AVISO_ART, r.slice(0, 80));
}
// la tabla de una serie que no llega: el gráfico lo dice en inglés y el resto del artículo queda
FALLAR = ["/datos/cruces_series.csv"];
await p.ir(BASE + "en/a-exportaciones-empleo", 1500); await p.recorrer(); await espera(800);
r = JSON.parse(await p.eval(`JSON.stringify({series: [...document.querySelectorAll('.grafico[data-g*="-s"]')].map(g => g.textContent), otros: [...document.querySelectorAll('.grafico[data-g^="art-"]:not([data-g*="-s"])')].every(g => g.querySelector("svg")), frase: document.querySelector(".nota-frase").textContent.length})`));
caso("Artículo en inglés sin la tabla de sus series: aviso en inglés y el resto queda", r.series.length > 0 && r.series.every(t => sinNbsp(t).includes("The data could not be loaded. Try reloading the page.")) && r.otros && r.frase > 80, JSON.stringify(r).slice(0, 200));
// los de series (segunda tanda): los suyos y lo que comparten. Sus gráficos no bajan una tabla aparte: salen de datos/fichas.js
for (const [que, f] of [["los suyos", "/en/partes/a-canasta-regiones.js"], ["los comunes de los de series", "/en/partes/serie.js"]]) {
  FALLAR = [f];
  r = await articuloEn("a-canasta-regiones");
  caso(`Artículo de series en inglés sin sus textos (${que}): aviso en inglés`, r === AVISO_ART, r.slice(0, 80));
}
FALLAR = [];

// 4. P2-18: "Ver tabla" vuelve a intentar después de una falla
// En una página con capítulos se ve uno por vez (28 de octubre de 2026): se busca también en los otros, tocando cada uno. Las fichas del
// capítulo recién abierto que quedan a más de dos pantallas todavía no se dibujaron
let probada = false;
for (const pg of ["politica.html", "pobreza.html", "salud.html", "economia.html", "trabajo.html"]) {
  await p.ir(BASE + pg, 1200);
  let id = "";
  for (let i = 0, nc = await p.eval(`document.querySelectorAll(".capitulos a").length`); i < Math.max(nc, 1) && !id; i++) id = await p.eval(`(() => {
    ${i ? `document.querySelectorAll(".capitulos a")[${i}].click();` : ""}
    const f = [...document.querySelectorAll("article.ficha")].find(f => { const a = f.querySelector(".pie a[href*='datos/']"),
    n = (a?.getAttribute("href").match(/datos\\/(\\w+)\\.csv/) || [])[1]; return n && DATINA.diferidas[n] && !DATINA.datos[n] && f.querySelector(".ver-tabla") && f.getBoundingClientRect().top > innerHeight * 2; });
    return f ? f.id + "|" + f.querySelector(".pie a[href*='datos/']").getAttribute("href").match(/datos\\/(\\w+)\\.csv/)[1] : ""; })()`);
  if (!id) continue;
  const [fid, n] = id.split("|");
  FALLAR = [`/datos/${n}.json`];
  await p.eval(`document.querySelector("#${fid} .ver-tabla").click()`); await espera(800);
  const err = await p.eval(`!!document.querySelector("#${fid} .tabla-error")`);
  FALLAR = [];
  await p.eval(`document.querySelector("#${fid} .ver-tabla").click()`); await espera(1200);
  r = JSON.parse(await p.eval(`JSON.stringify({filas: document.querySelectorAll("#${fid} .tabla-datos tr").length, error: !!document.querySelector("#${fid} .tabla-error")})`));
  caso(`"Ver tabla" en ${pg}#${fid} (${n}): la falla avisa y el segundo intento carga`, err && r.filas > 1 && !r.error, JSON.stringify({err, ...r}));
  probada = true;
  break;
}
// si ninguna página tiene una ficha para este caso, la prueba no probó nada: eso también es una falla
if (!probada) caso(`"Ver tabla" después de una falla: una ficha con su tabla sin bajar`, false, "no se encontró ninguna");

// 5. P2-18: la comparación con la OCDE avisa si no llega (f-desocupacion, en trabajo.html: hasta el 28 de octubre de 2026 era f-mortalidad,
//    que ya no tiene botones de la OCDE por decisión del autor, y después f-empleo, que los perdió con D6)
FALLAR = ["ocde_comparacion.csv"];
await p.ir(BASE + "trabajo.html", 1200);
await p.eval(`document.getElementById("f-desocupacion").scrollIntoView()`); await espera(1200);
await p.eval(`document.querySelector("#f-desocupacion .ocde-conm button[data-k]").click()`); await espera(1200);
r = await p.eval(`document.querySelector('.grafico[data-g="desocupacion"]').textContent`);
caso("OCDE sin su tabla: aviso", /No se pudo cargar la comparación con la OCDE/.test(sinNbsp(r)), r.slice(0, 80));
FALLAR = [];
await p.eval(`document.querySelector("#f-desocupacion .ocde-conm button.propio").click()`); await espera(900);
await p.eval(`document.querySelector("#f-desocupacion .ocde-conm button[data-k]").click()`); await espera(1500);
r = await p.eval(`!!document.querySelector('.grafico[data-g="desocupacion"] svg')`);
caso("OCDE: al volver a elegirla, se dibuja", r === true);

// 6. P2-18: el mapa de departamentos avisa si no llega y vuelve a intentar
FALLAR = ["departamentos.topo.json"];
await p.ir(BASE + "departamentos.html", 1200);
await p.eval(`document.getElementById("f-mapa").scrollIntoView()`); await espera(1500);
r = await p.eval(`document.querySelector('.grafico[data-g="mapa-dep"]').textContent`);
caso("Mapa de departamentos sin su archivo: aviso", /No se pudo cargar el mapa/.test(sinNbsp(r)), r.slice(0, 80));
FALLAR = [];
await p.eval(`(() => { const s = document.getElementById("mp-ind"); s.selectedIndex = 1; s.dispatchEvent(new Event("change")); })()`); await espera(2000);
r = await p.eval(`document.querySelectorAll('.grafico[data-g="mapa-dep"] path.dep').length`);
caso("Mapa de departamentos: al cambiar el indicador, se dibuja", r > 100, r + " departamentos");

// 7. Elecciones por mesa (4 de noviembre de 2026): sin su índice, sin la tabla de la elección, sin la de la provincia, con una tabla cortada a la mitad (una falla, no una
// tabla más corta) y sin la historia (los resultados quedan). Vuelve a intentar sin recargar la página
const MS = `document.getElementById("ms-resultado").innerText`;
FALLAR = ["mesas/indice.json"];
await p.ir(BASE + "mesas.html", 1200);
r = await p.eval(MS); caso("Mesas sin su índice: aviso", /No se pudo cargar la lista de elecciones/.test(sinNbsp(r)), r.slice(0, 80));
FALLAR = ["2023-segunda-presidente/pais.csv"];
await p.ir(BASE + "mesas.html", 1200);
r = await p.eval(MS); caso("Mesas sin la tabla de la elección: aviso", /No se pudo bajar la tabla/.test(sinNbsp(r)), r.slice(0, 80));
FALLAR = [];
await p.eval(`document.getElementById("ms-reintentar").click()`); await espera(900);
r = await p.eval(MS); caso("Mesas: al volver a intentar, se ve", /Milei - Villarruel/.test(r));
FALLAR = ["2023-segunda-presidente/06.csv"];
await p.eval(`document.querySelector('.ms-ir[data-p="06"]').click()`); await espera(900);
r = await p.eval(MS); caso("Mesas sin la tabla de la provincia: aviso", /No se pudo bajar la tabla/.test(sinNbsp(r)), r.slice(0, 80));
FALLAR = [];
await p.eval(`document.getElementById("ms-reintentar").click()`); await espera(1200);
r = await p.eval(`document.getElementById("ms-titulo")?.textContent`); caso("Mesas: al volver a intentar, la provincia", r === "Buenos Aires", r);
CORTAR = ["2023-general-presidente/14.csv"];
await p.ir(BASE + "mesas.html?e=2023-general-presidente&p=14", 1500);
r = await p.eval(MS); caso("Mesas con una tabla cortada: aviso, no números de menos", /No se pudo bajar la tabla/.test(sinNbsp(r)), r.slice(0, 80));
CORTAR = [];
FALLAR = ["circuitos/06.csv"];
await p.ir(BASE + "mesas.html?p=06&s=61", 1500);
r = await p.eval(MS);
caso("Mesas sin la historia: los resultados quedan y lo dice", /La Matanza/.test(r) && /No se pudo bajar la historia/.test(sinNbsp(r)), r.slice(0, 80));
FALLAR = [];
// 8. El mapa de Elecciones por mesa (5 de noviembre de 2026): sin sus polígonos, sin sus datos o sin D3 las tablas siguen enteras, y sin polígonos lo dice y vuelve a intentar
const FALLA_MAPA = `!document.getElementById("ms-mapa-falla").hidden`, CAMINOS = `document.querySelectorAll("#ms-lienzo .ms-c").length`;
FALLAR = ["mesas/geo/"];
await p.ir(BASE + "mesas.html", 1800);
r = await p.eval(MS); caso("Mapa sin sus polígonos: las tablas quedan", /Milei - Villarruel/.test(r), r.slice(0, 80));
caso("Mapa sin sus polígonos: lo dice", await p.eval(FALLA_MAPA));
FALLAR = [];
await p.eval(`document.getElementById("ms-mapa-reintentar").click()`); await espera(1500);
r = await p.eval(CAMINOS); caso("Mapa: al volver a intentar, se dibuja", r > 5000, r);
FALLAR = ["mesas/mapa/"];
await p.ir(BASE + "mesas.html", 1800);
r = await p.eval(MS); caso("Mapa sin sus datos: las tablas quedan", /Milei - Villarruel/.test(r), r.slice(0, 80));
caso("Mapa sin sus datos: lo dice", await p.eval(FALLA_MAPA));
FALLAR = ["lib/d3-"];
await p.ir(BASE + "mesas.html", 1800);
r = await p.eval(MS); caso("Mapa sin D3: las tablas quedan", /Milei - Villarruel/.test(r), r.slice(0, 80));
caso("Mapa sin D3: no se ve", await p.eval(`document.getElementById("ms-mapa").hidden`));
FALLAR = [];
// Elecciones por mesa en inglés (30 de diciembre de 2026): cada aviso, en inglés, lo demás queda, y sin sus textos en inglés, el aviso y nada a medio armar en castellano
const castellano = t => /[¿¡]|(?<!\p{L})(datos|tabla|según|mapa|elección|resultados|provincia|bajar|cargar|votos|jurisdicción)(?!\p{L})/iu.test(t), VISTO = `document.getElementById("ms").innerText`;
for (const [que, f, dir, dice] of [["sin su índice", "mesas/indice.json", "", /The list of elections could not be loaded/], ["sin la tabla de la elección", "2023-segunda-presidente/pais.csv", "", /The table for this election could not be downloaded/],
  ["sin la historia", "circuitos/06.csv", "?p=06&s=61", /^(?=[^]*This section's history could not be downloaded)[^]*La Matanza/], ["sin los polígonos del mapa", "mesas/geo/", "", /^(?=[^]*The map could not be drawn)[^]*Milei - Villarruel/],
  ["sin el padrón del exterior", "mesas/exterior/", "", /^(?=[^]*The voter roll for Argentines abroad could not be downloaded)[^]*Milei - Villarruel/]]) {
  FALLAR = [f];
  await p.ir(BASE + "en/mesas.html" + dir, 1800); await p.recorrer();
  r = sinNbsp(await p.eval(VISTO)); caso(`Mesas en inglés ${que}: aviso en inglés`, dice.test(r) && !castellano(r), r.slice(0, 300));
}
CORTAR = ["2023-general-presidente/14.csv"]; FALLAR = [];
await p.ir(BASE + "en/mesas.html?e=2023-general-presidente&p=14", 1500);
r = sinNbsp(await p.eval(MS)); caso("Mesas en inglés con una tabla cortada: aviso, no números de menos", /could not be downloaded/.test(r) && !castellano(r), r.slice(0, 200));
CORTAR = [];
await p.eval(`document.getElementById("ms-reintentar").click()`); await espera(1200);
r = await p.eval(`document.getElementById("ms-titulo")?.textContent`); caso("Mesas en inglés: al volver a intentar, la provincia", r === "Córdoba", r);
FALLAR = ["/en/partes/mesas.js"];
await p.ir(BASE + "en/mesas.html", 1500);
r = JSON.parse(await p.eval(`JSON.stringify({aviso: document.getElementById("ms-falla").hidden ? "" : document.getElementById("ms-falla").innerText, resto: ${VISTO}})`));
caso("Mesas en inglés sin sus textos en inglés: aviso en inglés", /^The tool could not be loaded/.test(r.aviso) && !castellano(r.resto), JSON.stringify(r).slice(0, 300));
FALLAR = [];
// Rutas comerciales (23 de noviembre de 2026, rediseño del 24 de noviembre): sin sus datos lo dice, y sin el mapa del mundo o sin MapLibre quedan las
// tarjetas y la frase, con el aviso de que el mapa no se puede dibujar
const RT = `JSON.stringify({dest: document.querySelectorAll("#rt-destinos button").length, falla: !document.getElementById("rt-falla").hidden,
  sinMapa: !document.getElementById("rt-sin-mapa").hidden, ocupado: document.getElementById("rt").hasAttribute("aria-busy")})`;
FALLAR = ["datos/rutas.json"];
await p.ir(BASE + "rutas.html", 1500);
r = JSON.parse(await p.eval(RT)); caso("Rutas sin sus datos: aviso", r.falla && !r.dest && !r.ocupado, JSON.stringify(r));
FALLAR = ["countries-50m"];
await p.ir(BASE + "rutas.html", 1500);
r = JSON.parse(await p.eval(RT)); caso("Rutas sin el mapa del mundo: las tarjetas quedan y avisa que no hay mapa", r.dest === 10 && r.sinMapa && !r.falla, JSON.stringify(r));
FALLAR = ["lib/maplibre-gl"];
await p.ir(BASE + "rutas.html", 1500);
r = JSON.parse(await p.eval(RT)); caso("Rutas sin MapLibre: las tarjetas quedan y avisa que no hay mapa", r.dest === 10 && r.sinMapa && !r.falla, JSON.stringify(r));
// la cosecha por departamento (26 de noviembre de 2026): sin sus datos la tarjeta lo dice, y sin el mapa de departamentos queda la lista
const COS = `(() => { const i = document.getElementById("rt-prod"); i.value = "Cereales"; i.dispatchEvent(new Event("change")); return new Promise(ok => setTimeout(() => ok(JSON.stringify({
  frase: document.getElementById("rt-cos-frase").textContent, deps: document.querySelectorAll("#rt-cos-lista button").length, ver: !document.getElementById("rt-cos-ver").hidden,
  dest: document.querySelectorAll("#rt-destinos button").length})), 2500)); })()`;
FALLAR = ["rutas_cosecha.json"];
await p.ir(BASE + "rutas.html", 1500);
r = JSON.parse(await p.eval(COS)); caso("Rutas sin la cosecha: la tarjeta lo dice y lo demás queda", /No se pudo cargar la cosecha/.test(r.frase) && !r.deps && r.dest > 0, JSON.stringify(r));
FALLAR = ["departamentos.topo.json"];
await p.ir(BASE + "rutas.html", 1500);
r = JSON.parse(await p.eval(COS)); caso("Rutas sin el mapa de departamentos: la lista de la cosecha queda", r.deps === 10 && !r.ver && /se cosecharon/.test(r.frase), JSON.stringify(r));
FALLAR = [];
// Rutas comerciales en inglés (29 de diciembre de 2026): lo mismo, en inglés, y sin sus textos en inglés, el aviso y nada a medio armar en castellano
const RT_EN = `document.getElementById("rt-falla").textContent + " | " + document.getElementById("rt").innerText`;
const enIngles = t => t.startsWith("The data could not be loaded.") && !/[¿¡]|(?<!\p{L})(datos|tabla|según|mapa|rutas|destino|cosecha|exportaciones)(?!\p{L})/iu.test(t);
for (const [que, f, ok] of [["sin sus datos: aviso en inglés", "datos/rutas.json", r => r.falla && !r.dest && !r.ocupado],
  ["sin sus textos en inglés: aviso en inglés", "/en/partes/rutas.js", r => r.falla && !r.dest && !r.ocupado],
  ["sin el mapa del mundo: las tarjetas quedan y avisa que no hay mapa", "countries-50m", r => r.dest === 10 && r.sinMapa && !r.falla],
  ["sin MapLibre: las tarjetas quedan y avisa que no hay mapa", "lib/maplibre-gl", r => r.dest === 10 && r.sinMapa && !r.falla]]) {
  FALLAR = [f];
  await p.ir(BASE + "en/rutas.html", 1500);
  r = JSON.parse(await p.eval(RT)); const t = await p.eval(RT_EN);
  caso(`Rutas en inglés ${que}`, ok(r) && enIngles(t), JSON.stringify(r) + " " + t.slice(0, 300));
}
FALLAR = ["rutas_cosecha.json"];
await p.ir(BASE + "en/rutas.html", 1500);
r = JSON.parse(await p.eval(COS.replace("Cereales", "Cereals"))); caso("Rutas en inglés sin la cosecha: la tarjeta lo dice y lo demás queda", /^The harvest by department could not be loaded/.test(r.frase) && !r.deps && r.dest > 0, JSON.stringify(r));
FALLAR = [];
// Migración interna (25 de noviembre de 2026): sin sus datos lo dice, y sin los mapas o sin D3 quedan las cifras, las listas y las tablas
const MU = `JSON.stringify({lado: document.querySelectorAll("#mu-lado-lista button").length, filas: document.querySelectorAll("#mu-tabla tbody tr").length,
  falla: !document.getElementById("mu-falla").hidden, sinMapa: !document.getElementById("mu-sin-mapa").hidden, ocupado: document.getElementById("mu").getAttribute("aria-busy")})`;
FALLAR = ["datos/mudanzas.json"];
await p.ir(BASE + "migracion-interna.html", 1500);
r = JSON.parse(await p.eval(MU)); caso("Migración interna sin sus datos: aviso", r.falla && !r.lado && r.ocupado === "false", JSON.stringify(r));
for (const [que, f] of [["sin el mapa de los departamentos", "departamentos.topo.json"], ["sin los países de alrededor", "vecinos.topo.json"], ["sin D3", "lib/d3"]]) {
  FALLAR = [f];
  await p.ir(BASE + "migracion-interna.html", 1500);
  r = JSON.parse(await p.eval(MU)); caso(`Migración interna ${que}: las listas y las tablas quedan y avisa que no hay mapa`, r.lado === 24 && r.filas === 24 && r.sinMapa && !r.falla, JSON.stringify(r));
}
FALLAR = [];

// Salud democrática (28 de noviembre de 2026): sin sus datos lo dice, sin el mapa quedan las zonas en la lista, y sin D3 quedan las tarjetas y la tabla
const SD = `JSON.stringify({kpis: document.querySelectorAll("#sd-kpis .rt-kpi").length, zonas: document.querySelectorAll("#sd-zonas li").length,
  mapa: document.querySelectorAll("#sd-mapa path").length, filas: document.querySelectorAll("#sd-tabla tbody tr").length,
  falla: !document.getElementById("sd-falla").hidden, ocupado: document.getElementById("sd").getAttribute("aria-busy")})`;
FALLAR = ["datos/salud_democratica.json"];
await p.ir(BASE + "salud-democratica.html", 1500);
r = JSON.parse(await p.eval(SD)); caso("Salud democrática sin sus datos: aviso", r.falla && !r.kpis && r.ocupado === "false", JSON.stringify(r));
FALLAR = ["departamentos.topo.json"];
await p.ir(BASE + "salud-democratica.html", 1500);
r = JSON.parse(await p.eval(SD)); caso("Salud democrática sin el mapa: las zonas quedan en la lista", r.kpis === 4 && r.zonas === 4 && !r.mapa && !r.falla, JSON.stringify(r));
FALLAR = ["lib/d3"];
await p.ir(BASE + "salud-democratica.html", 1500);
r = JSON.parse(await p.eval(SD)); caso("Salud democrática sin D3: las tarjetas y la tabla quedan", r.kpis === 4 && r.filas > 20 && !r.falla, JSON.stringify(r));
// sin lo común de las herramientas de encuestas (encuestas.js, 29 de noviembre de 2026): el aviso, no una página que queda cargando
FALLAR = ["/encuestas.js"];
await p.ir(BASE + "salud-democratica.html", 1500);
r = JSON.parse(await p.eval(SD)); caso("Salud democrática sin encuestas.js: aviso", r.falla && !r.kpis && r.ocupado === "false", JSON.stringify(r));
FALLAR = [];

// El laboratorio de problemas (2 de enero de 2027): la entrada viene escrita en la página. Sin sus datos o sin su código queda a la vista con el aviso, también en la
// dirección de un problema, donde la entrada se guarda hasta que se dibuja ese problema. "Probar de nuevo" lo abre
const LB = `JSON.stringify({aviso: document.getElementById("fallo").hidden ? "" : document.getElementById("fallo").querySelector("p").textContent, alto: document.getElementById("fallo").offsetHeight,
  h1: document.getElementById("h1").textContent, visto: getComputedStyle(document.getElementById("app")).visibility, temas: document.querySelectorAll("#lab [data-p]").length})`;
for (const [que, f] of [["sin sus datos", "datos/laboratorio.json"], ["sin su código", "/laboratorio.js"]]) {
  FALLAR = [f];
  for (const [donde, u] of [["la entrada", "laboratorio.html"], ["un problema", "laboratorio.html?problema=hospital-38"]]) {
    await p.ir(BASE + u, 1500);
    r = JSON.parse(await p.eval(LB)); caso(`Laboratorio ${que}, en ${donde}: la entrada queda a la vista con el aviso`,
      /^No se pudieron cargar los datos del laboratorio/.test(sinNbsp(r.aviso)) && r.alto > 40 && sinNbsp(r.h1) === "¿Qué problema querés trabajar?" && r.visto === "visible" && r.temas > 20, JSON.stringify(r));
  }
  FALLAR = [];
  await p.eval(`document.getElementById("reintenta").click()`); await espera(2000);
  r = JSON.parse(await p.eval(LB)); caso(`Laboratorio ${que}: "Probar de nuevo" abre el problema`, !r.aviso && sinNbsp(r.h1) !== "¿Qué problema querés trabajar?" && r.visto === "visible", JSON.stringify(r));
}
await p.eval(`sessionStorage.clear(); localStorage.clear()`);

// Mapa de creencias (29 de noviembre de 2026): lo mismo que Salud democrática
const MC = `JSON.stringify({kpis: document.querySelectorAll("#mc-kpis .rt-kpi").length, zonas: document.querySelectorAll("#mc-zonas li").length,
  mapa: document.querySelectorAll("#mc-mapa path").length, filas: document.querySelectorAll("#mc-tabla tbody tr").length,
  falla: !document.getElementById("mc-falla").hidden, ocupado: document.getElementById("mc").getAttribute("aria-busy")})`;
for (const [que, f, ok] of [["sin sus datos: aviso", "datos/mapa_creencias.json", r => r.falla && !r.kpis && r.ocupado === "false"],
  ["sin el mapa: las zonas quedan en la lista", "departamentos.topo.json", r => r.kpis === 4 && r.zonas === 4 && !r.mapa && !r.falla],
  ["sin D3: las tarjetas y la tabla quedan", "lib/d3", r => r.kpis === 4 && r.filas > 40 && !r.falla],
  ["sin encuestas.js: aviso", "/encuestas.js", r => r.falla && !r.kpis && r.ocupado === "false"]]) {
  FALLAR = [f];
  await p.ir(BASE + "mapa-de-creencias.html", 1500);
  r = JSON.parse(await p.eval(MC)); caso(`Mapa de creencias ${que}`, ok(r), JSON.stringify(r));
}
FALLAR = [];

// Las dos en inglés (29 de diciembre de 2026): sin sus datos, sin lo común o sin sus textos en inglés, el mismo aviso, en inglés, y nada a medio armar en
// castellano. Sin el mapa y sin D3, lo mismo que en castellano
for (const [pid, r0, V, d] of [["salud-democratica", "sd", SD, "salud_democratica"], ["mapa-de-creencias", "mc", MC, "mapa_creencias"]]) {
  const aviso = r => r.falla && !r.kpis && r.ocupado === "false";
  for (const [que, f, ok] of [["sin sus datos: aviso en inglés", `datos/${d}.json`, aviso], ["sin encuestas.js: aviso en inglés", "/encuestas.js", aviso],
    ["sin sus textos en inglés: aviso en inglés", `/en/partes/${pid}.js`, aviso], ["sin el mapa: las zonas quedan en la lista", "departamentos.topo.json", r => r.kpis === 4 && r.zonas === 4 && !r.mapa && !r.falla],
    ["sin D3: las tarjetas y la tabla quedan", "lib/d3", r => r.kpis === 4 && r.filas > 20 && !r.falla]]) {
    FALLAR = [f];
    await p.ir(BASE + `en/${pid}.html`, 1500);
    r = JSON.parse(await p.eval(V));
    const t = await p.eval(`document.getElementById("${r0}-falla").textContent + " | " + document.getElementById("${r0}").innerText`);
    caso(`${pid} en inglés ${que}`, ok(r) && t.startsWith("The data could not be loaded.") && !/[¿¡]|\b(datos|encuesta|tabla|período|según)\b/i.test(t), JSON.stringify(r) + " " + t.slice(0, 300));
  }
}
FALLAR = [];

// Migración interna en inglés (29 de diciembre de 2026): el mismo aviso, en inglés, y lo que queda sin el mapa, también en inglés
for (const [que, f, ok] of [["sin sus datos: aviso en inglés", "datos/mudanzas.json", null], ["sin sus textos en inglés: aviso en inglés", "/en/partes/migracion-interna.js", null],
  ["sin el mapa de los departamentos: las listas y las tablas quedan", "departamentos.topo.json", r => r.lado === 24 && r.filas === 24 && r.sinMapa && !r.falla],
  ["sin D3: las listas y las tablas quedan", "lib/d3", r => r.lado === 24 && r.filas === 24 && r.sinMapa && !r.falla]]) {
  FALLAR = [f];
  await p.ir(BASE + "en/migracion-interna.html", 1500);
  r = JSON.parse(await p.eval(MU));
  const t = await p.eval(`document.getElementById("mu-falla").textContent + " | " + document.getElementById("mu").innerText`);
  caso(`Migración interna en inglés ${que}`, (ok || (r => r.falla && !r.lado && r.ocupado === "false"))(r) && t.startsWith("The data could not be loaded.") && !/[¿¡]|\b(datos|tabla|provincias|según|mudanzas)\b/i.test(t), JSON.stringify(r) + " " + t.slice(0, 300));
}
FALLAR = [];

// Historia de los gobiernos (23 de diciembre de 2026): sin sus datos lo dice y quedan las fuentes y las descargas
FALLAR = ["datos/gobiernos.json"];
await p.ir(BASE + "gobiernos.html", 1500);
const GB = `JSON.stringify({falla: !document.getElementById("gb-falla").hidden, filas: document.querySelectorAll("#gb-vista [data-gob]").length, ocupado: document.getElementById("gb").getAttribute("aria-busy"),
  bajar: document.querySelectorAll('#gb a[download]').length, flechas: document.querySelector("#gb .gb-epoca-m").getClientRects().length})`;
r = JSON.parse(await p.eval(GB));
caso("Historia de los gobiernos sin sus datos: aviso, fuentes y descargas", r.falla && !r.filas && r.ocupado === "false" && r.bajar === 3 && !r.flechas, JSON.stringify(r));
FALLAR = [];

// Los gobiernos en inglés (29 de diciembre de 2026): el mismo aviso, en inglés, sin los datos y sin los textos de la herramienta
for (const [que, f] of [["sin sus datos", "datos/gobiernos.json"], ["sin sus textos en inglés", "/en/partes/gobiernos.js"]]) {
  FALLAR = [f];
  await p.ir(BASE + "en/gobiernos.html", 1500);
  r = JSON.parse(await p.eval(GB));
  const t = await p.eval(`document.getElementById("gb-falla").textContent + " | " + document.getElementById("gb").innerText`);
  caso(`Los gobiernos en inglés ${que}: aviso en inglés, fuentes y descargas`, r.falla && !r.filas && r.ocupado === "false" && r.bajar === 3 && !r.flechas && t.startsWith("The governments could not be loaded.")
    && !/[¿¡]|\b(gobiernos|datos|tabla|según|ministerios)\b/i.test(t), JSON.stringify(r) + " " + t.slice(0, 300));
}
FALLAR = [];

// El zócalo de efemérides y el libro de la Constitución (31 de diciembre de 2026), en castellano y en inglés: sin sus datos el zócalo no se ve y la portada
// sigue. Sin un texto, el libro lo dice y sigue con los originales. Sin su código, se lee la lista de las versiones, que está en el HTML
for (const en of ["", "en/"]) {
  FALLAR = ["datos/efemerides/"];
  await p.ir(BASE + en, 1500);
  r = JSON.parse(await p.eval(`JSON.stringify({z: document.getElementById("efemerides").offsetHeight, dd: document.querySelectorAll("#destacados article, #destacados li").length, t: document.querySelector("h1").textContent})`));
  caso(`${en || "La portada "}sin las efemérides: no se ven`, r.z === 0 && !!r.t, JSON.stringify(r));
  const CO = `JSON.stringify({libro: !!document.querySelector("#constitucion .cons-libro")?.offsetHeight, lista: document.querySelector("#constitucion .cons-lista").offsetHeight > 0, versiones: document.querySelectorAll("#constitucion .cons-ver h3").length,
    aviso: document.querySelector("#constitucion .cons-aviso:not([hidden])")?.textContent || "", tit: document.querySelector("#constitucion .cons-tit").textContent})`;
  FALLAR = ["datos/constitucion/"];
  await p.ir(BASE + "contacto.html", 200); await p.ir(BASE + en + "politica.html#g-constitucion", 1500);
  const antes = JSON.parse(await p.eval(CO)).tit;
  await p.eval(`document.querySelector('#constitucion .cons-an [data-y="1994"]').click()`); await espera(900);
  await p.eval(`document.querySelector('#constitucion .cons-na [data-n="sig"]').click()`); await espera(900);
  await p.eval(`document.querySelector('#constitucion .fija [data-l="1994"]').click()`); await espera(700);
  r = JSON.parse(await p.eval(CO));
  caso(`${en}La Constitución sin el texto completo: aviso y el libro sigue`, r.libro && r.tit === antes && (en ? /could not be loaded/ : /No se pudo cargar el texto/).test(r.aviso), JSON.stringify(r));
  FALLAR = ["partes/constitucion.js"];
  await p.ir(BASE + "contacto.html", 200); await p.ir(BASE + en + "politica.html#g-constitucion", 1500);
  r = JSON.parse(await p.eval(CO));
  caso(`${en}La Constitución sin su código: la lista de las siete versiones`, !r.libro && r.lista && r.versiones === 7, JSON.stringify(r));
}
FALLAR = [];

// 8. Escuelas y hospitales de cada provincia (9 de noviembre de 2026): sin la tabla de la provincia o con la tabla cortada a la mitad, la sección
// lo dice (una tabla cortada no es una provincia con menos escuelas) y vuelve a intentar sin recargar. Sin Leaflet, quedan el texto y la tabla
const EST_IR = async () => { await p.ir(BASE + "provincia-chaco.html", 1200); await p.eval(`document.getElementById("prov-establecimientos").scrollIntoView()`); await espera(2500); };
const EST_LEAD = `document.getElementById("est-lead").textContent`;
FALLAR = ["establecimientos/22.csv"];
await EST_IR();
r = await p.eval(EST_LEAD); caso("Escuelas y hospitales sin su tabla: aviso", /No se pudieron cargar las escuelas y los hospitales de Chaco/.test(sinNbsp(r)), r.slice(0, 80));
FALLAR = [];
await p.eval(`document.getElementById("est-reintentar").click()`); await espera(2500);
r = await p.eval(EST_LEAD); caso("Escuelas y hospitales: al volver a intentar, se ve", /^Chaco tiene [\d.]+ escuelas/.test(r), r.slice(0, 60));
CORTAR = ["establecimientos/22.csv"];
await EST_IR();
r = await p.eval(EST_LEAD); caso("Escuelas y hospitales con la tabla cortada: aviso, no menos escuelas", /No se pudieron cargar/.test(sinNbsp(r)), r.slice(0, 80));
CORTAR = [];
FALLAR = ["leaflet-1.9.4"];
await EST_IR();
r = await p.eval(`({lead: ${EST_LEAD}, mapa: document.getElementById("est-mapa").textContent, filas: document.querySelectorAll("#est-tabla tbody tr").length})`);
caso("Escuelas y hospitales sin Leaflet: el texto y la tabla quedan, y el mapa lo dice",
  /^Chaco tiene/.test(r.lead) && /No se pudo cargar el mapa/.test(r.mapa) && r.filas > 20, JSON.stringify(r).slice(0, 120));
FALLAR = [];

// f-cumbres (9 de noviembre de 2026): sin el archivo de relieve de la cumbre, el aviso y la lista quedan, y elegirla de nuevo lo vuelve a pedir
const CU_IR = async () => {
  await p.ir("about:blank", 100);
  await p.ir(BASE + "naturaleza.html#f-cumbres", 1500);
  await p.eval(`document.getElementById("f-cumbres").scrollIntoView()`); await espera(1500);
};
const CU_ESTADO = `({detalle: document.querySelector("#f-cumbres .cu-detalle")?.textContent || "", lista: document.querySelectorAll("#f-cumbres .cu-lista button").length,
  aria: document.querySelector("#f-cumbres .cu-bloque canvas")?.getAttribute("aria-label") || ""})`;
FALLAR = ["datos/relieve/"];
await CU_IR();
r = await p.eval(CU_ESTADO);
caso("Cumbres sin el archivo de relieve: aviso y lista", /No se pudo cargar el relieve/.test(sinNbsp(r.detalle)) && r.lista >= 10, JSON.stringify(r).slice(0, 120));
FALLAR = [];
await p.eval(`document.querySelector("#f-cumbres .cu-lista button").click()`); await espera(1500);
r = await p.eval(CU_ESTADO);
caso("Cumbres: al elegirla de nuevo, se ve", /En la cumbre|lo mismo que el IGN/.test(sinNbsp(r.detalle)) && /Relieve de/.test(r.aria), r.detalle.slice(0, 80));

// el historial entre clubes de Deportes (14 de diciembre de 2026): sin su índice, el tablero y las listas avisan y la ficha de los títulos se
// dibuja igual. Sin el archivo de un club, el tablero avisa, y al elegir otro par vuelve a pedirlo y se dibuja
const HC_VER = `JSON.stringify({t: document.getElementById("hc-tablero").textContent, s: document.querySelector('.grafico[data-g="hc-series"]').textContent,
  tit: document.querySelectorAll('.grafico[data-g="tit-clubes"] g.f').length, kpis: document.querySelectorAll("#hc-tablero .rt-kpi").length})`;
// espera hasta 10 segundos a que el tablero y la lista terminen (con su aviso o dibujados)
const hcEsperar = async listo => { let r; for (let i = 0; i < 40; i++) { r = JSON.parse(await p.eval(HC_VER)); if (listo(r)) break; await espera(250); } return r; };
const hcBajar = async () => { for (const id of ["f-titulos-clubes", "f-historial-clubes", "f-historial-clasicos"]) {
  await p.eval(`document.getElementById("${id}").scrollIntoView()`); await espera(1500); } };
// sin nada de los casos anteriores, en la pantalla de la computadora
CAMBIOS = []; CORTAR = []; await p.tamano(1440, 900);
FALLAR = ["historial/indice.json"];
// cada caso con su propia dirección: la misma con otro "#" no vuelve a cargar la página
await p.ir(BASE + "deportes.html?caso=indice#g-clubes", 1500); await hcBajar();
r = await hcEsperar(x => /No se pudieron/.test(x.t) && /No se pudieron/.test(x.s));
caso("Historial sin su índice: el tablero y las listas avisan, y los títulos se dibujan",
  /No se pudieron cargar los datos/.test(sinNbsp(r.t)) && /No se pudieron cargar los datos/.test(sinNbsp(r.s)) && r.tit > 5, JSON.stringify(r).slice(0, 160));
FALLAR = ["historial/boca-juniors.json"];
await p.ir(BASE + "deportes.html?caso=club#g-clubes", 1500); await hcBajar();
r = await hcEsperar(x => /No se pudieron/.test(x.t) && /desde/.test(x.s));
caso("Historial sin el archivo de un club: el tablero avisa y las listas se dibujan",
  /No se pudieron cargar los datos/.test(sinNbsp(r.t)) && /desde/.test(r.s), JSON.stringify(r).slice(0, 160));
FALLAR = [];
await p.eval(`(() => { const s = document.getElementById("hc-b"); s.value = "racing-club"; s.dispatchEvent(new Event("change")); })()`);
r = await hcEsperar(x => x.kpis === 5);
caso("Historial: al elegir otro club, vuelve a pedir el archivo y se dibuja", r.kpis === 5, JSON.stringify(r).slice(0, 160));
// la Selección (18 de diciembre de 2026): sin las asistencias, el tablero de goleadores avisa y los Mundiales y los rivales se dibujan igual
FALLAR = ["futbol_mundiales_asistencias.json"];
await p.ir(BASE + "deportes.html?caso=asistencias#g-seleccion", 1500);
for (const id of ["f-mundiales-instancia", "f-mundiales-goleadores", "f-seleccion-rivales"]) { await p.eval(`document.getElementById("${id}").scrollIntoView()`); await espera(1500); }
r = JSON.parse(await p.eval(`JSON.stringify({gol: document.querySelector('.grafico[data-g="mund-goleadores"]').textContent, ed: document.querySelectorAll('.grafico[data-g="mund-instancia"] .dep-ed').length,
  riv: document.querySelectorAll('.grafico[data-g="sel-rivales"] li').length})`));
caso("Selección sin las asistencias: el tablero de goleadores avisa y los otros se dibujan", /No se pudieron cargar los datos/.test(sinNbsp(r.gol)) && r.ed > 20 && r.riv >= 10, JSON.stringify(r).slice(0, 160));
FALLAR = [];

console.log(res.every(Boolean) ? "Todo bien" : "HAY FALLAS");
await ch.cerrar(); servidor.close(); process.exit(res.every(Boolean) ? 0 : 1);
