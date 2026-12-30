// El recorrido entero del Explorador de relaciones (30 de diciembre de 2026, docs/roadmap/INGLES.md): la página al abrirse, el diagrama y la tabla enteros,
// cada tema, cada organismo, los tipos, el buscador, el detalle de cada punto con sus enlaces, el teclado y los avisos. Da una lista de estados
// [{k, textos, otro, enlaces}] (otro: los textos marcados con otro idioma, el código del sitio), en el mismo orden en los dos idiomas (los puntos van en el orden de los datos, que es el mismo), para comparar uno con otro
// y para controlar que el castellano no cambie. Lo usa scripts/prueba_ingles_paginas.mjs con p, una pestaña de scripts/cdp.mjs con la página abierta.
//
// Suelto, guarda lo que muestra la página en 1440 y 390 píxeles, sus avisos de falla y la entrada desde una ficha (?n=), o compara dos guardados:
//   node scripts/recorrido_relaciones.mjs SITIO SALIDA.json [relaciones.html | en/relaciones.html]
//   node scripts/recorrido_relaciones.mjs --comparar ANTES.json DESPUES.json
// Termina con 1 si algo cambió. Lo que muestra una versión anterior: git archive de su commit en una carpeta temporal, y SITIO es esa carpeta.
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome, espera } from "./cdp.mjs";

// búsquedas que dan lo mismo en los dos idiomas: siglas, nombres de archivo y nada
const BUSQUEDAS = ["INDEC", "snic", "f-salarios", "deis_nacidos", "zzzz", "INDEC zzzz"];

export async function recorrerRelaciones(p) {
  for (let k = 0; k < 40 && !(await p.eval(`document.getElementById("rx-filas").rows.length > 0 || !document.getElementById("rx-error").hidden`)); k++) await espera(250);
  return p.eval(`(async () => {
    const $ = id => document.getElementById(id), estados = [], cuadro = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // los textos y los nombres accesibles de una parte, a la vista o no, en el orden de la página
    const leer = e => { const t = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) { const s = n.nodeValue.trim(); if (s && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) t.push(s); }
      [e, ...e.querySelectorAll("*")].forEach(x => ["aria-label", "title", "placeholder", "aria-roledescription"].forEach(a => x.getAttribute(a) && t.push(x.getAttribute(a)))); return t; };
    const anotar = (k, ...es) => { es = es.filter(Boolean); estados.push({k, textos: es.flatMap(leer), otro: es.flatMap(e => [...e.querySelectorAll("[lang]")].flatMap(leer)),
      enlaces: es.flatMap(e => [...e.querySelectorAll("a[href]")].map(a => a.getAttribute("href")))}); };
    const cambiar = (s, v) => { s.value = v; s.dispatchEvent(new Event("change", {bubbles: true})); };
    const buscar = async q => { $("rx-buscar").value = q; $("rx-buscar").dispatchEvent(new Event("input", {bubbles: true})); await new Promise(r => setTimeout(r, 900));
      // (el aviso para los lectores de pantalla sale 0,85 segundos después: con la máquina cargada puede tardar más)
      for (let k = 0; q && !$("rx-estado").textContent.includes(q) && k < 40; k++) await new Promise(r => setTimeout(r, 100));
      await cuadro(); };
    const vista = v => document.querySelector('#rx-vista [data-vista="' + v + '"]').click();
    const cuenta = () => [$("rx-cuenta"), $("rx-vacio-grafo"), $("rx-vacio-tabla"), $("rx-mas-filas")];
    const tecla = async t => { $("rx-svg").dispatchEvent(new KeyboardEvent("keydown", {key: t, bubbles: true})); await cuadro(); };
    const datos = await (await fetch($("relaciones").dataset.datos)).json();
    anotar("la página entera", document.body);
    vista("tabla");
    const todas = nota => { for (let i = 0; !$("rx-mas-filas").hidden && i < 60; i++) { if (nota) anotar("más filas " + i, $("rx-mas-filas")); $("rx-mas-filas").click(); } };
    todas(true);
    // cada fila, por su punto: el orden de las filas es el de los nombres, que cambia con el idioma
    for (const n of datos.nodos) anotar("fila " + n.id, document.querySelector('#rx-filas tr[data-id="' + CSS.escape(n.id) + '"]'));
    estados.push({k: "orden de la tabla", textos: [...$("rx-filas").rows].map(f => f.dataset.id), otro: [], enlaces: []});
    for (const [id] of datos.secciones) { cambiar($("rx-tema"), id); await cuadro(); anotar("tema " + id, ...cuenta(), $("rx-estado")); }
    cambiar($("rx-tema"), "");
    for (const n of datos.nodos.filter(x => x.tipo === "fuente")) { cambiar($("rx-fuente"), n.id); await cuadro(); anotar("organismo " + n.id, ...cuenta(), $("rx-estado")); }
    cambiar($("rx-tema"), datos.secciones[0][0]); cambiar($("rx-fuente"), "org:comnap"); await cuadro(); anotar("filtros sin nada", ...cuenta(), $("rx-estado"));
    cambiar($("rx-tema"), ""); cambiar($("rx-fuente"), "");
    const tipos = [...document.querySelectorAll(".rx-tipo")];
    for (const b of [0, 1, 2]) { tipos[b].click(); await cuadro(); anotar("tipos sin " + b, ...cuenta(), $("rx-estado")); }
    tipos[0].click(); tipos[1].click(); tipos.filter(b => b.getAttribute("aria-pressed") !== "true").forEach(b => b.click());
    for (const q of ${JSON.stringify(BUSQUEDAS)}) { await buscar(q); anotar("buscar " + q, ...cuenta(), $("rx-estado")); }
    await buscar("");
    vista("grafo");
    anotar("el diagrama", $("rx-svg"));
    todas();
    for (const n of datos.nodos) { document.querySelector('#rx-filas th [data-ir="' + CSS.escape(n.id) + '"]').click(); anotar("detalle " + n.id, $("rx-panel"), $("rx-saltar-tabla")); }
    $("rx-cerrar").click(); anotar("detalle cerrado", $("rx-panel"), $("rx-saltar-tabla"));
    for (const t of ["Home", "ArrowDown", "Enter", "Escape", "End", "Enter", "Escape"]) { await tecla(t); anotar("tecla " + t + " " + estados.length, $("rx-estado"), t === "Enter" && $("rx-p-titulo")); }
    return estados;
  })()`);
}

