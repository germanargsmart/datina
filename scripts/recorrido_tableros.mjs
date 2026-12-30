// El recorrido entero de Migración interna y de Historia de los gobiernos (29 de diciembre de 2026, docs/roadmap/INGLES.md), como
// recorrido_encuestas.mjs: da una lista de estados [{k, h, textos}] en el mismo orden en los dos idiomas, para comparar uno con otro y para controlar que el
// castellano no cambie (h es la huella del HTML de la herramienta en ese estado, sin las posiciones que deja una animación).
// Lo usa scripts/prueba_ingles_paginas.mjs. p es una pestaña de scripts/cdp.mjs con la página abierta y sus datos cargados.
//
// Migración interna: las tres vistas, las medidas con y sin la tasa, cada orden de la tabla, cada jurisdicción en cada vista, sus flujos y los 30 del país,
// cada motivo, cada departamento, y el cuadro de cada línea, bandera, provincia y departamento del mapa.
// Gobiernos: cada época con su tabla y su "¿Qué pasó?", y cada gobierno con sus tres pestañas, el detalle de las tres tarjetas y los tres gráficos.
//
// Rutas comerciales: los tres flujos con sus años, sus grupos, cada producto (por el buscador), las vías prendidas y apagadas, la ficha de cada país, camino,
// corredor, salida, paso y departamento, el cuadro del mouse de cada uno y la cosecha de cada campaña. Lo que se elige en el mapa se elige con el mapa de
// verdad (ESPIA_MAPA lo deja a mano) y diciéndole qué hay debajo del mouse.
export const HERRAMIENTAS_TABLERO = {"migracion-interna": "mu", gobiernos: "gb", rutas: "rt", mesas: "ms"};

// lo común a las dos: los textos y los nombres accesibles de una parte, a la vista o no, y la huella de su HTML
const COMUN = `
  const pausa = ms => new Promise(r => setTimeout(r, ms)), estados = [];
  const leer = e => { const t = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const s = n.nodeValue.trim(); if (s && !n.parentElement.closest("style,script")) t.push(s); }
    [e, ...e.querySelectorAll("[aria-label],[title],[alt]")].forEach(x => ["aria-label", "title", "alt"].forEach(a => x.getAttribute(a) && t.push(x.getAttribute(a)))); return t; };
  const huella = s => { let h = 0; s = s.replace(/ (transform|style)="[^"]*(translate|scale)[^"]*"/g, ""); for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };
  const anotar = (k, ...es) => { es = es.filter(e => e && !e.hidden); estados.push({k, h: huella(es.map(e => e.innerHTML).join("|")), textos: es.flatMap(leer)}); };
  const cambiar = (s, v) => { if (s.type === "checkbox") s.checked = v; else s.value = v; s.dispatchEvent(new Event("change", {bubbles: true})); };
`;

