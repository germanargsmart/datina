// Prueba del laboratorio de problemas (laboratorio.html, desde el 2 de enero de 2027 en el sitio), en Chrome sin ventana y con el sitio armado.
// Controla, en menos de un minuto por parte:
//   - las 24 jurisdicciones, con sus dos problemas propios y los 29 por tema: cada uno en todas sus pantallas y sus pruebas, en 1280, 768, 390 y 320
//     píxeles. Que los 29 estén una sola vez y a la vista, y que el resaltador marque los que pesan en cada una. Sin provincia, que se abran los 29 y que
//     no se pase de Ver sin elegirla. En cada pantalla, que
//     no haya "undefined", punto y coma, rayas ni errores de concordancia, que no se corra de costado, que tenga un solo título, que cada campo tenga su
//     etiqueta, que cada botón mida al menos 44 píxeles de alto, que ninguna letra baje de 13 y que las fotos lleguen
//   - que apretando siempre "Seguir", sin contestar nada, se llegue al final
//   - las cuatro pruebas de punta a punta: medir antes y después (de las dos formas), el mapa, los números y con personas, con lo que dice la ficha
//   - el departamento, el problema propio, el ejemplo terminado, retomar lo empezado, guardar, borrar y lo que quedó guardado con una versión anterior
//   - el teclado: la línea que compara dos fotos, el foco en el título al cambiar de pantalla, el botón de volver del navegador y la ficha del celular
//   - el contraste de cada texto, de día y de noche, y el de los bordes y las marcas, y lo mismo con la letra al doble, sin nada encimado
//   - el papel: que cada problema ofrezca su PDF con la guía y las hojas, y que al imprimir la ficha salga solo ella y entre en una hoja
//   - su lugar en el sitio: la entrada que viene escrita en la página, las direcciones de un problema, de un tema y del ejemplo, la provincia elegida en
//     el sitio, que acá se usa y no se cambia, los enlaces viejos a Dato por dato y el aviso cuando los datos no llegan
// Uso: node scripts/prueba_laboratorio.mjs (la variable CHROME da la ruta de Chrome, --tiempos dice cuánto tarda cada recorrido y --parte 1/3 la
// reparte). Termina con 1 si algo falla.
import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome, espera } from "./cdp.mjs";

