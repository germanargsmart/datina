// Prueba de las páginas armadas (etapa 17, octubre de 2026). Abre cada página del sitio en Chrome sin ventana, la recorre para que se
// dibujen los gráficos y revisa que no haya errores de JavaScript, que ningún texto diga NaN, undefined, null o Infinity, ni quede un
// {{dato}} sin completar, que "En cifras" tenga sus cinco tarjetas completas en las 12 secciones (sin provincia y con dos provincias
// elegidas) y que el perfil provincial tenga todos sus valores.
// La corre la actualización mensual después de armar el sitio: si encuentra un problema, se detiene y no se guarda ni se publica nada.
// También abre algunas páginas con cdnjs y jsDelivr bloqueadas, y una sin D3 (ver "Sin las CDN", al final).
// Uso: node scripts/prueba_paginas.mjs   (Node 22 o más y Google Chrome. Otra ruta de Chrome: variable CHROME)
import { createServer } from "node:http";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome, CON_MOUSE, espera } from "./cdp.mjs";

const SITIO = normalize(fileURLToPath(new URL("../sitio/", import.meta.url)));
// páginas que solo redirigen a otra (REDIRECCIONES en 03_construir_sitio.py: una sección vieja o un artículo que se juntó con otro)
const SALTEAR = new Set(readdirSync(SITIO).filter(f => f.endsWith(".html") && readFileSync(join(SITIO, f), "utf8").includes("Esta página se mudó")));
// las 20 secciones con "En cifras" y dos provincias para probarla: Neuquén (con la aclaración de Aprender) y la Ciudad (con la de empleo)
const SECCIONES = ["trabajo", "economia", "empresas", "externo", "pobreza", "salud", "seguridad", "educacion", "poblacion", "migraciones", "politica", "justicia", "gobierno", "movilidad", "construccion", "energia", "petroleo",
  "turismo", "naturaleza", "curiosidades"];
const PROVINCIAS = ["58", "02"];

const TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".geojson": "application/json", ".csv": "text/csv; charset=utf-8",
  ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8"};
const servidor = createServer((req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, "http://local").pathname);
  if (ruta.endsWith("/")) ruta += "index.html";
  // como Cloudflare Pages: /trabajo sirve trabajo.html (los enlaces van sin el .html desde el 16 de noviembre de 2026)
  else if (!/\.[a-z0-9]+$/i.test(ruta)) ruta += ".html";
  const archivo = normalize(join(SITIO, ruta));
  if (!archivo.startsWith(SITIO)) { res.writeHead(403); res.end(); return; }
  try { const d = readFileSync(archivo); res.writeHead(200, {"Content-Type": TIPOS[extname(archivo)] || "application/octet-stream"}); res.end(d); }
  // una dirección sin página: la 404 más cercana, como Cloudflare Pages (/en/a/b da sitio/en/404.html)
  catch { const f = /\.html$/.test(ruta) && !/\.html$/.test(new URL(req.url, "http://local").pathname) ? readFileSync(join(SITIO, ruta.startsWith("/en/") ? "en/404.html" : "404.html")) : "";
    res.writeHead(404, f ? {"Content-Type": TIPOS[".html"]} : {}); res.end(f); }
});
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const B = `http://127.0.0.1:${servidor.address().port}/`;

const problemas = [];
const ch = await abrirChrome(9500 + Math.floor(Math.random() * 400));
const p = await ch.pestana();
await p.tamano(1280, 900);
// textos visibles y de los gráficos con un valor que no se pudo calcular
const MALOS = `(() => {
  const t = document.body.innerText + "\\n" + [...document.querySelectorAll("svg text")].map(x => x.textContent).join("\\n");
  return [...t.matchAll(/.{0,50}(\\bNaN\\b|\\bundefined\\b|\\bnull\\b|\\bInfinity\\b|\\[object Object\\]|\\{\\{[\\w.]+\\}\\}).{0,30}/g)].map(m => m[0].trim()).slice(0, 5);
})()`;

// términos fijos (plan de mejora, R5 y T12, 27 de octubre de 2026): un mismo concepto se llama igual en todo el sitio (.claude/rules/redaccion.md).
// Ninguna de estas variantes puede estar en el texto visible. "Ciudad de Buenos Aires" sí, en un nombre oficial: el aglomerado del INDEC (en
// la ficha de ingresos por aglomerado) y el Ministerio de Educación de la Ciudad
const TERMINOS = `(() => {
  const agl = document.getElementById("f-ingresos-aglomerados")?.innerText || "";
  const t = (document.body.innerText.replace(agl, "") + "\\n" + [...document.querySelectorAll("svg text")].filter(x => !x.closest("#f-ingresos-aglomerados"))
    .map(x => x.textContent).join("\\n")).replace(/\\s+/g, " ").replace(/Ministerio de Educación de la Ciudad de Buenos Aires/g, "");  // con los espacios que no cortan (sinViuda)
  const MAL = [[/balotaje/i, "segunda vuelta"], [/pesos (de igual|del mismo) valor|a precios de hoy/i, "descontada la inflación"],
    [/transferencias discrecionales/i, "transferencias no automáticas"], [/las 24 provincias/i, "las 24 jurisdicciones"],
    [/pensi[oó]n(es)? (no contributivas? )?por discapacidad/i, "pensión por invalidez"], [/\\bleyes clave\\b/i, "leyes y proyectos clave"], [/efecto directo/i, "vida diaria"], [/qué no dice este/i, "Límites de estos datos"],
    [/\\b[Ll]a Ciudad\\b|Ciudad (Autónoma )?de Buenos Aires/, "CABA"],
    // un porcentaje redondo va sin ",0" (pedido del autor del 2 de diciembre de 2026)
    [/\\d,0+ ?%/, "un porcentaje redondo sin decimales (10%)"]];
  return MAL.flatMap(([rx, bien]) => [...t.matchAll(new RegExp(".{0,40}(" + rx.source + ").{0,30}", rx.flags + "g"))].slice(0, 2).map(m => [m[0].trim(), bien]));
})()`;

// los enlaces entre artículos y fichas (Fase 2, paso 4), como "artículo>ficha": los botones "Ficha: …" de cada artículo (IDA) y los
// "Artículos con este dato" del pie de cada ficha (VUELTA). Tienen que coincidir
const IDA = [], VUELTA = [];
const ENLACES = `[...document.querySelectorAll(".nota-fuentes a[href*='#f-'], .pie-arts a")].map(a => a.closest(".pie-arts")
  ? a.getAttribute("href") + ">" + a.closest("article.ficha").id : location.pathname.slice(1).replace(/\.html$/, "") + ">" + a.getAttribute("href").split("#")[1])`;

// las fichas (Fase 2, paso 5): todas con "Ver tabla", ninguna con el nombre de la sección arriba de la pregunta (cada página tiene una
// sola) y "Cómo se calcula" en todas las de una página con "Para entender los datos", y en ninguna de las demás
const FICHAS = `(() => { const f = [...document.querySelectorAll("article.ficha")], exp = !!document.getElementById("para-entender");
  return {n: f.length, como: f.filter(x => x.querySelector(".pie .como-calcula")).length, sinTabla: f.filter(x => !x.querySelector(".ver-tabla")).map(x => x.id),
    etiquetas: f.filter(x => x.querySelector(".etiqueta")).map(x => x.id), comoMal: f.filter(x => !!x.querySelector(".pie .como-calcula") !== exp).map(x => x.id)}; })()`;
const CUENTA = {fichas: 0, como: 0};

// en las páginas con capítulos se ve uno por vez (28 de octubre de 2026): se recorre cada uno, para que se dibujen sus gráficos y se lean
// sus textos
const CAPITULOS = `document.querySelectorAll(".capitulos a").length`;
async function revisarPagina(pg, intento = 1) {
  await p.ir(B + pg, 1200);
  await p.recorrer();
  await espera(500);
  let malos = await p.eval(MALOS), terminos = await p.eval(TERMINOS);
  for (let i = 1, n = await p.eval(CAPITULOS); i < n; i++) {
    await p.eval(`document.querySelectorAll(".capitulos a")[${i}].click()`);
    await p.recorrer(); await espera(300);
    malos = malos.concat(await p.eval(MALOS)); terminos = terminos.concat(await p.eval(TERMINOS));
  }
  const errores = [...p.errores];
  if ((malos.length || errores.length) && intento === 1) return revisarPagina(pg, 2);   // una segunda vez, por si fue la red
  malos.forEach(m => problemas.push(`${pg}: texto con un valor sin calcular: «${m}»`));
  errores.forEach(e => problemas.push(`${pg}: ${e}`));
  terminos.forEach(([m, bien]) => problemas.push(`${pg}: un término fijo escrito de otra forma (va «${bien}»): «${m}»`));
  (pg.startsWith("a-") ? IDA : VUELTA).push(...await p.eval(ENLACES));
  const fi = await p.eval(FICHAS);
  CUENTA.fichas += fi.n; CUENTA.como += fi.como;
  if (fi.sinTabla.length) problemas.push(`${pg}: fichas sin "Ver tabla": ${fi.sinTabla.join(", ")}`);
  if (fi.etiquetas.length) problemas.push(`${pg}: fichas con el nombre de la sección arriba de la pregunta: ${fi.etiquetas.join(", ")}`);
  if (fi.comoMal.length) problemas.push(`${pg}: "Cómo se calcula" falta o sobra en ${fi.comoMal.join(", ")}`);
  // accesibilidad (paso 6): cada gráfico con nombre para lectores de pantalla (después de recorrer la página, cuando ya se dibujaron),
  // el enlace para saltar al contenido y las migas subrayadas
  const ac = await p.eval(`({sinNombre: [...document.querySelectorAll('[role="img"]')].filter(e => !(e.getAttribute("aria-label") || "").trim() && !e.getAttribute("aria-labelledby")).length,
    saltar: !!document.querySelector('a.saltar[href="${pg.replace(".html", "") === "404" ? "404" : ""}#contenido"]') && !!document.getElementById("contenido"),
    migas: [...document.querySelectorAll(".migas a")].filter(a => !getComputedStyle(a).textDecorationLine.includes("underline")).length})`);
  if (ac.sinNombre) problemas.push(`${pg}: ${ac.sinNombre} gráficos sin nombre para lectores de pantalla`);
  if (!ac.saltar) problemas.push(`${pg}: falta "Saltar al contenido" o su destino`);
  if (ac.migas) problemas.push(`${pg}: ${ac.migas} enlaces de las migas sin subrayar`);
  CUENTA.paginas = (CUENTA.paginas || 0) + 1;
}

const CIFRAS = `(() => {
  const c = [...document.querySelectorAll(".en-cifras:not(.esqueleto) .cifra")];
  return {n: c.length, vacias: c.filter(x => !x.classList.contains("invita") && !(x.querySelector(".c-num")?.textContent || "").trim()).length,
    nums: c.map(x => (x.querySelector(".c-num")?.textContent || "").trim()), textos: c.map(x => x.innerText.replace(/\\s+/g, " ").trim())};
})()`;
async function revisarCifras(sec, prov) {
  await p.ir(`${B}${sec}.html${prov ? `?prov=${prov}` : ""}`, 1000);
  const r = await p.eval(CIFRAS), donde = `${sec}.html${prov ? ` con la provincia ${prov}` : ""}`;
  if (r.n !== 5) problemas.push(`${donde}: "En cifras" tiene ${r.n} tarjetas y no 5`);
  if (r.vacias) problemas.push(`${donde}: "En cifras" tiene ${r.vacias} tarjetas sin cifra`);
  // la cifra va pegada al texto de la tarjeta: se revisa aparte, y el texto con sus renglones separados
  r.textos.filter((t, i) => /NaN|undefined|null|Infinity/.test(r.nums[i]) || /\bNaN\b|\bundefined\b|\bnull\b|\bInfinity\b/.test(t))
    .forEach(t => problemas.push(`${donde}: tarjeta con un valor sin calcular: «${t.slice(0, 90)}»`));
  p.errores.forEach(e => problemas.push(`${donde}: ${e}`));
}

// de las 24 páginas fijas de las provincias (D3) se revisan dos: son la misma página, y el perfil de cada una se controla abajo con provincia.html?prov=
const paginas = readdirSync(SITIO).filter(f => f.endsWith(".html") && !SALTEAR.has(f) && (!f.startsWith("provincia-") || ["provincia-neuquen.html", "provincia-caba.html"].includes(f)) && (!/^(pobreza|salarios)-en-/.test(f) || ["pobreza-en-chaco.html", "salarios-en-neuquen.html"].includes(f))).sort();
for (const pg of paginas) {
  await revisarPagina(pg);
  if (pg.startsWith("provincia-")) await p.eval(`localStorage.removeItem("prov")`);  // la página fija deja su provincia elegida: lo demás se revisa sin ella
}
const ida = new Set(IDA), vuelta = new Set(VUELTA);
if (!ida.size || !vuelta.size) problemas.push(`enlaces entre artículos y fichas: ${ida.size} de ida y ${vuelta.size} de vuelta`);
[...ida].filter(x => !vuelta.has(x)).forEach(x => problemas.push(`${x.split(">")[0]} enlaza a ${x.split(">")[1]}, que no lo enlaza de vuelta`));
[...vuelta].filter(x => !ida.has(x)).forEach(x => problemas.push(`${x.split(">")[1]} enlaza a ${x.split(">")[0]}, que no la enlaza de vuelta`));
// en la lista de Artículos, cada tarjeta con su bajada (paso 4)
await p.ir(B + "articulos.html", 1000);
const bajadas = await p.eval(`[...document.querySelectorAll("#art-grid .art-card")].map(c => (c.querySelector(".art-dek")?.textContent || "").trim().length)`);
const nArt = paginas.filter(x => x.startsWith("a-")).length;
if (bajadas.length !== nArt || bajadas.some(n => n < 40)) problemas.push(`articulos.html: ${bajadas.filter(n => n >= 40).length} de ${nArt} tarjetas con su bajada`);
// etapa 5 del plan de mejora: cada tarjeta con su respuesta, los dos bloques y los filtros por tema
const resp = JSON.parse(await p.eval(`JSON.stringify([...document.querySelectorAll("#art-grid .art-card")].map(c => (c.querySelector(".art-resp")?.textContent || "").trim()))`));
const sinResp = resp.filter(t => t.length < 8 || /NaN|undefined|null|Infinity/.test(t)).length;
if (sinResp) problemas.push(`articulos.html: ${sinResp} tarjetas sin su respuesta`);
const fil = JSON.parse(await p.eval(`(() => {
  const bs = [...document.querySelectorAll("#art-grid .art-filtros button")], vis = () => document.querySelectorAll("#art-grid .art-card:not([hidden])").length;
  const todas = vis(), r = {bloques: document.querySelectorAll("#art-grid .art-bloque").length, botones: bs.length, visible: !bs[0]?.closest("[hidden]"), todas, porGrupo: []};
  bs.slice(1).forEach(b => { b.click(); r.porGrupo.push(vis()); });
  bs[0]?.click(); r.vuelta = vis();
  return JSON.stringify(r);
})()`));
if (fil.bloques !== 2 || fil.botones < 3 || !fil.visible || fil.porGrupo.some(n => !n || n >= fil.todas) || fil.porGrupo.reduce((s, n) => s + n, 0) !== fil.todas || fil.vuelta !== fil.todas)
  problemas.push(`articulos.html: los filtros por tema no andan (${JSON.stringify(fil)})`);
// "Ver tabla" en las cinco fichas que lo tienen desde el paso 5: se abre con filas, y la de legisladores sigue a la provincia elegida
// la tabla de los espacios es la segunda pestaña de f-votaciones desde que se unieron las dos fichas (R7, 28 de octubre de 2026)
const PROPIAS = [["departamentos.html", "f-mapa"], ["politica.html", "f-legisladores"], ["politica.html", "f-votaciones"],
  ["politica.html", "f-votaciones", "tab-f-votaciones-2"], ["politica.html", "f-ministros"], ["deportes.html", "f-temporada-partidos"]];
const filasDe = id => p.eval(`document.querySelectorAll("#${id} .tabla-datos tbody tr").length`);
for (const [pg, id, pestana] of PROPIAS) {
  await p.ir(B + pg, 1000);
  await p.eval(`location.hash = "${id}"`); await espera(300);   // en una página con capítulos, abre el de la ficha
  if (pestana) await p.eval(`document.getElementById("${pestana}")?.click()`);
  await p.eval(`document.querySelector("#${id} .ver-tabla")?.click()`);
  await espera(1500);
  if (!(await filasDe(id))) problemas.push(`${pg}: "Ver tabla" de ${id} no muestra filas`);
  if (id === "f-legisladores") {
    const leer = () => p.eval(`document.querySelector("#f-legisladores .tabla-datos tbody")?.textContent.slice(0, 300) || ""`);
    const antes = await leer();
    await p.eval(`(() => { const s = document.getElementById("lg-sel"); s.value = "90"; s.dispatchEvent(new Event("change")); })()`);
    await espera(1000);
    if (!antes || antes === await leer()) problemas.push(`${pg}: la tabla de f-legisladores no cambia al elegir otra provincia`);
  }
  p.errores.forEach(e => problemas.push(`${pg}, "Ver tabla" de ${id}: ${e}`));
}
// los capítulos como pestañas (28 de octubre de 2026, pedido del autor): en Instituciones políticas se ve un capítulo por vez y la fila
// marca el elegido. Tocar otro lo abre, y lo mismo hacen el enlace a una ficha de otro capítulo y la dirección vieja de una ficha unida
const CAP = `JSON.stringify({tab: document.querySelector('.capitulos a[aria-current="true"]')?.getAttribute("href") || "", hash: location.hash,
  vis: [...document.querySelectorAll("article.ficha")].filter(f => f.offsetParent).map(f => f.id), pestana: document.querySelector('[role="tab"][aria-selected="true"][id^="tab-f-voto-provincia"]')?.id || ""})`;
const capitulo = async (como, tab, si, no) => {
  const r = JSON.parse(await p.eval(CAP));
  if (r.tab !== tab || !r.vis.includes(si) || r.vis.includes(no)) problemas.push(`politica.html, capítulos (${como}): a la vista ${r.tab || "ninguno"} con ${r.vis.join(", ")}`);
  return r;
};
await p.ir(B + "politica.html", 1000);
await capitulo("al llegar", "#g-elecciones", "f-elecciones", "f-legisladores");
await p.eval(`document.querySelector('.capitulos a[href="#g-congreso"]').click()`); await espera(300);
if ((await capitulo("al tocar El Congreso", "#g-congreso", "f-legisladores", "f-elecciones")).hash !== "#g-congreso") problemas.push("politica.html, capítulos: la dirección no cambia al tocar uno");
await p.eval(`location.hash = "f-atn"`); await espera(400);
await capitulo("con un enlace a #f-atn", "#g-nacion-provincias", "f-atn", "f-legisladores");
await p.ir(B + "contacto.html", 300); await p.ir(B + "politica.html#f-apoyo", 1000);
if ((await capitulo("con la dirección vieja #f-apoyo", "#g-votaciones", "f-voto-provincia", "f-elecciones")).pestana !== "tab-f-voto-provincia-2")
  problemas.push("politica.html#f-apoyo: no abre la pestaña de las transferencias");
p.errores.forEach(e => problemas.push(`politica.html, capítulos: ${e}`));

// el libro de la Constitución (31 de diciembre de 2026): sin JavaScript, las siete versiones están en el HTML. Con el libro, las pestañas, pasar la hoja con
// el botón y con el teclado, todas las imágenes, el texto completo de cada versión entero (cada artículo empieza una sola vez) y volver, y el celular
const CONS = JSON.parse(readFileSync(new URL("../datos/manual/constitucion/versiones.json", import.meta.url), "utf8")).versiones;
const LIBRO = `JSON.stringify((() => { const s = document.getElementById("constitucion"), v = x => !!x && x.getClientRects().length > 0, l = s.querySelector(".cons-libro");
  return {libro: v(l), lista: v(s.querySelector(".cons-lista")), anios: s.querySelectorAll(".cons-an button").length, elegido: s.querySelector('.cons-an [aria-pressed="true"]')?.dataset.y || "",
    cuenta: s.querySelector(".me span")?.textContent || "", tit: s.querySelector(".cons-tit").textContent.replace(/\\s/g, " "), hojas: s.querySelectorAll(".hoja").length, uno: s.classList.contains("uno"),
    sale: [...s.querySelectorAll(".fija .cu, .fija .ind, .fija figcaption")].filter(c => v(c) && c.closest(".pg").scrollHeight > c.closest(".pg").clientHeight + 1).length, ancho: document.documentElement.scrollWidth - innerWidth}; })())`;
const libro = async () => JSON.parse(await p.eval(LIBRO)), enLibro = (como, ok, r) => { if (!ok) problemas.push(`politica.html, la Constitución (${como}): ${JSON.stringify(r)}`); };
const tocaLibro = async (sel, ms = 900) => { await p.eval(`document.querySelector('#constitucion ${sel}').click()`); await espera(ms); };
await p.ir(B + "contacto.html", 300); await p.ir(B + "politica.html#g-constitucion", 1500);
let li = await libro();
enLibro("al llegar", li.libro && !li.lista && li.anios === CONS.length && !li.elegido && li.tit === "¿Qué cambió en la Constitución desde 1853?" && li.ancho <= 0, li);
const primera = li.cuenta;
await tocaLibro('[data-n="sig"]'); li = await libro();
enLibro("Siguiente pasa la hoja y la hoja se asienta", li.cuenta !== primera && li.hojas === 0, li);
await p.eval(`(() => { const l = document.querySelector("#constitucion .cons-libro"); l.focus(); l.dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowLeft", bubbles: true, cancelable: true})); })()`); await espera(900);
enLibro("la flecha del teclado vuelve", (await libro()).cuenta === primera, await libro());
for (const v of CONS) { await tocaLibro(`.cons-an [data-y="${v.anio}"]`); li = await libro(); enLibro(`la pestaña de ${v.anio}`, li.elegido === v.anio && !li.sale, li); }
enLibro("las imágenes", (await p.eval(`(async () => { const u = [...document.querySelectorAll("#constitucion .cons-ver")].flatMap(v => Object.entries(JSON.parse(v.dataset.img)).map(([k, h]) => "img/constitucion/" + k + "_" + v.dataset.y + ".webp?v=" + h));
  const m = []; for (const x of u) { const i = new Image(); i.src = x; await i.decode().catch(() => m.push(x)); } return m.concat(u.length === 20 ? [] : ["son " + u.length]).join(", "); })()`)) === "", "no llegan");
// el texto completo, hoja por hoja, en 1280 y en 390 píxeles
const LEER = `(async () => { const s = document.getElementById("constitucion"), r = s.querySelector(".cons-na input"), n = [];
  let mal = 0; for (let i = 0; i <= +r.max; i++) { r.value = i; r.dispatchEvent(new Event("input")); for (const f of s.querySelectorAll(".fija")) { if (!f.getClientRects().length) continue;
    f.querySelectorAll(".nro").forEach(x => n.push(x.textContent)); const c = f.querySelector(".cu"); if (c && c.scrollHeight > c.clientHeight + 1) mal++; } }
  return JSON.stringify({n, mal, ops: s.querySelectorAll(".cons-man option").length}); })()`;
for (const [ancho, alto, anios] of [[1280, 900, CONS.map(v => v.anio)], [390, 844, ["1853", "1994"]]]) {
  await p.tamano(ancho, alto); await espera(500);
  for (const y of anios) {
    await p.ir(B + "contacto.html", 200); await p.ir(B + "politica.html#g-constitucion", 1200);
    await tocaLibro(`.cons-an [data-y="${y}"]`);
    for (let i = 0; i < 8 && !(await p.eval(`!!document.querySelector('#constitucion .fija:not([hidden]) [data-l="${y}"]')?.getClientRects().length`)); i++) await tocaLibro('[data-n="sig"]', 800);
    await tocaLibro(`.fija [data-l="${y}"]`, 900); li = await libro();
    const t = JSON.parse(await p.eval(LEER)), arts = JSON.parse(readFileSync(join(SITIO, "datos", "constitucion", y + ".json"), "utf8")).b.filter(b => b.t === "a").map(b => "Artículo " + b.n);
    enLibro(`el texto de ${y} en ${ancho}`, li.tit === "¿Qué dice la Constitución?" && li.elegido === y && li.uno === (ancho < 700) && li.ancho <= 0 && !t.mal && t.ops > 5 && t.n.join() === arts.join(), {...li, mal: t.mal, ops: t.ops, son: t.n.length, van: arts.length});
  }
  await tocaLibro(".cons-man button"); li = await libro();
  enLibro(`volver a los originales en ${ancho}`, li.tit === "¿Qué cambió en la Constitución desde 1853?" && li.elegido === anios.at(-1), li);
}
await p.tamano(1280, 900);
p.errores.forEach(e => problemas.push(`politica.html, la Constitución: ${e}`));

// la Antártida (noviembre de 2026), un capítulo de Naturaleza: abre con su dirección, los dos mapas se dibujan, el país elegido cambia los nombres del mapa
// y la vista de la Península los acerca. Cada ficha se dibuja recién al entrar en pantalla
await p.ir(B + "naturaleza.html#g-antartida", 1500);
const ANT_NOMBRES = `[...document.querySelectorAll('.grafico[data-g="ant-mapa"] text')].map(t => t.textContent)`;
const antVer = async id => { await p.eval(`document.getElementById("${id}").scrollIntoView()`); await espera(1500); };
await antVer("f-ant-mapa");
const antCap = JSON.parse(await p.eval(CAP));
if (antCap.tab !== "#g-antartida" || !antCap.vis.includes("f-ant-mapa") || antCap.vis.includes("f-protegida")) problemas.push(`naturaleza.html#g-antartida: a la vista ${antCap.tab} con ${antCap.vis.join(", ")}`);
const antNom = await p.eval(ANT_NOMBRES), antPuntos = await p.eval(`document.querySelectorAll('.grafico[data-g="ant-mapa"] circle').length`);
if (!antNom.includes("Orcadas") || !antNom.includes("Belgrano II") || antPuntos < 113) problemas.push(`naturaleza.html, mapa de la Antártida: ${antPuntos} puntos y los nombres ${antNom.join(", ")}`);
await p.eval(`(() => { const s = document.getElementById("ant-pais"); s.value = "Chile"; s.dispatchEvent(new Event("change")); })()`); await espera(500);
const antChile = await p.eval(ANT_NOMBRES);
if (antChile.includes("Orcadas") || antChile.includes("Marambio")) problemas.push(`naturaleza.html, mapa de la Antártida con Chile elegido: siguen los nombres argentinos (${antChile.join(", ")})`);
await p.eval(`(() => { const s = document.getElementById("ant-pais"); s.value = "Argentina"; s.dispatchEvent(new Event("change")); })()`); await espera(300);
await p.eval(`document.querySelector('.conmutador[data-g="ant-mapa"] button[data-m="peninsula"]').click()`); await espera(500);
const antPen = await p.eval(ANT_NOMBRES);
if (!antPen.includes("Primavera") || !antPen.includes("Cámara") || antPen.includes("Belgrano II")) problemas.push(`naturaleza.html, la Península: ${antPen.join(", ")}`);
await antVer("f-ant-reclamos");
const antRec = await p.eval(`[...document.querySelectorAll('.grafico[data-g="ant-reclamos"] text')].map(t => t.textContent)`);
for (const n of ["Argentina", "Chile", "Reino Unido", "Noruega", "Australia", "Francia", "Nueva Zelanda", "Sin reclamar"]) if (!antRec.includes(n)) problemas.push(`naturaleza.html, mapa de los reclamos: falta ${n}`);
p.errores.forEach(e => problemas.push(`naturaleza.html, la Antártida: ${e}`));

// los capítulos Rutas y Trenes de Movilidad (23 de diciembre de 2026): las cuatro cifras de cada uno, y el tablero: el mapa, el cuadro, la lista y
// el selector eligen lo mismo. En Rutas, elegir la 3 en el selector, la 14 tocando su trazo, la 9 en la lista y una que no está entre las primeras
// filas, que entra al final, y "Ver las … rutas" las abre todas. En Trenes, los tres estados en el mapa, sacar uno y elegir una provincia
const TT_EST = (g, sel) => `(() => { const f = document.querySelector('.grafico[data-g="${g}"]'), s = document.getElementById("${sel}"), m = f.querySelectorAll('.tt-fila[aria-pressed="true"]');
  return {opciones: s.options.length, elegida: s.value, filas: f.querySelectorAll(".tt-fila").length, marcadas: m.length, fila: m[0]?.dataset.k, cuadro: f.querySelector(".tt-cuadro").textContent, trazos: f.querySelectorAll(".tt-toques path").length,
    azul: f.querySelector(".tt-elegida path:last-child")?.getAttribute("d")?.length || 0, nombre: f.querySelector(".tt-lienzo svg").getAttribute("aria-label"), texto: f.closest(".ficha").querySelector("p.lead").textContent,
    pasa: new Set([...f.querySelectorAll(".tt-provs path")].map(p => p.getAttribute("fill"))).size, vecinos: f.querySelectorAll(".tt-lienzo svg > g:first-of-type path").length}; })()`;