const MUDANZAS = `(async () => {
  ${COMUN}
  const R = document.getElementById("mu"), $ = id => document.getElementById("mu-" + id), q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)];
  const partes = () => [$("kpis"), $("lado-tit"), $("lado-lista"), $("ficha"), $("leyenda"), $("frase"), $("mapa-tit"), $("mapa-sub")];
  // el cuadro del mouse, de un elemento del mapa
  const cuadros = (k, sel) => qa(sel).forEach((e, i) => { e.dispatchEvent(new PointerEvent("pointermove", {bubbles: true, clientX: 600, clientY: 400, pointerType: "mouse"}));
    if (!$("tip").hidden) anotar(k + " cuadro " + i, $("tip")); e.dispatchEvent(new PointerEvent("pointerleave", {pointerType: "mouse"})); });
  const cods = [...$("prov").options].map(o => o.value).filter(Boolean);
  anotar("inicio", R);
  // de qué mapas y banderas se dibuja: con el nombre corto de cada jurisdicción
  cuadros("bandera", ".mu-nodo"); cuadros("provincia", ".mu-c-provincias path"); cuadros("flujo", ".mu-c-caminos .toque");
  for (const m of ["llegan", "van", "saldo"]) for (const cada of [true, false]) { q('[data-m="' + m + '"]').click(); cambiar($("cada"), cada); anotar(m + (cada ? " por mil" : ""), ...partes(), $("lienzo")); }
  for (const k of qa("#mu-tabla th button").map(b => b.dataset.k)) for (const v of [1, 2]) { q('#mu-tabla [data-k="' + k + '"]').click(); anotar("tabla " + k + " " + v, $("tabla")); }
  for (const c of cods) {
    cambiar($("prov"), c); anotar("mudanzas " + c, ...partes(), $("lienzo"), $("corr-tit"), $("corr"), $("matriz"), $("tabla"));
    if (c === "14") for (const m of ["llegan", "van", "saldo"]) { q('[data-m="' + m + '"]').click(); anotar("mudanzas " + c + " " + m, ...partes()); }
    for (const par of qa("#mu-corr [data-par]").map(b => b.dataset.par)) {
      if (par.slice(0, 2) !== c) continue;
      q('[data-par="' + par + '"]').click(); anotar("flujo " + par, ...partes(), $("corr-tit"), $("corr"));
      cambiar($("prov"), c);
    }
  }
  cambiar($("prov"), "");
  for (const vista of ["poblacion", "viviendas"]) {
    q('[data-vista="' + vista + '"]').click(); anotar(vista, R);
    cuadros(vista + " departamento", ".mu-c-departamentos path");
    if (vista === "viviendas") for (const m of [...$("motivo").options].map(o => o.value).reverse()) { cambiar($("motivo"), m); anotar(vista + " motivo " + m, ...partes()); if (m) cuadros(vista + " " + m, ".mu-c-departamentos path:nth-child(40n)"); }
    for (const c of cods) {
      cambiar($("prov"), c); anotar(vista + " " + c, ...partes());
      if (vista === "poblacion") for (const d of qa("#mu-lado-lista [data-dep]").map(b => b.dataset.dep)) { q('#mu-lado-lista [data-dep="' + d + '"]').click(); anotar(vista + " departamento " + d, $("ficha")); }
    }
    cambiar($("prov"), "");
  }
  q('[data-vista="mudanzas"]').click();
  return estados;
})()`;

const GOBIERNOS = parte => `(async () => {
  ${COMUN}
  const R = document.getElementById("gb"), $ = id => document.getElementById("gb-" + id), q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)], [K, N] = ${JSON.stringify(parte)};
  if (K === 1) anotar("inicio", R);
  const epocas = qa("#gb-epocas [data-epoca]").length;
  let n = 0;
  for (let e = 0; e < epocas; e++) {
    q('#gb-epocas [data-epoca="' + e + '"]').click();
    if (e % N === K - 1) {
      q("#gb-lista [data-tabla]").click(); anotar("época " + e, R); q("#gb-tabla [data-tabla]").click();
    }
    for (const id of qa("#gb-lista [data-gob]").map(b => b.dataset.gob)) {
      if (n++ % N !== K - 1) continue;
      q('#gb-lista [data-gob="' + id + '"]').click();
      for (const t of ["lle", "hec", "vida"]) { q('[data-tab="' + t + '"]').click(); anotar(id + " " + t, $("der")); }
      for (const v of ["cong", "min", "cor"]) { q('[data-ver="' + v + '"]').click(); anotar(id + " " + v, $("det"), q(".gb-estado")); }
      q('[data-ver="cor"]').click();
      for (const c of ["min", "cor", "cong"]) { q('[data-cam="' + c + '"]').click(); anotar(id + " cambio " + c, $("cambio")); }
    }
  }
  return estados;
})()`;

// antes de que cargue la página: deja a mano en window.__rt el mapa de MapLibre que arma rutas.js
export const ESPIA_MAPA = `(() => { let v; Object.defineProperty(window, "maplibregl", {configurable: true, get: () => v,
  set(x) { v = Object.create(x, {Map: {value: class extends x.Map { constructor(o) { super(o); window.__rt = this; } }}}); }}); })()`;
