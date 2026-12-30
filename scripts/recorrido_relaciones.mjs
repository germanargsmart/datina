// El recorrido entero del Explorador de relaciones (30 de diciembre de 2026, docs/roadmap/INGLES.md): la página al abrirse, el diagrama y la tabla enteros,
// cada tema, cada organismo, los tipos, el buscador, el detalle de cada punto con sus enlaces, el teclado y los avisos. Da una lista de estados
// [{k, textos, enlaces}], en el mismo orden en los dos idiomas (los puntos van en el orden de los datos, que es el mismo), para comparar uno con otro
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
    const anotar = (k, ...es) => { es = es.filter(Boolean); estados.push({k, textos: es.flatMap(leer), enlaces: es.flatMap(e => [...e.querySelectorAll("a[href]")].map(a => a.getAttribute("href")))}); };
    const cambiar = (s, v) => { s.value = v; s.dispatchEvent(new Event("change", {bubbles: true})); };
    const buscar = async q => { $("rx-buscar").value = q; $("rx-buscar").dispatchEvent(new Event("input", {bubbles: true})); await new Promise(r => setTimeout(r, 900)); await cuadro(); };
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
    estados.push({k: "orden de la tabla", textos: [...$("rx-filas").rows].map(f => f.dataset.id), enlaces: []});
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
  const sin = e => JSON.stringify(e).replace(/\?v=[0-9a-f]+/g, "");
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