const KPIS = c => `[...document.querySelectorAll("#kpis-${c} .rt-kpi")].map(k => k.innerText.replace(/\\s+/g, " ").trim()).filter(x => x && !/undefined|NaN|null/.test(x)).length`;
const ttDice = (e, r, donde) => { if (e.elegida !== r || e.fila !== r || e.marcadas !== 1 || !e.cuadro.includes(`Ruta ${r}`) || !e.nombre.includes(`ruta ${r} `) || !e.texto.startsWith(`La ruta nacional ${r} `))
  problemas.push(`movilidad.html, el tablero de rutas con la ${r} elegida ${donde}: ${JSON.stringify(e)}`); };
await p.ir(B + "movilidad.html#g-rutas", 1500);
await antVer("f-rutas-nacionales"); await espera(1200);
const RUTAS = TT_EST("rutas-nacionales", "ruta-nacional-sel"), r40 = await p.eval(RUTAS);
ttDice(r40, "40", "al abrir");
if (r40.opciones < 90 || r40.trazos !== r40.opciones || r40.pasa !== 2 || r40.vecinos < 5) problemas.push(`movilidad.html, el mapa de rutas al abrir: ${JSON.stringify(r40)}`);
if (await p.eval(KPIS("rutas")) !== 4) problemas.push("movilidad.html, Rutas: no están sus cuatro cifras");
const elegirSel = (id, v) => p.eval(`(() => { const s = document.getElementById("${id}"); s.value = "${v}"; s.dispatchEvent(new Event("change", {bubbles: true})); })()`);
await elegirSel("ruta-nacional-sel", "3"); await espera(300);
const r3 = await p.eval(RUTAS); ttDice(r3, "3", "en el selector");
if (r3.azul === r40.azul) problemas.push("movilidad.html, el mapa de rutas: con la 3 sigue marcado el trazo de la 40");
await p.eval(`(() => { const t = [...document.querySelectorAll('.grafico[data-g="rutas-nacionales"] .tt-toques path')].find(e => e.__data__.properties.r === "14"); t.dispatchEvent(new MouseEvent("click", {bubbles: true})); })()`); await espera(300);
ttDice(await p.eval(RUTAS), "14", "tocando el mapa");
await p.eval(`(() => { const b = document.querySelector('.grafico[data-g="rutas-nacionales"] .tt-fila[data-k="9"]'); b.focus(); b.click(); })()`); await espera(300);
ttDice(await p.eval(RUTAS), "9", "en la lista");
if (await p.eval(`document.activeElement?.dataset.k`) !== "9") problemas.push("movilidad.html, la lista de rutas: al elegir una fila se pierde el foco");
await elegirSel("ruta-nacional-sel", "237"); await espera(300);
const r237 = await p.eval(RUTAS); ttDice(r237, "237", "fuera de las primeras filas");
if (r237.filas !== r40.filas + 1) problemas.push(`movilidad.html, la lista de rutas con la 237: ${r237.filas} filas, en lugar de ${r40.filas + 1}`);
await p.eval(`document.querySelector('.grafico[data-g="rutas-nacionales"] .tt-mas').click()`); await espera(300);
const rTodas = await p.eval(RUTAS);
if (rTodas.filas !== rTodas.opciones || rTodas.marcadas !== 1) problemas.push(`movilidad.html, "Ver las rutas": ${rTodas.filas} filas de ${rTodas.opciones}`);
await p.ir(B + "movilidad.html#g-trenes", 1500);
await antVer("f-vias-mapa"); await espera(1200);
if (await p.eval(KPIS("trenes")) !== 4) problemas.push("movilidad.html, Trenes: no están sus cuatro cifras");
const VIAS = `[...document.querySelectorAll('.grafico[data-g="vias-mapa"] .tt-vias path')].filter(e => (e.getAttribute("d") || "").length > 1000 && e.getAttribute("display") !== "none").length`;
const vias = await p.eval(VIAS);
if (vias !== 3) problemas.push(`movilidad.html, el mapa de vías: ${vias} estados dibujados, en lugar de 3 (activas, abandonadas y desmanteladas)`);
await p.eval(`document.querySelector('.tt-estados button[data-e="abandonada"]').click()`); await espera(200);
if (await p.eval(VIAS) !== 2 || await p.eval(`document.querySelector('.tt-estados button[data-e="abandonada"]').getAttribute("aria-pressed")`) !== "false") problemas.push("movilidad.html, el mapa de vías: el botón Abandonadas no las saca del mapa");
await elegirSel("vias-prov-sel", "14"); await espera(300);
const vCba = await p.eval(TT_EST("vias-mapa", "vias-prov-sel"));
if (vCba.fila !== "14" || vCba.marcadas !== 1 || !vCba.cuadro.includes("Córdoba") || vCba.pasa !== 2) problemas.push(`movilidad.html, el tablero de vías con Córdoba: ${JSON.stringify(vCba)}`);
p.errores.forEach(e => problemas.push(`movilidad.html, rutas y trenes: ${e}`));

// las grandes empresas de cada provincia (29 de diciembre de 2026), en Sector privado: el mapa con los nombres a los costados, el detalle de la elegida, los
// botones de los grupos, el selector y "Ver tabla". Con lugar, los nombres; en el celular, la lista de las 24. Ningún nombre se sale del dibujo
await p.ir(B + "empresas.html", 1500);
await antVer("f-grandes-empresas"); await espera(1200);
const GEMP = `(() => { const f = document.querySelector('.grafico[data-g="grandes-empresas"]'), s = document.getElementById("grandes-prov-sel"), svg = f.querySelector("svg"), c = svg.getBoundingClientRect();
  return {provs: f.querySelectorAll(".ge-prov").length, rotulos: f.querySelectorAll(".ge-l").length, lista: f.querySelectorAll(".ge-lista button").length, opciones: s.options.length, elegida: s.value, marcadas: f.querySelectorAll(".ge-prov.elegida").length,
    titulo: f.querySelector(".ge-detalle h3").textContent, items: f.querySelectorAll(".ge-items li").length, fuentes: [...f.querySelectorAll(".ge-items li")].filter(l => l.querySelector('.ge-fu a[href^="http"]')).length,
    lineas: [...f.querySelectorAll(".ge-l path")].filter(x => x.getAttribute("display") !== "none").length,
    azules: new Set([...f.querySelectorAll(".ge-prov")].map(x => x.getAttribute("fill"))).size, afuera: [...svg.querySelectorAll("text")].filter(t => { const r = t.getBoundingClientRect(); return r.left < c.left - 1 || r.right > c.right + 1; }).map(t => t.textContent),
    texto: f.closest(".ficha").querySelector("p.lead").textContent}; })()`;
const ge = await p.eval(GEMP);
if (ge.provs !== 24 || ge.rotulos !== 24 || ge.lista !== 0 || ge.opciones !== 24 || ge.marcadas !== 1 || !ge.items || ge.fuentes !== ge.items || ge.azules !== 2 || ge.lineas !== 1 || ge.afuera.length) problemas.push(`empresas.html, las grandes empresas: ${JSON.stringify(ge)}`);
await elegirSel("grandes-prov-sel", "46"); await espera(300);
const geRioja = await p.eval(GEMP);
if (geRioja.titulo !== "La Rioja" || !geRioja.texto.includes("En La Rioja, el mapa muestra") || geRioja.marcadas !== 1) problemas.push(`empresas.html, las grandes empresas con La Rioja: ${JSON.stringify(geRioja)}`);
await p.eval(`document.querySelector('.grafico[data-g="grandes-empresas"] .ge-prov').dispatchEvent(new MouseEvent("click", {bubbles: true}))`); await espera(300);
if ((await p.eval(GEMP)).elegida === "46") problemas.push("empresas.html, las grandes empresas: tocar una provincia del mapa no la elige");
await p.eval(`(() => { const b = document.querySelector('.grafico[data-g="grandes-empresas"] [data-gr]'); b.focus(); b.click(); })()`); await espera(400);
const geGrupo = await p.eval(`(() => { const b = document.querySelector('.grafico[data-g="grandes-empresas"] [data-gr][aria-pressed="true"]'); const c = [...document.querySelectorAll('.grafico[data-g="grandes-empresas"] .ge-prov')].map(x => x.getAttribute("fill"));
  const n = c.reduce((m, x) => ({...m, [x]: (m[x] || 0) + 1}), {}); return {boton: b?.textContent, foco: document.activeElement === b, colores: Object.values(n)}; })()`);