const RUTAS = `(async () => {
  ${COMUN}
  const R = document.getElementById("rt"), $ = id => document.getElementById("rt-" + id), q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)], M = window.__rt;
  const hasta = async (f, n = 120) => { for (let k = 0; k < n && !f(); k++) await pausa(100); if (!f()) throw new Error("el recorrido de Rutas esperó de más: " + f); };
  // qué hay debajo del mouse, y el mouse encima o el clic
  let debajo = null; const deVerdad = M.queryRenderedFeatures.bind(M); M.queryRenderedFeatures = (...a) => debajo ? [debajo] : deVerdad(...a);
  const CAPA = {pais: ["nodos", id => ({t: "destino", id})], salida: ["nodos", id => ({t: "salida", id})], linea: ["rutas", k => ({k})], dep: ["cosecha", id => ({id})]};
  const enMapa = (k, tipo, id) => {
    debajo = {layer: {id: CAPA[tipo][0]}, properties: CAPA[tipo][1](id)};
    M.fire("mousemove", {point: {x: 500, y: 200}, originalEvent: {target: M.getCanvas()}}); if (!$("tip").hidden) anotar(k + " cuadro " + tipo + " " + id, $("tip"));
    M.fire("click", {point: {x: 500, y: 200}, originalEvent: {target: M.getCanvas()}}); if (!$("ficha").hidden) anotar(k + " ficha " + tipo + " " + id, $("ficha"));
    debajo = null;
  };
  const cerrar = () => { if (!$("ficha").hidden) $("ficha-cerrar").click(); };
  const mueve = () => [q(".rt-mapa-cab"), q(".rt-vias"), $("vacio"), $("kpis"), q(".rt-lado"), $("frase"), $("prod-elegido"), $("cosecha"), q(".rt-grid"), $("tabla-caja").firstElementChild];
  const fijas = () => [q(".rt-barra"), $("estado"), q(".rt-ctrl"), $("ver-tabla"), ...qa(".rt-ayuda"), ...qa(".rt-pie"), q(".rt-limites > summary"), ...qa(".rt-limites > ul")];
  const lienzo = k => estados.push({k, h: 0, textos: qa("#rt-lienzo .rt-etiq, #rt-lienzo .rt-etiq-salida, #rt-lienzo .rt-oceano, #rt-lienzo .maplibregl-ctrl-attrib-inner, #rt-lienzo .maplibregl-cooperative-gesture-screen > *").map(e => e.textContent.trim()).sort()});
  const anio = y => { $("anio").value = y; $("anio").dispatchEvent(new Event("input", {bubbles: true})); };
  await hasta(() => M.getLayer("flota") && q("#rt-lienzo .rt-etiq"));
  const vista = {center: M.getCenter(), zoom: M.getZoom()};
  for (const f of ["exp", "imp", "ser"]) {
    if (f !== "exp") { q('[data-flujo-btn="' + f + '"]').click(); await hasta(() => R.dataset.flujo === f && !R.hasAttribute("aria-busy")); }
    const D = await (await fetch("/datos/rutas" + (f === "exp" ? "" : "_" + f) + ".json")).json(), ult = D.anio, usados = (D.valores[ult] || []).map(([i]) => D.caminos[i]);
    M.jumpTo(vista);
    anotar(f + " inicio", ...mueve(), ...fijas()); lienzo(f + " mapa");
    estados.push({k: f + " buscador", h: 0, textos: [$("prod").placeholder, ...[...$("prods").options].map(o => o.value)]});
    M.jumpTo({center: [-60, -36], zoom: 4}); lienzo(f + " mapa de cerca"); M.jumpTo(vista);
    for (const y of D.anios) { anio(y); anotar(f + " " + y, ...mueve()); }
    for (const c of new Set(usados.map(x => x[0]))) enMapa(f, "pais", c);
    if (f !== "ser") {
      for (const l of new Set(usados.map(x => x[6]).filter(Boolean))) enMapa(f, "linea", l);
      for (const s of [...Object.keys(D.salidas), ...Object.keys(D.pasos)]) enMapa(f, "salida", s);
    }
    cerrar();
    const corredores = async k => { for (const c of qa("#rt-corredores [data-corr]").map(b => b.dataset.corr)) { q('#rt-corredores [data-corr="' + CSS.escape(c) + '"]').click(); anotar(k + " corredor " + c, $("ficha")); } cerrar(); };
    await corredores(f);
    // las vías: cada una apagada, cada una sola y ninguna
    const vias = qa(".rt-via:not([hidden])").map(b => b.dataset.via), via = m => q('.rt-via[data-via="' + m + '"]').click();
    if (f !== "ser") {
      for (const m of vias) { via(m); anotar(f + " sin " + m, ...mueve()); via(m); }
      for (const m of vias) { vias.filter(x => x !== m).forEach(via); anotar(f + " solo " + m, ...mueve()); vias.filter(x => x !== m).forEach(via); }
      ["mar", "tierra", "avión"].forEach(via); anotar(f + " sin vías", ...mueve()); q("#rt-vacio [data-restablecer]").click();
    }
    for (const r of qa(".rt-rubros button").map(b => b.dataset.r).reverse()) {
      q('.rt-rubros [data-r="' + r + '"]').click(); anotar(f + " grupo " + r, ...mueve()); if (r) await corredores(f + " grupo " + r);
    }
    // cada producto se busca con su nombre en el idioma de la página. Uno sin datos en el último año se mira en el primero que los tenga
    let sin = 0;
    for (const n of [...$("prods").options].map(o => o.value)) {
      $("prod").value = n; $("prod").dispatchEvent(new Event("change", {bubbles: true}));
      if ($("prod").value !== n) throw new Error("el buscador cambió " + n + " por " + $("prod").value);
      const s = q("#rt-productos [data-sub]"), k = f + " producto " + (s ? s.dataset.sub : "sin datos " + ++sin);
      anotar(k, ...mueve());
      if (!s) for (const y of D.anios) { anio(y); const s2 = q("#rt-productos [data-sub]"); if (s2) { anotar(f + " producto " + s2.dataset.sub + " " + y, ...mueve()); break; } }
      anio(ult);
    }
    $("prod-quitar").click();
    $("prod").value = "zzqx"; $("prod").dispatchEvent(new Event("change", {bubbles: true})); anotar(f + " búsqueda sin resultado", ...mueve()); $("prod").value = "";
  }
  // dónde se cosecha: cada campaña y cada departamento de la última
  q('[data-flujo-btn="exp"]').click(); await hasta(() => R.dataset.flujo === "exp" && !R.hasAttribute("aria-busy"));
  const C = await (await fetch("/datos/rutas_cosecha.json")).json(), ult = $("anio").value;
  const opciones = [...$("prods").options].map(o => o.value);
  for (const n of opciones) {
    $("prod").value = n; $("prod").dispatchEvent(new Event("change", {bubbles: true}));
    const sub = q("#rt-productos [data-sub]")?.dataset.sub; if (!C.cosecha[sub]) continue;
    await hasta(() => !$("cos-ver").hidden && $("cos-lista").children.length);
    for (let y = +$("anio").min; y <= +$("anio").max; y++) { anio(y); anotar("cosecha " + sub + " " + y, $("cosecha")); }
    anio(ult);
    for (const [c] of C.cosecha[sub][ult] || []) enMapa("cosecha " + sub, "dep", c);
    $("cos-ver-tabla").click(); anotar("cosecha " + sub + " tabla", $("cosecha")); $("cos-ver-tabla").click();
  }
  cerrar(); q('.rt-rubros [data-r=""]').click();
  $("ver-tabla").click(); anotar("tabla abierta", $("ver-tabla"), $("tabla-caja")); $("ver-tabla").click();
  q('[data-z="mover"]').click(); anotar("en movimiento", q(".rt-ctrl")); q('[data-z="mover"]').click();
  $("play").click(); anotar("reproduciendo", q(".rt-anio")); $("play").click(); anotar("en pausa", q(".rt-anio")); anio(ult);
  delete M.queryRenderedFeatures;
  return estados;
})()`;

