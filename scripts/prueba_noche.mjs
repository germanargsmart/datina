// Prueba del modo nocturno (28 de diciembre de 2026, docs/roadmap/NOCHE.md), con el sitio armado con "noche": true en datos/manual/sitio.json. Con el
// interruptor apagado no hay nada que probar: lo dice y termina bien.
// En cada página, con el sistema en modo oscuro: el tema y noche.css están antes de pintar, ningún texto a la vista baja de 4,5 a 1 (3 a 1 el grande),
// ningún fondo grande queda blanco y no hay errores. En ocho páginas de distinto tipo, además: el botón cambia el tema, conserva la dirección y el
// lugar, y la elección se recuerda en otra página. Y en cuatro anchos, que la barra no se corra.
// Uso: node scripts/prueba_noche.mjs [página.html,página.html] [--parte k/n] [--sitio CARPETA]   (Node 22 o más y Google Chrome: otra ruta, variable CHROME)
import { createServer } from "node:http";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome, espera } from "./cdp.mjs";

const arg = n => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] || "" : "";
const SITIO = arg("--sitio") ? resolve(arg("--sitio")) : normalize(fileURLToPath(new URL("../sitio/", import.meta.url)));
const [K, N] = (/^\d+\/\d+$/.test(arg("--parte")) ? arg("--parte") : "1/1").split("/").map(Number);
if (!existsSync(join(SITIO, "noche.css"))) { console.log("Modo nocturno: el sitio está armado con el interruptor apagado (\"noche\" en datos/manual/sitio.json). No hay nada que probar."); process.exit(0); }
const TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json",
  ".geojson": "application/json", ".csv": "text/csv; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp"};