if (!geGrupo.boton || !geGrupo.foco || !geGrupo.colores.includes(+geGrupo.boton.match(/\((\d+)\)/)?.[1])) problemas.push(`empresas.html, las grandes empresas, el botón de un grupo: ${JSON.stringify(geGrupo)}`);
await p.eval(`document.querySelector("#f-grandes-empresas .ver-tabla").click()`); await espera(900);
if (await p.eval(`document.querySelectorAll('#f-grandes-empresas .tabla-datos tbody tr').length`) < 100) problemas.push('empresas.html, las grandes empresas: "Ver tabla" no tiene todas las filas');
await p.tamano(390, 844);
await p.ir(B + "empresas.html", 1500);
await antVer("f-grandes-empresas"); await espera(1200);
const geChico = await p.eval(GEMP);
if (geChico.rotulos !== 0 || geChico.lista !== 24 || geChico.provs !== 24 || await p.eval("document.documentElement.scrollWidth > innerWidth")) problemas.push(`empresas.html en 390 píxeles, las grandes empresas: ${JSON.stringify(geChico)}`);
await p.eval(`document.querySelector('.ge-lista button[data-k="58"]').click()`); await espera(300);
if ((await p.eval(GEMP)).titulo !== "Neuquén") problemas.push("empresas.html en 390 píxeles: tocar Neuquén en la lista no la elige");
await p.tamano(1280, 900);
await p.ir(B + "provincia-chaco.html", 2000);
const geProv = await p.eval(`(() => { const s = document.getElementById("prov-empresas"); return {oculta: s.hidden, titulo: s.querySelector("h2")?.textContent, tarjetas: s.querySelectorAll(".ge-tarjetas:not(.li-tarjetas) > li").length, enlaces: [...s.querySelectorAll('.ge-fu a[href^="http"]')].length, ficha: s.querySelector(".tabla-nota a")?.getAttribute("href")}; })()`);
if (geProv.oculta || !geProv.tarjetas || geProv.tarjetas !== geProv.enlaces || !/^empresas#f-grandes-empresas\?prov=22$/.test(geProv.ficha || "")) problemas.push(`provincia-chaco.html, las grandes empresas: ${JSON.stringify(geProv)}`);
p.errores.forEach(e => problemas.push(`las grandes empresas: ${e}`));

// quién lidera en cada provincia (29 de diciembre de 2026): el mismo mapa con un botón por rubro. En los cinco, 24 provincias, ningún nombre afuera ni encimado,
// el porcentaje del mapa igual al de la tabla publicada, la leyenda con los colores que se ven, y en la página de provincia, los rubros que tiene
const liCsv = Object.fromEntries(["petróleo", "gas", "nafta y gasoil", "bancos", "autos nuevos"].map(k => [k, {}]));
readFileSync(join(SITIO, "datos", "empresas_lideres.csv"), "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/).slice(1).map(f => f.split(",")).forEach(f => { if (f[5] === "1") liCsv[f[2]][f[0]] = [f[6], +f.at(-1)]; });
await p.ir(B + "empresas.html", 1500);
await antVer("f-empresas-lideres"); await espera(1200);
const LIDP = `(() => { const f = document.querySelector('.grafico[data-g="empresas-lideres"]'), svg = f.querySelector("svg"), c = svg.getBoundingClientRect(), cajas = [...svg.querySelectorAll("text")].map(t => [t.textContent, t.getBoundingClientRect()]);
  const cruza = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 3 && b.top < a.bottom - 3;
  return {provs: f.querySelectorAll(".ge-prov").length, rotulos: [...f.querySelectorAll(".ge-l")].map(g => [...g.querySelectorAll("text")].map(t => t.textContent)), lista: f.querySelectorAll(".ge-lista button").length, titulo: f.querySelector(".ge-detalle h3").textContent,
    barras: [...f.querySelectorAll(".li-barras li")].map(l => [l.querySelector("b").textContent, l.querySelector("span").textContent]), colores: new Set([...f.querySelectorAll(".ge-prov")].map(x => x.getAttribute("fill"))).size, leyenda: f.querySelectorAll(".ge-ley span").length,
    afuera: cajas.filter(([, r]) => r.left < c.left - 1 || r.right > c.right + 1).map(x => x[0]), encimados: cajas.filter(([, a], i) => cajas.some(([, b], j) => j > i && cruza(a, b))).map(x => x[0]),
    periodo: f.querySelector(".li-per").textContent, texto: f.closest(".ficha").querySelector("p.lead").textContent}; })()`;
await elegirSel("lideres-prov-sel", "58"); await espera(300);  // una que produce petróleo y gas: queda elegida la de la página anterior
for (const [m, k] of [["autos", "autos nuevos"], ["petroleo", "petróleo"], ["gas", "gas"], ["nafta", "nafta y gasoil"], ["bancos", "bancos"]]) {
  await p.eval(`document.querySelector('.conmutador[data-g="empresas-lideres"] button[data-m="${m}"]').click()`); await espera(400);
  const li = await p.eval(LIDP), con = Object.keys(liCsv[k]).length, sola = new Set(Object.values(liCsv[k]).map(x => x[0])).size === 1;
  const pcts = li.rotulos.flat().map(t => t.match(/^(\d+(?:,\d)?)%/)?.[1]).filter(Boolean).map(t => +t.replace(",", ".")).sort((a, b) => a - b), tabla = Object.values(liCsv[k]).map(x => Math.round(x[1] * 10) / 10).sort((a, b) => a - b);
  if (li.provs !== 24 || li.rotulos.length !== 24 || li.afuera.length || li.encimados.length || pcts.length !== con || pcts.some((x, i) => Math.abs(x - tabla[i]) > .101) || !li.barras.length || !/20\d\d$/.test(li.periodo) ||
    (sola ? li.leyenda !== 1 : li.colores !== li.leyenda) || !li.texto.replace(/\u00a0/g, " ").includes(li.barras[0][0].replace(/\u00a0/g, " "))) problemas.push(`empresas.html, quién lidera en ${k}: ${JSON.stringify(li)}`);
}
await p.eval(`document.querySelector('.conmutador[data-g="empresas-lideres"] button[data-m="petroleo"]').click()`); await espera(300);
await elegirSel("lideres-prov-sel", "46"); await espera(300);
const liNo = await p.eval(LIDP);
if (liNo.titulo !== "La Rioja" || liNo.barras.length || !liNo.texto.includes("La Rioja no produce petróleo")) problemas.push(`empresas.html, quién lidera en petróleo con La Rioja: ${JSON.stringify(liNo)}`);
await p.eval(`document.querySelector("#f-empresas-lideres .ver-tabla").click()`); await espera(900);
const liTabla = () => p.eval(`document.querySelectorAll('#f-empresas-lideres .tabla-datos tbody tr').length`), liPet = await liTabla();
await p.eval(`document.querySelector('.conmutador[data-g="empresas-lideres"] button[data-m="bancos"]').click()`); await espera(600);
if (!liPet || await liTabla() <= liPet) problemas.push('empresas.html, quién lidera: "Ver tabla" no sigue al rubro elegido');
await p.tamano(390, 844);
await p.ir(B + "empresas.html", 1500);
await antVer("f-empresas-lideres"); await espera(1200);
const liChico = await p.eval(LIDP);
if (liChico.rotulos.length || liChico.lista !== 24 || liChico.provs !== 24 || await p.eval("document.documentElement.scrollWidth > innerWidth")) problemas.push(`empresas.html en 390 píxeles, quién lidera: ${JSON.stringify(liChico)}`);
await p.tamano(1280, 900);
for (const [pag, cod] of [["provincia-chaco", "22"], ["provincia-neuquen", "58"]]) {
  await p.ir(B + pag + ".html", 2000);
  const li = await p.eval(`(() => { const s = document.getElementById("prov-empresas"); return {rubros: [...s.querySelectorAll(".li-tarjetas > li")].map(t => [t.querySelector("h4").textContent, t.querySelector(".li-barras b").textContent]), ficha: [...s.querySelectorAll(".tabla-nota a")].at(-1).getAttribute("href")}; })()`);
  const van = Object.values(liCsv).filter(x => x[cod]).map(x => x[cod][0]);
  if (JSON.stringify(li.rubros.map(x => x[1].replace(/\u00a0/g, " "))) !== JSON.stringify(van) || li.ficha !== `empresas#f-empresas-lideres?prov=${cod}`) problemas.push(`${pag}.html, quién lidera: ${JSON.stringify(li)}`);
}
p.errores.forEach(e => problemas.push(`quién lidera en cada provincia: ${e}`));
await p.eval(`localStorage.removeItem("prov")`);  // la página fija deja su provincia elegida

// el último torneo de la Liga Profesional por zona y los últimos partidos (14 de diciembre de 2026), en el capítulo La temporada de Deportes:
// la Zona A y, con el conmutador, la B (la misma cantidad de equipos, ninguno en las dos), "Ver tabla" con las dos zonas y los partidos
await p.ir(B + "deportes.html#g-temporada", 1500);
await antVer("f-temporada-zonas");
const ZONA_EQ = `[...document.querySelectorAll('.grafico[data-g="temp-zonas"] g.f')].map(f => f.querySelector("text")?.textContent || "")`;
const zonaA = await p.eval(ZONA_EQ);
await p.eval(`document.querySelector('.conmutador[data-g="temp-zonas"] button[data-m="B"]').click()`); await espera(600);
const zonaB = await p.eval(ZONA_EQ);
if (zonaA.length < 2 || zonaA.length !== zonaB.length || zonaA.some(n => zonaB.includes(n)))
  problemas.push(`deportes.html, el último torneo por zona: la Zona A tiene ${zonaA.length} equipos y la B ${zonaB.length} (${zonaA.filter(n => zonaB.includes(n)).join(", ")} en las dos)`);
const zonaTabla = await p.eval(`(async () => { document.querySelector("#f-temporada-zonas .ver-tabla").click(); await new Promise(r => setTimeout(r, 800));
  return document.querySelectorAll("#f-temporada-zonas .tabla-datos tbody tr").length; })()`);
if (zonaTabla !== zonaA.length * 2) problemas.push(`deportes.html, "Ver tabla" del último torneo por zona: ${zonaTabla} filas, en lugar de las ${zonaA.length * 2} de las dos zonas`);
await antVer("f-temporada-partidos");
const partidos = await p.eval(`document.querySelectorAll('.grafico[data-g="temp-partidos"] g.f').length`);
if (partidos < 2) problemas.push(`deportes.html, los últimos partidos: ${partidos} filas (un día y al menos un partido)`);
p.errores.forEach(e => problemas.push(`deportes.html, el último torneo y los últimos partidos: ${e}`));

// el historial entre clubes (14 de diciembre de 2026, en el capítulo Los clubes de Deportes): el tablero con Boca Juniors y River Plate (las
// cinco cifras, la línea y los últimos partidos), elegir otro club, darlos vuelta, "Ver tabla" con todos sus partidos, las dos listas con
// sus escudos y tocar una fila, que lleva ese par al tablero
await p.ir(B + "deportes.html#g-clubes", 1500);
await antVer("f-historial-clubes"); await espera(1500);
const HC_VER = `({kpis: document.querySelectorAll("#hc-tablero .rt-kpi").length, ult: document.querySelectorAll("#hc-tablero .hc-ultimos li").length,
  linea: !!document.querySelector("#hc-tablero svg path.hc-linea"), a: document.getElementById("hc-nom-a").textContent,
  b: document.getElementById("hc-nom-b").textContent, va: document.getElementById("hc-a").value, vb: document.getElementById("hc-b").value,
  pj: +(document.querySelector("#hc-tablero .rt-kpi .rt-k-cifra")?.textContent || "0").replace(/[^0-9]/g, ""),
  texto: document.querySelector('[data-t="hc-duelo"]').textContent})`;
let hc = await p.eval(HC_VER);
if (hc.kpis !== 5 || hc.ult !== 7 || !hc.linea || hc.a !== "Boca Juniors" || hc.b !== "River Plate" || !hc.texto.startsWith("Desde"))
  problemas.push(`deportes.html, el historial entre clubes al abrir: ${JSON.stringify(hc)}`);
await p.eval(`(() => { const s = document.getElementById("hc-b"); s.value = "racing-club"; s.dispatchEvent(new Event("change")); })()`); await espera(1500);
hc = await p.eval(HC_VER);
if (hc.b !== "Racing Club" || hc.vb !== "racing-club" || !hc.texto.includes("Racing Club") || hc.kpis !== 5)
  problemas.push(`deportes.html, el historial con Racing Club elegido: ${JSON.stringify(hc)}`);
await p.eval(`document.getElementById("hc-cambiar").click()`); await espera(1500);
hc = await p.eval(HC_VER);
if (hc.a !== "Racing Club" || hc.b !== "Boca Juniors" || hc.va !== "racing-club" || hc.vb !== "boca-juniors")
  problemas.push(`deportes.html, el historial después de darlo vuelta: ${JSON.stringify(hc)}`);
const hcTabla = await p.eval(`(async () => { document.querySelector("#f-historial-clubes .ver-tabla").click(); await new Promise(r => setTimeout(r, 1000));
  return document.querySelectorAll("#f-historial-clubes .tabla-datos tbody tr").length; })()`);
if (!hc.pj || hcTabla !== hc.pj) problemas.push(`deportes.html, "Ver tabla" del historial: ${hcTabla} filas, en lugar de los ${hc.pj} partidos`);
await antVer("f-historial-clasicos");
const HC_LISTA = `({filas: document.querySelectorAll('.grafico[data-g="hc-series"] g.hc-fila').length,
  escudos: document.querySelectorAll('.grafico[data-g="hc-series"] image').length})`;
const hcCl = await p.eval(HC_LISTA);
if (hcCl.filas !== 10 || hcCl.escudos < 18) problemas.push(`deportes.html, los clásicos: ${hcCl.filas} filas (diez) y ${hcCl.escudos} escudos`);
await p.eval(`document.querySelector('.conmutador[data-g="hc-series"] button[data-m="series"]').click()`); await espera(800);
const hcSe = await p.eval(HC_LISTA);
if (hcSe.filas !== 15) problemas.push(`deportes.html, las series más jugadas: ${hcSe.filas} filas (quince)`);
await p.eval(`document.querySelector('.grafico[data-g="hc-series"] g.hc-fila:nth-of-type(3) rect[fill="transparent"]').dispatchEvent(new MouseEvent("click", {bubbles: true}))`);
await espera(2000);
hc = await p.eval(HC_VER);
const hcPar = await p.eval(`(d => [d.izq, d.der])(document.querySelector('.grafico[data-g="hc-series"] g.hc-fila:nth-of-type(3)').__data__)`);
if (hcPar.length !== 2 || hc.a !== hcPar[0] || hc.b !== hcPar[1]) problemas.push(`deportes.html, tocar la tercera serie lleva ${hcPar.join(" y ")} al tablero: ${hc.a} y ${hc.b}`);
// con el teclado: Enter sobre la primera fila lleva ese par al tablero
await p.eval(`(() => { const f = document.querySelector('.grafico[data-g="hc-series"] g.hc-fila'); f.focus();
  f.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter", bubbles: true})); })()`); await espera(2000);
const hcTec = await p.eval(HC_VER);
const hcPar1 = await p.eval(`(d => [d.izq, d.der])(document.querySelector('.grafico[data-g="hc-series"] g.hc-fila').__data__)`);
if (hcTec.a !== hcPar1[0] || hcTec.b !== hcPar1[1]) problemas.push(`deportes.html, Enter sobre la primera serie lleva ${hcPar1.join(" y ")} al tablero: ${hcTec.a} y ${hcTec.b}`);
p.errores.forEach(e => problemas.push(`deportes.html, el historial entre clubes: ${e}`));

// la Selección y los Juegos Olímpicos de Deportes (18 de diciembre de 2026): las caras, las banderas y los emojis llegan todos, cada tablero abre el
// detalle de lo que se toca, los filtros cambian las cifras, la lista y "Ver tabla", y lo calculado en la página da lo mismo que las tablas de 02
const DEP_ROTAS = `[...document.querySelectorAll("#deportes img")].filter(i => i.complete && !i.naturalWidth).map(i => i.getAttribute("src"))`;
const depTablero = g => `.grafico[data-g="${g}"]`;
const depN = sel => p.eval(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
const depTocar = async (sel, ms = 350) => { await p.eval(`document.querySelector(${JSON.stringify(sel)}).click()`); await espera(ms); };
const depElegir = async (id, v) => { await p.eval(`(s => { s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event("change")); })(document.getElementById("${id}"))`); await espera(400); };
const depFilasTabla = async ficha => { await p.eval(`(b => { if (b.getAttribute("aria-expanded") !== "true") b.click(); })(document.querySelector("#${ficha} .ver-tabla"))`); await espera(700);
  return depN(`#${ficha} .tabla-datos tbody tr`); };
// el SVG de "Descargar imagen", que cada tablero dibuja aparte: con todas sus marcas
const depImagen = g => p.eval(`(() => { const c = document.createElement("div"); c.style.cssText = "position:absolute;left:-9999px;width:680px"; document.body.append(c);
  document.querySelector('${depTablero(g)}').paraImagen(c); const n = c.querySelectorAll("svg image, svg .etq-suave").length; c.remove(); return n; })()`);
await p.tamano(1440, 900);
await p.ir(B + "deportes.html#g-seleccion", 1500);
await antVer("f-mundiales-instancia"); await espera(800);
const DEP_ED = `(() => { const b = document.querySelector('${depTablero("mund-instancia")} .dep-ed[aria-pressed="true"]'); return {n: document.querySelectorAll('${depTablero("mund-instancia")} .dep-ed').length,
  elegida: b?.getAttribute("aria-label"), tab: document.querySelectorAll('${depTablero("mund-instancia")} .dep-ed[tabindex="0"]').length, foco: document.activeElement === b,
  partidos: document.querySelectorAll("#dep-mund-instancia .dep-partido").length, tit: document.querySelector("#dep-mund-instancia h3")?.textContent}; })()`;
let dep = await p.eval(DEP_ED);
const depUlt = await p.eval(`({n: T.futbol_mundiales.length, pj: T.futbol_mundiales.at(-1).partidos, ant: T.futbol_mundiales.at(-2)})`);
if (dep.n !== depUlt.n || dep.tab !== 1 || dep.partidos !== depUlt.pj) problemas.push(`deportes.html, los Mundiales al abrir: ${JSON.stringify(dep)}`);
// con el teclado: la flecha lleva a la edición anterior, con el foco y su detalle
await p.eval(`(b => { b.focus(); b.dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowLeft", bubbles: true, cancelable: true})); })(document.querySelector('${depTablero("mund-instancia")} .dep-ed[aria-pressed="true"]'))`);
dep = await p.eval(DEP_ED);
if (!dep.foco || dep.tit !== `${depUlt.ant.sede} ${depUlt.ant.anio}` || dep.partidos !== depUlt.ant.partidos || dep.tab !== 1) problemas.push(`deportes.html, la flecha en los Mundiales: ${JSON.stringify(dep)}`);
// goles y asistencias: el conmutador y el Mundial cambian la lista, la cifra destacada y "Ver tabla". Antes de las primeras asistencias no hay para elegir
await antVer("f-mundiales-goleadores"); await espera(800);
const DEP_GOL = `({clave: document.querySelector("#f-mundiales-goleadores .clave .num").textContent, kpi: document.querySelector('${depTablero("mund-goleadores")} .rt-k-cifra').textContent,
  jug: document.querySelectorAll('${depTablero("mund-goleadores")} .rt-k-cifra')[1].textContent, apagadas: document.querySelectorAll("#mund-edicion option:disabled").length,
  panel: document.querySelectorAll("#dep-mund-goleadores .dep-goles li").length, primero: document.querySelector('${depTablero("mund-goleadores")} .rt-b-x').textContent})`;
const depGol = await p.eval(DEP_GOL), depGolT = await depFilasTabla("f-mundiales-goleadores");
await depTocar('.conmutador[data-g="mund-que"] [data-m="asistencias"]', 900);
const depAsi = await p.eval(DEP_GOL), depAsiT = await depFilasTabla("f-mundiales-goleadores");
if (+depGol.jug !== depGolT || depGol.clave !== depGol.primero || +depGol.primero !== depGol.panel || depGol.apagadas) problemas.push(`deportes.html, los goleadores: ${JSON.stringify(depGol)}, ${depGolT} filas en la tabla`);
if (+depAsi.jug !== depAsiT || depAsi.clave !== depAsi.primero || +depAsi.primero !== depAsi.panel || depAsi.kpi === depGol.kpi || !depAsi.apagadas) problemas.push(`deportes.html, las asistencias: ${JSON.stringify(depAsi)}, ${depAsiT} filas en la tabla`);
await depElegir("mund-edicion", "1986");
const depEd = await p.eval(DEP_GOL), depEdOk = await p.eval(`T.futbol_mundiales_asistencias.filter(r => r.anio === 1986 && r.asistente).length`);
if (+depEd.kpi !== depEdOk) problemas.push(`deportes.html, las asistencias de 1986: ${depEd.kpi} en el tablero y ${depEdOk} en la tabla`);
await depElegir("mund-edicion", "todos");
// los rivales: con cada torneo se cuentan sus partidos, y entre todos suman los de la tabla de 02
await antVer("f-seleccion-rivales"); await espera(800);
let depSuma = 0;
for (const t of ["mundial", "eliminatorias", "america", "amistoso", "otros"]) {
  await depElegir("sel-torneo", t);
  if (await depN(`${depTablero("sel-rivales")} .dep-mas[aria-expanded="false"]`)) await depTocar(`${depTablero("sel-rivales")} .dep-mas`, 500);
  depSuma += await p.eval(`d3.sum([...document.querySelectorAll('${depTablero("sel-rivales")} .rt-b-x')], e => +e.textContent.replace(/[^0-9]/g, ""))`);
}
const depPj = await p.eval(`[d3.sum(T.futbol_seleccion_rivales, r => r.partidos), T.futbol_seleccion_partidos.length]`);
// "Ver los N rivales" lleva el foco a la primera fila nueva
await depElegir("sel-torneo", "todos");
if (await depN(`${depTablero("sel-rivales")} .dep-mas[aria-expanded="true"]`)) await depTocar(`${depTablero("sel-rivales")} .dep-mas`, 500);
const depAntes = await depN(`${depTablero("sel-rivales")} [data-i]`);
await depTocar(`${depTablero("sel-rivales")} .dep-mas`, 500);
const depFocoEn = await p.eval("document.activeElement.dataset.i");
if (+depFocoEn !== depAntes) problemas.push(`deportes.html, "Ver los rivales" deja el foco en ${depFocoEn}, y la primera fila nueva es la ${depAntes}`);
if (depSuma !== depPj[0] || depSuma !== depPj[1]) problemas.push(`deportes.html, los rivales: los cinco torneos suman ${depSuma} partidos, y las tablas, ${depPj.join(" y ")}`);
for (const g of ["mund-instancia", "mund-goleadores", "sel-rivales"]) if (await depImagen(g) < 8) problemas.push(`deportes.html, la imagen de ${g} sale sin sus marcas`);
(await p.eval(DEP_ROTAS)).forEach(x => problemas.push(`deportes.html, la Selección: la imagen ${x} no llega`));
p.errores.forEach(e => problemas.push(`deportes.html, la Selección: ${e}`));

// los Juegos Olímpicos (con otra dirección: la misma con otro "#" no vuelve a cargar la página): una medalla dibujada por cada una ganada, el filtro por medalla y por deporte, y las medallas de cada deportista
await p.ir(B + "deportes.html?juegos#g-olimpicos", 1500);
await antVer("f-olimpicos-medallas"); await espera(800);
const DEP_MED = `({n: document.querySelectorAll('${depTablero("olim-medallas")} .dep-ficha').length, kpi: d3.sum([...document.querySelectorAll('${depTablero("olim-medallas")} .rt-k-cifra')].slice(0, 3), e => +e.textContent),
  cartas: document.querySelectorAll("#dep-olim-medallas .dep-medalla").length, tit: document.querySelector("#dep-olim-medallas h3").textContent})`;
const depMed = await p.eval(DEP_MED), depMedT = await p.eval(`({n: T.olimpicos_medallas.length, oro: T.olimpicos_medallas.filter(r => r.medalla === "oro").length, box: T.olimpicos_medallas.filter(r => r.deporte === "Boxeo").length})`);
if (depMed.n !== depMedT.n || depMed.kpi !== depMedT.n || !depMed.cartas) problemas.push(`deportes.html, las medallas: ${JSON.stringify(depMed)}, y son ${depMedT.n}`);
await depTocar('.conmutador[data-g="olim-medalla"] [data-m="oro"]', 700);
const depOro = await p.eval(DEP_MED);
await depTocar('.conmutador[data-g="olim-medalla"] [data-m="todas"]', 700); await depElegir("olim-deporte", "Boxeo");
const depBox = await p.eval(DEP_MED);
// "Ver tabla" sigue los filtros: lo que suman sus columnas de medallas es lo del tablero
await depFilasTabla("f-olimpicos-medallas");
const depTabla = await p.eval(`(t => { const i = [...t.querySelectorAll("thead th")].findIndex(h => h.textContent.trim() === "medallas"); return d3.sum([...t.querySelectorAll("tbody tr")], r => +r.cells[i].textContent); })(document.querySelector("#f-olimpicos-medallas .tabla-datos table"))`);
if (depTabla !== depMedT.box) problemas.push(`deportes.html, "Ver tabla" de las medallas en boxeo suma ${depTabla}, y son ${depMedT.box}`);
if (depOro.n !== depMedT.oro || depBox.n !== depMedT.box || depBox.kpi !== depMedT.box || !depBox.cartas) problemas.push(`deportes.html, los filtros de las medallas: ${depOro.n} oros (son ${depMedT.oro}) y ${depBox.n} en boxeo (son ${depMedT.box})`);
await antVer("f-olimpicos-medallistas"); await espera(800);
await depTocar(`${depTablero("olim-medallistas")} .dep-mas`, 700);
const depMt = await p.eval(`(async () => { const mal = [], bs = [...document.querySelectorAll('${depTablero("olim-medallistas")} li > button')];
  for (const b of bs) { b.click(); const n = document.querySelectorAll("#dep-olim-medallistas .dep-medalla").length, m = b.querySelectorAll(".dep-mm > span").length; if (n !== m) mal.push(b.getAttribute("aria-label") + " -> " + n); }
  return {n: bs.length, mal}; })()`);
if (depMt.n !== await p.eval("T.olimpicos_medallistas.length") || depMt.mal.length) problemas.push(`deportes.html, los medallistas: ${depMt.n} filas, y no coinciden sus medallas en ${depMt.mal.join(" | ") || "ninguna"}`);
for (const g of ["olim-medallas", "olim-medallistas", "olim-deportes"]) { await antVer(`f-${g.replace("olim-", "olimpicos-")}`); await espera(300); if (await depImagen(g) < 8) problemas.push(`deportes.html, la imagen de ${g} sale sin sus marcas`); }
(await p.eval(DEP_ROTAS)).forEach(x => problemas.push(`deportes.html, los Juegos Olímpicos: la imagen ${x} no llega`));
// en el celular, el detalle se abre debajo de la fila y se cierra al volver a tocarla, y ningún tablero se corre de costado
await p.tamano(390, 800); await p.ir(B + "deportes.html?celular#g-olimpicos", 1500); await antVer("f-olimpicos-medallas"); await espera(800);
const depB = `${depTablero("olim-medallas")} .dep-filas li > button`;
await depTocar(depB, 400);
const depAb = [await depN(`${depTablero("olim-medallas")} .dep-acordeon .dep-medalla`), await p.eval(`document.querySelector(${JSON.stringify(depB)}).getAttribute("aria-expanded")`)];
await depTocar(depB, 500);
const depCe = [await depN(`${depTablero("olim-medallas")} .dep-acordeon, ${depTablero("olim-medallas")} .dep-cierra`), await p.eval(`document.querySelector(${JSON.stringify(depB)}).getAttribute("aria-expanded")`)];
if (!depAb[0] || depAb[1] !== "true" || depCe[0] || depCe[1] !== "false") problemas.push(`deportes.html en 390 píxeles, abrir y cerrar unos Juegos: ${JSON.stringify([depAb, depCe])}`);
p.errores.forEach(e => problemas.push(`deportes.html, los Juegos Olímpicos: ${e}`));
await p.tamano(1440, 900);

// la dirección con la vista de cada ficha (plan de mejora, F1, 28 de octubre de 2026): "Copiar enlace" suma la vista elegida
// (?vista=desempleo:serie) y abrir esa dirección la vuelve a elegir
await p.ir(B + "trabajo.html", 1000);
const copiado = await p.eval(`(async () => {
  let u = ""; navigator.clipboard.writeText = async t => { u = t; };
  document.querySelector('.conmutador[data-g="desempleo"] button[data-m="serie"]').click();
  document.querySelector("#f-desempleo .copiar").click(); await new Promise(r => setTimeout(r, 300));
  return u; })()`);
if (!/\?vista=desempleo:serie#f-desempleo$/.test(copiado)) problemas.push(`trabajo.html: "Copiar enlace" no guarda la vista elegida (${copiado})`);
await p.ir(B + "contacto.html", 300); await p.ir(B + "trabajo.html?vista=desempleo:serie#f-desempleo", 1200);
const vista = await p.eval(`document.querySelector('.conmutador[data-g="desempleo"] button[aria-pressed="true"]')?.dataset.m + "|" + (document.querySelector('[data-t="desempleo"]')?.textContent || "").slice(0, 200)`);
if (!vista.startsWith("serie|") || !/contra un promedio/.test(vista)) problemas.push(`trabajo.html?vista=desempleo:serie: no abre esa vista (${vista})`);
p.errores.forEach(e => problemas.push(`trabajo.html con ?vista=: ${e}`));

// T9 (plan de mejora, D1): al imprimir sin haber bajado por la página, ninguna ficha a la vista sale en blanco. Se hace lo que hace el
// navegador al imprimir: el aviso de antes de imprimir y la hoja de estilos de impresión. Cada ficha tiene que verse entera, con su
// gráfico dibujado y su dirección debajo
const IMPRIMIR = ["trabajo.html", "salud.html", "naturaleza.html", "provincia.html?prov=58"];
for (const pg of IMPRIMIR) {
  await p.ir(B + pg, 800);
  await p.eval(`dispatchEvent(new Event("beforeprint"))`);
  await p.send("Emulation.setEmulatedMedia", {media: "print"}); await espera(1500);
  const mal = await p.eval(`[...document.querySelectorAll("article.ficha")].filter(f => f.offsetParent).flatMap(f => [
    ...(+getComputedStyle(f).opacity < 1 ? [f.id + " transparente"] : []),
    ...[...f.querySelectorAll(".grafico[data-g]")].filter(g => g.offsetParent && (!g.childElementCount || g.hasAttribute("aria-busy")))
      .map(g => f.id + " con el gráfico " + g.dataset.g + " sin dibujar"),
    ...(f.dataset.direccion ? [] : [f.id + " sin su dirección"])])`);
  await p.send("Emulation.setEmulatedMedia", {media: ""});
  mal.forEach(m => problemas.push(`${pg} al imprimir: ${m}`));
  p.errores.forEach(e => problemas.push(`${pg} al imprimir: ${e}`));
}

// "En cifras" sin provincia (el perfil nuevo no tiene ninguna guardada) y después con cada provincia
for (const sec of SECCIONES) await revisarCifras(sec, null);
for (const prov of PROVINCIAS) {
  for (const sec of SECCIONES) await revisarCifras(sec, prov);
  await p.ir(`${B}provincia.html?prov=${prov}`, 1200);
  const perfil = await p.eval(`[...document.querySelectorAll("#prov-grid .dp")].map(d => d.querySelector(".dp-num").textContent.trim())`);
  if (!perfil.length || perfil.some(v => !v || /NaN|undefined/.test(v))) problemas.push(`provincia.html con la provincia ${prov}: perfil incompleto (${perfil.join(" | ")})`);
}
// la página fija de una provincia (D3): abre su perfil sin nada en la dirección, y elegir otra lleva a la página de esa otra
await p.ir(`${B}provincia-neuquen.html`, 1200);
{
  const fija = await p.eval(`({t: document.title, n: document.querySelectorAll("#prov-grid .dp").length, v: document.getElementById("elige-valor").textContent, s: location.search})`);
  if (!/Neuqu/.test(fija.t) || !fija.n || !/Neuqu/.test(fija.v) || fija.s) problemas.push(`provincia-neuquen.html no abre el perfil de Neuquén: ${JSON.stringify(fija)}`);
  await p.eval(`document.getElementById("elige-btn").click(); document.getElementById("op-66").click()`);
  await new Promise(r => setTimeout(r, 1500));
  const otra = await p.eval(`location.pathname`);
  if (!otra.endsWith("provincia-salta")) problemas.push(`en una página fija, elegir Salta lleva a ${otra}`);
  await p.eval(`localStorage.removeItem("prov")`);  // lo que sigue se prueba sin provincia elegida
}
// La página de una provincia (5 de noviembre de 2026, pedido del autor): sin provincias parecidas ni "si fuera un país", todas las tarjetas del
// mismo tamaño, los puestos con el color que corresponde y el menú, al costado desde 1200 píxeles y desplegable en las pantallas más chicas
await p.ir(`${B}provincia-chaco.html`, 1500);
{
  const r = await p.eval(`(() => {
    const cajas = [...document.querySelectorAll(".perfil-tarjetas")], enlaces = [...document.querySelectorAll("#perfil-indice .pi-listas a")];
    const alto = c => Math.round(c.getBoundingClientRect().height), ancho = c => Math.round(c.getBoundingClientRect().width);
    return {
      viejos: /más parecidas|fuera un país/.test(document.querySelector(".prov-contenido").innerText),
      anchos: [...new Set(cajas.flatMap(g => [...g.children].map(ancho)))],
      altos: cajas.filter(g => new Set([...g.children].map(alto)).size > 1).map(g => g.parentElement.id),
      colgada: cajas.filter(g => { const t = [...g.children].map(c => Math.round(c.getBoundingClientRect().top)); return g.children.length > 1 && t.filter(x => x === t[t.length - 1]).length === 1; }).map(g => g.parentElement.id),
      numerados: [...document.querySelectorAll("#prov-grid h2")].filter(h => /^\\d/.test(h.textContent)).length,
      sinDestino: enlaces.filter(a => !document.getElementById(a.getAttribute("href").slice(1))).map(a => a.getAttribute("href")),
      distintos: enlaces.filter(a => a.offsetParent).filter(a => { const d = document.getElementById(a.getAttribute("href").slice(1)); const h = d.id === "prov-historia" ? d.querySelector(".ph:not([hidden]) h2") : d.querySelector("h2"); return !h || h.textContent !== a.textContent; }).map(a => a.textContent),
      lado: {pos: getComputedStyle(document.getElementById("perfil-indice")).position, btn: getComputedStyle(document.querySelector(".pi-btn")).display, vis: enlaces.filter(a => a.offsetParent).length},
      puestos: [...document.querySelectorAll("#prov-puestos .dp")].map(t => {
        const lin = t.querySelector(".dpp-linea"), ps = lin.getAttribute("points").split(" ").map(q => +q.split(",")[1]);
        return {lab: t.querySelector(".dp-lab").textContent, clase: t.querySelector(".dp-pendiente").getAttribute("class"), n: ps.length, sube: ps[ps.length - 1] < ps[0], baja: ps[ps.length - 1] > ps[0],
          dice: t.querySelector(".dp-cambio").textContent, color: getComputedStyle(lin).stroke};
      }),
    };
  })()`);
  if (r.viejos) problemas.push("provincia-chaco.html: siguen las provincias parecidas o si fuera un país");
  // el pie del perfil (24 de noviembre de 2026): a la vista con la provincia, con la descarga del CSV y la cita
  if (await p.eval(`(() => { const e = document.getElementById("prov-pie"); return !e || e.hidden || !document.getElementById("prov-csv") || !document.getElementById("prov-citar"); })()`))
    problemas.push("provincia-chaco.html: el pie del perfil no está a la vista o le falta la descarga del CSV o la cita");
  if (r.anchos.length !== 1) problemas.push(`provincia-chaco.html: las tarjetas tienen ${r.anchos.length} anchos (${r.anchos.join(", ")})`);
  if (r.altos.length) problemas.push(`provincia-chaco.html: tarjetas de distinto alto en ${r.altos.join(", ")}`);
  if (r.colgada.length) problemas.push(`provincia-chaco.html: una tarjeta sola en la última fila en ${r.colgada.join(", ")}`);
  if (r.numerados) problemas.push(`provincia-chaco.html: ${r.numerados} títulos de temas con número`);
  if (r.sinDestino.length) problemas.push(`provincia-chaco.html: el menú lleva a lo que no existe: ${r.sinDestino.join(", ")}`);
  if (r.distintos.length) problemas.push(`provincia-chaco.html: el menú no dice lo mismo que el título: ${r.distintos.join(", ")}`);
  if (r.lado.pos !== "sticky" || r.lado.btn !== "none" || r.lado.vis !== 19) problemas.push(`provincia-chaco.html en 1280: menú lateral mal ${JSON.stringify(r.lado)}`);
  if (r.puestos.length !== 10) problemas.push(`provincia-chaco.html: ${r.puestos.length} tarjetas de puestos`);
  const COLOR = {sube: "rgb(0, 158, 115)", baja: "rgb(200, 16, 46)", igual: "rgb(86, 96, 108)"};
  for (const t of r.puestos) {
    const clase = t.clase.replace("dp-pendiente ", "");
    const bien = t.n >= 5 && t.color === COLOR[clase] && (clase === "sube" ? t.sube && /^Mejoró/.test(t.dice) : clase === "baja" ? t.baja && /^Empeoró/.test(t.dice) : /^(Mismo puesto|Cambió)/.test(t.dice));
    if (!bien) problemas.push(`provincia-chaco.html, puestos: ${t.lab} no coincide: ${JSON.stringify(t)}`);
    if (t.lab === "Gasto en personal" && clase !== "igual") problemas.push(`provincia-chaco.html: Gasto en personal va en gris y tiene ${clase}`);
  }
  // Escuelas y hospitales (9 de noviembre de 2026, docs/roadmap/ESTABLECIMIENTOS.md): la tabla de la provincia se baja al acercarse la sección,
  // el mapa se dibuja, el texto, la leyenda y la tabla por departamento se llenan, el buscador encuentra y abre la ficha de un punto, y
  // Hospitales cambia lo que se muestra
  await p.eval(`document.getElementById("prov-establecimientos").scrollIntoView()`); await espera(2500);
  const est = await p.eval(`(async () => {
    const $ = id => document.getElementById(id), mapa = $("est-mapa");
    // el mapa de Leaflet: su lienzo de puntos dibujado, y el fondo gris del IGN (la capa existe aunque sus teselas no lleguen)
    const lienzo = mapa.querySelector(".leaflet-overlay-pane canvas"), capas = () => mapa.querySelectorAll(".leaflet-tile-pane .leaflet-layer").length;
    const out = {visible: !$("prov-establecimientos").hidden, lead: $("est-lead").textContent, ley: $("est-ley").textContent, filas: $("est-tabla").querySelectorAll("tbody tr").length,
                 pintado: !!lienzo && lienzo.width > 300, nombre: mapa.getAttribute("aria-label"), fondos: capas()};
    $("est-fondo").querySelector('button[data-m="satelite"]').click();
    out.fondosSatelite = capas();
    $("est-fondo").querySelector('button[data-m="gris"]').click();
    const q = $("est-q"); q.value = "escuela"; q.dispatchEvent(new Event("input"));
    out.resultados = $("est-resultados").querySelectorAll("button[data-i]").length;
    $("est-resultados").querySelector("button[data-i]")?.click();
    out.ficha = !$("est-ficha").hidden && $("est-ficha").textContent;
    $("est-capa").querySelector('button[data-m="h"]').click();
    out.leadH = $("est-lead").textContent; out.nivelOculto = $("est-nivel").hidden;
    $("est-capa").querySelector('button[data-m="e"]').click();
    return out;
  })()`);
  if (!est.visible || !/^Chaco tiene [\d.]+ escuelas/.test(est.lead) || !est.ley || est.filas < 20 || !est.pintado || !/Mapa de Chaco con [\d.]+ escuelas/.test(est.nombre)
      || est.fondos !== 1 || est.fondosSatelite !== 2)
    problemas.push(`provincia-chaco.html: escuelas y hospitales mal ${JSON.stringify(est)}`);
  if (!est.resultados || !est.ficha || !/Hospital|hospital/.test(est.leadH) || !est.nivelOculto)
    problemas.push(`provincia-chaco.html: el buscador o Hospitales no andan ${JSON.stringify(est)}`);
  // el menú marca lo que se está viendo
  await p.eval(`document.getElementById("pg-salud").scrollIntoView()`); await espera(400);
  const marcado = await p.eval(`document.querySelector('#perfil-indice a[aria-current="true"]')?.getAttribute("href") || ""`);
  if (marcado !== "#pg-salud") problemas.push(`provincia-chaco.html: bajando a Salud, el menú marca ${marcado || "nada"}`);
  // en el celular, la franja fija que se despliega
  await p.tamano(390, 844); await espera(400);
  const cel = await p.eval(`(async () => {
    const nav = document.getElementById("perfil-indice"), btn = nav.querySelector(".pi-btn"), lista = nav.querySelector(".pi-listas"), vis = () => getComputedStyle(lista).display !== "none";
    const antes = vis(); btn.click(); const abierto = vis() && btn.getAttribute("aria-expanded") === "true", signo = getComputedStyle(nav.querySelector(".desp-signo")).display;
    nav.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
    const conEscape = !vis() && document.activeElement === btn;
    btn.click(); document.body.click(); const tocandoAfuera = !vis();
    btn.click(); nav.querySelector('a[href="#pg-educacion"]').click(); await new Promise(res => setTimeout(res, 400));
    const h = document.getElementById("pg-educacion-t").getBoundingClientRect(), n = nav.getBoundingClientRect();
    return {antes, abierto, signo, conEscape, tocandoAfuera, cerro: !vis(), debajo: h.top >= n.bottom, dice: nav.querySelector(".pi-actual").textContent, fija: Math.round(n.top),
      corrido: document.documentElement.scrollWidth - document.documentElement.clientWidth};
  })()`);
  if (cel.antes || !cel.abierto || cel.signo === "none" || !cel.conEscape || !cel.tocandoAfuera || !cel.cerro || !cel.debajo || cel.fija !== 62 || cel.dice !== "Educación" || cel.corrido > 0)
    problemas.push(`provincia-chaco.html en 390: el menú desplegable falla ${JSON.stringify(cel)}`);
  await p.tamano(1280, 900);
}
// sin provincia elegida, el menú lleva solo a los temas. La página de Chaco la dejó guardada: lo que sigue se prueba sin ella
await p.eval(`localStorage.removeItem("prov")`);
await p.ir(`${B}provincia.html`, 1500);
{
  const vis = await p.eval(`[...document.querySelectorAll("#perfil-indice a")].filter(a => a.offsetParent).map(a => a.getAttribute("href"))`);
  if (vis.length !== 12 || vis.some(h => !h.startsWith("#pg-"))) problemas.push(`provincia.html sin provincia: el menú tiene ${vis.join(", ")}`);
}

// Sin las CDN (plan de estabilización, P0-1, 22 de octubre de 2026). D3 y topojson se sirven desde sitio/lib/: con cdnjs y jsDelivr
// bloqueadas, cada página tiene que andar igual, sin errores (un pedido a esas CDN aparece como error), con D3 y topojson cargados,
// las fichas a la vista, sus textos y gráficos, y el menú "Más" que abre. Y si falta D3 y el arranque de datina.js se corta, las
// fichas igual se ven (antes quedaban invisibles)
const CDN = ["*cdnjs.cloudflare.com*", "*cdn.jsdelivr.net*"];
const SIN_CDN = {"trabajo.html": {textos: true, graficos: true}, "departamentos.html": {graficos: true}, "a-cloacas-mortalidad.html": {graficos: true},
  "index.html": {}, "relaciones.html": {sinDatina: true}};
const MIRAR = `(() => {
  const f = [...document.querySelectorAll("article.ficha")], btn = document.getElementById("menu-btn");
  btn?.click();
  return {d3: typeof d3, topojson: typeof topojson, fichas: f.length, ocultas: f.filter(x => +getComputedStyle(x).opacity < 0.9).length,
    textosVacios: [...document.querySelectorAll("p.lead")].filter(x => !x.textContent.trim()).length,
    graficos: document.querySelectorAll(".grafico svg, .nota-graf svg").length, masAbre: btn ? btn.getAttribute("aria-expanded") === "true" : null};
})()`;
const q = await ch.pestana();
await q.tamano(1280, 900);
await q.send("Network.enable");
await q.send("Network.setBlockedURLs", {urls: CDN});
for (const [pg, pide] of Object.entries(SIN_CDN)) {
  await q.ir(B + pg, 1200);
  await q.recorrer();
  await espera(500);
  const r = await q.eval(MIRAR), donde = `${pg} sin cdnjs ni jsDelivr`;
  q.errores.forEach(e => problemas.push(`${donde}: ${e}`));
  if (r.d3 !== "object") problemas.push(`${donde}: no cargó D3`);
  if (!pide.sinDatina && r.topojson !== "object") problemas.push(`${donde}: no cargó topojson`);
  if (!pide.sinDatina && !r.masAbre) problemas.push(`${donde}: el menú "Más" no abre`);
  if (r.ocultas) problemas.push(`${donde}: ${r.ocultas} de ${r.fichas} fichas invisibles`);
  if (pide.textos && (!r.fichas || r.textosVacios)) problemas.push(`${donde}: ${r.textosVacios} textos vacíos (${r.fichas} fichas)`);
  if (pide.graficos && !r.graficos) problemas.push(`${donde}: sin gráficos`);
}
// Los menús de la barra con el teclado (Fase 2, 23 de octubre de 2026): Enter abre Temas y lleva el foco adentro, Escape lo cierra y
// devuelve el foco al botón. En el celular, "Menú" abre sus cinco partes plegadas con el foco en la primera
await q.send("Network.setBlockedURLs", {urls: []});
const tecla = async k => {
  for (const type of ["keyDown", "keyUp"])
    await q.send("Input.dispatchKeyEvent", {type, key: k, code: k, windowsVirtualKeyCode: {Enter: 13, Escape: 27, ArrowDown: 40, ArrowUp: 38, End: 35, Home: 36, Tab: 9}[k], ...(k === "Enter" && type === "keyDown" ? {text: "\r"} : {})});
  await espera(300);
};
const enFoco = () => q.eval("(document.activeElement.id || '') + '|' + document.activeElement.textContent.trim().slice(0, 30)");
// La página de datos destacados (segunda fase del brief de pulido, 6 de noviembre de 2026): la cifra de cada ficha de los cuatro grupos que tiene una (CLAVE en
// datina.js), en el orden de GRUPOS, ninguna de un tema sensible. Cada dato con su tema, su pregunta, la cifra sola en su línea, su texto con el año y el enlace a
// una ficha que existe. Una sola columna, sin tarjetas, una familia y hasta cuatro tamaños. SIN_ANIO: las cifras cuya fuente no da una fecha
const SIN_ANIO = {"f-especies": "el Sistema de Información de Biodiversidad no fecha sus registros", "f-glaciares": "el inventario no da una sola fecha",
  "f-cumbres": "el IGN no publica la fecha de su tabla de alturas", "f-vias-mapa": "la capa de vías del IGN no declara su fecha",
  "f-ant-reclamos": "cada país reclama por una norma de otro año: están en la tabla"};
const SENSIBLES = ["f-muertes", "f-suicidio", "f-suicidio-prov", "f-edad"];
const jsSitio = readFileSync(join(SITIO, "datina.js"), "utf8"), iniClave = jsSitio.indexOf("const CLAVE = {");
const conCifra = new Set([...jsSitio.slice(iniClave, jsSitio.indexOf("\n};", iniClave)).matchAll(/"(f-[\w-]+)":/g)].map(m => m[1]));
await q.ir(B + "datos-destacados.html", 1000);
const dd = JSON.parse(await q.eval(`(() => {
  const datos = [...document.querySelectorAll(".dd-dato")], ind = window.DATINA.indice, t = new Set(), f = new Set();
  const w = document.createTreeWalker(document.querySelector("main .tema"), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { if (!n.textContent.trim() || !n.parentElement.closest(".dd-grupo")) continue; const c = getComputedStyle(n.parentElement); t.add(c.fontSize); f.add(c.fontFamily.split(",")[0]); }
  const vis = datos.filter(d => !d.hidden), uno = vis[0]; uno.scrollIntoView({block: "center"}); const r = uno.querySelector(".c-num").getBoundingClientRect();
  return JSON.stringify({
    grupos: [...document.querySelectorAll(".dd-grupo-tit")].map(h => h.textContent),
    botones: [...document.querySelectorAll(".dd-grupos button")].map(b => [b.dataset.g, b.textContent.trim(), b.getAttribute("aria-pressed")]),
    conm: !!document.querySelector(".dd-grupos:not([hidden])"), aLaVista: [...document.querySelectorAll(".dd-grupo")].filter(g => !g.hidden).map(g => g.dataset.grupo),
    grupoDe: ind.grupos.map(g => [g[1], g[2].flatMap(it => Array.isArray(it) ? it[1] : [it])]),
    fichas: ind.fichas.map(x => [x[0], x[1]]),
    datos: datos.map(d => ({id: d.dataset.clave, oculto: d.hidden, tema: d.querySelector(".dd-tema")?.textContent.trim(), preg: d.querySelector(".dd-preg a")?.textContent.trim(), dest: d.querySelector(".dd-preg a")?.getAttribute("href"),
      num: d.querySelector(".c-num")?.textContent.trim(), txt: d.querySelector(".c-txt")?.textContent.trim()})),
    tarjetas: document.querySelectorAll(".dd-grupo .tarjeta").length,
    cubre: !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest(".dd-preg a"), t: [...t], f: [...f]}); })()`));
const ddEsperados = dd.grupoDe.flatMap(([, secs]) => secs.flatMap(s => dd.fichas.filter(([id, sec]) => sec === s && conCifra.has(id)).map(([id]) => id)));
if (JSON.stringify(dd.datos.map(d => d.id)) !== JSON.stringify(ddEsperados))
  problemas.push(`datos-destacados.html: los datos no son los ${ddEsperados.length} de los cuatro grupos en su orden (${dd.datos.length} en la página, faltan ${ddEsperados.filter(i => !dd.datos.some(d => d.id === i)).join(", ") || "ninguno"})`);
if (JSON.stringify(dd.grupos) !== JSON.stringify(dd.grupoDe.map(g => g[0]))) problemas.push(`datos-destacados.html: los grupos no están en el orden de GRUPOS (${dd.grupos})`);
// "Pulso" (15 de noviembre de 2026, decisión del autor): el conmutador con los cuatro grupos y sin "Todo", y a la vista solo el primero
if (!dd.conm || dd.botones.length !== dd.grupoDe.length || dd.botones.some(b => /^tod/i.test(b[1])) || dd.botones[0][2] !== "true" || JSON.stringify(dd.aLaVista) !== JSON.stringify([dd.botones[0][0]]))
  problemas.push(`datos-destacados.html: el conmutador no tiene los cuatro grupos, tiene "Todo" o no deja a la vista solo el primero (${JSON.stringify(dd.botones)} ${dd.aLaVista})`);
const ddSensibles = dd.datos.filter(d => SENSIBLES.includes(d.id) || /suicid|muertes violentas/i.test(d.preg + " " + d.txt)).map(d => d.id);
if (ddSensibles.length) problemas.push(`datos-destacados.html: temas sensibles en la lista: ${ddSensibles}`);
// un dato cuya fuente no llegó queda oculto (su cifra es de las que pueden faltar en CLAVE) y no frena la actualización: se controlan los que se ven
const ddVisibles = dd.datos.filter(d => !d.oculto);
const ddIncompletos = ddVisibles.filter(d => !d.tema || !d.preg || !d.num || !d.txt).map(d => d.id);
if (ddIncompletos.length) problemas.push(`datos-destacados.html: datos incompletos: ${ddIncompletos}`);
const ddPegadas = ddVisibles.filter(d => /[a-zñáéíóú]/i.test(d.num.replace(/^N\.º /, "").replace(/ (mil millones|millones|mil)$/, ""))).map(d => d.num);
if (ddPegadas.length) problemas.push(`datos-destacados.html: dato con la unidad pegada a la cifra: ${ddPegadas}`);
const ddSinAnio = ddVisibles.filter(d => !/\b(19|20)\d\d\b/.test(d.txt) && !SIN_ANIO[d.id]).map(d => d.id);
if (ddSinAnio.length) problemas.push(`datos-destacados.html: dato sin su año (si la fuente no da una fecha, va en SIN_ANIO con su motivo): ${ddSinAnio}`);
const ddRotos = dd.datos.filter(d => { const [pag, ancla] = (d.dest || "").split("#"), arch = join(SITIO, (pag.replace(/^\.\/$/, "") || "index") + ".html"); return ancla !== d.id || !existsSync(arch) || !readFileSync(arch, "utf8").includes(`id="${d.id}"`); }).map(d => d.id);
if (ddRotos.length) problemas.push(`datos-destacados.html: el enlace no lleva a la ficha: ${ddRotos}`);
if (dd.tarjetas) problemas.push(`datos-destacados.html: las celdas no son tarjetas (${dd.tarjetas})`);
if (dd.t.length > 4 || dd.f.length !== 1) problemas.push(`datos-destacados.html: la lista lleva ${dd.t.length} tamaños y ${dd.f.length} familias: ${dd.t} ${dd.f}`);
if (!dd.cubre) problemas.push("datos-destacados.html: el enlace de la pregunta no cubre el dato entero");
// cambiar de grupo: el conmutador deja a la vista solo ese grupo, lo guarda en el enlace y dibuja sus minigráficos (la serie del país o las 24
// jurisdicciones, con su nombre para los lectores de pantalla). Un enlace con ?grupo= lo trae elegido
const ddGrupo = async g => { await q.eval(`document.querySelector('.dd-grupos button[data-g="${g}"]').click()`); await new Promise(r => setTimeout(r, 1500));
  return JSON.parse(await q.eval(`JSON.stringify({vista: [...document.querySelectorAll(".dd-grupo")].filter(x => !x.hidden).map(x => x.dataset.grupo), url: location.search,
    pres: document.querySelector('.dd-grupos button[aria-pressed="true"]')?.dataset.g, minis: document.querySelectorAll('.dd-grupo:not([hidden]) .dd-mini svg[role="img"][aria-label]').length,
    datos: document.querySelectorAll(".dd-grupo:not([hidden]) .dd-dato:not([hidden])").length})`)); };
const ddEst = await ddGrupo("estado"), ddTer = await ddGrupo("territorio"), ddPer = await ddGrupo("personas");
if (!(ddEst.vista.join() === "estado" && ddEst.pres === "estado" && ddEst.url === "?grupo=estado")) problemas.push(`datos-destacados.html: el grupo Estado no queda solo ni en el enlace (${JSON.stringify(ddEst)})`);
if (!(ddTer.vista.join() === "territorio" && ddTer.minis >= ddTer.datos / 3)) problemas.push(`datos-destacados.html: Territorio no dibuja sus minigráficos (${JSON.stringify(ddTer)})`);
if (!(ddPer.vista.join() === "personas" && ddPer.url === "" && ddPer.minis > 0)) problemas.push(`datos-destacados.html: volver al primer grupo no saca el grupo del enlace o no tiene minigráficos (${JSON.stringify(ddPer)})`);
await q.ir(B + "datos-destacados.html?grupo=economia", 1000);
if ((await q.eval(`[...document.querySelectorAll(".dd-grupo")].filter(x => !x.hidden).map(x => x.dataset.grupo).join() + "|" + document.querySelector('.dd-grupos button[aria-pressed="true"]')?.dataset.g`)) !== "economia|economia")
  problemas.push("datos-destacados.html: el enlace con ?grupo=economia no trae el grupo elegido");
// una ficha de una página con capítulos: el enlace abre su capítulo
await q.ir(B + dd.datos.find(d => d.id === "f-ant-bases").dest, 1000);
if (!(await q.eval(`!!document.getElementById("f-ant-bases")?.offsetParent`))) problemas.push("datos-destacados.html: el enlace a una ficha de otro capítulo no la deja a la vista");
// El zócalo de efemérides de la portada (31 de diciembre de 2026): las del día en la Argentina, la cinta que corre, la pausa, el hecho elegido con el
// teclado con sus años, sin correrse de costado y con el mismo alto antes y después de que lleguen
const HOY_AR = Object.fromEntries(new Intl.DateTimeFormat("en-US", {timeZone: "America/Argentina/Buenos_Aires", month: "2-digit", day: "2-digit", year: "numeric"}).formatToParts(new Date()).map(x => [x.type, x.value]));
const EFEM = JSON.parse(readFileSync(join(SITIO, "datos", "efemerides", `${HOY_AR.month}.json`), "utf8"))[HOY_AR.day];
const EF = `JSON.stringify((() => { const z = document.getElementById("efemerides"), c = z.querySelector(".ef-cinta"), a = c?.getAnimations()[0];
  return {alto: z.offsetHeight, reservado: parseFloat(getComputedStyle(z).minHeight), hechos: [...z.querySelectorAll(".ef-cinta > ul:first-child .ef-he")].map(h => [+h.dataset.a, h.querySelector(".ef-tx").textContent.replace(/\\s/g, " ")]),
    ritmo: a?.playbackRate ?? null, boton: z.querySelector(".ef-ic")?.getAttribute("aria-label"), hace: z.classList.contains("ef-sel") ? z.querySelector(".ef-hace").textContent.replace(/\\s/g, " ") : "", ancho: document.documentElement.scrollWidth - innerWidth}; })())`;
for (const [ancho, alto] of [[1280, 900], [390, 844]]) {
  await q.tamano(ancho, alto); await q.ir(B + "index.html", 3600);
  const ef = async () => JSON.parse(await q.eval(EF)), mal = (como, r) => problemas.push(`index.html, efemérides (${como}, ${ancho}): ${JSON.stringify(r)}`);
  let r = await ef();
  if (JSON.stringify(r.hechos) !== JSON.stringify(EFEM.map(x => x.slice(0, 2))) || r.alto !== r.reservado || r.ancho > 0) mal("las del día", r);
  if (r.ritmo !== null && r.ritmo < .8) mal("la cinta no corre", r);
  await q.eval(`document.querySelector("#efemerides .ef-ic").click()`); await espera(700); r = await ef();
  if (r.ritmo !== null && (r.ritmo !== 0 || r.boton !== "Reanudar las efemérides")) mal("la pausa", r);
  if (r.ritmo !== null) {
    await q.eval(`(() => { const x = document.querySelector("#efemerides .ef-pista"); x.focus(); x.dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowRight", bubbles: true, cancelable: true})); })()`); await espera(300); r = await ef();
    if (!EFEM.some(([a]) => r.hace === `Hace ${HOY_AR.year - a} año${HOY_AR.year - a > 1 ? "s" : ""}` || (a === +HOY_AR.year && r.hace === "Este año"))) mal("el hecho elegido con el teclado", r);
  }
}
await q.tamano(1280, 900);
q.errores.forEach(e => problemas.push(`index.html, efemérides: ${e}`));

// La portada (Fase 2, paso 2): los doce datos destacados con su cifra y su texto, y el buscador, que encuentra una provincia. Desde noviembre
// de 2026 arranca compacto, se abre con el foco y Escape lo cierra
await q.ir(B + "index.html", 1000);
// desde el 28 de diciembre de 2026 (portada opción B, diseño del autor), cada ficha con sus cinco lugares: el tema y la fecha, la pregunta, la cifra, el
// contexto y un pie con su gráfico chico, según los datos que tiene (tendencia, rango, barras o partes). Sin emojis ni anillos
const fichasDest = JSON.parse(await q.eval(`JSON.stringify((() => { const d = [...document.querySelectorAll(".pb-dato")], tipos = {}, mal = [];
  d.forEach(a => { const falta = [".pb-dato__fecha", ".pb-dato__preg", ".pb-dato__cifra", ".pb-dato__ctx", ".pb-pie__tit"].filter(s => !a.querySelector(s)?.textContent.trim());
    const pie = a.querySelector(".pb-pie"), tipo = [...pie.classList].find(c => c.startsWith("pb-pie--")) || "sin gráfico", b = pie.querySelectorAll("b");
    const graf = {"pb-pie--tendencia": "svg[aria-label] .pb-tend__linea", "pb-pie--rango": ".pb-rango[aria-label] .pb-rango__med", "pb-pie--barras": ".pb-barra + .pb-barra", "pb-pie--partes": ".pb-partes[aria-label] i + i"}[tipo];
    tipos[tipo] = (tipos[tipo] || 0) + 1;
    if (falta.length || !graf || !pie.querySelector(graf) || b.length < 2 || [...b].some(x => !/\\d/.test(x.textContent))) mal.push(a.dataset.clave + " (" + tipo + (falta.length ? ", sin " + falta : "") + ")");
    const c = a.getBoundingClientRect(); if ([...a.querySelectorAll("*")].some(x => x.getBoundingClientRect().right > c.right - 19)) mal.push(a.dataset.clave + " se pasa de su ficha"); });
  return {n: d.length, tipos, mal, viejos: document.querySelectorAll(".destacados .c-ico, .destacados .anillo").length}; })())`));
if (fichasDest.n !== 12 || fichasDest.mal.length || fichasDest.viejos || Object.keys(fichasDest.tipos).length !== 4)
  problemas.push(`index.html: datos destacados sin alguno de sus cinco lugares o sin su gráfico (${JSON.stringify(fichasDest)})`);
// de a cuatro en 1280 píxeles (6 y 10 de noviembre de 2026): se ven cuatro, con las cifras a la misma altura, los controles los cambian, no pasan solos, y en el bloque hay hasta
// seis tamaños de letra (los del diseño del 28 de diciembre de 2026, con el título y los botones) y dos familias. La cifra va sola en su línea, sin la unidad
const carrusel = () => q.eval(`(() => { const p = document.getElementById("destacados"), d = [...p.querySelectorAll(".pb-dato")], r = p.getBoundingClientRect(), paso = d[1].offsetLeft - d[0].offsetLeft;
  const vis = d.filter(a => { const b = a.getBoundingClientRect(); return b.left >= r.left - 2 && b.right <= r.right + 2; });
  return {vis: vis.length, actual: [...document.querySelectorAll(".dest-punto")].findIndex(b => b.getAttribute("aria-current") === "true"), foco: d.filter(a => a.tabIndex === 0).length,
    pos: Math.round(p.scrollLeft / paso), cuenta: document.getElementById("dest-cuenta").textContent, alturas: new Set(vis.map(a => Math.round(a.querySelector(".pb-dato__cifra").getBoundingClientRect().top))).size}; })()`);
const c0 = await carrusel();
if (c0.vis !== 4 || c0.cuenta !== "1 de 3" || c0.actual !== 0 || c0.foco !== 4 || c0.alturas !== 1) problemas.push(`index.html: el carrusel de datos destacados no arranca con cuatro datos a la vista y las cifras parejas (${JSON.stringify(c0)})`);
await q.eval(`document.querySelector(".dest-sig").click()`);
await espera(450);
const c1 = await carrusel();
if (c1.vis !== 4 || c1.actual !== 1 || c1.pos !== 4) problemas.push(`index.html: "Siguiente" no lleva a los cuatro datos que siguen (${JSON.stringify(c1)})`);
await q.eval(`document.querySelectorAll(".dest-punto")[2].click()`);
await espera(450);
const c3 = await carrusel();
if (c3.actual !== 2 || c3.pos !== 8) problemas.push(`index.html: el tercer redondel no lleva a los últimos cuatro datos (${JSON.stringify(c3)})`);
await q.eval(`document.querySelector(".dest-sig").click()`);
await espera(450);
const c2 = await carrusel();
if (c2.actual !== 0 || c2.pos !== 0) problemas.push(`index.html: después de los últimos datos destacados no vuelve a los primeros (${JSON.stringify(c2)})`);
await espera(1500);
if ((await carrusel()).actual !== 0) problemas.push("index.html: el carrusel de datos destacados pasa solo");
const letra = JSON.parse(await q.eval(`(() => { const t = new Set(), f = new Set(), w = document.createTreeWalker(document.querySelector(".destacados"), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { if (!n.textContent.trim() || n.parentElement.closest(".solo-lector")) continue; const c = getComputedStyle(n.parentElement); t.add(c.fontSize); f.add(c.fontFamily.split(",")[0]); }
  return JSON.stringify({t: [...t], f: [...f]}); })()`));
if (letra.t.length > 6 || letra.f.length > 2) problemas.push(`index.html: datos destacados con ${letra.t.length} tamaños y ${letra.f.length} familias: ${letra.t} ${letra.f}`);
const cifraSola = await q.eval(`[...document.querySelectorAll(".pb-dato__cifra")].filter(n => /[a-zñáéíóú]/i.test(n.textContent.replace(/ (mil millones|millones|mil)$/, ""))).map(n => n.textContent).join(", ")`);
if (cifraSola) problemas.push(`index.html: dato destacado con la unidad pegada a la cifra: ${cifraSola}`);
if ((await q.eval(`(() => { const a = document.querySelector(".destacados #destacados ~ a.pb-enlace, .destacados #destacados ~ * a.pb-enlace"); return a ? a.getAttribute("href") + "|" + a.textContent.trim() : ""; })()`)) !== "datos-destacados|Ver todos los datos destacados")
  problemas.push('index.html: falta "Ver todos los datos destacados" debajo del carrusel');
// "Explorá la Argentina por tema" (28 de diciembre de 2026): cinco pestañas, un tema a la vista y los 15 enlaces siempre en la página. Las flechas pasan de
// tema con el foco, Tab entra al detalle y un enlace de los menús ("./#tg-economia") abre el suyo
const temas = () => q.eval(`(() => { const tabs = [...document.querySelectorAll('.pb-temas [role="tab"]')], pan = [...document.querySelectorAll('.pb-temas [role="tabpanel"]')], vis = pan.filter(p => p.getBoundingClientRect().height);
  return {tabs: tabs.length, elegido: tabs.findIndex(b => b.getAttribute("aria-selected") === "true"), paradas: tabs.filter(b => b.tabIndex === 0).length, vis: vis.map(p => pan.indexOf(p)).join(), enlaces: document.querySelectorAll(".pb-temas a.pb-item[href]").length,
    foco: tabs.indexOf(document.activeElement), casan: tabs.every((b, i) => b.getAttribute("aria-controls") === pan[i].id && pan[i].getAttribute("aria-labelledby") === b.id)}; })()`);
const enTema = (e, i) => e.tabs === 5 && e.casan && e.enlaces === 15 && e.elegido === i && e.vis === String(i) && e.paradas === 1;
let te = await temas();
if (!enTema(te, 0)) problemas.push(`index.html: los temas no arrancan con el primero elegido y los 15 enlaces (${JSON.stringify(te)})`);
await q.send("Emulation.setFocusEmulationEnabled", {enabled: true});
await q.eval(`document.querySelector('.pb-temas [role="tab"]').focus()`);
for (const [t, i] of [["ArrowDown", 1], ["ArrowDown", 2], ["ArrowUp", 1], ["End", 4], ["ArrowDown", 0], ["ArrowUp", 4], ["Home", 0]]) {
  await tecla(t); te = await temas();
  if (!enTema(te, i) || te.foco !== i) problemas.push(`index.html: ${t} en los temas no lleva al ${i + 1}.º (${JSON.stringify(te)})`);
}
await tecla("Tab");
if (!(await q.eval(`!!document.activeElement.closest('[role="tabpanel"]')`))) problemas.push(`index.html: Tab no pasa de los temas a sus enlaces (${await enFoco()})`);
await q.send("Emulation.setFocusEmulationEnabled", {enabled: false});
await q.eval(`document.querySelectorAll('.pb-temas [role="tab"]')[3].click()`); te = await temas();
if (!enTema(te, 3)) problemas.push(`index.html: tocar un tema no lo abre (${JSON.stringify(te)})`);
await q.eval(`location.hash = "tg-economia"`); await espera(300); te = await temas();
const alaVista = await q.eval(`(() => { const r = document.querySelector(".pb-temas").getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })()`);
if (!enTema(te, 1) || !alaVista) problemas.push(`index.html: #tg-economia no abre su tema (${JSON.stringify(te)}, a la vista: ${alaVista})`);
await q.ir(B + "index.html#tg-estado", 1000); te = await temas();
if (!enTema(te, 2)) problemas.push(`index.html: entrar con #tg-estado no abre su tema (${JSON.stringify(te)})`);
await q.ir(B + "index.html", 1000);
// una sola grilla en la portada (2 de diciembre de 2026, revisión "bloque contra bloque", decisión del autor): Herramientas empieza sus
// columnas donde los datos destacados y va sin el rótulo, y desde el 28 de diciembre de 2026 el bloque de los temas va de punta a punta de esa grilla
const grilla = await q.eval(`(() => { const L = s => [...new Set([...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width).map(e => Math.round(e.getBoundingClientRect().left)))].filter(x => x >= 0).sort((a, b) => a - b);
  const d = L(".pb-dato").filter(x => x < innerWidth).slice(0, 4).join(","), h = L("#herramientas-grid .pb-herr").join(","), herr = [...document.querySelectorAll("#herramientas-grid .pb-herr")], mal = [];
  const borde = s => { const r = document.querySelector(s).getBoundingClientRect(); return Math.round(r.left) + " a " + Math.round(r.right); };
  if (borde(".pb-temas") !== borde("#herramientas-grid")) mal.push("Explorá de " + borde(".pb-temas") + " y Herramientas de " + borde("#herramientas-grid"));
  if (herr.length !== 8 || document.querySelectorAll("#art-grid-home .pb-historia").length !== 6) mal.push("no son ocho herramientas y seis historias");
  // Historias, desde el 31 de diciembre de 2026 (opción C, elegida por el autor): la más nueva en grande con su gráfico y cinco en una lista del mismo alto, cada
  // una con su gráfico chico y su dato en una frase, sin tema, y ninguna repetida
  const G = document.querySelector("#art-grid-home > .pb-historia--g:first-child"), H = [...document.querySelectorAll("#art-grid-home > .pb-lista > .pb-historia")];
  if (!G || !G.querySelector(".pb-graf path.lin, .pb-graf__tira i") || !G.querySelector("small").textContent.trim()) mal.push("Historias sin la nota grande con su gráfico");
  if (H.length !== 5 || H.some(a => !a.querySelector(".pb-mini svg > *") || !a.querySelector("small")?.textContent.trim() || /NaN|undefined/.test(a.innerHTML) || a.querySelector(".pb-etq")))
    mal.push("Historias sin sus cinco filas con gráfico y frase");
  if (new Set([...document.querySelectorAll("#art-grid-home .pb-historia")].map(a => a.getAttribute("href"))).size !== 6) mal.push("Historias con una nota repetida");
  if (G && Math.abs(G.getBoundingClientRect().height - document.querySelector(".pb-lista").getBoundingClientRect().height) > 2) mal.push("Historias con la nota grande y la lista de distinto alto");
  if (h !== d) mal.push("Herramientas en " + h + " y los datos destacados en " + d);
  // sin la lista de Provincias (3 de diciembre de 2026, pedido del autor: "ya está en el mapa, queda muy redundante"): a cada provincia se
  // llega desde el mapa y, con el teclado, desde el menú Provincias de la barra
  if (document.querySelector(".prov-home, .provincias-home, #provh-tit")) mal.push("la portada con la lista de Provincias");
  // tarjetas balanceadas (pedido del autor del 2 de diciembre de 2026): en cada bloque, las de una misma fila miden lo mismo (2 píxeles de margen)
  const fila = sel => { const g = {}; [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).filter(r => r.width && r.left >= 0 && r.right <= innerWidth)
    .forEach(r => { const t = Math.round(r.top + scrollY); (g[t] = g[t] || []).push(r.height); }); return Object.values(g).some(hs => Math.max(...hs) - Math.min(...hs) > 2); };
  for (const [n, sel] of [["Datos destacados", ".pb-dato"], ["Herramientas", "#herramientas-grid .pb-herr"]])
    if (fila(sel)) mal.push(n + " con tarjetas de distinto alto en una fila");
  if (herr.some(a => /^herramienta$/i.test(a.firstElementChild.nextElementSibling?.textContent.trim() || ""))) mal.push("Herramientas con el rótulo");
  // sin subtemas en Explorá (pedido del autor del 2 de diciembre de 2026): siguen en los menús y en el pie
  if (document.querySelector("#secciones .pb-item a, #secciones .pb-item + small")) mal.push("Explorá con subtemas");
  return mal.join(", "); })()`);
if (grilla) problemas.push(`index.html en 1280 píxeles: ${grilla}`);
// los textos del gráfico grande de Historias van en HTML sobre el dibujo: ni encimados ni afuera de la tarjeta, en la computadora y en el celular
const textosGraf = () => q.eval(`(() => { const c = document.querySelector(".pb-historia--g").getBoundingClientRect(), T = [...document.querySelectorAll(".pb-graf__ref, .pb-graf__nota, .pb-graf__anios span, .pb-graf--tira span:not(:has(span, i))")].map(e => [e.textContent, e.getBoundingClientRect()]);
  const mal = T.filter(([, r]) => r.left < c.left || r.right > c.right).map(([t]) => t + " afuera");
  T.forEach(([a, x], i) => T.slice(i + 1).forEach(([b, y]) => { if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) mal.push(a + " encima de " + b); }));
  return T.length < 3 ? "sin textos" : mal.join(", "); })()`);
for (const w of [1280, 390, 320]) {
  await q.tamano(w, 900);
  const g = await textosGraf();
  if (g) problemas.push(`index.html en ${w} píxeles: el gráfico grande de Historias, ${g}`);
}
await q.tamano(1280, 900);
// el texto de los cuatro bloques con 4,5 a 1 de contraste (3 a 1 desde 24 píxeles). Desde el 28 de diciembre de 2026 el fondo de los temas es un vidrio sobre
// un degradé: el color de atrás se lee en una captura sin el texto, en el peor punto de cada renglón, y no en los estilos
const contraste = async () => {
  const caja = JSON.parse(await q.eval(`JSON.stringify((() => { const s = document.createElement("style"); s.id = "sin-texto"; s.textContent = ".pb *{transition:none!important}body::after{display:none!important}"; document.head.append(s);
    const r = [], w = document.createTreeWalker(document.querySelector(".pb"), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const p = n.parentElement; if (!n.textContent.trim() || p.closest(".solo-lector, svg")) continue;
      const g = document.createRange(); g.selectNodeContents(n); const c = getComputedStyle(p); for (const b of g.getClientRects()) if (b.width > 1 && b.left >= 0 && b.right <= innerWidth) r.push([b.left, b.top + scrollY, b.width, b.height, c.color, parseFloat(c.fontSize), n.textContent.trim().slice(0, 30)]); }
    s.textContent += ".pb *{color:transparent!important}"; return {r, h: document.documentElement.scrollHeight, w: innerWidth}; })())`));
  const {data} = await q.send("Page.captureScreenshot", {format: "png", captureBeyondViewport: true, clip: {x: 0, y: 0, width: caja.w, height: caja.h, scale: 1}});
  return q.eval(`(async () => { const c = ${JSON.stringify(caja)}, im = new Image(); im.src = "data:image/png;base64,${data}"; await im.decode(); document.getElementById("sin-texto").remove();
    const l = document.createElement("canvas"); l.width = im.width; l.height = im.height; const x = l.getContext("2d", {willReadFrequently: true}); x.drawImage(im, 0, 0);
    const lum = v => v.slice(0, 3).map(a => { a /= 255; return a <= .03928 ? a / 12.92 : ((a + .055) / 1.055) ** 2.4; }).reduce((a, b, i) => a + b * [.2126, .7152, .0722][i], 0), mal = new Set();
    for (const [a, b, w, h, col, t, txt] of c.r) { const d = x.getImageData(a, b, Math.max(1, w), Math.max(1, h)).data, f = lum(col.match(/[\\d.]+/g).map(Number)); let peor = 99;
      for (let i = 0; i < d.length; i += 28) { const g = lum([d[i], d[i + 1], d[i + 2]]); peor = Math.min(peor, (Math.max(f, g) + .05) / (Math.min(f, g) + .05)); }
      if (peor < (t >= 24 ? 3 : 4.5)) mal.add(txt + " " + peor.toFixed(2)); }
    return c.r.length < 60 ? "se leyeron solo " + c.r.length + " textos" : [...mal].join(", "); })()`);
};
await q.eval("scrollTo(0, 0)");
for (const i of [0, 1, 2, 3, 4]) {
  await q.eval(`document.querySelectorAll('.pb-temas [role="tab"]')[${i}].click()`);
  const c = await contraste();
  if (c) problemas.push(`index.html: texto con poco contraste con el tema ${i + 1} abierto: ${c}`);
}
await q.eval("scrollTo(0, 0)");
// la bajada y la respuesta de cada artículo van en su tarjeta solo en la lista de Artículos, no en la portada (paso 4). Desde el 31 de diciembre de 2026 cada
// fila de Historias lleva una frase con su dato (opción C, elegida por el autor), más corta que la respuesta
if (await q.eval(`document.querySelectorAll("#art-grid-home .art-dek, #art-grid-home .art-resp").length`)) problemas.push("index.html: las tarjetas de artículos llevan bajada (va solo en Artículos)");
// sin ventana, Chrome no avisa que el campo recibió el foco si la pestaña no está al frente: se lo simula mientras se prueba el buscador
await q.send("Emulation.setFocusEmulationEnabled", {enabled: true});
// un solo buscador a la vista (1 de diciembre de 2026, decisión del autor): desde 1081 píxeles la lupa de la barra ya es un campo y el de la
// portada no se ve. Más angosto, la barra muestra solo la lupa y el de la portada sigue: se prueba en 1024
if (await q.eval(`getComputedStyle(document.querySelector(".busca-portada")).display !== "none"`))
  problemas.push("index.html en 1280 píxeles: se ven dos buscadores, el de la barra y el de la portada");
await q.tamano(1024, 900);
await q.ir(B + "index.html", 1000);
const anchoBusca = () => q.eval(`document.querySelector(".busca-portada").getBoundingClientRect().width`);
if ((await anchoBusca()) > 160) problemas.push(`index.html: el buscador de la portada no arranca compacto (${await anchoBusca()} píxeles)`);
await q.eval(`document.getElementById("busca-portada").focus()`);
await espera(350);
if ((await anchoBusca()) < 280) problemas.push(`index.html: el buscador de la portada no se abre con el foco (${await anchoBusca()} píxeles)`);
await q.send("Input.insertText", {text: "salta"});
await espera(300);
if (!(await q.eval(`document.querySelectorAll('#busca-portada-res a[href="provincia-salta"]').length`)))
  problemas.push("index.html: el buscador de la portada no encuentra Salta");
// con una lista larga, cada resultado que se ve dentro de la lista se puede tocar en su lugar (la portada recorta lo que sobresale y la
// lista quedaba cortada o tapada por lo que sigue en la parte azul)
await q.eval(`(() => { const c = document.getElementById("busca-portada"); c.value = ""; c.dispatchEvent(new Event("input")); })()`);
await q.send("Input.insertText", {text: "empleo"});
await espera(300);
const tapados = await q.eval(`(() => { const res = document.getElementById("busca-portada-res"), caja = res.getBoundingClientRect();
  return [...res.querySelectorAll("a")].filter(a => { const r = a.getBoundingClientRect(), y = r.top + r.height / 2;
    if (y <= caja.top || y >= Math.min(caja.bottom, innerHeight)) return false;
    const el = document.elementFromPoint(r.left + r.width / 2, y); return !el || !a.contains(el); }).length; })()`);
if (tapados) problemas.push(`index.html: ${tapados} resultados del buscador de la portada se ven pero no se pueden tocar`);
await tecla("Escape");
if ((await anchoBusca()) > 160 || await q.eval(`document.getElementById("busca-portada").value !== "" || !document.getElementById("busca-portada-res").hidden`))
  problemas.push("index.html: Escape no cierra el buscador de la portada");
await q.tamano(1280, 900);
await q.ir(B + "index.html", 1000);
// las Malvinas son un dibujo: el puntero pasa de largo, no hay enlace y Tierra del Fuego ya no llega hasta ellas (noviembre de 2026)
const malvinas = await q.eval(`(() => { const m = document.querySelector("#mapa .malvinas"), a = document.querySelector('#mapa .provs a[data-c="94"]');
  if (!m) return "no se dibujan"; const r = m.getBoundingClientRect(), t = a.getBoundingClientRect();
  if (!r.width) return "no se ven"; if (m.closest("a")) return "están dentro de un enlace"; if (m.getAttribute("aria-hidden") !== "true") return "sin aria-hidden";
  if (getComputedStyle(m).pointerEvents !== "none") return "reciben el puntero"; if (t.right > r.left) return "Tierra del Fuego llega hasta ellas";
  const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && e.closest("a") ? "el centro tiene un enlace" : ""; })()`);
if (malvinas) problemas.push(`index.html: Malvinas: ${malvinas}`);
// el costado del mapa, desde 1200 píxeles: el nombre y la descripción en letra legible y, al hacer clic en cada una de las 24, sus datos sin
// recuadro, sin tapar el sol y sin que los corte el borde de lo azul
for (const W of [1440, 1200]) {
  await q.tamano(W, 900);
  await q.ir(B + "index.html", 4000);
  const lado = await q.eval(`(() => { const l = document.getElementById("mapa-lado"), a = document.querySelector('#mapa .provs a[data-c="78"]');
    if (!l.offsetParent) return "no se ve"; if (document.getElementById("mapa-ayuda").offsetParent) return "sigue la línea de abajo";
    a.dispatchEvent(new PointerEvent("pointerenter")); const t = l.textContent, c = parseFloat(getComputedStyle(l.querySelector(".ml-txt")).fontSize);
    a.dispatchEvent(new PointerEvent("pointerleave")); return !t.includes("Santa Cruz") || !t.includes("Esperanza de vida") ? "no nombra la provincia: " + t : c < 15 ? "letra de " + c : ""; })()`);
  if (lado) problemas.push(`index.html en ${W} píxeles: costado del mapa: ${lado}`);
  const costado = await q.eval(`(() => { const malas = [], sol = document.getElementById("sol").getBoundingClientRect(), por = document.querySelector(".portada").getBoundingClientRect();
    document.querySelectorAll("#mapa .provs a").forEach(a => { a.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true}));
      const t = document.querySelector(".mapa-tarjeta"), r = t.getBoundingClientRect(), cs = getComputedStyle(t);
      if (r.top < sol.bottom && r.left < sol.right && r.right > sol.left) malas.push(a.dataset.c + " tapa el sol");
      if (r.bottom > por.bottom) malas.push(a.dataset.c + " se corta " + Math.round(r.bottom - por.bottom));
      if (cs.boxShadow !== "none" || parseFloat(cs.borderTopWidth) || cs.backgroundColor !== "rgba(0, 0, 0, 0)") malas.push(a.dataset.c + " con recuadro");
      if ([...t.querySelectorAll("small, .mt-lab, b")].some(s => getComputedStyle(s).color !== "rgb(255, 255, 255)")) malas.push(a.dataset.c + " con letra que no se lee sobre el azul"); });
    document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape"}));
    if (document.getElementById("mapa-lado").hidden) malas.push("Escape no vuelve a la descripción");
    return malas.slice(0, 6).join(", "); })()`);
  if (costado) problemas.push(`index.html en ${W} píxeles: datos de la provincia: ${costado}`);
}
// de 761 a 1199 píxeles la tarjeta va encima del mapa (1 de diciembre de 2026, revisión de la portada): en cada una de las 24 entra en lo azul,
// que la recorta, y "Ver perfil completo" se ve y se puede tocar. Antes, en una tableta, el botón quedaba afuera
for (const W of [1199, 1024, 800]) {
  await q.tamano(W, 900);
  await q.ir(B + "index.html", 4000);
  const encima = await q.eval(`(() => { const malas = [], por = document.querySelector(".portada").getBoundingClientRect();
    document.querySelectorAll("#mapa .provs a").forEach(a => { a.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true}));
      const t = document.querySelector(".mapa-tarjeta"), r = t.getBoundingClientRect(), b = t.querySelector(".boton").getBoundingClientRect();
      if (r.bottom > por.bottom) malas.push(a.dataset.c + " se corta " + Math.round(r.bottom - por.bottom));
      const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      if (b.bottom > por.bottom || !e || !e.closest(".mapa-tarjeta .boton")) malas.push(a.dataset.c + " sin su botón a la vista"); });
    document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape"}));
    return malas.slice(0, 6).join(", "); })()`);
  if (encima) problemas.push(`index.html en ${W} píxeles: tarjeta de la provincia: ${encima}`);
}
// los controles de las fichas anchas y de las herramientas, desde 1080 píxeles al costado del texto (24 de noviembre de 2026): en el mapa de
// Departamentos el buscador tapaba el selector de indicador, porque la grilla ponía los dos en la misma celda. Ningún control tapa a otro
for (const W of [1440, 1100]) {
  await q.tamano(W, 900);
  await q.ir(B + "departamentos.html", 2500);
  const pisa = await q.eval(`(() => { const cs = [...document.querySelectorAll(".ficha select, .ficha input[type=search]")].filter(e => e.offsetParent);
    const malos = []; cs.forEach((e, i) => cs.slice(i + 1).forEach(f => { const r = e.getBoundingClientRect(), s = f.getBoundingClientRect();
      if (r.left < s.right && s.left < r.right && r.top < s.bottom && s.top < r.bottom) malos.push((e.id || e.tagName) + " y " + (f.id || f.tagName)); }));
    const ind = document.getElementById("mp-ind"), r = ind && ind.getBoundingClientRect(), arriba = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (ind && arriba !== ind) malos.push("el selector de indicador no recibe el clic");
    return malos.join(", "); })()`);
  if (pisa) problemas.push(`departamentos.html en ${W} píxeles: controles que se tapan: ${pisa}`);
}
// en el celular, de a uno, con su cuenta: los doce redondeles no entran
await q.tamano(390, 844);
await q.ir(B + "index.html", 1000);
const cel0 = await carrusel();
if (cel0.foco !== 1 || cel0.cuenta !== "1 de 12" || await q.eval(`getComputedStyle(document.getElementById("dest-puntos")).display !== "none"`)) problemas.push(`index.html en 390 píxeles: el carrusel no arranca de a uno (${JSON.stringify(cel0)})`);
await q.eval(`document.querySelector(".dest-sig").click()`);
await espera(450);
const cel1 = await carrusel();
if (cel1.cuenta !== "2 de 12" || cel1.pos !== 1) problemas.push(`index.html en 390 píxeles: "Siguiente" no pasa al dato que sigue (${JSON.stringify(cel1)})`);
await q.tamano(1280, 900);
await q.send("Emulation.setFocusEmulationEnabled", {enabled: false});
q.errores.forEach(e => problemas.push(`portada: ${e}`));
await q.ir(B + "trabajo.html", 1000);
await q.eval(`document.getElementById("gb-temas").focus()`);
await tecla("Enter");
if (!(await q.eval(`!document.getElementById("gm-temas").hidden && document.getElementById("gm-temas").contains(document.activeElement)`)))
  problemas.push(`trabajo.html: Enter en "Temas" no abre su menú con el foco adentro (${await enFoco()})`);
await tecla("Escape");
if (!(await enFoco()).startsWith("gb-temas")) problemas.push(`trabajo.html: Escape no devuelve el foco a "Temas" (${await enFoco()})`);
// rediseño de la navegación (28 de noviembre de 2026): Ctrl K abre y cierra el buscador, el menú Provincias filtra las 24 jurisdicciones mientras se
// escribe y Enter abre la primera que queda, y Datos destacados está en Temas
await q.send("Input.dispatchKeyEvent", {type: "keyDown", key: "k", code: "KeyK", windowsVirtualKeyCode: 75, modifiers: 2});
await q.send("Input.dispatchKeyEvent", {type: "keyUp", key: "k", code: "KeyK", windowsVirtualKeyCode: 75, modifiers: 2});
await espera(200);
if (!(await q.eval(`!document.getElementById("buscador").hidden && document.activeElement.id === "busca"`))) problemas.push(`trabajo.html: Ctrl K no abre el buscador (${await enFoco()})`);
await tecla("Escape");
// el menú Provincias: las 24 en orden alfabético ("Menú B", 29 de diciembre de 2026). Desde el 1 de diciembre de 2026 la ficha es un buscador: al
// escribir "cha" quedan encendidas solo las que coinciden (Chaco), la tarjeta la nombra y su botón lleva a ella, y al borrar vuelve todo
await q.eval(`document.getElementById("gb-provincias").click()`);
await espera(250);
const buscaProv = await q.eval(`(() => { const i = document.querySelector("#gm-provincias .mx-filtro input"); if (!i || i.closest("[hidden]")) return "sin campo";
  i.value = "cha"; i.dispatchEvent(new Event("input")); const t = i.closest(".mx-tarj");
  const encendidas = [...document.querySelectorAll("#gm-provincias li:not(.mx-fuera) a[data-cod]")].map(a => a.dataset.cod).join(",");
  const r = encendidas + "|" + t.querySelector(".mx-tarj-t").textContent + "|" + t.querySelector(".mx-pill").getAttribute("href");
  i.value = ""; i.dispatchEvent(new Event("input"));
  return r + "|" + document.querySelectorAll("#gm-provincias li.mx-fuera").length + "|" + t.querySelector(".mx-pill").getAttribute("href"); })()`);
if (buscaProv !== "22|Chaco|provincia-chaco|0|provincia") problemas.push(`trabajo.html: el buscador del menú Provincias no encuentra Chaco o no vuelve atrás (${buscaProv})`);
// con "san", la flecha hacia abajo lleva a la primera que queda (San Juan), no a la segunda
const flechaProv = await q.eval(`(() => { const i = document.querySelector("#gm-provincias .mx-filtro input"); i.value = "san"; i.dispatchEvent(new Event("input")); i.focus();
  i.dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowDown", bubbles: true, cancelable: true})); const r = document.activeElement.textContent.trim();
  i.value = ""; i.dispatchEvent(new Event("input")); return r; })()`);
if (flechaProv !== "San Juan") problemas.push(`trabajo.html: en el buscador del menú Provincias la flecha hacia abajo no lleva a la primera que queda (${flechaProv})`);
if ((await q.eval(`document.querySelectorAll("#gm-provincias a[data-cod]").length`)) !== 24) problemas.push("trabajo.html: el menú Provincias no tiene las 24 jurisdicciones");
await tecla("Escape");
// "Menú B" (29 de diciembre de 2026): cada menú abre con su ficha inicial, con su dato escrito. Salud muestra su dato y Educación, que no tiene, la ficha
// genérica con su botón. Tab cambia la ficha con cada fila, y al cerrar y volver a abrir está otra vez la inicial. Se ve siempre una sola
// (espera a que termine el fundido de la ficha anterior: sin placa de video, Chrome tarda más de lo que dura)
const fichaMenu = async m => { let r; for (let i = 0; i < 60; i++) { r = await q.eval(`(() => { const f = [...document.querySelectorAll("#gm-${m} .mn-ficha")].filter(x => getComputedStyle(x).visibility === "visible");
  return f.length === 1 && f[0].classList.contains("es-actual") ? [f[0].id || (f[0].classList.contains("mn-ficha--molde") ? "molde" : "provincia"), f[0].getAttribute("href") || "", f[0].querySelector(".pb-dato__cifra, .mn-ficha__tit").textContent.trim(),
    f[0].querySelector(".mn-boton")?.textContent || ""].join("|") : f.length + " fichas a la vista"; })()`); if (!/a la vista$/.test(r)) break; await espera(100); } return r; };
const enFila = async (m, href) => { await q.eval(`document.querySelector('#gm-${m} .mn-item[href="${href}"]').focus()`); await espera(500); };
const abreMenu = async m => { await q.eval(`document.getElementById("gb-${m}").click()`); await espera(500); };
await abreMenu("temas");
const temas1 = await fichaMenu("temas");
if (!/^mn-f-inflacion\|economia#f-inflacion\|[^|]*\d[^|]*\|$/.test(temas1)) problemas.push(`trabajo.html: el menú Temas no abre con la ficha de los precios (${temas1})`);
await enFila("temas", "salud");
const temas2 = await fichaMenu("temas");
if (!/^mn-f-esperanza\|[\w-]+#f-esperanza\|[^|]*\d[^|]*\|$/.test(temas2)) problemas.push(`trabajo.html: Salud no muestra su dato en el menú Temas (${temas2})`);
await tecla("Tab"); await espera(500);
const temas3 = await fichaMenu("temas");
if (temas3 !== "molde|educacion|Educación|Ver el tema") problemas.push(`trabajo.html: con Tab, Educación no muestra la ficha genérica con "Ver el tema" (${temas3})`);
await tecla("Escape"); await abreMenu("temas");
if (await fichaMenu("temas") !== temas1) problemas.push(`trabajo.html: al volver a abrir, el menú Temas no muestra la ficha inicial (${await fichaMenu("temas")})`);
const filaPropia = await q.eval(`[...document.querySelectorAll('#gm-temas .mn-item[aria-current="true"]')].map(a => a.getAttribute("href")).join(",")`);
if (filaPropia !== "trabajo") problemas.push(`trabajo.html: el menú Temas no marca la fila de la página (${filaPropia})`);
await tecla("Escape");
// el último artículo es el primero de la lista de artículos, con su respuesta y su gráfico (MINI_ART en 03)
await abreMenu("historias");
const ultimoArt = await q.eval(`(() => { const f = document.getElementById("mn-f-ultimo"), g = f.querySelector(".mn-serie path.lin, .pb-rango__med");
  return [f.getAttribute("href"), document.querySelector("#gm-historias #mn-r-art + ul a").getAttribute("href"), g ? "gráfico" : "sin gráfico",
    f.querySelector(".mn-ficha__txt").textContent.trim() ? "respuesta" : "sin respuesta", f.matches(".es-actual") ? "a la vista" : "tapada"].join("|"); })()`);
if (!/^(a-[\w-]+)\|\1\|gráfico\|respuesta\|a la vista$/.test(ultimoArt)) problemas.push(`trabajo.html: la ficha de Historias no es el último artículo con su respuesta y su gráfico (${ultimoArt})`);
const sinRespuesta = await q.eval(`[...document.querySelectorAll("#gm-historias #mn-r-art + ul a:not([data-ficha])")].filter(a => !a.dataset.txt).map(a => a.getAttribute("href")).join(", ")`);
if (sinRespuesta) problemas.push(`trabajo.html: en el menú Historias hay artículos sin su respuesta (${sinRespuesta})`);
await tecla("Escape");
await abreMenu("herramientas");
const herr1 = await fichaMenu("herramientas"); await enFila("herramientas", "rutas"); const herr2 = await fichaMenu("herramientas");
if (!/^mn-f-democracia\|salud-democratica\|0,\d\d\|$/.test(herr1) || !/^mn-f-rutas\|rutas\|[\d,]+%\|$/.test(herr2)) problemas.push(`trabajo.html: el menú Herramientas no muestra Salud democrática al abrir o Rutas en su fila (${herr1}, ${herr2})`);
await tecla("Escape");
// Laboratorio, la quinta parte de la barra (2 de enero de 2027, pedido del autor): abre con la ficha de los problemas de cada provincia, con su foto, y una fila
// muestra su tema y lleva a sus problemas. Arriba y al pie, la página entera, un ejemplo terminado y el problema propio. Los ocho temas llegan a uno que existe
await abreMenu("laboratorio");
const lab1 = await fichaMenu("laboratorio"); await enFila("laboratorio", "laboratorio#la-casa"); const lab2 = await fichaMenu("laboratorio");
if (lab1 !== "mn-f-lugares|laboratorio#donde|Dos de cada provincia|Elegir provincia" || lab2 !== "molde|laboratorio#la-casa|La casa|Ver los problemas")
  problemas.push(`trabajo.html: el menú Laboratorio no abre con la ficha de las provincias o no muestra La casa en su fila (${lab1}, ${lab2})`);
const labMenu = JSON.parse(await q.eval(`(async () => { const m = document.getElementById("gm-laboratorio"), f = m.querySelector(".mn-ficha__foto"); await f.decode().catch(() => {});
  const pag = new DOMParser().parseFromString(await (await fetch("laboratorio")).text(), "text/html"), ancla = a => a.getAttribute("href").split("#")[1];
  return JSON.stringify({temas: m.querySelectorAll(".mn-item").length, sinLugar: [...m.querySelectorAll('a[href*="#"]:not(.mn-ficha--molde)')].map(ancla).filter(x => !pag.getElementById(x)),
    sinTexto: [...m.querySelectorAll(".mn-item")].filter(a => !/^\\d+ problemas?$/.test(a.dataset.etq) || !a.dataset.txt).map(ancla), foto: f.naturalWidth > 0,
    otros: [...m.querySelectorAll(".mn-acc a, .mn-pie a")].map(a => a.getAttribute("href")).join(" ")}); })()`));
if (labMenu.temas !== 8 || labMenu.sinLugar.length || labMenu.sinTexto.length || !labMenu.foto || labMenu.otros !== "laboratorio laboratorio?problema=ejemplo laboratorio?problema=propio")
  problemas.push(`trabajo.html: el menú Laboratorio no tiene sus ocho temas, su foto y sus tres enlaces, o alguno no llega (${JSON.stringify(labMenu)})`);
await tecla("Escape");
// con cinco partes y una provincia elegida, la barra entra en un renglón y el nombre de la provincia se lee entero (con cinco no quedaba lugar: la lupa pasa a
// decir solo "Buscar"). El más largo es el de Santiago del Estero, que la barra escribe "Sgo. del Estero"
for (const W of [1100, 1201, 1280, 1440]) {
  await q.tamano(W, 900); await q.ir(B + "trabajo.html?prov=86", 700);
  const barra = JSON.parse(await q.eval(`(() => { const c = document.querySelector(".prov-chip"), l = document.querySelector(".lupa-btn"), n = [...c.querySelectorAll("*")].find(x => !x.children.length && /del Estero/.test(x.textContent)) || c;
    return JSON.stringify({alto: document.querySelector(".barra").offsetHeight, corre: document.documentElement.scrollWidth - document.documentElement.clientWidth, nombre: n.textContent.trim(), corta: n.scrollWidth - n.clientWidth, ancho: n.clientWidth,
      partes: new Set([...document.querySelectorAll(".barra .grupo-btn")].map(b => Math.round(b.getBoundingClientRect().top))).size, lupa: l.innerText.trim(), sale: Math.round(l.getBoundingClientRect().right - document.documentElement.clientWidth)}); })()`));
  if (barra.alto > 80 || barra.corre > 0 || !/del Estero/.test(barra.nombre) || barra.corta > 1 || barra.ancho < 20 || barra.partes !== 1 || barra.sale > 0)
    problemas.push(`trabajo.html en ${W} píxeles con Santiago del Estero elegida: la barra no entra o corta el nombre (${JSON.stringify(barra)})`);
}
await q.eval(`localStorage.removeItem("prov")`);
await q.tamano(1280, 900);
await q.ir(B + "trabajo.html", 1000);
// El buscador de la lupa (Fase 2, paso 3): las flechas marcan una opción sin sacar el foco del campo y Enter la abre. Sin coincidencias,
// la primera opción lleva al catálogo con lo escrito y el aviso para lectores de pantalla lo dice
const lupa = async txt => {
  await q.ir(B + "trabajo.html", 1000);
  await q.eval(`document.getElementById("lupa-btn").click()`);
  await q.send("Input.insertText", {text: txt});
  await espera(300);
};
await lupa("empleo");
await tecla("ArrowDown");
await tecla("ArrowDown");
const marcada = await q.eval(`(() => { const c = document.getElementById("busca"), o = document.getElementById(c.getAttribute("aria-activedescendant") || "-");
  return o && document.activeElement === c && o.getAttribute("aria-selected") === "true" && o === document.querySelectorAll("#busca-res [role=option]")[1] ? o.getAttribute("href") : ""; })()`);
if (!marcada) problemas.push("trabajo.html: dos flechas abajo en el buscador no marcan la segunda opción con el foco en el campo");
else {
  await tecla("Enter");
  await espera(900);
  const destino = await q.eval("location.pathname + location.search + location.hash");
  if (!destino.endsWith(marcada.replace(/^\.\//, ""))) problemas.push(`trabajo.html: Enter en el buscador no abre la opción marcada (${marcada}, quedó en ${destino})`);
}
await lupa("zzqqxx");
const nada = await q.eval(`document.querySelector("#busca-res [role=option]")?.getAttribute("href") + " | " + document.getElementById("busca-estado")?.textContent`);
if (!nada.startsWith("catalogo?q=zzqqxx | Nada coincide")) problemas.push(`trabajo.html: sin coincidencias, el buscador no ofrece el catálogo con lo escrito (${nada})`);
// consultas con IA (docs/ia/CONSULTAS.md), solo si se armaron con "consulta_ia": true: sin coincidencias, la segunda opción lleva lo escrito
// a su página, que lo deja escrito sin enviarlo
const IA = existsSync(join(SITIO, "consulta-ia.html"));
if (IA) {
  const segunda = await q.eval(`document.querySelectorAll("#busca-res [role=option]")[1]?.getAttribute("href")`);
  if (segunda !== "consulta-ia?q=zzqqxx") problemas.push(`trabajo.html: sin coincidencias, el buscador no ofrece las consultas con IA (${segunda})`);
  const preg = "¿Cuántos habitantes tiene Salta?";
  await q.ir(B + "consulta-ia.html?q=" + encodeURIComponent(preg), 1000);
  const ia = JSON.parse(await q.eval(`JSON.stringify({v: document.getElementById("ia-pregunta")?.value, oculta: document.getElementById("ia-respuesta")?.hidden,
    etiqueta: !!document.getElementById("ia-pregunta")?.closest("label")?.textContent.trim().startsWith("Tu pregunta"), boton: !!document.getElementById("ia-enviar")})`));
  if (ia.v !== preg || ia.oculta !== true || !ia.etiqueta || !ia.boton) problemas.push(`consulta-ia.html: el formulario no está como se espera (${JSON.stringify(ia)})`);
}
// la respuesta rápida (26 de octubre de 2026): con una ficha, la primera opción es la cifra que ya calcula el sitio, con su fuente, y el aviso
// para lectores de pantalla la dice. Con una provincia, la de esa provincia y la del país. Nunca sobre suicidio
const rapida = async txt => {
  await lupa(txt);
  return JSON.parse(await q.eval(`JSON.stringify((() => { const o = document.querySelector("#busca-res [role=option]");
    return {resp: !!o?.classList.contains("busca-resp"), texto: (o?.textContent || "").replace(/\\s+/g, " "), href: o?.getAttribute("href") || "",
      aviso: document.getElementById("busca-estado").textContent}; })())`));
};
let rr = await rapida("petróleo");
if (!rr.resp || !/\d/.test(rr.texto) || !/Fuentes?:/.test(rr.texto) || !rr.href.endsWith("#f-petroleo") || !rr.aviso.startsWith("Respuesta rápida:"))
  problemas.push(`trabajo.html: "petróleo" no da la respuesta rápida de su ficha (${JSON.stringify(rr)})`);
rr = await rapida("¿Cuánto se gana en Neuquén?");
if (!rr.resp || !rr.texto.includes("Neuquén:") || !rr.texto.includes("País:") || !rr.href.endsWith("#f-salarios"))
  problemas.push(`trabajo.html: "¿Cuánto se gana en Neuquén?" no da el salario de Neuquén y el del país (${JSON.stringify(rr)})`);
for (const t of ["suicidio", "suicidios en Salta"]) {
  rr = await rapida(t);
  if (rr.resp) problemas.push(`trabajo.html: "${t}" da una respuesta rápida (${rr.texto})`);
}
// accesibilidad con el teclado (paso 6): Tab saca el foco de la lupa abierta y la cierra, la primera parada de Tab es "Saltar al
// contenido" y Enter lleva el foco al título, y el mapa de la portada tiene nombre
await tecla("Tab");
if (!(await q.eval(`document.getElementById("buscador").hidden`))) problemas.push(`trabajo.html: Tab no cierra la lupa (foco en ${await enFoco()})`);
await q.ir(B + "trabajo.html", 1000);
await tecla("Tab");
if (!(await q.eval(`document.activeElement.classList.contains("saltar")`))) problemas.push(`trabajo.html: la primera parada de Tab no es "Saltar al contenido" (${await enFoco()})`);
await tecla("Enter");
if (!(await q.eval(`document.activeElement.tagName === "H1"`))) problemas.push(`trabajo.html: "Saltar al contenido" no lleva el foco al título (${await enFoco()})`);
// "Seguí explorando" (1 de enero de 2027, pedido del autor): con el puntero encima o con el foco del teclado, la tarjeta toma el fondo y el ícono
// amarillos del menú, y las demás no. Hasta entonces otra regla de datina.css tapaba el cambio y ninguna se coloreaba. Va en un Chrome aparte, que
// dice que hay mouse: la máquina de GitHub no tiene
{
  const cm = await abrirChrome(9900 + Math.floor(Math.random() * 90), CON_MOUSE), m = await cm.pestana();
  await m.tamano(1280, 900); await m.ir(B + "trabajo.html", 1000);
  await m.send("Emulation.setFocusEmulationEnabled", {enabled: true});
  for (let i = 0; i < 2; i++) { await m.eval(`document.querySelector(".pasos").scrollIntoView({block: "center", behavior: "instant"})`); await espera(500); }
  const colores = async () => JSON.parse(await m.eval(`JSON.stringify([...document.querySelectorAll(".explora")].map(a => getComputedStyle(a).backgroundColor + "|" +
    getComputedStyle(a.querySelector(".iso") || a).getPropertyValue("--ic").trim()))`));
  const [ex, ey] = JSON.parse(await m.eval(`JSON.stringify((() => { const r = document.querySelector(".explora").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })())`));
  const antes = await colores(), sola = v => { const [f0, i0] = antes[0].split("|"), [f1, i1] = v[0].split("|"); return f0 !== f1 && i0 !== i1 && v.slice(1).join() === antes.slice(1).join(); };
  await m.send("Input.dispatchMouseEvent", {type: "mouseMoved", x: ex, y: ey}); await espera(500);
  const puntero = await colores();
  await m.send("Input.dispatchMouseEvent", {type: "mouseMoved", x: 1, y: 1}); await espera(500);
  await m.eval(`document.querySelector(".explora").focus({focusVisible: true})`); await espera(500);
  const teclado = await colores();
  for (const [con, v] of [["el puntero", puntero], ["el teclado", teclado]])
    if (!sola(v)) problemas.push(`trabajo.html: la tarjeta de "Seguí explorando" no se colorea sola con ${con} (${antes[0]} y ${v[0]}, con mouse: ${await m.eval(`matchMedia("(hover:hover) and (pointer:fine)").matches`)})`);
  await cm.cerrar();
}
// en la 404, que se ve en cualquier dirección y tiene <base>, el salto se queda en la página, con JavaScript y sin él (29 de diciembre de 2026: sin
// JavaScript llevaba a la portada). Un clic de verdad en el enlace enfocado, en los dos idiomas
for (const js of [true, false]) for (const [u, h1] of [["a/b/no-existe", "Esta página no existe"], ["en/a/b/no-existe", "This page does not exist"]]) {
  await q.send("Emulation.setScriptExecutionDisabled", {value: !js});
  await q.ir(B + u, 1000);
  await tecla("Tab"); await espera(200);
  const {root} = await q.send("DOM.getDocument"), {nodeId} = await q.send("DOM.querySelector", {nodeId: root.nodeId, selector: ".saltar"});
  const [x1, y1, x2, , , y3] = (await q.send("DOM.getBoxModel", {nodeId})).model.content;
  for (const type of ["mousePressed", "mouseReleased"]) await q.send("Input.dispatchMouseEvent", {type, x: (x1 + x2) / 2, y: (y1 + y3) / 2, button: "left", clickCount: 1});
  await espera(1200);
  await q.send("Emulation.setScriptExecutionDisabled", {value: false});
  const r = await q.eval(`document.querySelector("h1")?.textContent.replace(/\\s+/g, " ").trim()`), foco = await q.eval(`document.activeElement.tagName === "H1" || document.activeElement.id === "contenido" || location.hash === "#contenido"`);
  if (r !== h1 || !foco) problemas.push(`/${u} ${js ? "con" : "sin"} JavaScript: "Saltar al contenido" lleva a otro lado (${await q.eval("location.pathname + location.hash")}, «${r}»)`);
}
await q.ir(B + "index.html", 1000);
if (!(await q.eval(`(document.getElementById("mapa").getAttribute("aria-label") || "").includes("Provincias") && document.getElementById("mapa").getAttribute("aria-hidden") !== "true"`)))
  problemas.push("index.html: el mapa no dice que la lista de Provincias es su camino con el teclado");
q.errores.forEach(e => problemas.push(`buscador: ${e}`));
await q.tamano(390, 844);
await q.ir(B + "trabajo.html", 1000);
await q.eval(`document.getElementById("menu-btn").focus()`);
await tecla("Enter");
// desde el rediseño de la navegación (28 de noviembre de 2026) lo primero del panel es el buscador, y después las partes de la barra: cinco desde el
// 2 de enero de 2027, con Laboratorio (pedido del autor)
if (!(await enFoco()).endsWith("|Buscar datos, temas, provincia")) problemas.push(`trabajo.html en 390 píxeles: "Menú" no abre con el foco en el buscador (${await enFoco()})`);
if (!(await q.eval(`[...document.querySelectorAll("#menu-panel details.menu-parte > summary")].map(s => s.textContent.trim()).join(",") === "Temas,Provincias,Historias,Herramientas,Laboratorio"`)))
  problemas.push("trabajo.html en 390 píxeles: \"Menú\" no tiene Temas, Provincias, Historias, Herramientas y Laboratorio");
// una parte abierta por vez, y el buscador del panel abre la lupa
const unaSola = await q.eval(`(() => { const d = [...document.querySelectorAll("#menu-panel details.menu-parte")]; d[0].open = true; d[1].open = true;
  return new Promise(r => setTimeout(() => r(d.filter(x => x.open).length), 100)); })()`);
if (unaSola !== 1) problemas.push(`trabajo.html en 390 píxeles: \"Menú\" deja abiertas ${unaSola} partes a la vez`);
await q.eval(`document.querySelector("[data-abre-lupa]").click()`);
await espera(250);
if (!(await q.eval(`!document.getElementById("buscador").hidden && document.getElementById("menu-panel").hidden !== false && document.activeElement.id === "busca"`)))
  problemas.push(`trabajo.html en 390 píxeles: el buscador del menú no abre la lupa (${await enFoco()})`);
// pulido (paso 7): el texto de ayuda de la lupa y el del buscador de la portada entran enteros en su campo en 360 y 768 píxeles (los
// anchos donde antes se cortaban), y la descripción debajo de cada pregunta va alineada a la izquierda (los textos de la ficha siguen
// justificados). Se mide poniendo el texto en el campo: medirlo aparte no cuenta el lugar que el campo de búsqueda reserva a la derecha
const DESBORDA = id => `(() => { const i = document.getElementById("${id}"), v = i.value; i.value = i.placeholder; const d = i.scrollWidth - i.clientWidth; i.value = v; return d; })()`;
for (const W of [360, 768]) {
  await q.tamano(W, 844);
  await q.ir(B + "trabajo.html", 1000);
  await q.eval(`document.getElementById("lupa-btn").click()`);
  await espera(300);
  const lupaD = await q.eval(DESBORDA("busca"));
  if (lupaD > 0) problemas.push(`trabajo.html en ${W} píxeles: el texto de ayuda de la lupa se corta (${lupaD} píxeles de más)`);
  await q.ir(B + "index.html", 1000);
  await q.send("Emulation.setFocusEmulationEnabled", {enabled: true});
  await q.eval(`document.getElementById("busca-portada").focus()`);
  await espera(350);
  const portadaD = await q.eval(DESBORDA("busca-portada"));
  await q.send("Emulation.setFocusEmulationEnabled", {enabled: false});
  if (portadaD > 0) problemas.push(`index.html en ${W} píxeles: el texto de ayuda del buscador se corta (${portadaD} píxeles de más)`);
}
await q.ir(B + "trabajo.html", 1000);
if (await q.eval(`[...document.querySelectorAll(".ficha-sub")].some(s => getComputedStyle(s).textAlign !== "left") || ![...document.querySelectorAll(".ficha .lead")].some(s => getComputedStyle(s).textAlign === "justify")`))
  problemas.push("trabajo.html: la descripción debajo de la pregunta no va a la izquierda, o los textos de la ficha dejaron de estar justificados");
q.errores.forEach(e => problemas.push(`menús con el teclado: ${e}`));
await q.tamano(1280, 900);
// Elecciones por mesa (4 de noviembre de 2026): el recorrido de todo el país a una mesa tocando las filas, la historia del circuito, la búsqueda por número, la
// dirección que guarda el lugar, lo que pasa si el lugar no existe en otra elección, una elección sin mesas, el aviso de lo que le falta al provisorio y 320 píxeles.
// Pide lugares y cifras fijas (La Matanza, sección 61, circuito 627, mesa 258, Formosa 80,8%): son resultados de elecciones pasadas y no cambian. Solo cambian si se
// vuelve a correr scripts/elecciones_mesas.py con otras reglas
{
  const antes = q.errores.length;
  const ms = async (u, extra = 1400) => { if (u !== null) await q.ir(B + "mesas.html" + u, extra); else await espera(extra);
    const r = await q.eval(`JSON.stringify({tit: document.getElementById("ms-titulo")?.textContent || "", txt: document.getElementById("ms-resultado").innerText, sec: document.getElementById("ms-sec").disabled,
      cir: document.getElementById("ms-cir").disabled, mesa: document.getElementById("ms-mesa").disabled, filas: document.querySelectorAll(".ms-ir").length, hist: !!document.getElementById("ms-hist-tit"),
      bajar: document.getElementById("ms-bajar").getAttribute("href"), foco: document.activeElement?.id || "", dir: location.search, ancho: document.documentElement.scrollWidth - document.documentElement.clientWidth})`);
    const m = await q.eval(MALOS);
    if (m.length) problemas.push(`mesas.html${u}: valores sin calcular: ${m.join(" | ")}`);
    return JSON.parse(r);
  };
  const toca = sel => q.eval(`document.querySelector(${JSON.stringify(sel)}).click()`);
  let r = await ms("");
  if (r.tit !== "Todo el país" || !r.sec || r.filas !== 24 || !/Milei - Villarruel/.test(r.txt)) problemas.push(`mesas.html: la vista inicial no es la presidencial más reciente con las 24 jurisdicciones (${r.tit}, ${r.filas} filas)`);
  await toca('.ms-ir[data-p="06"]'); r = await ms(null);
  if (!r.tit.startsWith("Buenos Aires") || r.sec || !r.cir || r.filas < 100 || r.foco !== "ms-titulo" || !r.bajar.endsWith("/06.csv")) problemas.push(`mesas.html: tocar Buenos Aires no lleva a sus secciones (${r.tit}, ${r.filas} filas, foco ${r.foco}, ${r.bajar})`);
  await toca(".ms-ir[data-s]"); r = await ms(null);
  if (r.cir || !r.mesa || !r.filas || !r.hist) problemas.push(`mesas.html: una sección sin sus circuitos o su historia (${r.tit}, ${r.filas} filas)`);
  await toca(".ms-ir[data-c]"); r = await ms(null);
  if (!r.tit.startsWith("Circuito") || r.mesa || !r.filas || !r.hist) problemas.push(`mesas.html: un circuito sin sus mesas o su historia (${r.tit}, ${r.filas} filas)`);
  await toca(".ms-ir[data-m]"); r = await ms(null);
  if (!r.tit.startsWith("Mesa") || r.filas || !/Votos de cada lista|% de positivos/.test(r.txt)) problemas.push(`mesas.html: una mesa sin su resultado (${r.tit})`);
  // la búsqueda por número
  r = await ms("?e=2023-general-presidente&p=06");
  await q.eval(`(() => { const i = document.getElementById("ms-num"); i.value = "258"; document.getElementById("ms-num-ir").click(); })()`); r = await ms(null);
  if (!r.tit.startsWith("Mesa 258,") || !/m=258/.test(r.dir)) problemas.push(`mesas.html: buscar la mesa 258 no la abre (${r.tit}, ${r.dir})`);
  await q.eval(`(() => { const i = document.getElementById("ms-num"); i.value = "99999999"; document.getElementById("ms-num-ir").click(); })()`); await espera(400);
  if (!/No hay una mesa/.test(await q.eval(`document.getElementById("ms-num-res").textContent`))) problemas.push("mesas.html: buscar una mesa que no existe no lo dice");
  // el mismo lugar en otra elección
  r = await ms("?e=2011-general-presidente&p=06&s=61&c=627&m=99999999");
  if (!/no existe en ese circuito/.test(r.txt) || !r.tit.startsWith("Circuito 627")) problemas.push(`mesas.html: una mesa que no existe en esa elección no sube al circuito con su aviso (${r.tit})`);
  r = await ms("?e=2025-general-senadores&p=14");
  if (!/no eligió senadores/.test(r.txt) || r.tit !== "Todo el país") problemas.push(`mesas.html: una jurisdicción que no votó senadores no sube al país con su aviso (${r.tit})`);
  // una elección sin mesas
  r = await ms("?e=2005-general-senadores&p=06");
  if (!r.sec || r.filas || !/no hay datos que se puedan publicar/.test(r.txt) || !r.bajar.endsWith("2005-general-senadores/pais.csv")) problemas.push(`mesas.html: los senadores de 2005 no se quedan en la jurisdicción con su aviso (${r.tit}, ${r.bajar})`);
  r = await ms("?e=1983-general-presidente");
  if (!/Alfonsín - Martínez/.test(r.txt) || !/51,8%/.test(r.txt)) problemas.push("mesas.html: 1983 no suma las listas de cada provincia por fórmula");
  // el definitivo arriba y lo que le falta al provisorio debajo (5 de noviembre de 2026: el país y la jurisdicción, con el escrutinio definitivo)
  r = await ms("?e=2015-general-presidente&p=34");
  if (!/Escrutinio definitivo\./.test(r.txt) || !/Las mesas reúnen 80,8% de los votos positivos del definitivo de Formosa/.test(r.txt.replace(/\s+/g, " "))) problemas.push("mesas.html: Formosa 2015 sin el definitivo arriba o sin lo que le falta al provisorio en sus secciones");
  r = await ms("?e=2023-general-presidente&p=34&s=1");
  if (!/Escrutinio provisorio\./.test(r.txt) || /Escrutinio definitivo\./.test(r.txt)) problemas.push("mesas.html: una sección de Formosa 2023 no dice que es el provisorio");
  // el exterior y las cárceles: en la segunda vuelta de 2023, aparte y sin sumar al país, y el padrón país por país
  r = await ms("?e=2023-segunda-presidente", 2000);
  const ext = JSON.parse(await q.eval(`JSON.stringify({opciones: document.getElementById("ms-ext-pais")?.options.length || 0, apagado: document.getElementById("ms-ext-pais")?.disabled, res: document.getElementById("ms-ext-res")?.innerText || ""})`));
  // los títulos llevan un espacio duro antes de la última palabra (sinViuda): se comparan con los espacios iguales
  const txtExt = r.txt.replace(/\s+/g, " ");
  if (!/Escrutinio definitivo\./.test(txtExt) || !/Argentinos que viven en el exterior/.test(txtExt) || !/Personas privadas de libertad/.test(txtExt) || !/no está sumado/.test(txtExt) || !r.bajar.endsWith("definitivo.csv"))
    problemas.push(`mesas.html: la segunda vuelta de 2023 sin el definitivo, sin el exterior y las cárceles aparte o sin su descarga (${r.bajar})`);
  if (ext.opciones < 50 || ext.apagado || !/pueden votar/.test(ext.res)) problemas.push(`mesas.html: el desplegable del exterior no carga el padrón (${ext.opciones} países)`);
  await q.eval(`(() => { const s = document.getElementById("ms-ext-pais"); s.value = "Uruguay"; s.dispatchEvent(new Event("change", {bubbles: true})); })()`); await espera(300);
  if (!/En Uruguay pueden votar/.test(await q.eval(`document.getElementById("ms-ext-res").innerText`)) || !/pais=Uruguay/.test(await q.eval("location.search"))) problemas.push("mesas.html: elegir un país del exterior no lo muestra ni lo guarda en la dirección");
  r = await ms("?e=2019-general-diputados");
  if (!/no publica aparte el voto en el exterior/.test(r.txt.replace(/\s+/g, " ")) || /pueden votar en cada país/.test(r.txt.replace(/\s+/g, " "))) problemas.push("mesas.html: una elección sin el exterior aparte no lo explica, o muestra un padrón de otro año");
  // el mapa (5 de noviembre de 2026): el país por circuito, entrar a una provincia y elegir un circuito tocándolos, los tres modos, la elección anterior, los botones para acercar,
  // la jurisdicción que en esa elección llega solo a la sección y una elección sin mapa
  const mapa = async () => JSON.parse(await q.eval(`JSON.stringify((() => { const cs = [...document.querySelectorAll("#ms-lienzo .ms-c")];
    return {visible: !document.getElementById("ms-mapa").hidden, caminos: cs.length, pintados: cs.filter(c => c.getAttribute("fill") && c.getAttribute("fill") !== "#EEF1F4").length, tit: document.getElementById("ms-mapa-tit").textContent.replace(/\\u00a0/g, " "),
      frase: document.getElementById("ms-mapa-frase").textContent, nota: document.getElementById("ms-mapa-nota").textContent, ley: document.getElementById("ms-ley").innerText, nombre: document.querySelector("#ms-lienzo svg")?.getAttribute("aria-label") || "",
      sel: !!document.querySelector("#ms-lienzo .ms-sel")?.getAttribute("d"), zoom: document.querySelector("#ms-lienzo svg > g")?.getAttribute("transform") || "", falla: !document.getElementById("ms-mapa-falla").hidden, dir: location.search}; })())`));
  // un lugar con mesas propias: no el gris ni el rayado de lo que no tiene mesas, ni el fondo del IGN
  const tocaLugar = (p, s) => q.eval(`(() => { const c = [...document.querySelectorAll("#ms-lienzo .ms-cs .ms-c")].find(x => x.__data__.properties.p === ${JSON.stringify(p)} && (${JSON.stringify(s)} === "" || x.__data__.properties.s === ${JSON.stringify(s)}) && x.getAttribute("fill") !== "#EEF1F4" && !x.getAttribute("fill").startsWith("url("));
    c.dispatchEvent(new MouseEvent("click", {bubbles: true})); })()`);
  await ms("?e=2023-segunda-presidente", 2800);
  let m = await mapa();
  if (!m.visible || m.falla || m.caminos < 5000 || m.pintados < 4800) problemas.push(`mesas.html: el mapa del país no pinta los circuitos (${m.caminos} polígonos, ${m.pintados} pintados)`);
  if (!/Milei - Villarruel/.test(m.ley) || !/Massa - Rossi/.test(m.ley) || !/Sin mesas propias/.test(m.ley) || !/fue la más votada en/.test(m.frase) || !m.nombre.includes("Mapa de todo el país")) problemas.push(`mesas.html: el mapa del país sin su leyenda, su frase o su nombre (${m.frase})`);
  await tocaLugar("06", ""); r = await ms(null, 2800); m = await mapa();
  if (!r.tit.startsWith("Buenos Aires") || m.caminos < 1000 || m.caminos > 1400 || !/p=06/.test(m.dir)) problemas.push(`mesas.html: tocar el mapa del país no entra a la provincia (${r.tit}, ${m.caminos} polígonos)`);
  await tocaLugar("06", "61"); r = await ms(null, 2200); m = await mapa();
  if (!r.tit.startsWith("Circuito") || !/La Matanza/.test(r.tit) || !m.sel || !/s=61/.test(m.dir) || !/scale/.test(m.zoom)) problemas.push(`mesas.html: tocar un circuito no lo elige, no lo marca o no se acerca a su sección (${r.tit}, ${m.dir}, ${m.zoom})`);
  await toca('[data-ver="part"]'); await espera(500); m = await mapa();
  if (!/cuánta gente votó/i.test(m.tit) || !/Menos de 60%/.test(m.ley) || !/ver=part/.test(m.dir) || !m.pintados) problemas.push(`mesas.html: el mapa de participación (${m.tit}, ${m.dir})`);
  await toca('[data-ver="fuerza"]'); await espera(500); m = await mapa();
  if (!/sacó más votos/.test(m.tit) || !/f=/.test(m.dir) || !/reunió/.test(m.frase) || await q.eval(`document.getElementById("ms-mapa-f").hidden`)) problemas.push(`mesas.html: el mapa de cada fuerza (${m.tit}, ${m.frase})`);
  await toca('[data-ver="gana"]'); await espera(300);
  await ms("?e=2023-segunda-presidente&p=02", 2000);
  const antesZoom = (await mapa()).zoom;
  await toca('[data-z="mas"]'); await espera(500); m = await mapa();
  if (m.zoom === antesZoom || !/scale\(2/.test(m.zoom)) problemas.push(`mesas.html: el botón para acercar el mapa no acerca (${m.zoom})`);
  await toca("#ms-el-ant"); r = await ms(null, 2000);
  if (!/e=2023-general-presidente/.test(r.dir)) problemas.push(`mesas.html: "Elección anterior" no lleva a la anterior (${r.dir})`);
  await ms("?e=2015-general-presidente&p=58", 2000); m = await mapa();
  if (!/en cada sección/.test(m.tit) || !/llega hasta la sección/.test(m.nota) || !m.pintados) problemas.push(`mesas.html: Neuquén 2015 no pinta por sección ni avisa (${m.tit}, ${m.nota})`);
  // ninguna provincia gris (pedido del autor del 5 de noviembre de 2026): en Catamarca lo que no tiene mesas propias va rayado con su sección, y Formosa, que la Cámara
  // dibuja solo en los pueblos, se ve entera con el fondo del IGN. Santa Fe llega al departamento con la cartografía del IGN y sus secciones tienen su nombre oficial
  const grises = () => q.eval(`[...document.querySelectorAll("#ms-lienzo .ms-c")].filter(x => x.getAttribute("fill") === "#EEF1F4").length`);
  const rayados = () => q.eval(`[...document.querySelectorAll("#ms-lienzo .ms-c")].filter(x => (x.getAttribute("fill") || "").startsWith("url(")).length`);
  for (const p of ["10", "34", "46", "94"]) {
    await ms(`?e=2025-general-diputados&p=${p}`, 2000); m = await mapa();
    const g = await grises(), ra = await rayados();
    if (g || !ra || !/Sin mesas propias/.test(m.ley)) problemas.push(`mesas.html: en 2025 la jurisdicción ${p} tiene ${g} lugares grises o ninguno rayado (${ra})`);
  }
  r = await ms("?e=2025-general-diputados&p=82", 2000); m = await mapa();
  if (!/llega hasta el departamento/.test(m.nota) || !/Garay/.test(r.txt) || !/Iriondo/.test(r.txt) || /Villa Constitución/.test(r.txt) || await grises()) problemas.push(`mesas.html: Santa Fe 2025 sin su mapa por departamento o sin los nombres oficiales de sus secciones (${m.nota})`);
  r = await ms("?e=2011-general-diputados&p=82&s=1", 1600);
  if (!r.tit.startsWith("La Capital") || !r.hist) problemas.push(`mesas.html: la sección 1 de Santa Fe en 2011 no es La Capital (${r.tit})`);
  // de 1983 a 2009, por departamento (257arg): el mapa del país, tocar uno lo elige, el mismo lugar entre elecciones y CABA y San Luis, que no llegan al departamento
  r = await ms("?e=1983-general-presidente", 2200); m = await mapa();
  if (!/en cada departamento/.test(m.tit) || m.pintados < 450 || !/Raúl Alfonsín/.test(m.ley) || !/base de Ernesto Calvo/.test(m.nota) || !/51,8%/.test(r.txt)) problemas.push(`mesas.html: 1983 sin su mapa por departamento o sin el total oficial (${m.tit}, ${m.pintados} pintados)`);
  await tocaLugar("06", ""); r = await ms(null, 2200); m = await mapa();
  if (!r.tit.startsWith("Buenos Aires") || r.sec || !r.cir || r.filas < 100 || !/Cómo votó cada departamento/.test(r.txt) || !/no son el escrutinio definitivo/.test(r.txt)) problemas.push(`mesas.html: Buenos Aires 1983 sin sus departamentos (${r.tit}, ${r.filas} filas)`);
  await tocaLugar("06", ""); r = await ms(null, 1800); m = await mapa();
  if (!/,\s+Buenos\s+Aires$/.test(r.tit) || !m.sel || !/s=06/.test(m.dir) || r.filas) problemas.push(`mesas.html: tocar un departamento no lo elige ni lo marca (${r.tit}, ${m.dir})`);
  r = await ms("?e=2011-general-presidente&p=06&s=61", 1500);
  await q.eval(`(() => { const s = document.getElementById("ms-eleccion"); s.value = "2007-general-presidente"; s.dispatchEvent(new Event("change", {bubbles: true})); })()`); r = await ms(null, 2200);
  if (!r.tit.startsWith("La Matanza")) problemas.push(`mesas.html: pasar de 2011 a 2007 pierde La Matanza, que tiene otro código en cada nivel (${r.tit})`);
  r = await ms("?e=1995-general-presidente&p=02", 2000); m = await mapa();
  if (r.filas !== 28 || !/Cómo votó cada circunscripción/.test(r.txt) || !/CABA se pinta entera/.test(m.nota) || !m.pintados) problemas.push(`mesas.html: CABA 1995 sin sus 28 circunscripciones (${r.filas} filas, ${m.nota})`);
  r = await ms("?e=1997-general-diputados&p=74", 2000); m = await mapa();
  if (!r.sec || r.filas || !/no hay resultados por departamento/.test(m.nota) || !r.bajar.endsWith("pais.csv")) problemas.push(`mesas.html: San Luis 1997 no se pinta entera con su aviso (${m.nota})`);
  r = await ms("?e=2007-general-senadores", 2000); m = await mapa();
  if (!/en cada jurisdicción/.test(m.tit) || m.pintados !== 8 || !/No eligió senadores/.test(m.ley) || !/no hay datos que se puedan publicar/.test(r.txt)) problemas.push(`mesas.html: los senadores de 2007 sin su mapa por jurisdicción (${m.tit}, ${m.pintados} pintados)`);
  // de 1912 a 1973 (257arg, sin total oficial): el país, CABA por sección hasta 1965 y entera en 1973, una provincia entera, 1951 por circunscripción, lo que reúne y una elección con pocas jurisdicciones
  r = await ms("?e=1946-general-presidente", 2200); m = await mapa();
  if (!/en cada departamento/.test(m.tit) || m.pintados < 300 || !/Juan Domingo Perón/.test(m.ley) || !/Darío Cantón/.test(m.nota) || !/Juan Domingo Perón|Laborista/.test(r.txt)) problemas.push(`mesas.html: 1946 sin su mapa o sin su fuente (${m.tit}, ${m.pintados} pintados, ${m.nota})`);
  r = await ms("?e=1946-general-presidente&p=02", 2200); m = await mapa();
  if (r.filas !== 20 || m.pintados !== 20 || !/Cómo votó cada circunscripción/.test(r.txt)) problemas.push(`mesas.html: CABA 1946 sin sus 20 secciones (${r.filas} filas, ${m.pintados} pintadas)`);
  r = await ms("?e=1973-general-presidente&p=02", 2200); m = await mapa();
  // son 28 circunscripciones, y Lupu y Stokes no trae la 21
  if (r.filas !== 27 || !/CABA se pinta entera/.test(m.nota)) problemas.push(`mesas.html: CABA en marzo de 1973 no se pinta entera con sus 27 circunscripciones con datos (${r.filas} filas, ${m.nota})`);
  r = await ms("?e=1958-general-presidente&p=18", 2000); m = await mapa();
  if (!r.sec || !/no hay resultados por departamento/.test(m.nota)) problemas.push(`mesas.html: Corrientes 1958 no se pinta entera con su aviso (${m.nota})`);
  r = await ms("?e=1951-general-diputados", 2200); m = await mapa();
  if (!/en cada circunscripción/.test(m.tit) || m.pintados < 100 || !/primera elección nacional con voto de las mujeres/.test(m.nota)) problemas.push(`mesas.html: 1951 sin su mapa por circunscripción (${m.tit}, ${m.pintados} pintadas)`);
  r = await ms("?e=1937-general-presidente", 2000); m = await mapa();
  if (!/Hay datos de 4 jurisdicciones, que reúnen 36,9%/.test(m.nota) || !/no votaba/.test(m.ley)) problemas.push(`mesas.html: 1937 no dice cuánto reúne (${m.nota})`);
  r = await ms("?e=1973-septiembre-presidente", 2000);
  if (!/Perón/.test(r.txt) || (await q.eval(`document.getElementById("ms-eleccion").selectedOptions[0].textContent`)) !== "1973, septiembre") problemas.push("mesas.html: septiembre de 1973 no se distingue de marzo");
  // el gobernador por circuito (pedido del autor del 8 de noviembre de 2026): con mesas, el mapa de la jurisdicción baja al circuito con los polígonos
  // de la nacional del mismo año, y tocar uno elige su departamento y su circuito en la tabla. Sin mesas (Santa Fe), sigue por departamento
  r = await ms("?e=2015-general-gobernador&p=90", 2200); m = await mapa();
  const subMapa = () => q.eval(`document.getElementById("ms-mapa-sub").textContent`);
  if (!/en cada circuito/.test(m.tit) || !/escrutinio definitivo mesa por mesa/.test(await subMapa()) || m.pintados < 200 || !/Frente para la Victoria/.test(m.ley))
    problemas.push(`mesas.html: Tucumán 2015 sin el gobernador por circuito (${m.tit}, ${m.pintados} pintados)`);
  await tocaLugar("90", "4"); r = await ms(null, 1800); m = await mapa();
  if (!r.tit.startsWith("Circuito") || !/Monteros/.test(r.tit) || !/s=90070/.test(m.dir) || !/c=/.test(m.dir) || !m.sel) problemas.push(`mesas.html: tocar un circuito del gobernador no lo elige en la tabla (${r.tit}, ${m.dir})`);
  r = await ms("?e=2015-general-gobernador&p=06", 2400); m = await mapa();
  if (!/en cada circuito/.test(m.tit) || !/escrutinio provisorio mesa por mesa/.test(await subMapa()) || m.pintados < 900) problemas.push(`mesas.html: Buenos Aires 2015 sin el gobernador por circuito del provisorio (${m.tit}, ${m.pintados} pintados)`);
  r = await ms("?e=2015-general-gobernador&p=82", 2000); m = await mapa();
  if (!/en cada departamento/.test(m.tit) || m.pintados < 19) problemas.push(`mesas.html: Santa Fe 2015, sin mesas, no sigue por departamento (${m.tit}, ${m.pintados} pintados)`);
  // sin escrutinio oficial en línea (decisión del autor del 9 de noviembre de 2026): la fuente real, el aviso y el recuento que dice la fuente
  r = await ms("?e=1988-general-gobernador&p=10", 1800);
  if (/Escrutinio definitivo/.test(r.txt) || !/No hay un escrutinio oficial publicado en línea\. Fuente: Leandro Nicolás Carrera/.test(r.txt.replace(/\s+/g, " ")))
    problemas.push("mesas.html: Catamarca 1988 dice que es el escrutinio definitivo o no nombra su fuente real");
  r = await ms("?e=2011-general-gobernador&p=46", 1800);
  if (!/Escrutinio provisorio\./.test(r.txt) || !/No hay un escrutinio oficial publicado en línea/.test(r.txt)) problemas.push("mesas.html: La Rioja 2011 no dice que es el escrutinio provisorio");
  r = await ms("?e=2015-general-gobernador", 1800);
  if (!/De La Rioja y San Juan no hay un escrutinio oficial publicado en línea/.test(r.txt.replace(/\s+/g, " "))) problemas.push("mesas.html: el país en 2015 no avisa qué jurisdicciones no tienen escrutinio oficial");
  // antes de 1983 (decisión del autor del 9 de noviembre de 2026): una elección con su fuente, un territorio nacional que no elegía gobernador y la Capital
  r = await ms("?e=1958-general-gobernador&p=06", 1800);
  if (!/Unión Cívica Radical Intransigente/.test(r.txt) || !/Archivo General de la Nación/.test(r.txt)) problemas.push("mesas.html: Buenos Aires 1958 sin su ganador o sin su fuente");
  r = await ms("?e=1946-general-gobernador&p=22", 1800);
  if (!/Chaco: territorio nacional: no elegía gobernador\. Se muestra todo el país/.test(r.txt.replace(/\s+/g, " "))) problemas.push("mesas.html: Chaco en 1946 no dice que era territorio nacional");
  // en el celular no se corre de costado, tampoco con las tablas de abajo a la vista
  await q.tamano(320, 700);
  for (const u of ["?e=2023-general-diputados&p=06&s=61", "?e=2023-general-presidente&p=06&s=61&c=627", "?e=2009-general-diputados&p=06", "?e=2025-general-diputados&ver=fuerza"]) {
    r = await ms(u, 1200);
    if (r.ancho > 0) problemas.push(`mesas.html${u} en 320 píxeles: se corre de costado (${r.ancho} píxeles)`);
  }
  await q.tamano(1280, 900);
  q.errores.slice(antes).forEach(e => problemas.push(`Elecciones por mesa: ${e}`));
}
// Rutas comerciales (23 de noviembre de 2026, rediseño del 24 de noviembre): la vista inicial (las cuatro tarjetas de cifras, diez destinos, diez productos,
// los corredores, la frase y el mapa de MapLibre con los nombres de los destinos), apagar una vía, apagarlas todas y restablecer, un rubro y un producto,
// las banderas, los emojis y la pausa, Importaciones y Servicios, la ficha de un destino y Escape, el año más viejo, Reproducir, el zoom, el globo, las capas y, en 390 píxeles, el mapa en la primera pantalla y el panel
// de filtros. No pide cifras fijas: cambian con cada año del INDEC
{
  const antes = q.errores.length;
  const RT = `JSON.stringify({kpis: document.querySelectorAll("#rt-kpis .rt-kpi").length, dest: document.querySelectorAll("#rt-destinos button").length,
    prods: document.querySelectorAll("#rt-productos button").length, corr: document.querySelectorAll("#rt-corredores button").length,
    frase: document.getElementById("rt-frase").textContent, canvas: !!document.querySelector("#rt-lienzo canvas"), etiq: document.querySelectorAll(".rt-etiq").length,
    sinMapa: !document.getElementById("rt-sin-mapa").hidden, vacio: !document.getElementById("rt-vacio").hidden, ficha: !document.getElementById("rt-ficha").hidden,
    fichaTit: document.getElementById("rt-ficha-tit")?.textContent || "", vias: [...document.querySelectorAll(".rt-via")].map(b => b.getAttribute("aria-pressed") + b.querySelector("b").textContent),
    kpi0: document.querySelector("#rt-kpis .rt-k-tit")?.textContent || "", kpiSub: document.querySelector("#rt-kpis .rt-k-sub")?.textContent || "", zoom: +(document.getElementById("rt").dataset.zoom || 0),
    ocupado: document.getElementById("rt").hasAttribute("aria-busy"), ancho: document.documentElement.scrollWidth - document.documentElement.clientWidth})`;
  // datina.js une con espacios que no se cortan algunas palabras cortas: la prueba los lee como espacios
  const rt = async () => JSON.parse((await q.eval(RT)).replace(/\\u00a0|\u00a0/g, " "));
  await q.ir(B + "rutas", 3500);
  let r = await rt();
  if (r.kpis !== 4 || r.dest !== 10 || r.prods !== 10 || r.corr < 5 || !/exportó .* dólares/.test(r.frase) || r.ocupado) problemas.push(`rutas.html: la vista inicial sin sus tarjetas o su frase (${r.kpis} cifras, ${r.dest} destinos, ${r.prods} productos, ${r.corr} corredores)`);
  if (!r.canvas || r.sinMapa || r.etiq < 5) problemas.push(`rutas.html: el mapa de MapLibre no se dibujó (${r.canvas ? "con" : "sin"} lienzo, ${r.etiq} nombres de destinos${r.sinMapa ? ", con el aviso de sin mapa" : ""})`);
  if (r.vias.length !== 3 || !r.vias.every(v => /^true\d+,\d%$/.test(v))) problemas.push(`rutas.html: las tres vías no arrancan prendidas con su porcentaje (${r.vias.join(" | ")})`);
  // las banderas de los diez destinos cargadas, un emoji por producto y el botón que pausa los barcos, camiones y aviones (25 de noviembre de 2026)
  const adornos = async () => JSON.parse(await q.eval(`JSON.stringify({flags: [...document.querySelectorAll("#rt-destinos img.rt-flag")].filter(i => i.complete && i.naturalWidth).length,
    sinBandera: document.querySelectorAll("#rt-destinos .rt-flag-sin").length, emojis: [...document.querySelectorAll("#rt-productos .rt-emoji")].filter(e => e.textContent && e.getAttribute("aria-hidden")).length,
    mover: document.querySelector('[data-z="mover"]').getAttribute("aria-label")})`));
  let ad = await adornos();
  if (ad.flags + ad.sinBandera !== 10 || ad.sinBandera > 2 || ad.emojis !== 10) problemas.push(`rutas.html: faltan banderas o emojis (${ad.flags} banderas, ${ad.sinBandera} destinos sin bandera y ${ad.emojis} emojis)`);
  await q.eval(`document.querySelector('[data-z="mover"]').click()`); await espera(300);
  const pausado = (await adornos()).mover;
  await q.eval(`document.querySelector('[data-z="mover"]').click()`); await espera(300);
  if (ad.mover !== "Pausar el movimiento" || pausado !== "Poner en movimiento" || (await adornos()).mover !== ad.mover) problemas.push(`rutas.html: el botón no pausa el movimiento del mapa (${ad.mover}, ${pausado})`);
  // apagar la vía aérea: las cifras y la frase dicen que es solo por mar y por tierra
  await q.eval(`document.querySelector('.rt-via[data-via="avión"]').click()`); await espera(500);
  r = await rt();
  if (!r.vias[2].startsWith("false") || !/solo por mar y por tierra/.test(r.frase) || !/solo/.test(r.kpi0)) problemas.push(`rutas.html: apagar el avión no cambia las cifras ni la frase (${r.kpi0}, ${r.frase.slice(0, 60)})`);
  // las tres apagadas: el aviso y Restablecer
  await q.eval(`document.querySelectorAll('.rt-via[aria-pressed="true"]').forEach(b => b.click())`); await espera(500);
  r = await rt();
  if (!r.vacio) problemas.push("rutas.html: con las tres vías apagadas no aparece el aviso con Restablecer");
  await q.eval(`document.querySelector("#rt-vacio [data-restablecer]").click()`); await espera(600);
  r = await rt();
  if (r.vacio || !r.vias.every(v => v.startsWith("true"))) problemas.push("rutas.html: Restablecer no vuelve a prender las tres vías");
  // un rubro y un producto
  await q.eval(`document.querySelector('.rt-rubros [data-r="ce"]').click()`); await espera(500);
  r = await rt();
  if (!/en combustibles y energía/.test(r.frase)) problemas.push(`rutas.html: Energía no cambia la frase (${r.frase.slice(0, 80)})`);
  const prod = await q.eval(`(() => { const i = document.getElementById("rt-prod"), o = document.querySelector("#rt-prods option"); i.value = o.value; i.dispatchEvent(new Event("change")); return o.value; })()`);
  await espera(500);
  r = await rt();
  if (!r.frase.toLowerCase().includes(prod.toLowerCase()) || await q.eval(`document.getElementById("rt-prod-elegido").hidden`)) problemas.push(`rutas.html: buscar un producto (${prod}) no lo elige`);
  await q.eval(`document.querySelector('.rt-rubros [data-r=""]').click()`); await espera(500);
  // la ficha de un destino y Escape
  const pais = await q.eval(`(() => { const b = document.querySelector("#rt-destinos button"); b.click(); return b.querySelector(".rt-b-n").textContent.trim(); })()`);
  await espera(800);
  r = await rt();
  if (!r.ficha || r.fichaTit !== pais) problemas.push(`rutas.html: elegir ${pais} en los destinos no abre su ficha (${r.fichaTit})`);
  await tecla("Escape"); await espera(300);
  if ((await rt()).ficha) problemas.push("rutas.html: Escape no cierra la ficha");
  // el año más viejo y Reproducir
  r = JSON.parse(await q.eval(`(() => { const a = document.getElementById("rt-anio"); a.value = a.min; a.dispatchEvent(new Event("input")); return JSON.stringify({min: a.min}); })()`));
  const r2 = await rt();
  if (!r2.frase.startsWith("En " + r.min) || !/Primer año de la serie/.test(r2.kpiSub)) problemas.push(`rutas.html: elegir ${r.min} no cambia la frase o las cifras (${r2.frase.slice(0, 30)}, ${r2.kpiSub})`);
  await q.eval(`document.getElementById("rt-play").click()`); await espera(1500);
  const juega = await q.eval(`JSON.stringify([document.getElementById("rt-play").getAttribute("aria-pressed"), document.getElementById("rt-anio").value])`);
  await q.eval(`document.getElementById("rt-play").click()`);
  if (!/^\["true","\d{4}"\]$/.test(juega) || JSON.parse(juega)[1] === r.min) problemas.push(`rutas.html: Reproducir no avanza los años (${juega})`);
  // el zoom, Centrar, el globo y las capas
  const z0 = (await rt()).zoom;
  await q.eval(`document.querySelector('.rt-ctrl [data-z="mas"]').click()`); await espera(700);
  const z1 = (await rt()).zoom;
  await q.eval(`document.querySelector('.rt-ctrl [data-z="todo"]').click()`); await espera(700);
  const z2 = (await rt()).zoom;
  if (!(z1 > z2 + 0.5)) problemas.push(`rutas.html: los botones de zoom no acercan o Centrar no vuelve (${z0}, ${z1}, ${z2})`);
  await q.eval(`document.querySelector('.rt-ctrl [data-z="globo"]').click()`); await espera(500);
  if (await q.eval(`document.querySelector('.rt-ctrl [data-z="globo"]').getAttribute("aria-pressed")`) !== "true") problemas.push("rutas.html: el botón Globo no cambia la vista");
  await q.eval(`document.querySelector('.rt-ctrl [data-z="globo"]').click()`);
  await q.eval(`(() => { const c = document.querySelector('[data-capa="etiquetas"]'); c.checked = false; c.dispatchEvent(new Event("change", {bubbles: true})); })()`); await espera(400);
  if ((await rt()).etiq) problemas.push("rutas.html: apagar la capa de nombres no los saca del mapa");
  await q.eval(`document.getElementById("rt-ver-tabla").click()`); await espera(300);
  r = JSON.parse(await q.eval(`JSON.stringify({abierta: !document.getElementById("rt-tabla-caja").hidden, filas: document.querySelectorAll("#rt-tabla tbody tr").length})`));
  if (!r.abierta || r.filas < 30) problemas.push(`rutas.html: "Ver tabla" no abre la tabla de destinos (${r.filas} filas)`);
  // dónde se cosecha (26 de noviembre de 2026): con los cereales, la tarjeta con su frase, la leyenda y diez departamentos, el mapa de departamentos
  // ("Ver en el mapa" aparece cuando llegó) y la ficha de un departamento. Con otro producto la tarjeta no está
  const COS = `JSON.stringify({card: !document.getElementById("rt-cosecha").hidden, frase: document.getElementById("rt-cos-frase").textContent,
    deps: document.querySelectorAll("#rt-cos-lista button[data-dep]").length, ley: document.querySelectorAll("#rt-cos-ley i").length, ver: !document.getElementById("rt-cos-ver").hidden,
    ficha: !document.getElementById("rt-ficha").hidden, fichaTit: document.getElementById("rt-ficha-tit")?.textContent || ""})`;
  const elegirRt = n => q.eval(`(() => { const i = document.getElementById("rt-prod"); i.value = ${JSON.stringify(n)}; i.dispatchEvent(new Event("change")); return true; })()`);
  await q.eval(`(() => { const a = document.getElementById("rt-anio"); a.value = a.max; a.dispatchEvent(new Event("input")); return true; })()`);
  await elegirRt("Cereales"); await espera(3000);
  r = JSON.parse(await q.eval(COS));
  if (!r.card || r.deps !== 10 || r.ley !== 5 || !/^En la campaña \d{4}\/\d{2} se cosecharon .* toneladas de cereales en \d+ departamentos\. .*La mitad se cosechó en \d+ departamentos/.test(r.frase) || !r.ver)
    problemas.push(`rutas.html: con los cereales falta la cosecha por departamento (${r.card ? "con" : "sin"} tarjeta, ${r.deps} departamentos, ${r.ley} tramos, ${r.ver ? "con" : "sin"} mapa: ${r.frase.slice(0, 80)})`);
  if (!/Por provincia, .* reunió el \d+,\d% de la cosecha del país/.test(r.frase)) problemas.push(`rutas.html: la frase de la cosecha no dice cuánto reúne cada provincia (${r.frase.slice(0, 160)})`);
  await q.eval(`document.getElementById("rt-cos-ver-tabla").click()`); await espera(300);
  const tablaCos = JSON.parse(await q.eval(`JSON.stringify({abierta: !document.getElementById("rt-cos-tabla-caja").hidden, filas: document.querySelectorAll("#rt-cos-tabla tbody tr").length})`));
  if (!tablaCos.abierta || tablaCos.filas < 200) problemas.push(`rutas.html: "Ver tabla" de la cosecha no abre la tabla de todos los departamentos (${tablaCos.filas} filas)`);
  const depRt = await q.eval(`(() => { const b = document.querySelector("#rt-cos-lista button[data-dep]"); if (!b) return ""; b.click(); return b.querySelector(".rt-b-n").textContent.replace(/ \\(.*$/, ""); })()`);
  await espera(800);
  r = JSON.parse(await q.eval(COS));
  if (!r.ficha || r.fichaTit !== depRt) problemas.push(`rutas.html: elegir ${depRt} en la cosecha no abre su ficha (${r.fichaTit})`);
  await elegirRt("Petróleo crudo"); await espera(600);
  r = JSON.parse(await q.eval(COS));
  if (r.card || r.ficha) problemas.push("rutas.html: con el petróleo sigue la tarjeta de la cosecha o la ficha del departamento");
  // Importaciones y Servicios (26 de noviembre de 2026): el conmutador cambia las cifras, los textos, la dirección y lo que dice "Límites de estos datos".
  // Lo importado tiene caminos por mar y por tierra (sin avión) y los servicios no tienen caminos, vías ni corredores. La dirección con ?flujo= lo abre
  await q.ir(B + "rutas", 3500);
  const fl = async () => JSON.parse(await q.eval(`JSON.stringify({url: location.search, flujo: document.getElementById("rt").dataset.flujo,
    vias: [...document.querySelectorAll(".rt-via")].filter(b => !b.hidden).length, viasCaja: !document.querySelector(".rt-vias").hidden,
    corr: !document.getElementById("rt-corr-tit").closest("section").hidden, nota: [...document.querySelectorAll(".rt-limites ul")].filter(u => !u.hidden).map(u => u.dataset.flujo).join(),
    pie: [...document.querySelectorAll(".rt-pie")].filter(u => !u.hidden).map(u => u.querySelector("a").getAttribute("href")).join()})`));
  await q.eval(`document.querySelector('[data-flujo-btn="imp"]').click()`); await espera(2500);
  r = await rt(); let f = await fl();
  if (f.flujo !== "imp" || f.url !== "?flujo=imp" || !/importó .* dólares/.test(r.frase) || !/^Importado/.test(r.kpi0) || r.dest !== 10 || f.vias !== 2 || !f.viasCaja || !f.corr
    || f.nota !== "imp" || f.pie !== "datos/rutas_importaciones.csv" || r.etiq < 5) problemas.push(`rutas.html: Importaciones no cambia la vista (${JSON.stringify(f)}, ${r.kpi0}, ${r.dest} orígenes, ${r.etiq} nombres)`);
  await q.eval(`document.querySelector('[data-flujo-btn="ser"]').click()`); await espera(2500);
  r = await rt(); f = await fl();
  if (f.flujo !== "ser" || f.url !== "?flujo=ser" || !/vendió en servicios/.test(r.frase) || r.dest !== 10 || r.prods < 5 || f.viasCaja || f.corr || f.nota !== "ser"
    || f.pie !== "datos/rutas_servicios.csv") problemas.push(`rutas.html: Servicios no cambia la vista (${JSON.stringify(f)}, ${r.dest} compradores, ${r.prods} servicios)`);
  await q.eval(`document.querySelectorAll("#rt-destinos button")[0].click()`); await espera(800);
  if (!(await rt()).ficha) problemas.push("rutas.html: en Servicios, elegir un país no abre su ficha");
  await q.ir(B + "rutas?flujo=imp", 3500);
  r = await rt(); f = await fl();
  if (f.flujo !== "imp" || !/importó/.test(r.frase)) problemas.push(`rutas.html: la dirección con ?flujo=imp no abre las importaciones (${f.flujo})`);
  await q.eval(`document.querySelector('[data-flujo-btn="exp"]').click()`); await espera(1500);
  f = await fl();
  if (f.flujo !== "exp" || f.url !== "" || f.vias !== 3 || f.nota !== "exp") problemas.push(`rutas.html: volver a Exportaciones no deja la vista de antes (${JSON.stringify(f)})`);
  // con movimiento reducido el mapa arranca quieto
  await q.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: "reduce"}]});
  await q.ir(B + "rutas", 3500);
  ad = await adornos();
  if (ad.mover !== "Poner en movimiento") problemas.push(`rutas.html: con movimiento reducido el mapa no arranca quieto (${ad.mover})`);
  await q.send("Emulation.setEmulatedMedia", {features: []});
  // el celular: el mapa en la primera pantalla y el panel de filtros
  await q.tamano(390, 844); await q.ir(B + "rutas", 3000);
  r = JSON.parse(await q.eval(`(() => { const m = document.getElementById("rt-mapa-caja").getBoundingClientRect(), b = document.querySelector(".rt-mapa-card").getBoundingClientRect();
    return JSON.stringify({alto: m.height, bajo: m.top - b.top, ancho: document.documentElement.scrollWidth - document.documentElement.clientWidth}); })()`));
  if (r.ancho > 0 || r.alto < 0.6 * 844 || r.bajo > 200) problemas.push(`rutas.html en 390 píxeles: el mapa no queda en la primera pantalla o se corre de costado (alto ${Math.round(r.alto)}, ${Math.round(r.bajo)} píxeles de filtros arriba, ${r.ancho} de costado)`);
  await q.eval(`document.getElementById("rt-filtros-btn").click()`); await espera(300);
  const abierto = await q.eval(`getComputedStyle(document.getElementById("rt-panel")).display !== "none"`);
  await tecla("Escape"); await espera(300);
  const cerrado = await q.eval(`getComputedStyle(document.getElementById("rt-panel")).display === "none"`);
  if (!abierto || !cerrado) problemas.push("rutas.html en 390 píxeles: Filtros no abre el panel o Escape no lo cierra");
  await q.tamano(1280, 900);
  q.errores.slice(antes).forEach(e => problemas.push(`Rutas comerciales: ${e}`));
}
// Migración interna (25 de noviembre de 2026, docs/roadmap/MUDANZAS.md): las tres vistas, las medidas, el informe de una jurisdicción desde la lista y
// Escape, la dirección con lo elegido, las jurisdicciones que no se puede decir si ganan o pierden, las tablas, las Malvinas sin mouse y 390 píxeles
{
  const antes = q.errores.length, P = "migracion-interna.html";
  const MU = `JSON.stringify({vista: document.getElementById("mu").dataset.vista, kpis: document.querySelectorAll("#mu-kpis .rt-kpi").length, lado: document.querySelectorAll("#mu-lado-lista button").length,
    tit: document.getElementById("mu-lado-tit").textContent, prim: document.querySelector("#mu-lado-lista button")?.innerText || "", frase: document.getElementById("mu-frase").innerText,
    ficha: !document.getElementById("mu-ficha").hidden, fichaTit: document.getElementById("mu-ficha-tit")?.textContent || "", lineas: document.querySelectorAll(".mu-c-caminos .linea").length,
    provs: document.querySelectorAll(".mu-c-provincias path").length, deps: document.querySelectorAll(".mu-c-departamentos path").length, duda: document.querySelectorAll("#mu-tabla tbody td.duda").length,
    filas: document.querySelectorAll("#mu-tabla tbody tr").length, celdas: document.querySelectorAll("#mu-matriz td:not(.yo)").length, tramos: document.querySelectorAll("#mu-tramos tbody tr").length,
    islas: [...document.querySelectorAll(".mu-c-islas path")].map(x => getComputedStyle(x).pointerEvents).join(), dir: location.search, ocupado: document.getElementById("mu").getAttribute("aria-busy"),
    puntos: document.querySelectorAll("#mu-lienzo svg animate, .mu-c-puntos").length, ancho: document.documentElement.scrollWidth - document.documentElement.clientWidth})`;
  const mu = async () => JSON.parse((await q.eval(MU)).replace(/\\u00a0|\u00a0/g, " "));
  const tocar = async s => { await q.eval(`document.querySelector(${JSON.stringify(s)}).click()`); await espera(450); };
  await q.ir(B + "migracion-interna", 2500);
  let r = await mu();
  if (r.vista !== "mudanzas" || r.kpis !== 4 || r.lado !== 24 || r.ocupado !== "false" || !/personas se mudaron de una provincia a otra/.test(r.frase)) problemas.push(`${P}: la vista inicial sin sus cifras, su lista o su texto (${JSON.stringify(r).slice(0, 160)})`);
  if (r.provs !== 24 || r.lineas !== 30 || r.puntos) problemas.push(`${P}: el mapa no dibuja las 24 jurisdicciones y los 30 caminos, sin nada que se mueva (${r.provs}, ${r.lineas}, ${r.puntos})`);
  if (r.islas !== "none") problemas.push(`${P}: las Malvinas responden al mouse (${r.islas})`);
  // siete jurisdicciones cambian de signo: tres celdas en gris cada una (el saldo, la tasa y el saldo repartido)
  if (r.filas !== 24 || r.celdas !== 24 * 23 || r.duda !== 21 || !/no se puede saber si el saldo migratorio es positivo o negativo/.test(r.frase)) problemas.push(`${P}: las tablas o las jurisdicciones dudosas no son las esperadas (${r.filas} filas, ${r.celdas} celdas, ${r.duda} en gris)`);
  await tocar('[data-m="llegan"]'); r = await mu();
  if (r.tit !== "Inmigrantes interprovinciales por jurisdicción de destino" || !/^Buenos Aires/.test(r.prim)) problemas.push(`${P}: Llegan no ordena por las llegadas (${r.tit}, ${r.prim})`);
  await tocar('[data-m="saldo"]'); await tocar('#mu-lado-lista [data-p="90"]'); r = await mu();
  if (!r.ficha || r.fichaTit !== "Tucumán" || r.dir !== "?provincia=90" || !/cambia de signo/.test(r.frase)) problemas.push(`${P}: elegir Tucumán en la lista no abre su informe (${r.fichaTit}, ${r.dir})`);
  await tecla("Escape"); await espera(300); r = await mu();
  if (r.ficha || r.dir) problemas.push(`${P}: Escape no cierra el informe (${r.dir})`);
  // un flujo de la lista (lo mismo que tocar su línea): su ficha con los dos sentidos y quién ganó gente, y la dirección
  await tocar("#mu-corr [data-par]"); r = await mu();
  if (!r.ficha || !/ y /.test(r.fichaTit) || r.lineas !== 2 || !/^\?flujo=\d\d-\d\d$/.test(r.dir) || !/personas más de las que salieron hacia/.test(r.frase))
    problemas.push(`${P}: elegir un flujo no muestra sus dos sentidos (${r.fichaTit}, ${r.lineas} líneas, ${r.dir})`);
  await tecla("Escape"); await espera(300);
  // con el teclado: Enter en la lista elige, y el foco queda en el mismo botón
  await q.eval(`document.querySelector('#mu-lado-lista [data-p="58"]').focus()`); await tecla("Enter"); await espera(450); r = await mu();
  if (r.fichaTit !== "Neuquén" || await q.eval(`document.activeElement.dataset.p || ""`) !== "58") problemas.push(`${P}: con Enter en la lista no se elige o se pierde el foco (${r.fichaTit})`);
  await tecla("Escape"); await espera(300);
  await tocar('[data-k="cambio"]');
  if (await q.eval(`document.querySelector('#mu-tabla [aria-sort="descending"] button').dataset.k`) !== "cambio") problemas.push(`${P}: tocar una columna no ordena la tabla`);
  await tocar('[data-vista="poblacion"]'); r = await mu();
  if (r.deps !== 527 || r.tramos !== 7 || !/^Entre los censos de/.test(r.frase)) problemas.push(`${P}: Población sin sus departamentos o su tabla (${r.deps}, ${r.tramos})`);
  // con una provincia, la lista lleva todos sus departamentos: es lo que recorre el teclado
  await q.eval(`(() => { const s = document.getElementById("mu-prov"); s.value = "14"; s.dispatchEvent(new Event("change")); })()`); await espera(700); r = await mu();
  if (r.lado !== 26 || r.fichaTit !== "Córdoba") problemas.push(`${P}: Córdoba en Población no lista sus 26 departamentos (${r.lado}, ${r.fichaTit})`);
  await tocar("#mu-lado-lista button"); r = await mu();
  if (!r.ficha || r.fichaTit === "Córdoba") problemas.push(`${P}: elegir un departamento en la lista no abre su ficha (${r.fichaTit})`);
  await tocar('[data-vista="viviendas"]');
  await q.eval(`(() => { for (const [i, v] of [["mu-prov", ""], ["mu-motivo", "uso_temporal"]]) { const s = document.getElementById(i); s.value = v; s.dispatchEvent(new Event("change")); } })()`); await espera(700); r = await mu();
  if (!/Monte Hermoso/.test(r.prim)) problemas.push(`${P}: el motivo de las viviendas no cambia la lista (${r.prim})`);
  await q.tamano(390, 844); await q.ir(B + "migracion-interna?vista=viviendas&provincia=06", 2500); r = await mu();
  if (r.ancho > 0 || r.vista !== "viviendas" || r.lado !== 135) problemas.push(`${P} en 390 píxeles: se corre de costado o no abre lo que dice la dirección (${r.ancho}, ${r.vista}, ${r.lado})`);
  await q.tamano(1280, 900);
  q.errores.slice(antes).forEach(e => problemas.push(`Migración interna: ${e}`));
}
// Salud democrática (28 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md): las dos vistas, las dos preguntas, cada encuesta en su línea de un solo gráfico (desde el 29 de noviembre de 2026), la cifra en el cuadro junto al punto, los trabajos académicos al fondo, las
// zonas de cada encuesta con su mapa, un punto con el teclado, "Ver tabla", la dirección con lo elegido, las flechas en V-Dem y 390 píxeles
{
  const antes = q.errores.length, P = "salud-democratica.html";
  const SD = `JSON.stringify({vista: document.getElementById("sd").dataset.vista, kpis: document.querySelectorAll("#sd-kpis .rt-kpi").length,
    paneles: document.querySelectorAll("#sd-graf .sd-serie").length, puntos: document.querySelectorAll("#sd-graf .sd-punto").length, fuentes: document.querySelectorAll("#sd-fuentes button").length,
    zonas: document.querySelectorAll("#sd-zonas li").length, mapa: document.querySelectorAll("#sd-mapa path.sd-zona").length, sub: document.getElementById("sd-lado-sub").textContent,
    frase: document.getElementById("sd-frase").innerText, nota: document.getElementById("sd-nota-punto").textContent, regiones: document.querySelectorAll("#sd-reg tbody tr").length,
    banda: document.querySelectorAll("#sd-graf .sd-banda").length, tabla: !document.getElementById("sd-tabla-caja").hidden, filas: document.querySelectorAll("#sd-tabla tbody tr").length,
    notas: document.querySelectorAll("#sd-notas .sd-nota").length, tip: (() => { const t = document.querySelector("#sd-graf .sd-tip"), g = document.getElementById("sd-graf"); if (!t || t.hidden) return ""; const a = t.getBoundingClientRect(), b = g.getBoundingClientRect(); return a.left >= b.left - 1 && a.right <= b.right + 1 ? t.textContent : "fuera"; })(),
    alFondo: !!(document.getElementById("sd-ver-tabla").compareDocumentPosition(document.getElementById("sd-notas")) & Node.DOCUMENT_POSITION_FOLLOWING) && !document.getElementById("sd-notas").closest(".sd").querySelector(".sd-notas-card ~ .sd-reg-card"), ast: document.querySelectorAll("#sd-graf .sd-ast").length, dir: location.search,
    ocupado: document.getElementById("sd").getAttribute("aria-busy"), ancho: document.documentElement.scrollWidth - document.documentElement.clientWidth})`;
  const sd = async () => JSON.parse((await q.eval(SD)).replace(/\\u00a0| /g, " "));
  const tocar = async s => { await q.eval(`document.querySelector(${JSON.stringify(s)}).click()`); await espera(450); };
  const elegir = async v => { await q.eval(`(() => { const s = document.getElementById("sd-ind"); s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event("change")); })()`); await espera(600); };
  await q.ir(B + "salud-democratica", 2500);
  let r = await sd();
  if (r.vista !== "encuestas" || r.kpis !== 4 || r.paneles !== 2 || r.puntos < 30 || r.ocupado !== "false" || !/eligió la democracia como preferible/.test(r.frase) || r.notas !== 3)
    problemas.push(`${P}: la vista inicial sin sus tarjetas, sus dos paneles, su texto o sus notas (${JSON.stringify(r).slice(0, 200)})`);
  if (r.zonas !== 4 || r.mapa !== 5 || r.fuentes !== 2 || r.regiones !== 7 || !r.ast) problemas.push(`${P}: las zonas, el mapa con el AMBA ampliado, las regiones o las aclaraciones no están (${r.zonas}, ${r.mapa}, ${r.fuentes}, ${r.regiones}, ${r.ast})`);
  await elegir("satisfaccion_democracia"); r = await sd();
  if (r.paneles !== 3 || r.fuentes !== 3 || r.dir !== "?pregunta=satisfaccion_democracia") problemas.push(`${P}: la satisfacción no trae los tres paneles y las tres encuestas (${r.paneles}, ${r.fuentes}, ${r.dir})`);
  await tocar('#sd-fuentes [data-f="Pew"]'); r = await sd();
  if (!/^Pew/.test(r.sub) || r.zonas !== 4 || r.dir !== "?pregunta=satisfaccion_democracia&encuesta=Pew") problemas.push(`${P}: elegir Pew no cambia las zonas o la dirección (${r.sub}, ${r.dir})`);
  // con el teclado: el foco en un punto dice su cifra (en Chrome sin ventana la página no tiene el foco hasta traerla al frente, y sin eso no
  // llega el evento de foco)
  await q.send("Page.bringToFront");
  await q.eval(`document.querySelector("#sd-graf .sd-punto").focus()`); await espera(200); r = await sd();
  if (!/%/.test(r.nota)) problemas.push(`${P}: el foco en un punto no dice su cifra (${r.nota})`);
  if (!/%/.test(r.tip)) problemas.push(`${P}: el foco en un punto no muestra su cifra en el cuadro, junto al punto y dentro del gráfico (${r.tip})`);
  if (!r.alFondo) problemas.push(`${P}: "Qué dicen los trabajos académicos" no va al fondo, después de "Ver tabla"`);
  await tocar("#sd-ver-tabla"); r = await sd();
  if (!r.tabla || r.filas < 20) problemas.push(`${P}: "Ver tabla" no abre la tabla del gráfico (${r.tabla}, ${r.filas})`);
  await tocar('[data-vista="expertos"]'); r = await sd();
  if (r.vista !== "expertos" || r.kpis !== 4 || r.banda !== 1 || r.zonas !== 8 || r.dir !== "?vista=expertos" || !/V-Dem clasifica a la Argentina como/.test(r.frase))
    problemas.push(`${P}: la vista de V-Dem sin su línea, su banda, sus componentes o su texto (${JSON.stringify(r).slice(0, 200)})`);
  await q.eval(`document.querySelector("#sd-graf rect[tabindex]").focus()`); await tecla("ArrowLeft"); await espera(200); r = await sd();
  if (!/^\d{4}: /.test(r.nota) || !/^\d{4}/.test(r.tip)) problemas.push(`${P}: las flechas sobre el gráfico de V-Dem no dicen el valor del año, o no lo muestran junto al punto (${r.nota}, ${r.tip})`);
  await q.tamano(390, 844); await q.ir(B + "salud-democratica?pregunta=satisfaccion_democracia", 2500); r = await sd();
  if (r.ancho > 0 || r.paneles !== 3) problemas.push(`${P} en 390 píxeles: se corre de costado o no abre lo que dice la dirección (${r.ancho}, ${r.paneles})`);
  await q.tamano(1280, 900);
  q.errores.slice(antes).forEach(e => problemas.push(`Salud democrática: ${e}`));
}
// Mapa de creencias (29 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md): las dos vistas, las cinco preguntas, cada encuesta en su
// línea, en un solo gráfico (Pew en dos), la cifra en el cuadro junto al punto, los trabajos académicos al fondo, Latinobarómetro 2020 hueco y con su nota, las zonas con su mapa, las regiones del INDEC y del CEIL-CONICET, "Ver tabla",
// la dirección, las flechas en V-Dem, el enlace a Salud democrática y 390 píxeles
{
  const antes = q.errores.length, P = "mapa-de-creencias.html";
  const MC = `JSON.stringify({vista: document.getElementById("mc").dataset.vista, kpis: document.querySelectorAll("#mc-kpis .rt-kpi").length,
    paneles: document.querySelectorAll("#mc-graf .sd-serie").length, puntos: document.querySelectorAll("#mc-graf .sd-punto").length, huecos: document.querySelectorAll("#mc-graf .sd-hueco").length,
    fuentes: document.querySelectorAll("#mc-fuentes button").length, zonas: document.querySelectorAll("#mc-zonas li").length, mapa: document.querySelectorAll("#mc-mapa path.sd-zona").length,
    sub: document.getElementById("mc-lado-sub").textContent, frase: document.getElementById("mc-frase").innerText, nota: document.getElementById("mc-nota-punto").textContent,
    regiones: document.querySelectorAll("#mc-reg tbody tr").length, regOculta: document.getElementById("mc-reg").closest("section").hidden, banda: document.querySelectorAll("#mc-graf .sd-banda").length,
    tabla: !document.getElementById("mc-tabla-caja").hidden, filas: document.querySelectorAll("#mc-tabla tbody tr").length, notas: document.querySelectorAll("#mc-notas .sd-nota").length, tip: (() => { const t = document.querySelector("#mc-graf .sd-tip"), g = document.getElementById("mc-graf"); if (!t || t.hidden) return ""; const a = t.getBoundingClientRect(), b = g.getBoundingClientRect(); return a.left >= b.left - 1 && a.right <= b.right + 1 ? t.textContent : "fuera"; })(),
    alFondo: !!(document.getElementById("mc-ver-tabla").compareDocumentPosition(document.getElementById("mc-notas")) & Node.DOCUMENT_POSITION_FOLLOWING) && !document.getElementById("mc-notas").closest(".sd").querySelector(".sd-notas-card ~ .sd-reg-card"),
    selOculto: document.getElementById("mc-ind-caja").hidden, salud: !!document.querySelector('#mapa-de-creencias a[href="salud-democratica"]'), dir: location.search,
    ocupado: document.getElementById("mc").getAttribute("aria-busy"), ancho: document.documentElement.scrollWidth - document.documentElement.clientWidth})`;
  const mc = async () => JSON.parse((await q.eval(MC)).replace(/\\u00a0| /g, " "));
  const tocar = async s => { await q.eval(`document.querySelector(${JSON.stringify(s)}).click()`); await espera(450); };
  const elegir = async v => { await q.eval(`(() => { const s = document.getElementById("mc-ind"); s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event("change")); })()`); await espera(600); };
  await q.ir(B + "mapa-de-creencias", 2500);
  let r = await mc();
  if (r.vista !== "encuestas" || r.kpis !== 4 || r.paneles !== 5 || r.puntos < 40 || r.huecos !== 1 || r.ocupado !== "false" || !/se declaró católico/.test(r.frase) || !/también baja .* más que el margen/.test(r.frase) || r.notas !== 2 || !r.salud)
    problemas.push(`${P}: la vista inicial sin sus tarjetas, sus cinco paneles, el punto hueco, su texto, sus notas o el enlace a Salud democrática (${JSON.stringify(r).slice(0, 240)})`);
  if (r.zonas !== 4 || r.mapa !== 5 || r.fuentes !== 3 || r.regiones !== 14) problemas.push(`${P}: las zonas, el mapa, las encuestas o las regiones del INDEC y del CEIL-CONICET no están (${r.zonas}, ${r.mapa}, ${r.fuentes}, ${r.regiones})`);
  await elegir("religion_muy_importante"); r = await mc();
  if (r.paneles !== 2 || r.kpis !== 4 || r.fuentes !== 1 || !r.regOculta || r.dir !== "?pregunta=religion_muy_importante") problemas.push(`${P}: la importancia de la religión no trae los dos paneles de Pew o deja las regiones (${r.paneles}, ${r.kpis}, ${r.fuentes}, ${r.regOculta}, ${r.dir})`);
  // la frase no da dirección a una serie de un solo punto (la encuesta de religión de Pew de 2013-14, que Pew dice que no se compara)
  if (/Pew \(religión\)/.test(r.frase)) problemas.push(`${P}: la frase da una dirección a la serie de un solo punto (${r.frase})`);
  await elegir("confianza_iglesia"); r = await mc();
  if (r.paneles !== 2 || r.fuentes !== 2 || r.regiones !== 7) problemas.push(`${P}: la confianza en la Iglesia no trae Latinobarómetro y LAPOP (${r.paneles}, ${r.fuentes}, ${r.regiones})`);
  await elegir("catolicos"); await tocar('#mc-fuentes [data-f="Pew"]'); r = await mc();
  if (!/^Pew/.test(r.sub) || r.zonas !== 4 || r.dir !== "?encuesta=Pew") problemas.push(`${P}: elegir Pew no cambia las zonas o la dirección (${r.sub}, ${r.dir})`);
  // con el teclado: el punto hueco dice su cifra y por qué está en duda (el foco necesita la página al frente en Chrome sin ventana)
  await q.send("Page.bringToFront");
  await q.eval(`document.querySelector("#mc-graf .sd-hueco").focus()`); await espera(200); r = await mc();
  if (!/%/.test(r.nota) || !/en duda/.test(r.nota)) problemas.push(`${P}: el foco en el punto hueco no dice su cifra ni por qué está en duda (${r.nota})`);
  if (!/%/.test(r.tip)) problemas.push(`${P}: el foco en el punto hueco no muestra su cifra en el cuadro, dentro del gráfico (${r.tip})`);
  if (!r.alFondo) problemas.push(`${P}: "Qué dicen los trabajos académicos" no va al fondo, después de "Ver tabla"`);
  await tocar("#mc-ver-tabla"); r = await mc();
  if (!r.tabla || r.filas < 40) problemas.push(`${P}: "Ver tabla" no abre la tabla del gráfico (${r.tabla}, ${r.filas})`);
  await tocar('#mapa-de-creencias [data-vista="libertad"]'); r = await mc();
  if (r.vista !== "libertad" || r.kpis !== 4 || r.banda !== 1 || r.zonas < 2 || !r.selOculto || r.dir !== "?vista=libertad" || !/libertad de religión/.test(r.frase) || !/Pew mide otra cosa/.test(r.frase))
    problemas.push(`${P}: la vista de libertad sin su línea, su banda, los expertos, las tarjetas de Pew o su texto (${JSON.stringify(r).slice(0, 240)})`);
  await q.eval(`document.querySelector("#mc-graf rect[tabindex]").focus()`); await tecla("ArrowLeft"); await espera(200); r = await mc();
  if (!/^\d{4}: .*expertos/.test(r.nota) || !/^\d{4}/.test(r.tip)) problemas.push(`${P}: las flechas sobre el gráfico de V-Dem no dicen el valor y los expertos del año (${r.nota})`);
  // la vista Países (21 de diciembre de 2026): los ocho países y el promedio, sus cifras con el teclado, la lista del costado, la tabla y la dirección
  const PA = `JSON.stringify({filasG: document.querySelectorAll("#mc-graf .mc-pais").length, banderas: document.querySelectorAll("#mc-graf image").length, ar: document.querySelectorAll("#mc-graf .mc-pais.ar").length,
    fuera: [...document.querySelectorAll("#mc-graf svg text")].filter(t => { const a = t.getBoundingClientRect(), b = document.querySelector("#mc-graf svg").getBoundingClientRect(); return a.left < b.left - 1 || a.right > b.right + 1; }).length})`;
  await tocar('#mapa-de-creencias [data-vista="paises"]'); r = await mc();
  let pa = JSON.parse(await q.eval(PA));
  if (r.vista !== "paises" || r.kpis !== 4 || pa.filasG !== 9 || pa.banderas !== 8 || pa.ar !== 1 || pa.fuera || r.zonas !== 9 || r.mapa || r.filas !== 9 || !r.selOculto || !r.regOculta || r.dir !== "?vista=paises" || !/promedio de los 8 países/.test(r.frase))
    problemas.push(`${P}: la vista Países sin sus nueve filas, sus banderas, la lista, la tabla o su texto (${JSON.stringify({...pa, ...r}).slice(0, 500)})`);
  await q.eval(`document.querySelector("#mc-graf .mc-pais.ar").focus()`); await espera(200); r = await mc();
  if (!/^Argentina: \d+% en \d{4}/.test(r.nota) || !/sin margen/.test(r.tip)) problemas.push(`${P}: el foco en la Argentina no dice sus cifras (${r.nota}, ${r.tip})`);
  await q.tamano(390, 844); await q.ir(B + "mapa-de-creencias?vista=paises", 2500); r = await mc(); pa = JSON.parse(await q.eval(PA));
  if (r.ancho > 0 || r.vista !== "paises" || pa.filasG !== 9 || pa.fuera) problemas.push(`${P}: Países en 390 píxeles se corre de costado o corta un texto (${r.ancho}, ${r.vista}, ${JSON.stringify(pa)})`);
  await q.ir(B + "mapa-de-creencias?pregunta=sin_religion", 2500); r = await mc();
  if (r.ancho > 0 || r.paneles !== 5) problemas.push(`${P} en 390 píxeles: se corre de costado o no abre lo que dice la dirección (${r.ancho}, ${r.paneles})`);
  await q.tamano(1280, 900);
  q.errores.slice(antes).forEach(e => problemas.push(`Mapa de creencias: ${e}`));
}
// Historia de los gobiernos (23 de diciembre de 2026, docs/roadmap/GOBIERNOS.md): las doce épocas, las cuatro cifras, la lista con sus caras y sus
// barras, la ficha, las tres tarjetas con su detalle, las tres pestañas, "Ver tabla", los tres gráficos, la dirección, Anterior y Siguiente, y
// los gobiernos de cada época abiertos uno por uno: ninguno sin biografía, con "undefined" o con un retrato que no está
{
  const antes = q.errores.length, P = "gobiernos.html";
  const GB = `JSON.stringify({epocas: document.querySelectorAll("#gb-epocas button").length, epoca: document.querySelector('#gb-epocas [aria-pressed="true"]')?.innerText || "", kpis: document.querySelectorAll("#gb-vista .gb-kpis .rt-kpi").length,
    filas: document.querySelectorAll("#gb-lista [data-gob]").length, elegido: document.querySelector('#gb-lista [aria-pressed="true"]')?.dataset.gob || "", ficha: document.querySelector("#gb-f-t")?.textContent || "",
    tarjetas: document.querySelectorAll("#gb-ficha ~ .gb-estado > .rt-card").length, detalle: document.querySelectorAll("#gb-det").length, jueces: document.querySelectorAll("#gb-det .gb-jueces li").length,
    texto: document.querySelector(".gb-txt")?.innerText || "", tabla: document.querySelectorAll("#gb-tabla tbody tr").length, cambio: document.querySelector("#gb-cam-caja h3")?.textContent || "",
    cierres: document.querySelectorAll("#gb-cam-graf [data-gob]").length, linea: document.querySelectorAll("#gb-cam-graf svg path.linea").length, foco: document.activeElement?.dataset?.tab || document.activeElement?.dataset?.ver || document.activeElement?.id || "",
    dir: location.search, ocupado: document.getElementById("gb").getAttribute("aria-busy"), ancho: document.documentElement.scrollWidth - document.documentElement.clientWidth})`;
  const gb = async () => JSON.parse(await q.eval(GB));
  const tocar = async s => { await q.eval(`document.querySelector(${JSON.stringify(s)}).click()`); await espera(150); };
  await q.ir(B + "gobiernos", 1800);
  let r = await gb();
  if (r.epocas !== 12 || r.kpis !== 4 || r.filas < 10 || r.tarjetas !== 3 || r.ocupado !== "false" || !r.elegido || !r.ficha || r.ancho > 0) problemas.push(`${P}: la vista inicial sin sus épocas, sus cifras, su lista, su ficha o sus tarjetas (${JSON.stringify(r).slice(0, 240)})`);
  await tocar('#gb-epocas [data-epoca="4"]'); r = await gb();
  if (!/1880/.test(r.epoca) || !r.dir.startsWith("?gobierno=")) problemas.push(`${P}: elegir una época no la marca o no cambia la dirección (${r.epoca}, ${r.dir})`);
  const roca = r.elegido;
  await tocar('[data-ver="cor"]'); r = await gb();
  if (r.detalle !== 1 || r.jueces < 5 || r.foco !== "cor") problemas.push(`${P}: la tarjeta de la Corte no abre sus jueces o pierde el foco (${r.detalle}, ${r.jueces}, ${r.foco})`);
  await tocar('[data-ver="cor"]');
  await tocar('[data-tab="hec"]'); r = await gb();
  if (!/\d{4}/.test(r.texto) || r.foco !== "hec") problemas.push(`${P}: la pestaña Hechos no trae fechas o pierde el foco (${r.foco})`);
  await tocar('[data-tab="vida"]');
  await tocar('[data-paso="1"]'); r = await gb();
  if (r.elegido === roca) problemas.push(`${P}: Siguiente no cambia el gobierno`);
  await tocar("#gb-lista [data-tabla]"); r = await gb();
  if (r.tabla !== r.filas || r.foco !== "gb-tabla") problemas.push(`${P}: "Ver tabla" no trae los gobiernos de la época o no lleva el foco (${r.tabla}, ${r.filas}, ${r.foco})`);
  await tocar("#gb-tabla [data-tabla]"); r = await gb();
  if (r.tabla) problemas.push(`${P}: la tabla no se oculta`);
  if (r.cierres < 5) problemas.push(`${P}: el gráfico del Congreso no trae sus cierres (${r.cierres})`);
  for (const k of ["min", "cor"]) { await tocar(`[data-cam="${k}"]`); r = await gb(); if (r.linea !== 1) problemas.push(`${P}: el gráfico "${k}" no se dibuja`); }
  // los gobiernos uno por uno
  const malos = JSON.parse(await q.eval(`(async () => {
    const d = await (await fetch("datos/gobiernos.json")).json(), malos = [], fotos = new Set();
    const caja = document.getElementById("gb");
    for (let i = 0; i < d.epocas.length; i++) {
      document.querySelector('#gb-epocas [data-epoca="' + i + '"]').click();
      for (const id of d.epocas[i].grupos.flatMap(g => g[1])) {
        document.querySelector('#gb-lista [data-gob="' + id + '"]').click();
        for (const t of ["lle", "hec", "vida"]) { document.querySelector('[data-tab="' + t + '"]').click(); if (document.querySelector(".gb-txt").innerText.trim().length < 20) malos.push(id + ": la pestaña " + t + " está vacía"); }
        if (/undefined|NaN|null|;/.test(caja.innerText)) malos.push(id + ": dice undefined, NaN, null o lleva punto y coma");
        if (d.g[id].f) fotos.add(d.g[id].f);
      }
    }
    for (const f of fotos) for (const n of [f, f.replace(".webp", "-c.webp")]) if (!(await fetch("img/gobiernos/" + n, {method: "HEAD"})).ok) malos.push("falta el retrato " + n);
    return JSON.stringify(malos);
  })()`));
  malos.slice(0, 8).forEach(m => problemas.push(`${P}: ${m}`));
  await q.tamano(390, 844); await q.ir(B + "gobiernos?gobierno=" + roca, 1800); r = await gb();
  if (r.ancho > 0 || r.elegido !== roca) problemas.push(`${P} en 390 píxeles: se corre de costado o no abre el gobierno de la dirección (${r.ancho}, ${r.elegido})`);
  await tocar('[data-ver="min"]'); r = await gb();
  if (r.detalle !== 1) problemas.push(`${P} en 390 píxeles: la tarjeta de los ministerios no abre su detalle`);
  await q.tamano(1280, 900);
  q.errores.slice(antes).forEach(e => problemas.push(`Historia de los gobiernos: ${e}`));
}
// "Límites de estos datos" (pedido del autor del 26 de noviembre de 2026: "Qué no dice este dato" no se entendía y llevaba a confusión): un
// desplegable cerrado al llegar, con su nombre, que se abre con el teclado, en los siete lugares donde está armado distinto: artículo, cruce,
// Corte Suprema, Elecciones por mesa, Diagnóstico, Rutas comerciales y Migración interna. En los artículos y la Corte va en "Fuentes y metodología", y en el
// cruce "Cómo leer un cruce" (correlación no es causalidad) sigue a la vista, fuera del desplegable
const LIMITES = `(() => {
  const d = [...document.querySelectorAll("details.nota-limites")].find(e => e.querySelector("li"));
  if (!d) return null;
  const leer = document.querySelector(".nota-leer");
  return {cerrado: !d.open, nombre: d.querySelector("summary").textContent.trim(), enFuentes: !!d.closest(".nota-fuentes"),
          viejo: /qué no dice este/i.test(document.body.textContent), leer: leer ? (!!leer.offsetParent && !leer.closest("details")) : null};
})()`;
const LIMITES_PAG = {"a-salario-real.html": "Límites de estos datos", "a-alquiler-pobreza.html": "Límites de estos datos", "corte-suprema.html": "Límites de estos datos",
  "mesas.html": "Límites de estos datos", "diagnostico.html": "Límites de este diagnóstico", "rutas.html": "Límites de estos datos",
  "migracion-interna.html": "Límites de estos datos", "salud-democratica.html": "Límites de estos datos", "mapa-de-creencias.html": "Límites de estos datos", "gobiernos.html": "Límites de estos datos"};
await q.tamano(1280, 900);
for (const [pag, nombre] of Object.entries(LIMITES_PAG)) {
  await q.ir(B + pag, 1500);
  let r = await q.eval(LIMITES);
  for (let i = 0; i < 16 && !r; i++) { await new Promise(s => setTimeout(s, 500)); r = await q.eval(LIMITES); }
  if (!r) { problemas.push(`${pag}: no aparece "${nombre}"`); continue; }
  if (!r.cerrado) problemas.push(`${pag}: "${nombre}" no arranca cerrado`);
  if (r.nombre !== nombre) problemas.push(`${pag}: el desplegable se llama "${r.nombre}" y no "${nombre}"`);
  if (r.viejo) problemas.push(`${pag}: todavía dice "Qué no dice este dato"`);
  if (/^a-|^corte/.test(pag) && !r.enFuentes) problemas.push(`${pag}: "${nombre}" no está en "Fuentes y metodología"`);
  if (pag === "a-alquiler-pobreza.html" && r.leer !== true) problemas.push(`${pag}: "Cómo leer un cruce" no está a la vista`);
  // se abre con el teclado: el foco en su resumen y Enter
  const abre = await q.eval(`(() => { const s = [...document.querySelectorAll("details.nota-limites")].find(e => e.querySelector("li")).querySelector("summary");
    s.focus(); return document.activeElement === s; })()`);
  await tecla("Enter"); await espera(200);
  const abierto = await q.eval(`(() => { const d = [...document.querySelectorAll("details.nota-limites")].find(e => e.querySelector("li"));
    return d.open && !!d.querySelector("li").offsetParent; })()`);
  if (!abre || !abierto) problemas.push(`${pag}: "${nombre}" no se abre con el teclado`);
}
await q.send("Network.setBlockedURLs", {urls: [...CDN, "*lib/d3-*"]});
await q.ir(B + "trabajo.html", 1200);
const rescate = await q.eval(MIRAR);
if (rescate.d3 !== "undefined") problemas.push("trabajo.html sin D3: D3 se cargó igual y la prueba no probó nada");
if (!rescate.fichas || rescate.ocultas) problemas.push(`trabajo.html sin D3: ${rescate.ocultas} de ${rescate.fichas} fichas invisibles`);
await ch.cerrar();
servidor.close();

console.log(`Páginas revisadas: ${paginas.length}. "En cifras": ${SECCIONES.length} secciones, sin provincia y con ${PROVINCIAS.length} provincias.`);
console.log(`Artículos y fichas: ${ida.size} enlaces de ida y ${vuelta.size} de vuelta. Bajadas en la lista de Artículos: ${bajadas.filter(n => n >= 40).length} de ${nArt}.`);
console.log(`Fichas: ${CUENTA.fichas}, todas con "Ver tabla" y sin el nombre de la sección arriba, ${CUENTA.como} con "Cómo se calcula". "Ver tabla" abierta en ${PROPIAS.length} fichas nuevas. Capítulos de a uno: la fila, un enlace a otro capítulo y una dirección vieja. La Antártida: el capítulo, los dos mapas y las vistas. Deportes: las dos zonas del último torneo y los últimos partidos. La vista de una ficha en su dirección. Al imprimir, ninguna ficha en blanco en ${IMPRIMIR.length} páginas.`);
console.log(`Sin cdnjs ni jsDelivr: ${Object.keys(SIN_CDN).length} páginas. Sin D3: las fichas de trabajo.html a la vista. Menús con el teclado, en 1280 y 390 píxeles. Portada: datos destacados y buscador. Lupa: flechas, Enter, sin coincidencias, respuesta rápida y Tab.` +
            (IA ? " Consultas con IA: el buscador las ofrece y la página deja escrita la pregunta del enlace." : ""));
console.log(`Accesibilidad: gráficos con nombre, "Saltar al contenido" y migas subrayadas en ${CUENTA.paginas} páginas, el salto con el teclado y el nombre del mapa. Pulido: textos de ayuda enteros en 360 y 768 píxeles y descripción de las fichas a la izquierda.`);
console.log(`"Límites de estos datos": cerrado al llegar, con su nombre y abierto con el teclado en ${Object.keys(LIMITES_PAG).length} páginas.`);
console.log(`Datos destacados: ${dd.datos.length} cifras en ${dd.grupos.length} grupos, cada una con su enlace, ${dd.t.length} tamaños de letra. Sin año, por su fuente: ${Object.keys(SIN_ANIO).length}.`);
if (problemas.length) {
  console.log(`\nProblemas (${problemas.length}):\n- ` + problemas.join("\n- "));
  process.exit(1);
}
console.log("Todo en orden.");