// Elecciones por mesa (30 de diciembre de 2026). Las elecciones se reparten en partes, cada una con la página cargada de nuevo: las tablas de todas no
// entran juntas en la memoria de una pestaña. Cada elección en el país con los tres modos del mapa, cada una en cada jurisdicción (ahí salen todas las
// notas y las fuentes), una sección, un circuito y una mesa de cada jurisdicción que los tiene, el cuadro del mouse de una muestra de lugares de cada mapa,
// la jurisdicción que no votó, la búsqueda, los países del padrón y los avisos de un lugar que no existe en otra elección. Todo se elige por su código,
// que es el mismo en los dos idiomas. El cuadro del mouse se lee sin dibujarlo
// Entero son unos 8.000 estados y de 10 a 20 minutos en cada idioma. En cada PR van dos de las doce partes, con elecciones de todos los cargos y todas las
// épocas y los avisos. Entero, con MESAS_ENTERA=1: después de sumar una elección o de cambiar textos. (Que cada nota y cada fuente tenga su inglés, con las
// mismas cifras, lo controlan siempre el armado y prueba_ingles.py, con todos los archivos)
export const PARTES_MESAS = 12;
const PARTES_PR = process.env.MESAS_ENTERA ? Array.from({length: PARTES_MESAS}, (_, i) => i + 1) : [1, 7];
const MESAS = parte => `(async () => {
  ${COMUN}
  const R = document.getElementById("ms"), $ = id => document.getElementById("ms-" + id), q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)], [K, N] = ${JSON.stringify(parte)};
  // terminó cuando no queda ningún pedido en camino y nada ocupado, dos vueltas seguidas
  let camino = 0; const pedir = window.fetch;
  window.fetch = (...a) => { camino++; let listo = false; const fin = () => { if (!listo) { listo = true; camino--; } };
    return pedir(...a).then(r => { for (const m of ["text", "json"]) { const f = r[m].bind(r); r[m] = () => f().finally(fin); } if (!r.ok) fin(); return r; }, e => { fin(); throw e; }); };
  const quieto = async () => { for (let k = 0, bien = 0; bien < 3; k++) { await pausa(0); bien = !camino && R.getAttribute("aria-busy") === "false" ? bien + 1 : 0; if (k > 20000) throw new Error("el recorrido de Elecciones por mesa esperó de más"); } };
  const IDX = await (await pedir("/datos/mesas/indice.json")).json(), EL = new Map(IDX.elecciones.map(e => [e.id, e]));
  let cuadro = null; window.mostrarTip = (e, html) => { cuadro = html; }; window.ocultarTip = () => {};
  const t0 = document.createElement("div");
  const cuadros = k => { const c = qa("#ms-lienzo .ms-c"), n = 14, t = []; if (!c.length) return;
    for (let i = 0; i < Math.min(n, c.length); i++) { cuadro = null; c[Math.floor((i + (estados.length % 7) / 7) * c.length / Math.min(n, c.length))].dispatchEvent(new PointerEvent("pointermove", {bubbles: true, clientX: 600, clientY: 400, pointerType: "mouse"}));
      if (cuadro) { t0.innerHTML = cuadro; t.push(...leer(t0)); } }
    estados.push({k: k + " cuadros", h: 0, textos: t}); };
  const foto = (k, conCuadros = true) => {
    anotar(k, q(".ms-filtros"), $("resultado"), $("mapa").hidden ? null : $("mapa"), q(".ms-bajadas"));
    const u = estados[estados.length - 1]; u.h = huella(u.h + qa("#ms-lienzo .ms-c").map(e => e.getAttribute("fill")).join() + ($("resultado").getAttribute("aria-label") || ""));
    u.textos.push($("estado").textContent, $("num-res").textContent, $("num").placeholder);
    if (conCuadros) cuadros(k); };
  const elegir = async (id, v) => { cambiar($(id), v); await quieto(); };
  const eleccion = async id => { if ($("cargo").value !== EL.get(id).cargo) await elegir("cargo", EL.get(id).cargo); if ($("eleccion").value !== id) await elegir("eleccion", id);
    if ($("eleccion").value !== id) throw new Error("no se pudo elegir " + id); };
  const ver = async v => { q('[data-ver="' + v + '"]').click(); await quieto(); };
  const algo = (s, i) => { const o = [...$(s).options].map(x => x.value).filter(Boolean).sort(); return o[i % o.length]; };
  await quieto();
  if (K === 1) { estados.push({k: "inicio", h: 0, textos: leer(R)}); }
  let n = 0;
  for (const el of IDX.elecciones) {
    const i = n++; if (i % N !== K - 1) continue;
    await elegir("prov", ""); await eleccion(el.id);
    for (const v of ["part", "fuerza", "gana"]) { await ver(v); foto(el.id + " " + v, v !== "part" || i % 5 === 0); }
    let j = 0;
    for (const p of el.provincias) {
      await elegir("prov", p); foto(el.id + " " + p);
      if (j % 6 === i % 6) for (const v of ["part", "fuerza"]) { await ver(v); foto(el.id + " " + p + " " + v); }
      if (j++ % 6 === i % 6) await ver("gana");
      for (const s of ["sec", "cir", "mesa"]) {
        if ($(s).disabled) break;
        await elegir(s, algo(s, i + j)); foto(el.id + " " + p + " " + s, s === "sec" && j % 4 === 0);
        if (s === "sec" && j % 8 === 0) { await ver("part"); foto(el.id + " " + p + " sec part", false); await ver("gana"); }
      }
    }
  }
  if (K === 1) {
    // una jurisdicción que no votó: cada motivo una vez, desde otra elección del mismo cargo en la que sí
    const motivos = new Set();
    for (const el of IDX.elecciones) for (const p of Object.keys(IDX.provincias)) {
      if (el.provincias.includes(p)) continue;
      const m = [el.cargo, el.sin_fuente?.includes(p) ? "sin fuente" : "", el.fuera_j?.[p] || el.fuera || ""].join("|"), otra = IDX.elecciones.find(e => e.cargo === el.cargo && e.provincias.includes(p));
      if (motivos.has(m) || !otra) continue;
      motivos.add(m);
      await eleccion(otra.id); await elegir("prov", p); await eleccion(el.id); foto("no votó " + el.id + " " + p, false);
    }
    // la búsqueda por número, y un circuito y una mesa que no están en otra elección
    await elegir("prov", ""); await eleccion("2023-general-presidente");
    await elegir("prov", "22"); $("num").value = "99999"; $("num-ir").click(); await quieto(); foto("búsqueda sin resultado", false);
    $("num").value = "5"; $("num-ir").click(); await quieto(); foto("búsqueda", false);
    for (const id of ["2011-general-presidente", "2007-general-presidente", "1983-general-presidente", "1946-general-presidente"]) { await eleccion(id); foto("la misma mesa en " + id, false); }
    for (const [de, p, a] of [["2023-general-presidente", "14", "2011-general-presidente"], ["2023-general-presidente", "82", "2011-general-presidente"], ["2011-general-presidente", "06", "2023-general-presidente"], ["2023-general-presidente", "02", "1983-general-presidente"]])
      for (let i = 0; i < 6; i++) { await elegir("prov", ""); await eleccion(de); await elegir("prov", p); await elegir("sec", algo("sec", i * 5)); await elegir("cir", algo("cir", i * 3)); if (i % 2) await elegir("mesa", algo("mesa", i)); foto(["circuito", de, p, i].join(" "), false); await eleccion(a); foto(["circuito en otra elección", a, p, i].join(" "), false); }
    // los países del padrón del exterior
    await elegir("prov", ""); await eleccion("2023-general-presidente");
    for (const x of [...$("ext-pais").options].map(o => o.value).sort()) { await elegir("ext-pais", x); estados.push({k: "padrón " + x, h: 0, textos: leer($("ext-res"))}); }
    estados.push({k: "países del padrón", h: 0, textos: [...$("ext-pais").options].map(o => o.textContent).sort()});
  }
  window.fetch = pedir;
  return estados;
})()`;