const servidor = createServer((req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, "http://local").pathname);
  if (ruta.endsWith("/")) ruta += "index.html"; else if (!/\.[a-z0-9]+$/i.test(ruta)) ruta += ".html";
  try { const d = readFileSync(normalize(join(SITIO, ruta))); res.writeHead(200, {"Content-Type": TIPOS[extname(ruta)] || "application/octet-stream"}); res.end(d); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const B = `http://127.0.0.1:${servidor.address().port}/`;
const lleva = f => readFileSync(join(SITIO, f), "utf8").includes('id="noche"');
// de las páginas que son copias de otra (provincias, pobreza y salarios de cada provincia) alcanza con una
const UNA = {provincia: "provincia-chaco.html", pobreza: "pobreza-en-chaco.html", salarios: "salarios-en-chaco.html"};
const sirve = f => { const c = /^(?:(provincia)-|(pobreza|salarios)-en-)/.exec(f.replace(/^en\//, "")); return !c || f.replace(/^en\//, "") === UNA[c[1] || c[2]]; };
const pedidas = /\.html/.test(process.argv[2] || "") ? process.argv[2].split(",") : null;
const PAGINAS = (pedidas || [...readdirSync(SITIO), ...(existsSync(join(SITIO, "en")) ? readdirSync(join(SITIO, "en")).map(f => "en/" + f) : [])]
  .filter(f => f.endsWith(".html") && sirve(f)).sort()).filter(lleva).filter((_, i) => i % N === K - 1);
const CON_BOTON = ["index.html", "trabajo.html", "provincia-chaco.html", "mesas.html", "rutas.html", "articulos.html", "contacto.html", "en/trabajo.html"];

// lo que se ve en la pantalla: cada texto contra lo que tiene debajo, y los fondos blancos grandes. Los colores se leen dibujándolos en un lienzo, que entiende
// también color-mix(). Lo que tiene debajo una foto o un mapa de teselas no se mide, ni las
// letras que siguen una curva, que no están en el medio de su caja
const MEDIR = `(firme => {
  if (!document.getElementById("pn")) { const s = document.createElement("style"); s.id = "pn"; s.textContent = "*,*::before,*::after{pointer-events:auto!important;transition:none!important;animation:none!important}"; document.head.append(s);
    window.PN = {vistos: new Set(), malos: new Map(), flojos: 0, blancos: new Map(), n: 0, cx: Object.assign(document.createElement("canvas"), {width: 1, height: 1}).getContext("2d", {willReadFrequently: true}), col: new Map()}; }
  const P = window.PN, cx = P.cx; P.flojos = 0;
  const color = c => { if (!P.col.has(c)) { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; P.col.set(c, [d[0], d[1], d[2], d[3] / 255]); } return P.col.get(c); };
  const lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const sobre = (a, b, op = 1) => { const k = a[3] * op; return [0, 1, 2].map(i => a[i] * k + b[i] * (1 - k)).concat(1); };
  const opac = e => { let o = 1; for (let a = e; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; return o; };
  const nombre = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.getAttribute("class") ? "." + e.getAttribute("class").trim().split(/\\s+/).join(".") : "");
  // el color debajo de un punto: las capas de abajo hacia arriba. null si hay una foto, un lienzo o un degradé
  const fondo = (x, y, e) => {
    const capas = document.elementsFromPoint(x, y); let c = color(getComputedStyle(document.documentElement).colorScheme.includes("dark") ? "#121212" : "#fff"), i = capas.indexOf(e);
    const abajo = (i < 0 ? capas.filter(q => !q.contains(e) || true) : capas.slice(i)).reverse();
    for (const q of abajo) {
      const s = getComputedStyle(q);
      if (/^(IMG|CANVAS|VIDEO|IFRAME|image)$/.test(q.tagName)) { c = null; continue; }
      if (q.ownerSVGElement) { if (/^t(ext|span|extPath)$/i.test(q.tagName) || s.fill === "none") continue; if (s.fill.startsWith("url")) { c = null; continue; }
        const f = color(s.fill), k = opac(q) * +s.fillOpacity; if (c || f[3] * k > .97) c = sobre(f, c || f, k); continue; }
      const b = color(s.backgroundColor), k = b[3] > 0 ? opac(q) : 0;
      if (k && (c || b[3] * k > .97)) c = sobre(b, c || b, k);
      if (s.backgroundImage !== "none" && !/^linear-gradient\\(45deg/.test(s.backgroundImage)) c = null;
    }
    return c;
  };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = w.nextNode());) {
    const e = t.parentElement; if (!t.nodeValue.trim() || /^(SCRIPT|STYLE|OPTION|NOSCRIPT|textPath)$/.test(e.tagName) || P.vistos.has(t)) continue;
    const r = document.createRange(); r.selectNodeContents(t); const q = r.getClientRects()[0];
    if (!q || q.width < 3 || q.height < 5 || q.top < 0 || q.bottom > innerHeight || q.left < 0 || q.right > innerWidth) continue;
    if (!e.checkVisibility({opacityProperty: true, visibilityProperty: true}) || e.closest(":disabled,[aria-disabled=true],.solo-lector")) continue;
    const x = q.left + Math.min(q.width / 2, 40), y = q.top + q.height / 2, arriba = document.elementFromPoint(x, y);
    if (!arriba || !(arriba === e || e.contains(arriba) || arriba.contains(e) || e.ownerSVGElement)) continue;
    const s = getComputedStyle(e), svg = !!e.ownerSVGElement; let f = fondo(x, y, e);
    // el elegido de un conmutador: lo que lo llena es el ::before de su caja, que se corre
    const con = e.closest(".conmutador button:is([aria-pressed=true],[aria-selected=true])"); if (con) f = color(getComputedStyle(con.closest(".conmutador"), "::before").backgroundColor);
    // el halo de los rótulos: es lo que rodea a la letra
    if (svg && s.stroke !== "none" && parseFloat(s.strokeWidth) >= 2 && s.paintOrder.startsWith("stroke")) f = color(s.stroke);
    else if (!svg && s.textShadow !== "none") f = color(s.textShadow.replace(/\\s-?[\\d.]+px.*$/, ""));
    if (!f) { P.vistos.add(t); continue; }
    const tinta = color(svg ? s.fill : s.color); if (tinta[3] === 0) { P.vistos.add(t); continue; }
    const v = sobre(tinta, f, opac(e) * (svg ? +s.fillOpacity : 1)), a = lum(v), b = lum(f), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), px = parseFloat(s.fontSize);
    if (k < (px >= 24 || px >= 18.66 && +s.fontWeight >= 700 ? 3 : 4.5) - .02) { if (!firme) { P.flojos++; continue; } const id = nombre(e) + " en " + nombre(e.parentElement); if (!P.malos.has(id)) P.malos.set(id, k.toFixed(2) + " a 1 «" + t.nodeValue.trim().slice(0, 40) + "» " + (svg ? s.fill : s.color) + " sobre rgb(" + f.slice(0, 3).map(Math.round) + ")"); }
    P.vistos.add(t); P.n++;
  }
  for (const e of document.querySelectorAll("body *")) {
    const q = e.getBoundingClientRect(); if (q.width * q.height < 12000 || q.bottom < 0 || q.top > innerHeight || q.width < 60 || q.height < 40) continue;
    const s = getComputedStyle(e), svg = !!e.ownerSVGElement; if (svg && (!/^(rect|path|circle|polygon)$/.test(e.tagName) || s.fill === "none" || s.fill.startsWith("url"))) continue;
    if (svg && e.tagName === "path" && e.closest("[data-g]") && s.fill === "rgb(233, 235, 238)") continue; // el área de una serie con la tinta de noche, #E9EBEE (el covid, en Mortalidad), no un fondo
    if (e.closest(".bandera,.leaflet-tile-pane") || !e.checkVisibility({opacityProperty: true, visibilityProperty: true})) continue;
    const c = color(svg ? s.fill : s.backgroundColor), k = c[3] * opac(e) * (svg ? +s.fillOpacity : 1);
    if (k > .5 && Math.min(...c.slice(0, 3)) > 205) P.blancos.set(nombre(e), (svg ? s.fill : s.backgroundColor) + ", " + Math.round(q.width) + " x " + Math.round(q.height));
  }
  return P.flojos;
})`;

const problemas = [], anota = (pg, x) => problemas.push(`${pg}: ${x}`);
const ch = await abrirChrome(9500 + Math.floor(Math.random() * 400)), p = await ch.pestana();
const oscuro = v => p.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-color-scheme", value: v ? "dark" : "light"}, {name: "prefers-reduced-motion", value: "reduce"}]});
await p.send("Page.addScriptToEvaluateOnNewDocument", {source: `requestAnimationFrame(function mira() { if (!document.body) return requestAnimationFrame(mira);
  window.PRIMERO = {tema: document.documentElement.dataset.tema, hoja: [...document.styleSheets].some(s => /noche\\.css/.test(s.href)), fondo: getComputedStyle(document.body).backgroundColor}; });`});
const estado = () => p.eval(`JSON.stringify({tema: document.documentElement.dataset.tema, y: Math.round(scrollY), dir: location.pathname + location.search + location.hash,
  hoja: [...document.styleSheets].some(s => /noche\\.css/.test(s.href)), fondo: getComputedStyle(document.body).backgroundColor, pres: [...document.querySelectorAll("[data-noche]")].map(b => b.getAttribute("aria-pressed")).join()})`).then(JSON.parse);
let textos = 0;
for (const pg of PAGINAS) {
  await oscuro(true); await p.tamano(1440, 900);
  await p.ir(B + pg.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, ""), 900);
  const pri = await p.eval("window.PRIMERO || {}");
  if (pri.tema !== "noche" || !pri.hoja || pri.fondo === "rgb(255, 255, 255)") anota(pg, `el tema no está antes de pintar: ${JSON.stringify(pri)}`);
  for (let i = 0, nc = await p.eval(`document.querySelectorAll(".capitulos a").length`); i < Math.max(nc, 1); i++) {
    if (i) { await p.eval(`document.querySelectorAll(".capitulos a")[${i}].click()`); await espera(300); }
    for (let y = 0; ; y += 640) {
      await p.eval(`window.scrollTo({top: ${y}, behavior: "instant"})`); await espera(260); 
      // un texto que todavía está apareciendo se vuelve a medir
      if (await p.eval(MEDIR + "(false)")) { await espera(700); await p.eval(MEDIR + "(true)"); }
      if (y >= await p.eval("document.documentElement.scrollHeight - innerHeight")) break;
    }
  }
  const r = await p.eval("JSON.stringify({n: PN.n, malos: [...PN.malos], blancos: [...PN.blancos]})").then(JSON.parse);
  textos += r.n;
  r.malos.forEach(([a, b]) => anota(pg, `contraste ${b} (${a})`)); r.blancos.forEach(([a, b]) => anota(pg, `fondo blanco grande: ${a} (${b})`));
  p.errores.forEach(e => anota(pg, e));
  if (!CON_BOTON.includes(pg)) continue;
  // el botón, desde el modo claro
  await p.eval(`localStorage.removeItem("tema")`); await oscuro(false);
  await p.ir(B + pg.replace(/index\.html$/, "").replace(/\.html$/, "") + "?prueba=1", 900);
  const dia = await estado();
  if (dia.tema !== "dia" || dia.hoja || /true/.test(dia.pres)) anota(pg, `con el sistema en claro no queda de día: ${JSON.stringify(dia)}`);
  await p.eval(`window.scrollTo({top: 500, behavior: "instant"})`); await espera(300);
  const antes = await estado();
  await p.eval(`[...document.querySelectorAll("[data-noche]")].find(b => b.offsetWidth).click()`); await espera(3500);
  const noche = await estado();
  if (noche.tema !== "noche" || !noche.hoja || /false/.test(noche.pres)) anota(pg, `el botón no pasa a la noche: ${JSON.stringify(noche)}`);
  if (noche.dir !== antes.dir || Math.abs(noche.y - antes.y) > 4) anota(pg, `el botón no conserva la dirección o el lugar: ${antes.dir} en ${antes.y}, ${noche.dir} en ${noche.y}`);
  await p.ir(B + (pg.startsWith("en/") ? "en/" : "") + "poblacion", 500);
  if ((await estado()).tema !== "noche") anota(pg, "la elección no se recuerda en otra página");
  // en el celular, dentro de "Menú", con 44 píxeles por lo menos, y la barra sin correrse
  for (const w of [320, 360, 390, 1080, 1200, 1440]) {
    await p.tamano(w, 800); await p.ir(B + pg.replace(/index\.html$/, "").replace(/\.html$/, ""), 400);
    if (w < 768) { await p.eval(`document.getElementById("menu-btn").click()`); await espera(400); }
    const m = JSON.parse(await p.eval(`(() => { const b = [...document.querySelectorAll("[data-noche]")].filter(b => b.offsetWidth), q = b[0]?.getBoundingClientRect(), d = document.documentElement;
      const caja = document.querySelector(".barra .envoltura").getBoundingClientRect(), hijos = [...document.querySelectorAll(".barra-izq > *, .barra-der > *, .barra .temas")].filter(e => e.offsetWidth && getComputedStyle(e).position !== "fixed").map(e => e.getBoundingClientRect());
      return JSON.stringify({n: b.length, an: q?.width, al: q?.height, nombre: b[0]?.getAttribute("aria-label"), sobra: d.scrollWidth - d.clientWidth, sale: hijos.some(h => h.right > d.clientWidth + 1 || h.left < -1), alto: caja.height}); })()`));
    if (m.n !== 1 || m.al < (w < 768 ? 44 : 40) || m.an < 40) anota(pg, `en ${w} píxeles el botón no está bien: ${JSON.stringify(m)}`);
    if (m.nombre !== (pg.startsWith("en/") ? "Dark mode" : "Modo nocturno")) anota(pg, `el botón se llama "${m.nombre}"`);
    if (m.sobra > 1 || m.sale) anota(pg, `en ${w} píxeles la barra se corre: ${JSON.stringify(m)}`);
  }
  await p.eval(`localStorage.removeItem("tema")`);
}
await ch.cerrar(); servidor.close();
console.log(`Modo nocturno: ${PAGINAS.length} páginas y ${textos} textos medidos. Problemas: ${problemas.length}`);
problemas.forEach(x => console.log("  " + x));
process.exit(problemas.length ? 1 : 0);