const SITIO = normalize(fileURLToPath(new URL("../sitio/", import.meta.url)));
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".pdf": "application/pdf" };
// como Cloudflare Pages: /laboratorio sirve laboratorio.html. Lo ya leído queda a mano, que se abre en muchas pestañas a la vez
const leidos = new Map();
const servidor = createServer((req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, "http://local").pathname);
  if (ruta.endsWith("/")) ruta += "index.html";
  else if (!/\.[a-z0-9]+$/i.test(ruta)) ruta += ".html";
  const archivo = normalize(join(SITIO, ruta));
  if (!archivo.startsWith(SITIO)) { res.writeHead(403); res.end(); return; }
  try {
    if (!leidos.has(archivo)) leidos.set(archivo, readFileSync(archivo));
    res.writeHead(200, { "Content-Type": TIPOS[extname(archivo)] || "application/octet-stream" }); res.end(leidos.get(archivo));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const B = `http://127.0.0.1:${servidor.address().port}/`, PAGINA = B + "laboratorio";
const fallas = [];
// los problemas que una jurisdicción no puede abrir porque no tiene el dato: CABA no tiene escuelas rurales
const SIN_DATO = ["02 Lejos del hospital"];
// los que no tienen ningún dato son iguales en todas las jurisdicciones: se recorren en una sola por ancho
const SIN_NINGUNO = ["inunda", "basura", "colectivo", "plaza", "comida", "canilla"];
// lo que el resaltador tiene que marcar en seis jurisdicciones, mirado en las tablas. En Mendoza, la población de 60 años o más es la sexta de las 24 pero
// queda por debajo del país: no se resalta
const PESAN = { "22": ["leer", "abandono", "dengue"], "94": ["hospital", "aulas"], "78": ["aulas"], "58": ["hospital"], "30": ["monte"], "50": ["aulas"] };

// lo que cada recorrido usa adentro de la página: tocar, escribir y mirar
const AYUDA = `
  const q = x => document.querySelector(x), qq = x => [...document.querySelectorAll(x)], F = [], DURA = "${"\\u2014\\u2013"}";
  const turno = (ms = 0) => new Promise(r => setTimeout(r, ms));
  const toca = x => { const e = typeof x === "string" && /^[#.]/.test(x) ? q(x) : document.getElementById("b-" + x); if (!e) { F.push("no está " + x); return; } if (e.disabled) F.push("apagado " + x);
    e.focus({preventScroll: true}); e.click(); if (document.activeElement === document.body) F.push("al tocar " + x + " se pierde el foco del teclado"); };
  const pone = async (x, v) => { const e = q(x); if (!e) { F.push("no está " + x); return; } e.value = v;
    e.dispatchEvent(new Event("input", {bubbles: true})); e.dispatchEvent(new Event("change", {bubbles: true})); await turno(); };
  const dice = (donde, t, que) => { const x = q(donde)?.innerText.replace(/\\s+/g, " ") || ""; if (!x.includes(t)) F.push(que + ": no dice «" + t + "»"); };
  const xs = a => qq('#app [data-a="' + a + '"]').map(e => e.dataset.x);
  const seve = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest("details:not([open]) > div"); };
  const vistos = new Set();                                          // un mismo control con la misma medida se mide una vez
  const mira = que => { const x = q("#app").innerText, roto = x.match(/.{0,40}(undefined|NaN|Infinity|null|\\[object).{0,40}/), mal = t => F.push(t + " en " + que);
    if (roto) mal("roto: " + roto[0]);
    if (x.includes(";")) mal("punto y coma");
    if ([...DURA].some(c => x.includes(c))) mal("una raya");
    const g = x.match(/¿Cuántas \\S+os\\b.{0,20}|¿Cuántos \\S+as\\b.{0,20}|las 24 provincias|\\bla Ciudad\\b|\\d,0(?! ?\\d)(?= ?%| de cada| km)|\\.\\./); if (g) mal("redacción: " + g[0]);
    if (document.documentElement.scrollWidth > innerWidth) mal("se corre de costado");
    if (qq("h1").length !== 1) mal(qq("h1").length + " títulos");
    const ids = qq("[id]").map(e => e.id), rep = ids.find((i, j) => ids.indexOf(i) !== j); if (rep) mal("el id " + rep + " está repetido");
    for (const e of qq("#app :is(button, select, input, textarea, summary, a.borde, a.texto)")) {
      const k = e.tagName + e.className + (e.dataset.a || e.id) + que.split(",").pop(); if (vistos.has(k) || !seve(e)) continue; vistos.add(k);
      const r = (e.type === "checkbox" ? e.closest("label") : e).getBoundingClientRect();
      if (r.height < 43.5 || r.width < (e.closest("#pasos") ? 24 : 43.5)) mal("mide " + Math.round(r.width) + " x " + Math.round(r.height) + " " + (e.id || e.className));
      if (e.matches("button, summary, a") ? !(e.innerText.trim() || e.ariaLabel) : !(e.labels?.length || e.ariaLabel)) mal("sin nombre " + (e.id || e.outerHTML.slice(0, 60)));
      if (e.matches("input, select, textarea") && parseFloat(getComputedStyle(e).fontSize) < 16) mal("la letra de " + e.id + " hace zoom en el iPhone"); }
    for (const e of qq("#app :is(p, span, small, b, li, a, label, td, th, h1, h2, h3, button, em)")) {
      const k = "letra" + e.tagName + e.className + e.parentElement.className; if (vistos.has(k)) continue; vistos.add(k);
      if (parseFloat(getComputedStyle(e).fontSize) < 13 && e.innerText?.trim()) mal("letra de " + getComputedStyle(e).fontSize + " (" + e.innerText.slice(0, 30) + ")"); } };
  // el PDF con la guía docente y las hojas: el del problema que está abierto, con el mismo texto en Ver y en "Para usarlo en clase" de los otros pasos
  const HOJAS = new Set(), hojas = (donde, que) => { const a = q(donde + ' a[href^="hojas/"]'), h = a?.getAttribute("href") || ""; HOJAS.add(h);
    const n = (q("#rot b")?.textContent || "").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().match(/[a-z0-9]+/g)?.join("-");
    if (h !== "hojas/" + n + ".pdf" || a.target !== "_blank" || a.textContent !== "Bajar las hojas en PDF, se abre aparte") F.push("las hojas en " + que + " no son las de " + n + ": " + (a?.outerHTML.slice(0, 80) || "no están")); };
  // que nada se encime en los renglones con varias cosas: se mide el texto y no su caja, porque lo que no entra se sale de ella
  const caja = e => { if (e.matches(".quien")) return e.getBoundingClientRect(); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), R = [];
    while (w.nextNode()) if (!w.currentNode.parentElement.closest(".sr")) { const r = document.createRange(); r.selectNode(w.currentNode); R.push(...r.getClientRects()); }
    return {left: Math.min(...R.map(r => r.left)), right: Math.max(...R.map(r => r.right)), top: Math.min(...R.map(r => r.top)), bottom: Math.max(...R.map(r => r.bottom))}; };
  const pisan = que => { for (const g of qq("#rot, #pasos, #pie, .tres, .tramo, .otras, .fechas")) { const L = [...g.children].filter(seve).map(e => [e, caja(e)]);
    for (const [i, [e, a]] of L.entries()) for (const [o, b] of L.slice(i + 1)) if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) F.push("se enciman " + (e.id || e.className) + " y " + (o.id || o.className) + " en " + que); } };
  // las fotos que esperan a estar a la vista se piden acá. Una que ya llegó no se vuelve a mirar
  const yaLlego = new Set(), llegan = async (donde, que) => { for (const i of qq(donde + " img")) { if (yaLlego.has(i.src)) continue; yaLlego.add(i.src); i.loading = "eager";
    if (!i.complete) await Promise.race([new Promise(r => { i.onload = i.onerror = r; }), turno(5000)]); if (!i.naturalWidth) F.push("no llega " + i.src.split("/").pop() + " en " + que); } };
  // el contraste de cada texto con el fondo que tiene detrás, el primero que no es transparente
  const nums = s => s.match(/[\\d.]+/g).map(Number), luz = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const razon = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const fondo = e => { for (; e; e = e.parentElement) { const c = nums(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0) return c.slice(0, 3); } return [255, 255, 255]; };
  const contraste = que => { const w = document.createTreeWalker(q("#laboratorio"), NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const t = w.currentNode.data.trim(), e = w.currentNode.parentElement; if (!t || e.closest("script, style, svg, option, .sr") || !seve(e)) continue;
      const s = getComputedStyle(e), c = nums(s.color).slice(0, 3), f = fondo(e), g = parseFloat(s.fontSize), grande = g >= 24 || (g >= 18.66 && s.fontWeight >= 700), r = razon(c, f);
      if (r < (grande ? 3 : 4.5) - .005) F.push("contraste de " + r.toFixed(2) + " en " + que + " («" + t.slice(0, 30) + "»)"); } };`;

// las pestañas corren a la vez: sin las tres primeras opciones, Chrome frena los relojes de las que no están adelante. Sin la cuarta, deja de anotar la
// dirección de cada pantalla cuando cambian muchas por segundo, que acá pasa y con una persona no
const ch = await abrirChrome(9500 + Math.floor(Math.random() * 400), ["--disable-background-timer-throttling", "--disable-renderer-backgrounding",
  "--disable-backgrounding-occluded-windows", "--disable-ipc-flooding-protection"]);
async function cierra(c) { const p = await c.pestana(); await Promise.race([p.send("Browser.close"), espera(1000)]).catch(() => {}); await c.cerrar(); }
async function abrir(ancho, alto = 800, noche = false, navegador = ch, mas = "") {
  const p = await navegador.pestana();
  await p.tamano(ancho, alto);
  if (noche) await p.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
  await p.ir(PAGINA + mas, 0);
  await listo(p);
  return p;
}
// los datos llegan después que la página: se espera a que el laboratorio esté andando
async function listo(p) {
  for (let i = 0; i < 400; i++) { if (await p.eval(`!!document.getElementById("lab")?.dataset.forma`)) return; await espera(25); }
  throw new Error("el laboratorio no arrancó en diez segundos");
}
// la misma dirección otra vez, como con el botón de recargar
async function recarga(p) { await p.eval(`document.getElementById("lab").dataset.forma = ""`); await p.send("Page.reload"); await espera(150); await listo(p); await espera(50); }
// --parte 1/3, 2/3 y 3/3 la reparten en tres corridas que se pueden hacer a la vez: todas las pantallas, los casos, y los colores con el teclado
const TIEMPOS = process.argv.includes("--tiempos"), PARTE = +(process.argv[process.argv.indexOf("--parte") + 1] || "").split("/")[0] || 0, toca = k => !PARTE || PARTE === k;
async function recorrido(nombre, ancho, codigo, noche, navegador) {
  const p = await abrir(ancho, 800, noche, navegador), t0 = Date.now();
  try {
    const r = await p.eval(`(async () => { ${AYUDA} const r = await (async () => { ${codigo} })(); return {F, r}; })()`);
    fallas.push(...[...r.F, ...p.errores].map(f => `${nombre}, ${ancho}${noche ? " de noche" : ""}: ${f}`));
    return r.r;
  } catch (e) { fallas.push(`${nombre}, ${ancho}: ${e.message.slice(0, 300)}`); }
  finally { if (TIEMPOS) console.log(`${nombre}, ${ancho}: ${((Date.now() - t0) / 1000).toFixed(1)} s`); }
}

// todo lo que se puede abrir: cada jurisdicción y cada problema, en todas sus pantallas y sus pruebas
const todo = (parte, partes) => `
  const sin = new Set(); let n = 0; const ve = w => { mira(w); n++; };
  const P = qq("#pv option").map(o => o.value).filter(Boolean); if (P.length !== 24) F.push("hay " + P.length + " jurisdicciones");
  ve("todo el país, entrada"); toca("todos-1"); ve("los 48 lugares, entrada"); if (qq(".muro .lugar").length !== 48) F.push("hay " + qq(".muro .lugar").length + " lugares");
  toca("temas-1"); if (document.activeElement.id !== "q-temas") F.push("Empezar por un tema no lleva a los temas"); if (q(".temas mark")) F.push("sin provincia hay algo resaltado");
  // sin provincia se abren los 29. El que tiene un dato por provincia la pide, y hasta elegirla no se pasa de Ver
  const sinella = qq('.temas [data-a="tema"]').map(e => e.dataset.x); let piden = 0; if (sinella.length !== 29) F.push("sin provincia hay " + sinella.length + " problemas por tema");
  for (const t of sinella) { toca("tema-" + t); ve("todo el país " + t + ", Ver"); if (q("#pv")) { piden++; if (q("#b-sig")) F.push(t + ": deja seguir sin provincia"); toca("#p-4");
      if (document.activeElement.id !== "pv" || !q("#avi").textContent) F.push(t + ": saltar de paso no lleva a elegir la provincia");
      const a = q("#avi").getBoundingClientRect(), s = q("#pv").getBoundingClientRect(); if (a.top < s.bottom && a.bottom > s.top) F.push(t + ": el aviso tapa la lista de provincias"); location.hash = "probar"; await turno(30); if (!q("#pv")) F.push(t + ": la dirección deja pasar sin provincia"); }
    else if (!q("#b-sig")) F.push(t + ": no deja seguir"); toca("paso--1"); } if (piden !== 16) F.push(piden + " problemas piden la provincia, y son 16");
  for (const [j, v] of P.entries()) { if (j % ${partes} !== ${parte}) continue;
    await pone("#pv", v); ve(v + ", entrada"); await llegan("#ent", v);
    const propios = qq('.dos [data-a="tema"]').map(e => e.dataset.x), temas = qq('.temas [data-a="tema"]').map(e => e.dataset.x), marcados = qq(".temas mark").map(e => e.closest("button").dataset.x);
    if (propios.length !== 2) F.push(v + " tiene " + propios.length + " problemas propios");
    for (const e of qq(".temas .sin")) { sin.add(v + " " + e.firstChild.data); temas.push("sin"); }
    if (temas.length !== 29 || new Set(temas).size !== 29) F.push(v + " tiene " + new Set(temas).size + " problemas por tema");
    if (marcados.length < 1 || marcados.length > 3 || !q(".temas > p").textContent.startsWith("Resaltamos " + ["", "uno", "dos", "tres"][marcados.length] + " que")) F.push(v + ": resaltados " + marcados.length);
    const P0 = ${JSON.stringify(PESAN)}[v]; if (P0 && P0.join() !== [...P0].filter(x => marcados.includes(x)).join() || P0 && P0.length !== marcados.length) F.push(v + ": resalta " + marcados);
    for (const T of [propios, temas]) {
      for (const t of T) { const d = v + " " + t; if (t === "sin" || (${JSON.stringify(SIN_NINGUNO)}.includes(t) && j >= ${partes})) continue;
        toca("tema-" + t); ve(d + ", Ver"); hojas(".papel", d + ", Ver"); await llegan("#lado", d);
        if (q("#dp")) { const o = qq("#dp option").map(e => e.value).filter(Boolean);
          for (const c of [o[0], o[o.length >> 1], o[o.length - 1]]) { await pone("#dp", c); ve(d + " " + c + ", departamento"); } }
        if (q("#cmp")) { await pone("#cmp", v === "38" ? "66" : "38"); ve(d + ", comparar"); }
        toca("#b-sig"); toca("no-0"); toca("no-2"); ve(d + ", averiguar");
        toca("#b-sig"); ve(d + ", Escuchar"); hojas(".clase", d + ", Escuchar"); toca("con-1"); toca("ya-1"); ve(d + ", Escuchar con alguien");
        toca("#b-sig"); ve(d + ", Desarmar"); toca("pasa-s"); ve(d + ", cómo lo sabe"); toca("sabe-1"); toca("pasa-n"); toca("pasa-d"); toca("pasa-d"); toca("pasa-d"); ve(d + ", Desarmar con causas");
        toca("#b-sig"); ve(d + ", Elegir"); toca("foco-0"); toca("dec-3"); toca("id-1"); ve(d + ", Elegir con una idea");
        toca("#b-sig"); ve(d + ", Probar");
        const B = q('#app [data-a="ban"]') ? xs("ban") : [""];
        for (const b of B) { if (b) { if (q("#b-ed-ban")) toca("ed-ban"); toca("ban-" + b); ve(d + ", prueba " + b); }
          if (q("#b-modo-d")) for (const m of ["p", "d"]) { toca("modo-" + m); q("#d-toma-a").open = true; await turno(); await pone("#med-" + (m === "p" ? "pa" : "a") + "-0", "12"); await pone("#med-" + (m === "p" ? "pa" : "a") + "-1", "9"); ve(d + ", medir de la forma " + m); }
          if (q("#q-numeros")) for (const g of xs("gnum")) { toca("gnum-" + g); ve(d + " " + g + ", meta"); toca("rnum-0"); toca("#b-vnum"); ve(d + " " + g + ", resultado"); toca("renum-0"); }
          if (q("#lug")) { await pone("#lug", q("#lug").options[1].value); toca("rmapa-1"); toca("#b-vmapa"); ve(d + ", en el mapa"); } }
        toca("#b-sig"); ve(d + ", Mover"); toca("#b-sig"); ve(d + ", Dejar"); hojas(".clase", d + ", Dejar"); await llegan("#lado", d);
        toca("paso--1");
      } }
    toca("borra-1"); toca("borra-2"); if (q("#b-borra-1")) F.push("no borró todo"); }
  return {sin: [...sin], n, hojas: [...HOJAS]};`;

// sin contestar nada se llega al final, y la barra no deja de estar
const SEGUIR = `
  for (const [t, v] of [["p38a", "38"], ["hospital", "38"], ["medicos", "02"], ["pantallas", ""], ["compu", ""], ["basura", ""], ["propio", ""]]) {
    await pone("#pv", v); toca("tema-" + t); if (t === "compu") await pone("#pv", "18");
    let k = 0; while (q("#b-sig") && k < 20) { toca("#b-sig"); mira(t + ", sin contestar"); k++; }
    if (k !== 7 || !q("#b-copiar-1")) F.push(t + ": con Seguir se llegó en " + k + " pasos y no en 7"); toca("paso--1"); }
  if (q("#b-borra-1")) F.push("mirar sin escribir quedó como algo empezado");`;

// de Desarmar a Elegir, con tres causas y una idea
const CON_IDEA = `toca("#p-2"); for (const s of [0, 1, 2]) { toca("pasa-s"); toca("sabe-" + s); } toca("#b-sig"); toca("foco-0"); toca("dec-0"); toca("id-0"); await pone("#afu", "Quienes viven lejos"); toca("#b-sig");`;

const cinco = (tema) => `
  toca("tema-${tema}"); toca("#b-sig"); await pone("#ini", "Hay pocos."); ${CON_IDEA}
  toca("ban-medir"); await pone("#med-esp", "20"); q("#d-toma-a").open = true; await turno(); for (const [i, x] of ["12", "15", "9", "14", "10"].entries()) await pone("#med-a-" + i, x);
  dice("#zona", "12 ", "el promedio de los cinco días"); await pone("#med-cam", "Una sola cosa"); await pone("#med-meta", "6");
  q("#d-toma-b").open = true; await turno(); for (const [i, x] of ["6", "5", "7", "4", "3"].entries()) await pone("#med-b-" + i, x);
  mira("el antes y el después, medir"); toca("#p-6"); dice("#hoja", "Pasó de 12 a 5 en promedio", "la ficha"); dice("#hoja", "Quienes viven lejos", "a quién deja afuera");`;

const varias = (pv, tema) => `
  await pone("#pv", "${pv}"); toca("tema-${tema}"); ${CON_IDEA} toca("ban-medir"); await pone("#med-esp", "5"); q("#d-toma-a").open = true; await turno();
  await pone("#med-pa-0", "20"); await pone("#med-pa-1", "25");
  dice("#zona", "No pueden ser más que el total", "más casos que el total"); await pone("#med-pa-1", "7"); dice("#zona", "7 de 20 ", "lo medido"); dice("#zona", "o 3,5 de cada 10", "lo medido");
  await pone("#med-que", "Litros de agua que usa la escuela"); dice("#zona", "¿Cuántas preguntaste o miraste, en total?", "con otra cosa para contar, sin la unidad del problema");
  dice("#zona", "7 de 20, o 3,5", "con otra cosa para contar"); await pone("#med-cam", "Un cartel"); await pone("#med-meta", "6"); q("#d-toma-b").open = true; await turno();
  await pone("#med-pb-0", "10"); await pone("#med-pb-1", "5");
  dice("#zona", "De 3,5 a 5 de cada 10.", "el resultado"); dice("#zona", "El total no es el mismo", "el aviso de totales distintos"); mira("la segunda medición, medir");
  toca("#p-6"); for (const t of ["Pasó de 3,5 a 5 de cada 10, así que no llegó", "6 de cada 10 o más"]) dice("#hoja", t, "la ficha");`;

// el hospital de Jujuy: las cifras que también están en la guía y en la mesa de pruebas en papel
const MAPA = `
  await pone("#pv", "38"); toca("tema-hospital"); toca("#p-4"); toca("ban-mapa"); toca("corte-30");
  dice("#zona", "Hoy son 36 de 109 las secundarias rurales a más de 30 km", "el punto de partida");
  await pone("#lug", "Lagunillas"); toca("rmapa-0"); toca("#b-vmapa"); dice("#zona", "a 79,3 km", "la primera prueba"); mira("la primera prueba, mapa");
  await pone("#lug", "Catua"); toca("rmapa-1"); toca("#b-vmapa"); dice("#zona", "Segunda prueba", "la segunda prueba"); mira("la segunda prueba, mapa");
  toca("#p-6"); dice("#hoja", "Lagunillas", "la ficha"); dice("#hoja", "Catua", "la ficha");
  // y tocando el mapa se elige la escuela que está debajo del dedo
  toca("#p-4"); toca("remapa-0"); const c = qq("#mb circle.lejos")[3].getBoundingClientRect(); q("#mb").dispatchEvent(new MouseEvent("click", {bubbles: true, clientX: c.x + c.width / 2, clientY: c.y + c.height / 2}));
  if (!q("#lug").value) F.push("tocar el mapa no elige un lugar");`;

const PERSONAS = `
  toca("tema-ia"); toca("#p-4"); toca("ban-personas"); await pone("#pn", "5"); await pone("#pm", "4"); await pone("#r1", "3");
  dice("#zona", "No llegó a lo que fijaste antes", "la primera versión"); await pone("#per-cam", "El orden"); await pone("#r2", "5"); dice("#zona", "3 de 5, y después 5 de 5", "la segunda versión");
  mira("con personas, probar"); toca("#p-6"); dice("#hoja", "mostramos la idea. Funciona si lo logran 4 de 5", "la ficha sin decir qué se mostró"); dice("#hoja", "Segunda versión, 5 de 5", "la ficha");
  toca("#p-4"); await pone("#per-que", "Un aviso en papel"); toca("#p-6"); dice("#hoja", "Con personas: Un aviso en papel", "la ficha");`;

const DEPARTAMENTO = `
  await pone("#pv", "66"); toca("tema-cocina"); await pone("#dp", qq("#dp option").find(o => o.textContent === "Rivadavia").value);
  dice("#zona", "En Rivadavia", "el departamento"); toca("#p-4"); toca("ban-numeros"); toca("gnum-prov"); toca("rnum-1"); toca("#b-vnum"); mira("los números de un departamento, números");
  dice("#rot", "Rivadavia, Salta", "el título"); toca("#p-6"); dice("#hoja", "Rivadavia", "la ficha");`;

const PROPIO = `
  toca("tema-propio"); await pone("#tit", "El patio se inunda"); dice("#rot", "El patio se inunda", "el encabezado"); toca("#p-4"); toca("ban-medir");
  await pone("#med-que", "Baldosas con agua"); q("#d-toma-a").open = true; await turno(); for (const [i, x] of ["4", "6"].entries()) await pone("#med-a-" + i, x);
  dice("#zona", "5 en promedio, con 2 mediciones", "lo medido"); mira("el problema propio, medir"); toca("#p-6"); dice("#hoja", "El patio se inunda", "la ficha");`;

// la causa propia, sacar una, volver atrás en el mazo, la nota y las tareas que quedan
const CAUSAS = `
  await pone("#pv", "38"); toca("tema-p38a"); toca("#p-1"); toca("con-0"); toca("pen-1"); toca("#p-2"); const t = q("#q-carta").textContent; toca("pasa-s"); toca("sabe-0"); toca("vuelve-1");
  if (q("#q-carta").textContent !== t || q(".causas")) F.push("Volver a la anterior no vuelve"); toca("pasa-d"); toca("pasa-d"); toca("pasa-d"); await pone("#otra", "El pozo se secó"); toca("suma-1"); toca("marca-0-1");
  dice("#zona", "El pozo se secó Me lo contaron", "la causa propia"); toca("#p-3"); toca("foco-0"); toca("dec-1"); toca("id-3"); await pone("#ideas-3", "Un registro del pozo");
  toca("#p-5"); if (q("#qui").value !== "El municipio") F.push("la nota no quedó dirigida a quien decide"); await pone("#ped", "Una copia de la última medición"); await pone("#fec", "2027-04-09");
  for (const x of ["Para: el municipio", "el pozo se secó. Nos la contó gente del lugar.", "Queremos probar una idea chica: un registro del pozo.", "Les pedimos: una copia", "9 de abril de 2027"]) dice("#nota", x, "la nota");
  toca("#p-6"); dice("#hoja", "Mandarle la nota al municipio", "lo que falta"); dice("#hoja", "Volver a preguntar el 09/04/2027", "lo que falta"); dice("#hoja", "Hablar con", "lo que falta");
  if (!/Averiguar si acá pasa esto: ".+", ".+" [ye] ".+"/.test(q("#hoja").innerText)) F.push("las dudas no van con comas y una sola y"); toca("#p-2"); toca("saca-0"); if (q(".causas")) F.push("no se sacó la causa");`;

// lo empezado en un problema no se pierde por abrir otro
const RETOMAR = `
  await pone("#pv", "38"); toca("tema-p38a"); toca("#b-sig"); await pone("#ini", "Falta agua."); toca("#p-3"); toca("paso--1"); dice(".sigue", "Ibas por Elegir", "lo empezado");
  await pone("#pv", "66"); toca("tema-calor"); toca("#b-sig"); await pone("#ini", "Hace más calor."); toca("paso--1"); if (qq(".sigue button").length !== 2) F.push("lo empezado no son dos");
  toca("sigue-p38a"); dice("#h1", "¿Por dónde se puede entrar?", "retomar"); toca("#p-6"); dice("#hoja", "Falta agua.", "lo retomado"); toca("guarda-1");
  if (!localStorage.getItem("lab2")?.includes("Falta agua")) F.push("no se guardó en el aparato"); toca("olvida-1"); if (localStorage.getItem("lab2")) F.push("sigue guardado en el aparato");
  toca("paso--1"); toca("borra-1"); dice("#fin", "Sí, borrar todo", "se pide dos veces"); toca("borra-2"); if (q(".sigue") || sessionStorage.getItem("lab2").includes("Falta")) F.push("quedó algo después de borrar");`;

const EJEMPLO = `
  toca("ejemplo-1"); mira("el ejemplo, ejemplo"); dice("#hoja", "Ejemplo inventado, con datos reales", "el ejemplo"); dice("#hoja", "A quién deja afuera", "el ejemplo"); if (q("#pasos")) F.push("el ejemplo muestra los pasos");
  const s = JSON.parse(sessionStorage.getItem("lab2")); delete s.ej; delete s.afu; delete s.med; delete s.vis; delete s.u; s.ideas.pop(); sessionStorage.setItem("lab2", JSON.stringify(s));`;

// un recorrido por cada clase de pantalla, mirando el contraste de cada texto
const COLORES = `
  const w = t => { mira(t); contraste(t); pisan(t); };
  w("la entrada, color"); await pone("#pv", "38"); w("Jujuy, color"); toca("tema-p38a"); w("Ver, color"); toca("#b-sig"); toca("no-0"); w("averiguar, color"); toca("#b-sig"); toca("con-0"); toca("ya-1"); q("#d-clase").open = true; await turno(); w("Escuchar, color");
  toca("#b-sig"); toca("pasa-s"); w("Desarmar, color"); toca("sabe-0"); await pone("#otra", "Otra"); toca("suma-1"); w("las causas, color"); toca("#b-sig"); toca("foco-0"); toca("dec-2"); toca("id-1"); w("Elegir, color"); toca("#b-sig"); toca("ban-medir");
  for (const x of ["a", "b"]) q("#d-toma-" + x).open = true; await turno(); await pone("#med-a-0", "4"); w("medir, color"); toca("modo-p"); await pone("#med-pa-0", "4"); await pone("#med-pa-1", "9"); w("el aviso de error, color"); toca("ed-ban"); toca("ban-personas"); await pone("#r1", "2"); w("personas, color");
  toca("#b-sig"); w("Mover, color"); toca("conota-1"); await turno(60); w("un aviso, color"); toca("#b-sig"); w("Dejar, color"); toca("paso--1"); w("con algo empezado, color"); toca("tema-hospital"); await pone("#cmp", "66"); q("#d-tabla").open = true; await turno(); w("el hospital, color");
  toca("#p-4"); toca("ban-mapa"); await pone("#lug", "Catua"); w("el mapa, color"); toca("rmapa-0"); toca("#b-vmapa"); w("el mapa con resultado, color"); toca("paso--1"); toca("tema-cocina"); toca("#p-4"); toca("ban-numeros"); toca("gnum-pais"); w("los números, color"); toca("rnum-0"); toca("#b-vnum"); w("los números con resultado, color");
  toca("paso--1"); toca("tema-pantallas"); w("con un dato del país, color"); toca("paso--1"); toca("tema-basura"); w("sin ningún dato, color"); toca("paso--1"); await pone("#pv", ""); toca("tema-compu"); toca("#p-4"); await turno(60); w("sin provincia, color");
  // lo que no es texto: los bordes de los campos, las marcas y el foco, al menos 3 a 1
  const v = n => { const e = document.createElement("i"); e.style.color = "var(--" + n + ")"; q("#lab").append(e); const c = nums(getComputedStyle(e).color).slice(0, 3); e.remove(); return c; };
  for (const [a, b] of [["borde", "bg"], ["borde", "sup"], ["azul", "bg"], ["azul", "sup"], ["azul", "sup2"], ["azul", "agua"], ["lleno", "bg"]]) { const r = razon(v(a), v(b)); if (r < 3) F.push("--" + a + " sobre --" + b + ": " + r.toFixed(2)); }`;

// con las teclas de verdad: lo que hace Chrome cuando se aprietan
async function teclado() {
  const p = await abrir(390, 844), F = [], t0 = Date.now();
  await p.send("Page.bringToFront");                                 // las teclas van a la pestaña que está adelante
  const ok = (si, t) => { if (!si) F.push(t); };
  const tecla = async (key, n = 1, mas = {}) => { const c = { Tab: 9, Enter: 13, Escape: 27, ArrowRight: 39, ArrowLeft: 37 }[key];
    for (let i = 0; i < n; i++) for (const type of ["keyDown", "keyUp"]) await p.send("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: c, ...(key === "Enter" && type === "keyDown" ? { text: "\r" } : {}), ...mas }); await espera(40); };
  const foco = () => p.eval("document.activeElement.id || document.activeElement.className || document.activeElement.tagName");
  await p.eval(`(() => { const s = document.getElementById("pv"); s.value = "38"; s.dispatchEvent(new Event("change", {bubbles: true})); document.getElementById("b-tema-p38a").focus(); })()`);
  await tecla("Enter"); ok(await foco() === "h1", "al abrir un problema el foco no va al título");
  for (let i = 0; i < 4 && await foco() !== "corre"; i++) await tecla("Tab");
  ok(await foco() === "corre", "no se llega a la línea de las dos fotos con Tab"); await tecla("ArrowRight", 20);
  ok(await p.eval(`document.querySelector(".par").style.getPropertyValue("--x") > 60 && /%/.test(document.getElementById("corre").getAttribute("aria-valuetext"))`), "la línea de las dos fotos no se mueve con las flechas");
  for (let i = 0; i < 12 && await foco() !== "b-sig"; i++) { await tecla("Tab");
    ok(await p.eval("(() => { const e = document.activeElement, s = getComputedStyle(e); return e === document.body || s.outlineStyle !== 'none' || e.id === 'corre'; })()"), `no se ve el foco en ${await foco()}`); }
  await tecla("Enter"); ok(await p.eval("location.hash") === "#averiguar" && await foco() === "h1", "Seguir con el teclado no pasa de pantalla");
  await p.eval(`document.getElementById("b-sig").click()`); await espera(60); await p.eval("history.back()"); await espera(150);
  ok(await p.eval("location.hash") === "#averiguar" && /falta\s+saber/.test(await p.eval(`document.getElementById("h1").textContent`)), "el botón de volver del navegador no vuelve una pantalla");
  await p.eval(`document.getElementById("b-ficha-1").focus()`); await tecla("Enter"); ok(await p.eval(`document.getElementById("dlg").open`), "la ficha no se abre con el teclado");
  await tecla("Escape"); ok(!await p.eval(`document.getElementById("dlg").open`) && await foco() === "b-ficha-1", "la ficha no se cierra con Escape, o no devuelve el foco");
  // nada que reciba el foco queda tapado por las barras de arriba y de abajo
  await p.eval(`(() => { document.getElementById("p-2").click(); document.getElementById("h1").focus(); scrollTo(0, 0); })()`);
  for (let i = 0; i < 9; i++) { await tecla("Tab"); const t = await p.eval(`(() => { const e = document.activeElement; if (e.closest("#enc, #pie")) return ""; const r = e.getBoundingClientRect(), x = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e.contains(x) || x?.contains(e) ? "" : e.id; })()`); ok(!t, `el foco queda tapado en ${t}`); }
  // al volver a abrir la pestaña sigue en la misma pantalla
  await recarga(p); ok(await p.eval("location.hash") === "#desarmar" && /Por qué pasa/.test(await p.eval(`document.getElementById("h1").textContent`)), "al volver a abrir no está en la misma pantalla");
  fallas.push(...[...F, ...p.errores].map(f => `el teclado: ${f}`));
  if (TIEMPOS) console.log(`el teclado: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

// lo guardado con una versión sin los campos nuevos: se vuelve a abrir en la misma pestaña. En la entrada queda para retomarlo
async function guardado() {
  const p = await abrir(1280);
  const uno = await p.eval(`(async () => { ${AYUDA} ${EJEMPLO} return F; })()`);
  await p.ir(PAGINA + "?problema=hospital-38#dejar", 0); await listo(p); await espera(50);
  const dos = await p.eval(`(async () => { ${AYUDA} mira("lo guardado, Dejar"); dice("#hoja", "A quién escuchamos", "lo guardado"); toca("#p-3"); if (!q("#afu")) F.push("sin el campo nuevo"); if (!q("#b-id-3")) F.push("sin la idea propia"); return F; })()`);
  await p.ir(PAGINA, 0); await listo(p); if (!await p.eval(`!!document.getElementById("b-sigue-hospital-38")`)) dos.push("en la entrada no se puede retomar lo guardado");
  fallas.push(...[...uno, ...dos, ...p.errores].map(f => "el ejemplo: " + f));
}

// la ficha en papel: el botón imprime, sale solo la ficha y entera, con su renglón para el nombre y su dirección, y una terminada entra en una hoja. En los
// navegadores de adentro de otras aplicaciones, que no imprimen, el botón no está
async function enPapel(ancho) {
  const F = [], t0 = Date.now(), p = await abrir(ancho), ok = (si, t) => { if (!si) F.push(t); };
  const hojas = async () => (Buffer.from((await p.send("Page.printToPDF", { paperWidth: 8.27, paperHeight: 11.69 })).data, "base64").toString("latin1").match(/\/Type \/Page\b(?!s)/g) || []).length;
  const seVe = () => p.eval(`(() => { const ve = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, h = document.getElementById("hoja"), L = [...document.querySelectorAll("body *")].filter(e => ve(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    return { afuera: [...new Set(L.filter(e => !h?.contains(e)).map(e => (e.id || e.className || e.tagName) + " «" + e.textContent.trim().slice(0, 30) + "»"))].slice(0, 4), fotos: [...document.querySelectorAll("#lab :is(img, svg)")].filter(ve).length,
      dice: h?.innerText.replace(/\\s+/g, " ") || "", alto: h ? h.scrollHeight - h.clientHeight : 0, tinta: getComputedStyle(h?.querySelector("p") || document.body).color }; })()`);
  await p.eval(`window.print = () => { window.imprimio = (window.imprimio || 0) + 1; }`);
  F.push(...await p.eval(`(async () => { ${AYUDA} ${EJEMPLO} toca("imprime-1"); if (window.imprimio !== 1) F.push("Imprimir la ficha no imprime el ejemplo"); return F; })()`));
  const papel = async (que, dice, maximo) => { await p.send("Emulation.setEmulatedMedia", { media: "print" }); const r = await seVe(); await p.send("Emulation.setEmulatedMedia", { media: "" });
    ok(!r.afuera.length, `${que}: al imprimir sale algo que no es la ficha: ${r.afuera.join(", ")}`); ok(!r.fotos, `${que}: salen ${r.fotos} imágenes`); ok(r.alto <= 1, `${que}: la ficha queda cortada`);
    for (const x of dice) ok(r.dice.includes(x), `${que}: en papel no dice «${x}»`); const n = await hojas(); ok(n <= maximo, `${que}: ocupa ${n} hojas y van ${maximo}`); };
  await papel("el ejemplo", ["Ejemplo inventado", "Lo que queda para quien siga", "/laboratorio?problema=ejemplo"], 1);
  await p.ir(PAGINA + "?problema=hospital-38#dejar", 0); await listo(p); await espera(50);
  await p.eval(`window.print = () => { window.imprimio = (window.imprimio || 0) + 1; }`);
  F.push(...await p.eval(`(async () => { ${AYUDA} toca("imprime-1"); if (window.imprimio !== 1) F.push("Imprimir la ficha no imprime"); if (qq("#hoja .firma, #hoja .dir").some(seve)) F.push("lo que es solo del papel se ve en la pantalla"); return F; })()`));
  await papel("la ficha", ["Quién la hizo", "de " + new Date().getFullYear(), "Lo que falta hacer", "/laboratorio?problema=hospital-38"], 1);
  await p.eval(`document.getElementById("p-2").click()`); await espera(80); await papel("la ficha a mitad de camino", ["Quién la hizo", "El problema"], 1);
  F.push(...p.errores); fallas.push(...[...new Set(F)].map(f => `en papel, ${ancho}: ${f}`)); await p.eval(`sessionStorage.clear()`);
  const q = await ch.pestana(); await q.tamano(390, 800); await q.send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Linux; Android 15; wv) AppleWebKit/537.36 Chrome/141.0 Mobile Safari/537.36 Instagram 400.0.0" });
  await q.ir(PAGINA + "?problema=ejemplo", 0); await listo(q); if (await q.eval(`!!document.getElementById("b-imprime-1")`)) fallas.push("el botón de imprimir está adentro de Instagram, donde no anda");
  await q.send("Page.close").catch(() => {}); if (TIEMPOS) console.log(`en papel, ${ancho}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

// lo que no depende de las pantallas sino de estar en el sitio. Los casos van de a uno: la provincia elegida y lo guardado se comparten entre pestañas
async function enElSitio() {
  const t0 = Date.now(), F = [], ok = (si, t) => { if (!si) F.push(t); };
  const html = readFileSync(join(SITIO, "laboratorio.html"), "utf8").replace(/&nbsp;/g, " "); // las dos últimas palabras de cada título van unidas
  ok(/<a class="borde" href="hojas\/en-blanco\.pdf"[^>]*>.*?Bajar las hojas en blanco/.test(html), "la entrada no ofrece las hojas en blanco");
  ok(/<div id="app">\s*<div id="ent">/.test(html) && html.includes("Algunos de los 48 lugares") && html.includes("O empezá por un tema"), "la entrada no viene escrita en la página");
  const ve = async (mas, antes = "", ancho = 1280) => {
    const p = await ch.pestana(); await p.tamano(ancho, 800);
    await p.send("Page.addScriptToEvaluateOnNewDocument", { source: `try { ${antes} } catch (e) {} addEventListener("DOMContentLoaded", () => { const e = document.getElementById("ent"); if (e) e.deLaPagina = 1; });` });
    await p.ir(PAGINA + mas, 0); await listo(p); await espera(120);
    const r = await p.eval(`(() => { const e = document.getElementById("ent"), t = document.getElementById(location.hash.slice(1)), r = t?.getBoundingClientRect(); return { url: location.pathname + location.search + location.hash, h1: document.getElementById("h1").textContent.replace(/\\s+/g, " "),
      escrita: !!e?.deLaPagina, pv: document.getElementById("pv")?.value, avi: document.getElementById("avi").textContent, sitio: localStorage.getItem("prov"), lab: document.documentElement.dataset.lab, arriba: Math.round(scrollY), y: r && Math.round(r.top), espera: document.getElementById("lab").classList.contains("espera") }; })()`);
    ok(!r.espera, `${mas || "la entrada"}: quedó esperando`);
    return [r, p];
  };
  const fin = async p => { F.push(...p.errores.map(e => "su lugar en el sitio: " + e)); await p.send("Page.close").catch(() => {}); };
  let r, p;
  [r, p] = await ve(""); ok(r.escrita && r.h1 === "¿Qué problema querés trabajar?" && r.lab === "entrada", "la entrada se dibujó de nuevo"); await fin(p);
  [r, p] = await ve("?problema=p38a"); ok(/#ver$/.test(r.url) && /litio/.test(r.h1) && r.lab === "paso", "la dirección de un problema propio no lo abre: " + JSON.stringify(r)); await fin(p);
  [r, p] = await ve("?problema=hospital-38#probar"); ok(/hospital/.test(r.h1) && r.pv === "38" && /#ver$/.test(r.url), "un enlace que manda otra persona no abre el problema desde el principio: " + JSON.stringify(r)); await fin(p);
  [r, p] = await ve("?problema=ejemplo"); ok(r.h1 === "Un ejemplo terminado" && r.lab === "paso ej", "la dirección del ejemplo no lo abre"); await fin(p);
  [r, p] = await ve("?problema=noexiste"); ok(/No encontramos ese problema/.test(r.avi) && r.url === "/laboratorio", "un problema que no existe no avisa: " + JSON.stringify(r)); await fin(p);
  // los enlaces del menú: cada tema lleva al suyo, sin quedar debajo de la barra, y todos existen
  const temas = [...new Set([...html.matchAll(/href="laboratorio#((?:el|la|las|los)-[a-z]+)"/g)].map(m => m[1]))];
  ok(temas.length === 8, `el menú lleva a ${temas.length} temas y son ocho`);
  for (const x of temas) ok(html.includes(`id="${x}"`), `el menú lleva a #${x} y no está en la página`);
  [r, p] = await ve("#la-casa"); ok(r.y >= 64 && r.y < 300, `#la-casa queda a ${r.y} píxeles de arriba`); await fin(p);
  [r, p] = await ve("#donde", "", 390); ok(r.y >= 56 && r.y < 400, `#donde queda a ${r.y} píxeles de arriba en 390`); await fin(p);
  // la provincia elegida en el sitio se usa, y la que se elige acá no cambia la del sitio. "Ver todo el país", en la barra, la saca de los dos
  [r, p] = await ve("", `localStorage.setItem("prov", "38")`); ok(r.h1 === "¿Qué problema de Jujuy querés trabajar?" && r.pv === "38", "no toma la provincia elegida en el sitio: " + JSON.stringify(r));
  r = await p.eval(`(async () => { const s = document.getElementById("pv"); s.value = "66"; s.dispatchEvent(new Event("change", {bubbles: true})); await new Promise(f => setTimeout(f, 60)); const dice = () => document.getElementById("h1").textContent.replace(/\\s+/g, " "), uno = [dice(), localStorage.getItem("prov")];
    document.getElementById("chip-borrar").click(); await new Promise(f => setTimeout(f, 60)); return [...uno, dice(), localStorage.getItem("prov") || ""]; })()`);
  ok(r.join("|") === "¿Qué problema de Salta querés trabajar?|38|¿Qué problema querés trabajar?|", "la provincia de acá y la del sitio: " + r.join(" | ")); await p.eval(`localStorage.removeItem("prov"); sessionStorage.clear()`); await fin(p);
  // la página que se llamaba Laboratorio cambió de nombre: sus enlaces viejos llegan
  p = await ch.pestana(); await p.tamano(1280, 800); await p.ir(PAGINA + "#l-pozos", 700); ok(await p.eval(`location.pathname + location.hash`) === "/dato-por-dato#l-pozos", "un enlace viejo a una pieza no llega a Dato por dato");
  // el navegador anota que dejó el pasaje animado al irse a otra página antes de mostrar esta. Pasa con todos los enlaces viejos del sitio y no se ve
  p.errores = p.errores.filter(e => !/Transition was aborted/.test(e)); await fin(p);
  // sin los datos: la entrada queda a la vista con el aviso, que se ve sin bajar. Lo que se eligió mientras tanto se hace cuando llegan
  p = await ch.pestana(); await p.tamano(390, 800); await p.send("Network.enable"); await p.send("Network.setBlockedURLs", { urls: ["*datos/laboratorio.json*"] });
  await p.ir(PAGINA, 400);
  r = await p.eval(`(async () => { const f = document.getElementById("fallo"), c = f.getBoundingClientRect(), s = document.getElementById("pv"), a = !f.hidden && c.top > 0 && c.bottom <= innerHeight && document.querySelectorAll("#lab .lugar").length > 0;
    s.value = "38"; s.dispatchEvent(new Event("change", {bubbles: true})); await new Promise(x => setTimeout(x, 300)); return [a, !f.hidden]; })()`);
  ok(r[0], "sin los datos no se ve el aviso"); ok(r[1], "sin los datos, el segundo intento no vuelve a avisar");
  await p.send("Network.setBlockedURLs", { urls: [] }); await p.eval(`document.getElementById("reintenta").click()`); await listo(p); await espera(60);
  r = await p.eval(`[document.getElementById("fallo").hidden, document.getElementById("h1").textContent.replace(/\\s+/g, " ")].join("|")`); ok(r === "true|¿Qué problema de Jujuy querés trabajar?", "Probar de nuevo no retoma lo que se eligió: " + r); await p.eval(`sessionStorage.clear()`);
  await p.send("Page.close").catch(() => {});
  fallas.push(...F); if (TIEMPOS) console.log(`su lugar en el sitio: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

try {
  const t0 = Date.now();
  const r = toca(1) ? (await Promise.all([1280, 768, 390, 320].map((w, i) => recorrido("todo", w, todo(i, 4))))).filter(Boolean) : [];
  if (toca(2)) await Promise.all([recorrido("seguir", 390, SEGUIR), recorrido("seguir", 1280, SEGUIR),
    recorrido("cinco días, basura", 1280, cinco("basura")), recorrido("cinco días, calor", 390, cinco("calor")),
    recorrido("varias, Concordia", 1280, varias("30", "p30b")), recorrido("varias, Posadas", 390, varias("54", "p54b")),
    recorrido("en el mapa", 1280, MAPA), recorrido("en el mapa", 390, MAPA), recorrido("con personas", 390, PERSONAS),
    recorrido("un departamento", 1280, DEPARTAMENTO), recorrido("el problema propio", 390, PROPIO), recorrido("las causas y la nota", 1280, CAUSAS), recorrido("retomar", 390, RETOMAR), guardado()]);
  if (toca(3)) await Promise.all([...[1280, 390].flatMap(w => [false, true].map(noche => recorrido("los colores", w, COLORES, noche)))]);
  if (toca(3)) await teclado();
  if (toca(3)) { await enPapel(1280); await enPapel(390); await enElSitio(); }
  // con la letra al doble, como la agranda quien la necesita en las opciones de su navegador
  if (toca(3)) { const g = await abrirChrome(9950 + Math.floor(Math.random() * 40), ["--blink-settings=defaultFontSize=32"]);
    try { await Promise.all([1280, 768].map(w => recorrido("con la letra al doble", w, COLORES, false, g))); } finally { await cierra(g); } }
  // cada PDF que se ofrece existe, y no sobra ninguno
  if (toca(1)) { const hay = readdirSync(join(SITIO, "hojas")).filter(n => n.endsWith(".pdf")).map(n => "hojas/" + n), van = new Set([...r.flatMap(x => x.hojas), "hojas/en-blanco.pdf"]);
    for (const h of van) if (!hay.includes(h) || readFileSync(join(SITIO, h)).subarray(0, 5).toString() !== "%PDF-") fallas.push(`las hojas que se ofrecen no están: ${h}`);
    const sobran = hay.filter(h => !van.has(h)); if (sobran.length) fallas.push(`hojas que ningún problema ofrece: ${sobran.slice(0, 5).join(", ")}`); }
  const sin = r.flatMap(x => x.sin).sort();
  if (toca(1) && String(sin) !== String(SIN_DATO)) fallas.push(`sin dato: ${sin.join(", ") || "ninguno"} y se esperaba ${SIN_DATO.join(", ")}`);
  console.log([toca(1) && `${r.reduce((x, y) => x + y.n, 0)} pantallas en las 24 jurisdicciones`, toca(2) && "las cuatro pruebas, el ejemplo y lo guardado", toca(3) && "el teclado, los colores de día y de noche y su lugar en el sitio"].filter(Boolean).join(", ") + `, en ${Math.round((Date.now() - t0) / 1000)} segundos`);
} finally { await cierra(ch); servidor.close(); }
if (fallas.length) { const u = [...new Set(fallas)]; console.error(`${u.length} fallas:\n- ${u.slice(0, 40).join("\n- ")}`); process.exit(1); }
console.log("Sin fallas");