// parte: [k, n], una de n partes de los gobiernos, para que cada una tarde poco
export async function recorrerTablero(p, raiz, parte = [1, 1]) {
  if (raiz === "rt") {
    const {identifier} = await p.send("Page.addScriptToEvaluateOnNewDocument", {source: ESPIA_MAPA});
    await p.ir(await p.eval("location.href"), 1500); await p.send("Page.removeScriptToEvaluateOnNewDocument", {identifier});
    for (let k = 0; k < 80 && await p.eval(`!window.__rt || document.getElementById("rt").hasAttribute("aria-busy")`); k++) await new Promise(r => setTimeout(r, 250));
    return p.eval(RUTAS);
  }
  for (let k = 0; k < 40 && await p.eval(`document.getElementById("${raiz}").getAttribute("aria-busy") !== "false"`); k++) await new Promise(r => setTimeout(r, 250));
  if (raiz === "ms") {
    const url = await p.eval("location.origin + location.pathname"), todos = [];
    for (const k of parte[1] > 1 ? [parte[0]] : PARTES_PR) { await p.ir(url, 600); todos.push(...await p.eval(MESAS([k, parte[1] > 1 ? parte[1] : PARTES_MESAS]))); }
    return todos;
  }
  // el mapa se dibuja apenas llegan sus archivos
  if (raiz === "mu") for (let k = 0; k < 40 && await p.eval(`!document.querySelector("#mu-lienzo svg .mu-nodo") && document.getElementById("mu-sin-mapa").hidden`); k++) await new Promise(r => setTimeout(r, 250));
  return p.eval(raiz === "mu" ? MUDANZAS : GOBIERNOS(parte));
}