// Los problemas de la edición en inglés frente a la castellana: los estados de cada una (recorrerRelaciones) y sus datos (relaciones.json). Los mismos
// estados, los mismos enlaces (cada uno a su idioma), nada en castellano a la vista salvo lo marcado y los nombres propios, y las mismas cifras. Las de los
// textos de los datos se comparan con numeros(texto, idioma), punto por punto, porque una frase puede escribir un número con letras ("doce meses", "12")
const PROPIOS = ["¿Cómo Votó?", "Cómo Votó", "Consejo del Salario", "Liga Profesional de Fútbol", "Fédération Internationale de Football Association", "Registro de las Personas",
  "Juntos por el Cambio", "Presupuesto Abierto", "Notas de Población", "Médicos activos en Argentina", "Coalición Cívica", "Unión Cívica Radical", "Fernández de Kirchner", "La Plata", "Tierra del Fuego"];
const ES_SOLO = /(?<!\p{L})(de|del|los|las|el|la|que|para|con|una|cada|años|año|país|más|también|según|sobre|desde|hasta|entre|y|o|en|por|su|sus)(?!\p{L})|[¿¡ñÑ«»]|ciones?(?!\p{L})/iu;
export function compararRelaciones(es, en, datosEs, datosEn, enIngles, numeros) {
  const malos = [], letras = t => /\p{L}{3}/u.test(t), codigo = t => !/\s/.test(t) && /[/_.:]/.test(t) || /^(ds|org|f)[:-]\S+$/.test(t);
  if (es.map(x => x.k).join() !== en.map(x => x.k).join()) return ["los estados no son los mismos en los dos idiomas"];
  // los textos de los datos, para sacarlos de las cifras de cada estado (se comparan aparte, abajo)
  const deDatos = D => [...new Set(D.nodos.flatMap(n => [n.nombre, n.sigla, n.nota, n.fuente_texto, n.frecuencia, n.periodo, n.cobertura, n.depende, n.origen, ...(n.unidad || [])]).filter(x => x && /\d/.test(x)))].sort((a, b) => b.length - a.length);
  const resto = D => { const T = deDatos(D), hechos = new Map(); return s => { if (!hechos.has(s)) hechos.set(s, s.endsWith("…") ? "" : /\d/.test(s) ? T.reduce((t, x) => t.split(x).join(" "), s) : ""); return hechos.get(s); }; };
  // (el código del sitio es el mismo en los dos idiomas, y sus números no son cifras)
  const codigos = new Set(datosEs.nodos.concat(datosEs.aristas).flatMap(n => [n.evidencia].flat()).filter(Boolean).map(e => e.texto.trim()));
  const RES = resto(datosEs), REN = resto(datosEn), cif = (l, de, idioma) => l.flatMap(t => numeros(de(t), idioma)).sort((a, b) => a - b).join(" ");
  const castellano = new Set(es.flatMap(x => x.textos)), nombresIguales = new Set(datosEn.nodos.flatMap((n, i) => [n.nombre, n.sigla, n.depende].filter(v => v && Object.values(datosEs.nodos[i]).includes(v)))), vistos = new Set();
  // una dirección del castellano, como tiene que estar en la página en inglés: las tablas y las páginas sin inglés, en la raíz
  const enlace = u => /^datos\//.test(u) ? "../" + u : /^[\w-]+(#|$)/.test(u) && !enIngles.has(u.split("#")[0]) ? "../" + u : u;
  en.forEach((x, i) => {
    const e = es[i], otro = new Set(x.otro);
    if (x.k !== "orden de la tabla") for (const t of x.textos) {
      if (vistos.has(t) || otro.has(t) || codigo(t)) continue;
      vistos.add(t);
      // (en el diagrama los nombres largos van cortados)
      if (t.endsWith("…") && datosEn.nodos.some(n => n.nombre.startsWith(t.slice(0, -1)))) continue;
      const s = PROPIOS.reduce((a, n) => a.split(n).join(" "), t).replace(/\S*[/_]\S*/g, " ");
      if (castellano.has(t) && letras(t) && !nombresIguales.has(t) && !["Datina", "Dat", "INDEC"].includes(t)) malos.push(`${x.k}: igual que en castellano: «${t.slice(0, 140)}»`);
      else if (ES_SOLO.test(s) && !nombresIguales.has(t)) malos.push(`${x.k}: parece castellano: «${t.slice(0, 140)}»`);
      if (/\bCABA\b|undefined|NaN|\[object/.test(s)) malos.push(`${x.k}: «${t.slice(0, 140)}»`);
    }
    // (la página entera lleva la barra y el pie, que revisan las demás páginas)
    if (i && JSON.stringify([...e.enlaces].map(enlace).sort()) !== JSON.stringify([...x.enlaces].sort())) malos.push(`${x.k}: los enlaces no son los mismos: ${e.enlaces.slice(0, 4)} y ${x.enlaces.slice(0, 4)}`);
    // (con el teclado, el último punto no es el mismo: el orden es el de los nombres)
    if (!i || /^(orden|tecla) /.test(x.k)) return;
    const cifras = l => l.filter(t => !codigo(t) && !codigos.has(t)), a = cif(cifras(e.textos), RES, "es"), b = cif(cifras(x.textos), REN, "en");
    if (a !== b) malos.push(`${x.k}: las cifras no son las mismas: ${a.slice(0, 160)} y ${b.slice(0, 160)}`);
  });
  if ([...es.find(x => x.k === "orden de la tabla").textos].sort().join() !== [...en.find(x => x.k === "orden de la tabla").textos].sort().join()) malos.push("la tabla no tiene las mismas filas");
  // los datos: los mismos puntos y uniones, y las cifras de cada texto, sin las que un idioma escribe con letras
  const palabras = t => t.replace(/\bdoce\b/g, "12").replace(/\b6°? grado|\b6th[- ]grade/g, " ").replace(/(\d)(st|nd|rd|th)\b/g, "$1").replace(/\d(\.\d){2,}|\b(v|BY )\d\.0/g, " "), sinFechas = t => t.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$1 $3").replace(/\b(\d{4})-\d{2}\b/g, "$1").replace(/\b\d[TS](?=\d{4})/g, "").replace(/\bQ[1-4]\b/g, "").replace(/(\d{4})[–-](?=\d{4})/g, "$1 ").replace(/^1 a 9$/, "");
  if (JSON.stringify(datosEs.aristas) !== JSON.stringify(datosEn.aristas)) malos.push("las relaciones de los datos no son las mismas");
  // (con el dato atrasado, el castellano lleva la frecuencia dentro de la fuente)
  const de = (n, k) => k !== "fuente" ? n[k] : n.tipo === "indicador" ? `${n.fuente_texto} ${n.frecuencia}` : "";
  datosEs.nodos.forEach((n, i) => { const m = datosEn.nodos[i];
    if (m.id !== n.id) { malos.push(`datos: ${n.id} no está en su lugar`); return; }
    for (const k of ["nombre", "nota", "fuente", "periodo", "cobertura", "unidad"]) {
      const [a, b] = [[de(n, k), "es"], [de(m, k), "en"]].map(([t, id]) => numeros(sinFechas(palabras([t ?? ""].flat().join(" · "))), id).sort((x, y) => x - y).join(" "));
      if (a !== b) malos.push(`datos: ${n.id}, ${k}: las cifras no son las mismas: ${a} y ${b}: «${String(m[k]).slice(0, 200)}»`);
    }
  });
  return malos;
}

// lo de una página abierta desde el enlace de una ficha, y los avisos con un archivo que no llega
async function sueltos(p, url, bloquear) {
  const leer = () => p.eval(`({textos: ["rx-error", "rx-p-tipo", "rx-p-titulo", "rx-cuenta", "rx-p-cuerpo"].map(i => document.getElementById(i)).filter(e => !e.hidden).map(e => e.innerText.trim()), enlaces: [location.search]})`);
  const out = [];
  for (const q of ["?n=f-salarios", "?n=org%3Aindec&v=tabla", "?t=salud&q=deis", "?n=no-existe"]) { await p.ir(url + q, 900); out.push({k: "enlace " + q, ...await leer()}); }
  for (const f of ["/lib/d3", "/datos/relaciones.json"]) { await bloquear([`*${f}*`]); await p.ir(url, 900); out.push({k: "sin " + f, ...await leer()}); }
  await bloquear([]);
  return out;
}

async function guardar(sitio, salida, pagina = "relaciones.html") {
  const SITIO = resolve(sitio), TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2"};
  const servidor = createServer((req, res) => {
    let ruta = decodeURIComponent(new URL(req.url, "http://local").pathname);
    ruta = ruta.endsWith("/") ? ruta + "index.html" : /\.[a-z0-9]+$/i.test(ruta) ? ruta : ruta + ".html";
    const f = normalize(join(SITIO, ruta));
    if (!f.startsWith(SITIO)) { res.writeHead(403); res.end(); return; }
    try { const d = readFileSync(f); res.writeHead(200, {"Content-Type": TIPOS[extname(f)] || "application/octet-stream"}); res.end(d); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(r => servidor.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${servidor.address().port}/${pagina}`, ch = await abrirChrome(9500 + Math.floor(Math.random() * 400)), p = await ch.pestana(), out = {};
  try {
  await p.send("Network.enable");
  await p.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: "reduce"}]});
  const bloquear = urls => p.send("Network.setBlockedURLs", {urls});
  for (const [ancho, alto] of [[1440, 900], [390, 844]]) {
    await p.tamano(ancho, alto); await p.ir(url, 900);
    const r = await recorrerRelaciones(p), errores = [...p.errores];
    r.push({k: "errores", textos: errores, enlaces: []}, ...await sueltos(p, url, bloquear));
    for (const {k, ...e} of r) out[`${ancho} ${k}`] = e;
  }
  } finally { await ch.cerrar(); servidor.close(); }
  writeFileSync(salida, JSON.stringify(out, null, 1));
  console.log(`${Object.keys(out).length} estados de ${pagina} guardados en ${salida}`);
}

function comparar(a, b) {
  const [A, B] = [a, b].map(f => JSON.parse(readFileSync(f, "utf8"))), claves = [...new Set([...Object.keys(A), ...Object.keys(B)])];
  // la huella de cada archivo (?v=) cambia con el archivo y no se ve
  const sin = e => JSON.stringify([e.textos, e.enlaces]).replace(/\?v=[0-9a-f]+/g, "");
  const malas = claves.filter(k => !A[k] || !B[k] || sin(A[k]) !== sin(B[k]));
  for (const k of malas.slice(0, 30)) for (const parte of ["textos", "enlaces"]) {
    const [x, y] = [A[k]?.[parte] || [], B[k]?.[parte] || []].map(l => l.map(t => t.replace(/\?v=[0-9a-f]+/g, ""))), [sx, sy] = [new Set(x), new Set(y)];
    const de = x.filter(t => !sy.has(t)), a_ = y.filter(t => !sx.has(t));
    if (de.length || a_.length || JSON.stringify(x) !== JSON.stringify(y)) console.log(`${k}, ${parte}: antes ${JSON.stringify(de).slice(0, 400)}, después ${JSON.stringify(a_).slice(0, 400)}${de.length || a_.length ? "" : " (cambia el orden)"}`);
  }
  console.log(`${claves.length} estados, ${malas.length} con diferencias`);
  process.exit(malas.length ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [x, ...y] = process.argv.slice(2);
  if (x === "--comparar" && y.length === 2) comparar(...y);
  else if (x && y.length) await guardar(x, ...y);
  else { console.error("Uso: node scripts/recorrido_relaciones.mjs SITIO SALIDA.json [página], o --comparar ANTES.json DESPUES.json"); process.exit(2); }
}