// Lo que cada idioma escribe distinto y vale lo mismo, para comparar las cifras de un estado con las del otro idioma. En Migración interna, "por mil
// habitantes" es "per 1,000 residents". En Gobiernos las fechas son "10/12/1983" y "Dec. 10, 1983" y muchas cantidades van con letras: los meses y las
// palabras pasan a números en los dos idiomas, y así se ve una fecha o una cantidad mal traducida. SOLO_ES y SOLO_EN son las frases en las que un idioma
// dice un número que el otro no necesita ("dos veces" es "twice", "el 23" es "September 23")
const MES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MES_EN = ["Jan(?:uary|\\.)", "Feb(?:ruary|\\.)", "March", "April", "May", "June", "July", "Aug(?:ust|\\.)", "Sept(?:ember|\\.)", "Oct(?:ober|\\.)", "Nov(?:ember|\\.)", "Dec(?:ember|\\.)"];
const NUM_ES = "dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno".split(" ");
const NUM_EN = "two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one".split(" ");
const SOLO_ES = [/dos veces/g, /a cargo de los dos/g, /los dos cargos/g, /(?<=con promulgación el )4/g, /(?<=desde las )0(?= horas)/g, /(?<=a la reunión )205/g];
const SOLO_EN = [/\bthe 1969 (?=uprising)/g, /\bthat began in 1880/g, /\bthose under 20/g, /\bin the 1970s/g, /\bMay (?=Pacts)/g, /\bonly four (?=until 1865)/g, /October (?=7$)/g, /(?<=accepted by the Legislative Assembly on )December (?=21$)/g,
  /June (?=23 appointed)/g, /September (?=20 and was sworn)/g, /(?<=in Buenos Aires on )September (?=23$)/g];
const sinSolo = (t, l) => l.reduce((s, r) => s.replace(r, " "), t);
const palabras = (t, l) => l.reduceRight((s, w, i) => s.replace(new RegExp(`(?<![\\p{L}-])${w}(?![\\p{L}])`, "giu"), ` ${i + 2} `), t);
const meses = (t, l) => l.reduce((s, m, i) => s.replace(new RegExp(`(?<!\\p{L})${m}(?!\\p{L})`, "gu"), ` ${i + 1} `), t);
// y sin las direcciones de las fuentes, que son las mismas y tienen palabras ("cuatro", "julio"). Un período de un solo año es "1983 a 1983" en castellano
// y "1983" en inglés
const comun = t => t.replace(/(?<!\S)[\w-]+(\.[\w-]+)*\.[a-z]{2,}\/\S*/g, "").replace(/\b(\d{4}) a \1\b/g, "$1").replace(/\bCC\sBY(-SA)?\s\d\.\d(\s\w\w)?(?!\w)/g, "").replace(/(\d)[-–/](?=\d)/g, "$1 ");
// en Elecciones por mesa los mismos textos salen en miles de estados: cada uno se calcula una sola vez
const unaVez = (f, m = new Map()) => t => { if (!m.has(t)) m.set(t, f(t)); return m.get(t); };
const DESDE_10 = new RegExp(`(?<![\\p{L}-])(${NUM_ES.slice(8).join("|")})(?!\\p{L})`, "gu");
const iguales = t => comun(t).replace(/“?2\.771\.3644”?/g, "").replace(/(?<![\d.])(\d{1,3}(\.\d{1,3}){3}|\d\.\d\.\d)(?!\d)/g, "").replace(/\bCC[-\s]BY(-\w+)*\s\d\.\d(\s\w\w)?(?!\w)/g, "");
export const IGUAL_TABLERO = {
  mu: {es: t => t.replace(/\b(por|cada) mil\b/g, "$1 1.000"), en: t => t.replace(/\b(three|four|five|six|seven|eight|nine) (?=departments|partidos|comunas)/g, (x, n) => NUM_EN.indexOf(n) + 2 + " ")},
  gb: {es: t => palabras(meses(comun(sinSolo(t, SOLO_ES)), MES_ES), NUM_ES), en: t => palabras(meses(comun(sinSolo(t, SOLO_EN)), MES_EN), NUM_EN)},
  // Rutas comerciales: "US$ 62,3 mil M" es "US$62.3 billion", y los años de una campaña ("2024/25") no son un número negativo
  rt: {es: t => t.replace(/\smil\sM(?!\p{L})/gu, " mil millones").replace(/\bdiez primeros\b/g, "10 primeros").replace(/(\d)[-–](?=\d)/g, "$1 "), en: t => t.replace(/(\d)[-–](?=\d)/g, "$1 ")},
  // Elecciones por mesa: las cantidades desde 10, que el castellano escribe con letras (en minúscula: "Gómez Diez" es un apellido), y lo que el inglés
  // agrega o escribe de otra forma: el año de la ley Sáenz Peña, la hora ("09.50" y "9:50"), los ordinales ("la 5.ª circunscripción" y "constituency 5"),
  // las décadas ("los años cincuenta" y "the 1950s") y los decimales con punto del castellano, que son números de tabla o de licencia ("5.13", "CC BY 2.5")
  ms: {es: unaVez(t => iguales(t).replace(/\bseis de los catorce\b/g, "6 de los 14").replace(DESDE_10, (x, w) => ` ${NUM_ES.indexOf(w) + 2} `).replace(/\bsetecientas\b/g, "700").replace(/\b09\.50\b/g, "9 50")
      .replace(/(\d+)\.[ªº]/g, "$1").replace(/años\streinta/g, "1930").replace(/años\scincuenta/g, "1950").replace(/(?<![\d.,])(\d)\.(\d{1,2})(?!\d|[.,]\d)/g, "$1,$2")),
    en: unaVez(t => iguales(t).replace(/\bthe 1912 (?=law|national)/g, "the ").replace(/\b9:50\b/g, "9 50").replace(/\b(19[35]0)s\b/g, "$1").replace(/\b(\d+)(st|nd|rd|th)\b/g, "$1").replace(/(\d+)\.[ªº]/g, "$1"))}
};
