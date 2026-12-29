/* Rutas comerciales (23 de noviembre de 2026, docs/roadmap/RUTAS_COMERCIALES.md). Rediseño del 24 de noviembre de 2026, pedido del autor: el mapa en
   MapLibre GL (como el de los cables submarinos), las rutas coloreadas por vía (mar, tierra y avión), foco y contexto al señalar o elegir algo, una
   ficha con el detalle, los filtros por vía, rubro, producto y año (con Reproducir), las capas y las tarjetas de cifras, destinos, productos y
   corredores, sincronizadas con el mapa.
   25 de noviembre de 2026 (pedido del autor, con un tablero de logística de referencia): las cifras en una tira, la ficha, las vías y los controles
   dentro del mapa, los países que compran pintados, banderas (circle-flags, en sitio/img/paises), un emoji por producto y barcos, camiones y aviones
   que van despacio por las rutas principales (se pausan, y arrancan quietos con movimiento reducido). Son un dibujo: la página lo dice.
   Lo copia 03_construir_sitio.py a sitio/rutas.js y lo pide solo rutas.html. Lee sitio/datos/rutas.json (scripts/rutas_sitio.py): cada camino (país,
   producto, salida, modo y destino) una vez, cuánto pasó por él cada año y la línea de cada uno. El mapa del mundo es Natural Earth a 1:50 millones
   (world-atlas, en sitio/lib) y lo convierte topojson-client. MapLibre (sitio/lib) dibuja con WebGL: sin MapLibre o sin WebGL quedan las tarjetas y
   "Ver tabla". Los textos no llevan cifras escritas a mano: salen de los datos.
   26 de noviembre de 2026 (pedido del autor): el conmutador de arriba elige Exportaciones (rutas.json), Importaciones (rutas_imp.json: los mismos campos,
   con la línea que empieza en el país que vende y termina en el puerto argentino de entrada) o Servicios (rutas_ser.json: sin caminos, el mapa pinta los
   países). Cada JSON se baja al elegirlo, y la dirección lo recuerda (?flujo=imp). Lo que cambia de palabras entre uno y otro está en TXT. */
(() => {
  "use strict";
  const raiz = document.getElementById("rt");
  if (!raiz) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  // el mismo redondeo que el resto del sitio: mitad hacia arriba
  const dec = (v, n) => (Math.round(v * 10 ** n + 1e-9) / 10 ** n).toLocaleString("es-AR", {minimumFractionDigits: n, maximumFractionDigits: n});
  // sin ",0" si es redondo: "10%", no "10,0%" (pedido del autor del 2 de diciembre de 2026)
  const pct = v => dec(v, 1).replace(/,0$/, "") + "%";
  const plata = v => v >= 1000 ? `${dec(v / 1000, 1)} mil millones de dólares` : v >= 10 ? `${dec(v, 0)} millones de dólares` : `${dec(v, 1)} millones de dólares`;
  const corto = v => v >= 1000 ? `US$ ${dec(v / 1000, 1)} mil M` : `US$ ${dec(v, v >= 10 ? 0 : 1)} M`;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  // los colores de noche: tono() de datina.js, que se carga después y por eso se busca al dibujar (si no está, el color de siempre)
  const tono = (c, ...a) => window.tono ? window.tono(c, ...a) : c;
  const VIAS = ["mar", "tierra", "avión"];
  const NOMBRE_VIA = {mar: "Por mar", tierra: "Por tierra", "avión": "En avión"};
  const COLOR = {mar: css("--rt-mar"), tierra: css("--rt-tierra"), "avión": css("--rt-avion")};
  const TOP = 10;
  // lo que se ve de entrada, de Vancouver a Melbourne, con lugar abajo para las vías. En el celular el mundo entero no entra: de América a Asia
  const MUNDO = [[-126, -56], [152, 66]], AIRE = {top: 8, bottom: 64, left: 8, right: 56};
  // los íconos de cada vía, en una caja de 24: trazo (s) y relleno (f). Los usan las tarjetas (SVG) y el mapa (canvas)
  const ICONO = {mar: {s: "M12 4v6M8 13V9h8v4M3 20.5c1.5 0 1.5-1.2 3-1.2s1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2", f: "M4 13h16l-2.2 4.2H6.2z"},
    tierra: {s: "M3 7h11v9H3zM14 10h4l3 3v3h-7", f: "M5.4 17.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0M14.9 17.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0"},
    "avión": {s: "", f: "M21 3.5c-1-1-2.6-.7-3.6.3L14 7.2 5 5 3.5 6.5l7.3 4L7.2 14l-2.7-.4L3 15l3.6 2.4L9 21l1.5-1.5-.4-2.7 3.5-3.6 4 7.3L19 19l-2.2-9 3.4-3.4c1-1 1.4-2.4.8-3.1z"}};
  const icono = m => `<svg class="rt-ico" viewBox="0 0 24 24" aria-hidden="true">${ICONO[m].s ? `<path d="${ICONO[m].s}"/>` : ""}${ICONO[m].f ? `<path class="f" d="${ICONO[m].f}"/>` : ""}</svg>`;
  const LETRA = {mar: "m", tierra: "t", "avión": "a"};
  // la vía como un círculo de su color con su ícono, como los que van por el mapa
  const sello = m => `<span class="rt-sello rt-k-${LETRA[m]}">${icono(m)}</span>`;
  // un emoji por subrubro: siempre al lado del nombre, que es el que informa
  const EMOJI = {101: "🐴", 102: "🦐", 103: "🍯", 104: "🥕", 105: "🍋", 106: "🌾", 107: "🌱", 108: "🍂", 109: "🐑", 110: "🧶", 111: "⛏️", 199: "🌿", 201: "🥩", 202: "🐟",
    203: "🧀", 204: "🥚", 205: "🥜", 206: "🧉", 207: "🍞", 208: "🌻", 209: "🍬", 210: "🥫", 211: "🍷", 212: "🥣", 213: "🌳", 214: "🐂", 215: "🧣", 299: "🧺", 302: "🧪", 303: "🧴",
    304: "⚙️", 305: "👜", 306: "📄", 307: "👕", 308: "👟", 309: "🧱", 310: "🥇", 311: "🔩", 312: "🔌", 313: "🚗", 314: "🚁", 399: "🏭", 401: "🛢️", 402: "⛽", 403: "💧", 404: "🔥",
    405: "💡", 499: "🏭"};
  const emojiDe = c => (flujo === "imp" ? EMOJI_IMP : flujo === "ser" ? EMOJI_SER : EMOJI)[c] || "📦";
  const emoji = c => `<span class="rt-emoji" aria-hidden="true">${emojiDe(c)}</span>`;
  const bandera = c => D.banderas.includes(c) ? `<img class="rt-flag" src="${raiz.dataset.banderas}${c.toLowerCase()}.svg" alt="" width="20" height="20">`
    : `<span class="rt-flag rt-flag-sin" aria-hidden="true"></span>`;
  // un emoji por categoría de lo importado (las 19 de la API o los 7 usos) y por tipo de servicio
  const EMOJI_IMP = {111: "🌾", 112: "🍎", 121: "🫙", 122: "🥫", 210: "🪨", 220: "🧪", 310: "🔥", 320: "⛽", 410: "🏗️", 420: "⚙️", 510: "🚗", 521: "🚜", 522: "🛵",
    530: "🔩", 610: "📺", 620: "👕", 630: "💊", u1: "🏗️", u2: "🧪", u3: "⛽", u4: "⚙️", u5: "🛍️", u6: "🚗"};
  const EMOJI_SER = {1: "🏭", 2: "🔧", 3: "🚢", 4: "🧳", 5: "🏗️", 6: "🛡️", 7: "🏦", 8: "📜", 9: "💻", 10: "💼", 11: "🎬", 12: "🏛️", otro: "🔒"};
  // las palabras de cada flujo
  const TXT = {
    exp: {nombre: "exportaciones", todo: "Todas las exportaciones", verbo: "exportó", hecho: "Exportado", lo: "lo exportado", socio: "destino", Socio: "Principal destino",
      Prod: "Principal producto", prods: "Principales productos", socios: "Principales destinos", pais: "País de destino", compro: "Compró", porDonde: "Por dónde sale",
      que: "Qué compra", nodo: "Puerto de salida", salio: "Salió", adonde: "Adónde va", queAca: "Qué sale por acá", buscar: "Buscar un producto", prod: "Producto",
      llega: "Llega a", tabla: "Exportaciones", porPais: "por país de destino", sinPais: "salió sin país informado (lo que el INDEC publica como confidencial)",
      fuera: "va a países fuera de la tabla de destinos o sin un camino que se pueda dibujar"},
    imp: {nombre: "importaciones", todo: "Todas las importaciones", verbo: "importó", hecho: "Importado", lo: "lo importado", socio: "origen", Socio: "Principal origen",
      Prod: "Principal categoría", prods: "Principales categorías", socios: "Principales orígenes", pais: "País de origen", compro: "Le vendió", porDonde: "Por dónde entra",
      que: "Qué vende", nodo: "Puerto de entrada", salio: "Entró", adonde: "De dónde viene", queAca: "Qué entra por acá", buscar: "Buscar una categoría", prod: "Categoría",
      llega: "Sale de", tabla: "Importaciones", porPais: "por país de origen", sinPais: "llegó sin país informado",
      fuera: "viene de países fuera de la tabla de destinos (como Japón o Taiwán) o no tiene categoría"},
    ser: {nombre: "exportaciones de servicios", todo: "Todos los servicios", verbo: "vendió en servicios", hecho: "Vendido en servicios", lo: "lo vendido",
      socio: "comprador", Socio: "Principal comprador", Prod: "Principal servicio", prods: "Principales servicios", socios: "Principales compradores",
      pais: "País que compra", compro: "Compró", que: "Qué compra", buscar: "Buscar un servicio", prod: "Servicio", tabla: "Exportaciones de servicios",
      porPais: "por país", sinPais: "no tiene país informado (país confidencial, indeterminado, regiones u organismos internacionales)"}
  };
  // los botones de los grupos de cada flujo (los de las exportaciones, con su nombre corto)
  const CORTO_RUBRO = {pp: "Primarios", moa: "Agroindustria", moi: "Industria", ce: "Energía"};
  let flujo = "exp";
  const T = () => TXT[flujo];
  const sinAvion = s => s.replace(" (avión)", "");
  const emojiSalida = id => D.pasos[id] ? "🛂" : id.includes("avión") ? "🛫" : "⚓";
  const REDUCIR_MOV = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CELULAR = matchMedia("(max-width: 767px)");
  let D = null, mapa = null, jugando = null;
  const DATOS = {};
  const estado = {anio: 0, rubro: "", sub: "", vias: new Set(VIAS), sel: null, capas: {vehiculos: true, salidas: true, etiquetas: true, secundarias: true}};
  let vista = null;  // lo calculado para lo elegido: filas, totales, rutas, destinos, productos, corredores

  /* ---------- dónde se cosecha (26 de noviembre de 2026, prueba pedida por el autor): solo con los cereales o las semillas oleaginosas ---------- */
  // lo cosechado en cada departamento (sitio/datos/rutas_cosecha.json, de las estimaciones agrícolas), no lo exportado: nadie lo publica
  const COSECHA = {106: ["cereales", "los cereales"], 107: ["semillas oleaginosas", "las semillas oleaginosas"]};
  // la parte de la cosecha del país de cada departamento, en cinco tramos de celeste (--rt-cos-1 a 5)
  const CORTES_COS = [0.25, 0.5, 1, 2];
  const tramoCos = p => CORTES_COS.filter(c => p >= c).length;
  const colorCos = p => css(`--rt-cos-${tramoCos(p) + 1}`);
  let C = null, cosechaPedida = false;  // null mientras no llegó, false si falló
  const conCosecha = () => flujo === "exp" && !!COSECHA[estado.sub];
  const toneladas = t => t >= 1e6 ? `${dec(t / 1e6, 1)} millones de toneladas` : t >= 1e3 ? `${dec(t / 1e3, 0)} mil toneladas` : `${dec(t, 0)} toneladas`;
  const milT = t => `${dec(t / 1e3, 0)} mil t`;
  const yE = s => (/^h?[ií](?![aeiouáéíóú])/i.test(s) ? "e " : "y ") + s;
  const enLista = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + yE(a[a.length - 1]);
  const sinDep = c => c.endsWith("000");
  const nombreDep = c => C && C.deps[c] ? (sinDep(c) ? `${C.deps[c][1]}, sin departamento informado` : `${C.deps[c][0]} (${C.deps[c][1]})`) : c;
  // la cosecha del producto y el año elegidos, de más a menos, con su total y su campaña. null si ese año no tiene campaña cosechada
  function cosechaDe() {
    const l = C && conCosecha() && C.cosecha[estado.sub] && C.cosecha[estado.sub][estado.anio];
    return l ? {l, tot: l.reduce((s, x) => s + x[1], 0), camp: C.campanias[estado.anio], de: new Map(l)} : null;
  }
  function pedirCosecha() {
    if (cosechaPedida) return;
    cosechaPedida = true;
    fetch(raiz.dataset.cosecha).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => { C = d; pintarCosecha(); if (mapa) mapa.cosecha(); })
      .catch(() => { C = false; pintarCosecha(); });
  }
  function pintarCosecha() {
    const si = conCosecha(), k = si ? cosechaDe() : null, que = si ? COSECHA[estado.sub] : null;
    $("rt-cosecha").hidden = !si;
    $("rt-cos-ver").hidden = true;
    if (!si) return;
    if (C === null) pedirCosecha();
    $("rt-cos-sub").textContent = k ? `${que[0].charAt(0).toUpperCase() + que[0].slice(1)}, campaña ${k.camp}, la que termina en ${estado.anio}. Es lo cosechado, no lo exportado` : "";
    $("rt-cos-ley").hidden = !k;
    if (!k) {
      $("rt-cos-lista").innerHTML = "";
      $("rt-cos-ver-tabla").hidden = true; $("rt-cos-tabla-caja").hidden = true;
      $("rt-cos-ver-tabla").setAttribute("aria-expanded", "false"); $("rt-cos-ver-tabla").textContent = "Ver tabla";
      $("rt-cos-frase").textContent = C === null ? "Cargando la cosecha por departamento." : C === false ? "No se pudo cargar la cosecha por departamento. La tabla se puede descargar abajo."
        : `No hay una campaña cosechada para ${estado.anio}.`;
      return;
    }
    // por provincia (los departamentos tienen tamaños muy distintos: Córdoba tiene pocos y grandes, Buenos Aires muchos partidos más chicos, y la
    // lista de departamentos sola hacía creer que Córdoba cosecha más) y la mitad de la cosecha: en cuántos departamentos y de qué provincias
    const porProv = new Map();
    for (const [c, t] of k.l) porProv.set(C.deps[c][1], (porProv.get(C.deps[c][1]) || 0) + t);
    const provOrden = [...porProv].sort((a, b) => b[1] - a[1]);
    let ac = 0, n = 0;
    while (n < k.l.length && ac < k.tot / 2) ac += k.l[n++][1];
    const enMitad = new Set(k.l.slice(0, n).map(([c]) => C.deps[c][1]));
    const provs = provOrden.map(([p]) => p).filter(p => enMitad.has(p));
    const conDep = k.l.filter(([c]) => !sinDep(c)).length;
    const pp = provOrden.slice(0, 3).map(([p, t]) => `${p} el ${pct(100 * t / k.tot)}`);
    const frProv = pp.length < 2 ? "" : `Por provincia, ${pp[0].replace(" el ", " reunió el ")} de la cosecha del país${pp.length > 2 ? ", " + pp[1] : ""} ${yE(pp[pp.length - 1])}. `;
    $("rt-cos-frase").textContent = `En la campaña ${k.camp} se cosecharon ${toneladas(k.tot)} de ${que[0]} en ${conDep} departamentos. ${frProv}`
      + `La mitad se cosechó en ${n} departamentos, de ${enLista(provs)}.`;
    $("rt-cos-tabla").innerHTML = `<caption class="solo-lector">Cosecha de ${esc(que[0])} por departamento, campaña ${esc(k.camp)}</caption>`
      + `<thead><tr><th scope="col">Departamento</th><th scope="col">Provincia</th><th scope="col" class="n">Toneladas</th><th scope="col" class="n">% del país</th></tr></thead><tbody>`
      + k.l.map(([c, t]) => `<tr><th scope="row">${esc(sinDep(c) ? "Sin departamento informado" : C.deps[c][0])}</th><td>${esc(C.deps[c][1])}</td><td class="n">${dec(t, 0)}</td><td class="n">${pct(100 * t / k.tot)}</td></tr>`).join("")
      + `</tbody>`;
    $("rt-cos-ver-tabla").hidden = false;
    $("rt-cos-ley").innerHTML = `<span>Parte de la cosecha del país:</span>` + ["Menos de 0,25%", "0,25% a 0,5%", "0,5% a 1%", "1% a 2%", "2% o más"]
      .map((t, i) => `<span><i style="background:var(--rt-cos-${i + 1})"></i>${t}</span>`).join("");
    const max = k.l[0][1];
    $("rt-cos-lista").innerHTML = k.l.slice(0, TOP).map(([c, t]) => `<li><button type="button"${sinDep(c) ? "" : ` data-dep="${esc(c)}"`}>
      <span class="rt-cos-mu" style="background:${colorCos(100 * t / k.tot)}" aria-hidden="true"></span>
      <span class="rt-b-n">${esc(nombreDep(c))}</span><span class="rt-b-x">${pct(100 * t / k.tot)}</span>
      <span class="rt-b-barra" aria-hidden="true"><i style="width:${(100 * t / max).toFixed(2)}%"></i></span>
      <span class="rt-b-d">${esc(milT(t))}</span></button></li>`).join("");
  }

  /* ---------- los datos de lo elegido ---------- */
  const sinPais = f => D.paises[f.pais_cod] === "Sin país informado";
  const nombreSub = c => D.subrubros[c] ? D.subrubros[c][0] : flujo === "imp" ? "Sin categoría informada" : "Sin rubro informado";
  // las vías que tiene el flujo elegido: lo importado no tiene avión y los servicios no tienen ninguna
  const viasDe = () => VIAS.filter(m => D.caminos.some(c => c[4] === m));
  function filasDe(anio) {
    return (D.valores[anio] || []).map(([i, v]) => {
      const [pais_cod, sub, rubro, salida, modo, destino, linea] = D.caminos[i];
      return {pais_cod, sub, rubro, salida, modo, destino, linea, v};
    }).filter(f => (!estado.rubro || f.rubro === estado.rubro) && (!estado.sub || f.sub === estado.sub));
  }
  // con las tres vías prendidas cuenta todo lo exportado (también lo que no tiene camino); con alguna apagada, solo lo de las vías prendidas
  const todasLasVias = () => estado.vias.size === VIAS.length;
  const porVia = fs => todasLasVias() ? fs : fs.filter(f => estado.vias.has(f.modo));
  const suma = fs => fs.reduce((s, f) => s + f.v, 0);
  function agrupar(fs, clave) {
    const m = new Map();
    for (const f of fs) { const k = clave(f); if (k == null) continue; m.set(k, (m.get(k) || 0) + f.v); }
    return [...m].sort((a, b) => b[1] - a[1]);
  }
  // el punto de paso de una ruta por tierra (el paso de frontera) o de llegada (el puerto o la ciudad del país)
  const salidaDe = f => f.modo === "tierra" && !D.salidas[f.salida] ? f.destino : f.salida;
  function calcular() {
    const base = filasDe(estado.anio), fs = porVia(base), tot = suma(fs);
    const conPais = fs.filter(f => !sinPais(f));
    const destinos = agrupar(conPais, f => f.pais_cod);
    const rango = new Map(destinos.map(([c], i) => [c, i + 1]));
    // las rutas del mapa: una por línea, con su país, su vía, su salida y lo que pasó por ella
    const rutas = new Map();
    for (const f of fs) {
      if (!f.modo || !f.linea) continue;
      const r = rutas.get(f.linea) || {k: f.linea, c: f.pais_cod, m: f.modo, s: f.salida, d: f.destino, v: 0, prods: new Map()};
      r.v += f.v; r.prods.set(f.sub, (r.prods.get(f.sub) || 0) + f.v);
      rutas.set(f.linea, r);
    }
    const corredores = agrupar(fs.filter(f => f.modo), f => `${f.salida}|${f.pais_cod}|${f.modo}`);
    const prev = D.valores[estado.anio - 1] ? suma(porVia(filasDe(estado.anio - 1))) : null;
    const viaTot = Object.fromEntries(VIAS.map(m => [m, suma(base.filter(f => f.modo === m))]));
    vista = {base, fs, tot, prev, totBase: suma(base), viaTot, sinCamino: suma(base.filter(f => !f.modo)), destinos, rango, rutas: [...rutas.values()],
      productos: agrupar(fs, f => f.sub || null), corredores, sinPaisTot: suma(fs.filter(sinPais))};
  }

  /* ---------- textos de lo elegido ---------- */
  const nombreFiltro = () => estado.sub ? nombreSub(estado.sub).toLowerCase() : estado.rubro ? D.rubros[estado.rubro].toLowerCase() : "";
  const viasTexto = () => todasLasVias() ? "" : ` (solo ${[...estado.vias].map(m => NOMBRE_VIA[m].toLowerCase()).join(" y ")})`;
  const camino = r => r.m === "avión" ? `En avión desde ${r.s.replace(" (avión)", "")}` : r.m === "tierra" ? `Por tierra, por ${r.d}` : flujo === "imp" ? `Por mar, de ${r.d} a ${r.s}` : `Por mar, de ${r.s} a ${r.d}`;
  // salida y país en el orden del viaje: de la Argentina al país, o del país a la Argentina
  const tramo = (s, c, marca) => flujo === "imp" ? `${marca ? `<span>${bandera(c)}${esc(D.paises[c])}</span>` : esc(D.paises[c])} a ${esc(sinAvion(s))}`
    : `${esc(sinAvion(s))} a ${marca ? `<span>${bandera(c)}${esc(D.paises[c])}</span>` : esc(D.paises[c])}`;

  /* ---------- la barra de filtros ---------- */
  function pintarVias() {
    const hay = viasDe();
    raiz.querySelector(".rt-vias").hidden = !hay.length || !mapa;
    raiz.querySelectorAll(".rt-via").forEach(b => {
      const m = b.dataset.via, p = vista.totBase ? 100 * vista.viaTot[m] / vista.totBase : 0;
      b.hidden = !hay.includes(m);
      b.setAttribute("aria-pressed", String(estado.vias.has(m)));
      b.querySelector("b").textContent = pct(p);
      if (!b.querySelector(".rt-ico")) b.querySelector("i").innerHTML = icono(m);
      b.setAttribute("aria-label", `${NOMBRE_VIA[m]}: ${pct(p)} de ${T().lo}. ${estado.vias.has(m) ? "Prendido" : "Apagado"}`);
    });
  }
  function opcionesProducto() {
    const subs = Object.entries(D.subrubros).filter(([, [, r]]) => !estado.rubro || r === estado.rubro).sort((a, b) => a[1][0].localeCompare(b[1][0], "es"));
    $("rt-prods").innerHTML = subs.map(([, [n]]) => `<option value="${esc(n)}"></option>`).join("");
  }
  function pintarProducto() {
    const p = $("rt-prod-elegido");
    p.hidden = !estado.sub;
    p.querySelector("span").textContent = estado.sub ? `${T().prod}: ${nombreSub(estado.sub)}` : "";
    if (!estado.sub) $("rt-prod").value = "";
  }

  /* ---------- las tarjetas ---------- */
  function barras(el, items, total, nombre, marca, attr) {
    const max = items.length ? items[0][1] : 1;
    el.innerHTML = items.length ? items.map(([k, v]) => `<li><button type="button" ${attr}="${esc(k)}">${marca(k)}
      <span class="rt-b-n">${esc(nombre(k))}</span><span class="rt-b-x">${pct(100 * v / total)}</span>
      <span class="rt-b-barra" aria-hidden="true"><i style="width:${(100 * v / max).toFixed(2)}%"></i></span>
      <span class="rt-b-d">${esc(corto(v))}</span></button></li>`).join("") : `<li class="rt-nada">Nada con estos filtros.</li>`;
  }
  // un anillo: la parte de lo exportado que va por una vía
  const VUELTA = 2 * Math.PI * 19;
  const anillo = (m, p) => `<span class="rt-anillo rt-an-${LETRA[m]}"><span class="rt-an-o"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/>${p > 0 ? `<circle class="v" cx="24" cy="24" r="19"
    stroke-dasharray="${(VUELTA * p / 100).toFixed(2)} ${VUELTA.toFixed(2)}" transform="rotate(-90 24 24)"/>` : ""}</svg>${icono(m)}</span><span class="rt-an-t"><b>${pct(p)}</b> ${NOMBRE_VIA[m].toLowerCase()}</span></span>`;
  function pintarTarjetas() {
    const {tot, prev, destinos, productos, corredores, viaTot, totBase, sinCamino} = vista;
    const nombre = nombreFiltro();
    const varia = prev ? (tot / prev - 1) * 100 : null;
    const pd = destinos[0], pp = productos[0];
    const t = T(), hay = viasDe();
    $("rt-mapa-sub").textContent = `${nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : t.todo}, ${estado.anio}. ${hay.length ? "Los caminos son simulados" : "Sin caminos: los servicios no viajan"}`;
    $("rt-kpis").innerHTML = `
      <div class="rt-kpi"><p class="rt-k-tit">${t.hecho} en ${estado.anio}${esc(viasTexto())}</p><p class="rt-k-cifra">${tot ? esc(corto(tot)) : "Sin datos"}</p>
        <p class="rt-k-sub">${varia == null ? "Primer año de la serie" : `${varia >= 0 ? "+" : "−"}${pct(Math.abs(varia))} frente a ${estado.anio - 1}`}</p></div>
      ${hay.length ? `<div class="rt-kpi rt-kpi-vias"><p class="rt-k-tit">Por vía de transporte</p><p class="rt-k-anillos">${hay.map(m => anillo(m, totBase ? 100 * viaTot[m] / totBase : 0)).join("")}</p>
        ${sinCamino ? `<p class="rt-k-sub">${pct(100 * sinCamino / totBase)} sin camino en el mapa</p>` : ""}</div>`
        : `<div class="rt-kpi"><p class="rt-k-tit">Países que compraron</p><p class="rt-k-cifra">${destinos.length}</p><p class="rt-k-sub">Con dato propio: los demás son confidenciales</p></div>`}
      <div class="rt-kpi"><p class="rt-k-tit">${t.Socio}</p><p class="rt-k-cifra rt-k-txt">${pd ? `${bandera(pd[0])}<span>${esc(D.paises[pd[0]])}</span>` : "Sin datos"}</p>
        <p class="rt-k-sub">${pd ? `${pct(100 * pd[1] / tot)} de ${t.lo}${nombre ? " en " + esc(nombre) : ""}` : ""}</p></div>
      <div class="rt-kpi"><p class="rt-k-tit">${t.Prod}</p><p class="rt-k-cifra rt-k-txt">${pp ? `${emoji(pp[0])}<span>${esc(nombreSub(pp[0]))}</span>` : "Sin datos"}</p>
        <p class="rt-k-sub">${pp ? `${pct(100 * pp[1] / tot)} de ${t.lo}` : ""}</p></div>`;
    $("rt-dest-tit").textContent = t.socios;
    $("rt-prod-tit").textContent = t.prods;
    $("rt-corr-tit").closest("section").hidden = !hay.length;
    barras($("rt-destinos"), destinos.slice(0, TOP), tot, c => D.paises[c], bandera, "data-pais");
    barras($("rt-productos"), productos.slice(0, TOP), tot, nombreSub, emoji, "data-sub");
    const cmax = corredores.length ? corredores[0][1] : 1;
    $("rt-corredores").innerHTML = corredores.length ? corredores.slice(0, TOP).map(([k, v]) => {
      const [s, c, m] = k.split("|"), lider = agrupar(vista.fs.filter(f => f.salida === s && f.pais_cod === c && f.modo === m), f => f.sub)[0];
      return `<li><button type="button" data-corr="${esc(k)}">${sello(m)}<span class="rt-c-ruta">${tramo(s, c, true)}</span>
        <span class="rt-c-v">${esc(corto(v))}</span><span class="rt-c-prod"><span class="solo-lector">${NOMBRE_VIA[m]}.</span> ${lider ? `${emoji(lider[0])} ${esc(nombreSub(lider[0]))}` : ""}</span>
        <span class="rt-c-barra rt-an-${LETRA[m]}" aria-hidden="true"><i style="width:${(100 * v / cmax).toFixed(2)}%"></i></span></button></li>`;
    }).join("") : `<li class="rt-nada">Nada con estos filtros.</li>`;
    const sp = vista.sinPaisTot, dib = suma(vista.fs.filter(f => f.modo));
    const unidad = flujo === "imp" ? " (con el flete y el seguro)" : "";
    $("rt-frase").textContent = !tot ? `No hay ${t.nombre} con estos filtros en ${estado.anio}.` :
      `En ${estado.anio} la Argentina ${t.verbo} ${plata(tot)}${unidad}${nombre ? " en " + nombre : ""}${viasTexto()}. ` + (pd ? `El ${t.socio === "comprador" ? "primer comprador" : "primer " + t.socio} fue ${D.paises[pd[0]]}, con ${pct(100 * pd[1] / tot)} del total. ` : "") +
      (hay.length ? `El mapa dibuja el ${pct(100 * dib / tot)}` + (sp ? `: el ${pct(100 * sp / tot)} ${t.sinPais} y el resto ${t.fuera}.` : ".")
        : sp ? `El ${pct(100 * sp / tot)} ${t.sinPais}.` : "");
    const col = hay.length ? `<th scope="col">Camino principal</th>` : "";
    $("rt-tabla").innerHTML = `<caption class="solo-lector">${t.tabla}${nombre ? " de " + esc(nombre) : ""} ${t.porPais}, ${estado.anio}</caption>` +
      `<thead><tr><th scope="col">País</th><th scope="col" class="n">Millones de dólares</th><th scope="col" class="n">% del total</th>${col}</tr></thead><tbody>` +
      destinos.map(([c, v]) => { const r = vista.rutas.filter(x => x.c === c).sort((a, b) => b.v - a.v)[0];
        return `<tr><th scope="row">${esc(D.paises[c])}</th><td class="n">${dec(v, 1)}</td><td class="n">${pct(100 * v / tot)}</td>${hay.length ? `<td>${r ? esc(camino(r)) : "Sin camino dibujado"}</td>` : ""}</tr>`; }).join("") +
      (sp ? `<tr><th scope="row">Sin país informado</th><td class="n">${dec(sp, 1)}</td><td class="n">${pct(100 * sp / tot)}</td>${hay.length ? "<td>Sin camino dibujado</td>" : ""}</tr>` : "") + `</tbody>`;
    $("rt-vacio").hidden = tot > 0;
  }

  /* ---------- la ficha de lo elegido ---------- */
  function lista(items, nombre, total, marca) {
    return `<ol class="rt-f-lista">${items.map(([k, v]) => `<li><span>${marca ? marca(k) : ""}<span>${esc(nombre(k))}</span></span><b>${esc(corto(v))}</b><small>${pct(100 * v / total)}</small></li>`).join("")}</ol>`;
  }
  const datosFicha = pares => `<dl class="rt-f-datos">${pares.filter(p => p && p[1]).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  const parte = p => `<p class="rt-f-barra" aria-hidden="true"><i style="width:${Math.min(100, p).toFixed(2)}%"></i></p>`;
  const cabFicha = (marca, que, tit) => `<div class="rt-f-cab">${marca}<div><h3 id="rt-ficha-tit">${esc(tit)}</h3><p>${esc(que)}</p></div></div>`;
  function fichaHTML(sel) {
    const fs = vista.fs, tot = vista.tot || 1;
    if (sel.tipo === "dep") {
      const k = cosechaDe(), i = k.l.findIndex(([c]) => c === sel.id), t = k.l[i][1], p = 100 * t / k.tot, que = COSECHA[estado.sub];
      const sale = agrupar(fs.filter(f => f.modo === "mar"), f => f.salida)[0];
      return cabFicha(emoji(estado.sub), `Departamento de ${C.deps[sel.id][1]}`, C.deps[sel.id][0])
        + datosFicha([[`Cosechado en ${k.camp}`, toneladas(t)], ["Parte del país", pct(p)], ["Puesto", `${i + 1} de ${k.l.length}`]]) + parte(p)
        + `<p class="rt-f-nota">Es lo cosechado, no lo exportado.${sale ? ` Por mar, ${que[1]} salen sobre todo por ${esc(sinAvion(sale[0]))}.` : ""} Nadie publica por qué puerto sale la cosecha de cada departamento.</p>`;
    }
    if (sel.tipo === "pais") {
      const de = fs.filter(f => f.pais_cod === sel.id), v = suma(de), p = 100 * v / tot;
      const t = T();
      return cabFicha(bandera(sel.id), t.pais, D.paises[sel.id])
        + datosFicha([[`${t.compro} en ${estado.anio}`, corto(v)], ["Parte del total", pct(p)], ["Puesto", vista.rango.has(sel.id) ? `${vista.rango.get(sel.id)} de ${vista.destinos.length}` : ""], t.llega ? [t.llega, D.puertos[sel.id] || ""] : null]) + parte(p)
        + (viasDe().length ? `<h4>${t.porDonde}</h4>${lista(agrupar(de, f => f.modo ? `${f.modo}|${f.modo === "tierra" ? f.destino : sinAvion(f.salida)}` : "|Sin camino dibujado").slice(0, 5), k => k.split("|")[1], v || 1, k => k[0] === "|" ? "" : sello(k.split("|")[0]))}` : "")
        + `<h4>${t.que}</h4>${lista(agrupar(de, f => f.sub || null).slice(0, 5), nombreSub, v || 1, emoji)}`;
    }
    if (sel.tipo === "salida") {
      const de = fs.filter(f => f.modo && salidaDe(f) === sel.id || (f.modo === "tierra" && f.destino === sel.id)), v = suma(de), p = 100 * v / tot;
      const t = T();
      return cabFicha(`<span class="rt-emoji" aria-hidden="true">${emojiSalida(sel.id)}</span>`, D.pasos[sel.id] ? "Paso de frontera" : sel.id.includes("avión") ? "Aeropuerto de salida" : t.nodo, sinAvion(sel.id))
        + datosFicha([[`${t.salio} en ${estado.anio}`, corto(v)], ["Parte del total", pct(p)]]) + parte(p)
        + `<h4>${t.adonde}</h4>${lista(agrupar(de, f => f.pais_cod).slice(0, 5), c => D.paises[c], v || 1, bandera)}
        <h4>${t.queAca}</h4>${lista(agrupar(de, f => f.sub || null).slice(0, 5), nombreSub, v || 1, emoji)}`;
    }
    // una ruta o un corredor
    const de = sel.tipo === "linea" ? fs.filter(f => f.linea === sel.id) : fs.filter(f => `${f.salida}|${f.pais_cod}|${f.modo}` === sel.id);
    const v = suma(de), f0 = de[0] || {}, p = 100 * v / tot, km = f0.linea && D.km[f0.linea];
    const imp = flujo === "imp", tit = imp ? `${D.paises[f0.pais_cod] || ""} a ${sinAvion(f0.salida || "")}` : `${sinAvion(f0.salida || "")} a ${D.paises[f0.pais_cod] || ""}`;
    return cabFicha(f0.modo ? sello(f0.modo) : "", `Ruta ${f0.modo ? NOMBRE_VIA[f0.modo].toLowerCase() : ""}`, tit)
      + datosFicha([[`Pasó en ${estado.anio}`, corto(v)], ["Parte del total", pct(p)], f0.modo === "tierra" ? ["Cruza por", f0.destino] : [imp ? "Sale de" : "Llega a", D.puertos[f0.pais_cod] || D.paises[f0.pais_cod]], km ? ["Distancia simulada", `${dec(km, 0)} km`] : null]) + parte(p)
      + `<h4>Qué lleva</h4>${lista(agrupar(de, f => f.sub || null).slice(0, 5), nombreSub, v || 1, emoji)}`;
  }
  function abrirFicha(sel, desdeTeclado) {
    estado.sel = sel;
    $("rt-ficha-cuerpo").innerHTML = fichaHTML(sel);
    $("rt-ficha").hidden = false;
    if (desdeTeclado) $("rt-ficha").focus();
    if (mapa) mapa.foco(sel);
    ocultarTip();
  }
  function cerrarFicha() {
    estado.sel = null;
    $("rt-ficha").hidden = true;
    if (mapa) mapa.foco(null);
  }

  /* ---------- todo junto ---------- */
  function pintar() {
    calcular();
    $("rt-anio-val").textContent = estado.anio;
    pintarVias();
    pintarProducto();
    pintarTarjetas();
    pintarCosecha();
    if (mapa) mapa.datos();
    // la ficha sigue abierta con los datos nuevos, salvo que lo elegido ya no tenga nada
    if (estado.sel) {
      const k = estado.sel.tipo === "dep" ? cosechaDe() : null;
      const queda = estado.sel.tipo === "pais" ? vista.rango.has(estado.sel.id) : estado.sel.tipo === "linea" ? vista.rutas.some(r => r.k === estado.sel.id)
        : estado.sel.tipo === "dep" ? !!(k && k.de.has(estado.sel.id)) : true;
      if (queda) { $("rt-ficha-cuerpo").innerHTML = fichaHTML(estado.sel); if (mapa) mapa.foco(estado.sel); } else cerrarFicha();
    }
    raiz.removeAttribute("aria-busy");
  }

  /* ---------- el cuadro chico al pasar el mouse (solo con mouse: en el celular, la ficha) ---------- */
  function mostrarTip(html, x, y) {
    const t = $("rt-tip"), caja = $("rt-mapa-caja");
    t.innerHTML = html; t.hidden = false;
    t.style.left = Math.max(8, Math.min(x + 14, caja.clientWidth - t.offsetWidth - 8)) + "px";
    t.style.top = Math.max(8, y - t.offsetHeight - 10) + "px";
  }
  const ocultarTip = () => { $("rt-tip").hidden = true; };

  /* ---------- el mapa ---------- */
  // un color entre otros dos (#rrggbb), sin D3: esta página no lo pide
  const mezcla = (a, b) => { const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), p = n(a), q = n(b); return k => `rgb(${p.map((x, i) => Math.round(x + (q[i] - x) * k)).join(",")})`; };
  // las esquinas de los caminos, redondeadas (Chaikin): la red marítima es de tramos rectos
  const curvas = new Map();
  function curva(k) {
    if (curvas.has(k)) return curvas.get(k);
    let l = D.lineas[k];
    // solo por mar: el camión tiene que pasar justo por su paso de frontera, y el avión ya viene en arco
    for (let v = 0; v < 3 && k in D.km; v++) {
      const s = [l[0]];
      for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]]; s.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
      s.push(l[l.length - 1]); l = s;
    }
    curvas.set(k, l);
    return l;
  }
  // el recorrido de un vehículo: la curva con lo andado hasta cada punto, en grados del mapa plano (para que vaya parejo a la vista)
  const trayectos = new Map();
  function trayecto(k) {
    if (trayectos.has(k)) return trayectos.get(k);
    const y = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
    const l = curva(k), ac = [0];
    for (let i = 1; i < l.length; i++) ac.push(ac[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], y(l[i][1]) - y(l[i - 1][1])));
    const t = {l, ac, largo: ac[ac.length - 1] || 1};
    trayectos.set(k, t);
    return t;
  }
  function enTrayecto(t, u) {
    const d = u * t.largo;
    let a = 0, b = t.ac.length - 1;
    while (b - a > 1) { const c = (a + b) >> 1; if (t.ac[c] <= d) a = c; else b = c; }
    const q = (d - t.ac[a]) / (t.ac[b] - t.ac[a] || 1);
    return [t.l[a][0] + (t.l[b][0] - t.l[a][0]) * q, t.l[a][1] + (t.l[b][1] - t.l[a][1]) * q];
  }
  // el círculo con el ícono de cada vía, dibujado una vez para el mapa (no hay letras ni dibujos que bajar)
  function dibujoVehiculo(m, color) {
    const R = 2, n = 32 * R, cv = document.createElement("canvas");
    cv.width = cv.height = n;
    const g = cv.getContext("2d");
    g.shadowColor = "rgba(24,33,43,.35)"; g.shadowBlur = 3 * R; g.shadowOffsetY = R;
    g.fillStyle = tono("#fff", "fondo"); g.beginPath(); g.arc(n / 2, n / 2, 13 * R, 0, 7); g.fill();
    g.shadowColor = "transparent";
    g.fillStyle = color; g.beginPath(); g.arc(n / 2, n / 2, 11 * R, 0, 7); g.fill();
    g.translate(n / 2, n / 2); g.scale(R * .6, R * .6); g.translate(-12, -12);
    g.strokeStyle = g.fillStyle = tono("#fff", "fondo"); g.lineWidth = 2; g.lineCap = g.lineJoin = "round";
    if (ICONO[m].s) g.stroke(new Path2D(ICONO[m].s));
    if (ICONO[m].f) g.fill(new Path2D(ICONO[m].f));
    return g.getImageData(0, 0, n, n);
  }
  function armarMapa(mundo) {
    // los países que cruzan el meridiano 180 (Rusia, Fiyi, las Aleutianas) saltan de 180 a -180 y MapLibre los dibujaría con una raya de punta a punta del
    // mapa: cada anillo sigue de largo, sin saltos, y el mapa lo repite del otro lado. La Antártida no hace falta (no llega ningún camino)
    const seguido = anillo => { let ant = null; return anillo.map(([lon, lat]) => { if (ant != null) lon += 360 * Math.round((ant - lon) / 360); ant = lon; return [lon, lat]; }); };
    const tierra = topojson.feature(mundo, mundo.objects.countries);
    tierra.features = tierra.features.filter(f => f.properties.name !== "Antarctica" && f.geometry).map(f => ({...f, geometry: {type: f.geometry.type,
      coordinates: f.geometry.type === "Polygon" ? f.geometry.coordinates.map(seguido) : f.geometry.coordinates.map(pol => pol.map(seguido))}}));
    // el número ISO de cada país, para pintar a los que comercian (D.iso dice el de cada código). Las Malvinas y las Georgias del Sur vienen aparte en
    // Natural Earth: van con la Argentina
    const ARG = ["Argentina", "Falkland Is.", "S. Geo. and the Is."];
    for (const f of tierra.features) f.properties = {c: ARG.includes(f.properties.name) ? "AR" : String(f.id).padStart(3, "0")};
    const fondo = css("--rt-oceano"), suelo = css("--rt-suelo"), borde = css("--rt-borde"), arg = css("--rt-arg"), nodo = css("--rt-nodo"), costa = css("--rt-costa");
    const compra = mezcla(css("--rt-compra-1"), css("--rt-compra-2"));
    const m = new maplibregl.Map({
      container: "rt-lienzo", attributionControl: {compact: true, customAttribution: "Natural Earth · searoute (Eurostat)"},
      style: {version: 8, sources: {}, layers: [{id: "oceano", type: "background", paint: {"background-color": fondo}}]},
      bounds: MUNDO, fitBoundsOptions: {padding: AIRE}, minZoom: 0, maxZoom: 7, dragRotate: false, pitchWithRotate: false, touchPitch: false,
      // como en Elecciones por mesa: la rueda sigue bajando la página y un dedo también. Se acerca con Ctrl y la rueda, con dos dedos o con los botones
      cooperativeGestures: true, renderWorldCopies: true,
      locale: {"CooperativeGesturesHandler.WindowsHelpText": "Para acercar, Ctrl y la rueda del mouse", "CooperativeGesturesHandler.MacHelpText": "Para acercar, ⌘ y la rueda del mouse",
        "CooperativeGesturesHandler.MobileHelpText": "Para mover el mapa, dos dedos"}
    });
    m.touchZoomRotate.disableRotation();
    const vacio = {type: "FeatureCollection", features: []};
    const etiquetas = new Map(), nombres = [];
    let listo = false, flota = [], quieto = REDUCIR_MOV, reloj = 0, antes = 0, aLaVista = true, focoAhora;
    let deptos = null, deptosPedido = false;  // los polígonos de los departamentos, para la cosecha
    m.on("load", () => {
      m.addSource("tierra", {type: "geojson", data: tierra});
      // una sombra apenas alrededor de la tierra, la tierra con los países que compran en celeste y los bordes
      m.addLayer({id: "costa", type: "line", source: "tierra", paint: {"line-color": costa, "line-width": 5, "line-blur": 4, "line-opacity": 0.7}});
      m.addLayer({id: "tierra", type: "fill", source: "tierra", paint: {"fill-color": suelo}});
      m.addLayer({id: "bordes", type: "line", source: "tierra", paint: {"line-color": borde, "line-width": 0.6}});
      for (const s of ["cosecha", "rutas", "nodos", "flota"]) m.addSource(s, {type: "geojson", data: vacio});
      // dónde se cosecha, debajo de las rutas: cada departamento con su tramo y, el elegido, con un borde oscuro
      m.addLayer({id: "cosecha", type: "fill", source: "cosecha", paint: {"fill-color": ["get", "col"]}});
      m.addLayer({id: "cosecha-borde", type: "line", source: "cosecha", paint: {"line-color": tono("#ffffff", "fondo"), "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.2, 6, 0.8]}});
      m.addLayer({id: "cosecha-sel", type: "line", source: "cosecha", filter: ["==", ["get", "id"], ""], paint: {"line-color": nodo, "line-width": 2}});
      const junta = {"line-cap": "round", "line-join": "round"};
      m.addLayer({id: "halo", type: "line", source: "rutas", layout: junta, paint: {"line-color": tono("#ffffff", "fondo"), "line-width": ["+", ["get", "w"], 2.5], "line-opacity": 0.6}});
      m.addLayer({id: "rutas", type: "line", source: "rutas", filter: ["!=", ["get", "m"], "avión"], layout: junta,
        paint: {"line-color": ["match", ["get", "m"], "tierra", COLOR.tierra, COLOR.mar], "line-width": ["get", "w"], "line-opacity": 0.65}});
      m.addLayer({id: "aereas", type: "line", source: "rutas", filter: ["==", ["get", "m"], "avión"], layout: {"line-cap": "butt"},
        paint: {"line-color": COLOR["avión"], "line-width": ["get", "w"], "line-opacity": 0.65, "line-dasharray": [2.5, 1.8]}});
      // los destinos con bandera llevan un círculo blanco debajo, que es el borde de la bandera y lo que se toca
      m.addLayer({id: "nodos", type: "circle", source: "nodos", paint: {"circle-radius": ["get", "r"], "circle-color": ["match", ["get", "t"], "destino", tono("#ffffff", "fondo"), nodo],
        "circle-stroke-color": ["case", ["get", "b"], tono("#ffffff", "fondo"), ["match", ["get", "t"], "destino", nodo, tono("#ffffff", "fondo")]], "circle-stroke-width": ["case", ["get", "b"], 2, ["match", ["get", "t"], "destino", 1.25, 1.5]]}});
      for (const v of VIAS) m.addImage("v-" + v, dibujoVehiculo(v, COLOR[v]), {pixelRatio: 2});
      m.addLayer({id: "flota-halo", type: "circle", source: "flota", filter: ["==", ["get", "s"], 1],
        paint: {"circle-radius": 21, "circle-color": ["match", ["get", "m"], "tierra", COLOR.tierra, "avión", COLOR["avión"], COLOR.mar], "circle-opacity": 0.22}});
      m.addLayer({id: "flota", type: "symbol", source: "flota", layout: {"icon-image": ["concat", "v-", ["get", "m"]], "icon-allow-overlap": true, "icon-ignore-placement": true,
        "icon-size": ["interpolate", ["linear"], ["zoom"], 0, ["case", ["==", ["get", "s"], 1], 1, 0.74], 3, ["case", ["==", ["get", "s"], 1], 1.2, 1]]},
        paint: {"icon-opacity": ["get", "o"]}});
      // los océanos, para ubicarse
      for (const [n, p] of [["Océano Atlántico", [-47, 35]], ["Océano Pacífico", [-103, -48]], ["Océano Índico", [84, -33]]]) {
        const el = document.createElement("span");
        el.className = "rt-oceano"; el.textContent = n; el.setAttribute("aria-hidden", "true");
        nombres.push(new maplibregl.Marker({element: el, opacityWhenCovered: "0"}).setLngLat(p).addTo(m));
      }
      listo = true;
      if (CELULAR.matches) {
        m.jumpTo(delCelular());
        // los créditos arrancan cerrados (el botón los abre): abiertos quedaban debajo de las vías
        const cr = m.getContainer().querySelector(".maplibregl-ctrl-attrib");
        if (cr) { cr.classList.remove("maplibregl-compact-show"); cr.removeAttribute("open"); }
      }
      api.datos();
      if (estado.sel) api.foco(estado.sel);
      if ("IntersectionObserver" in window) new IntersectionObserver(es => { aLaVista = es[es.length - 1].isIntersecting; if (aLaVista) andar(); }).observe($("rt-mapa-caja"));
      api.mover(!quieto);
    });
    // los vehículos: los de las rutas con más dinero de cada vía, uno por país. Cada uno va de la salida a la llegada y vuelve a empezar, a unos 30 cuadros
    // por segundo, y solo mientras el mapa está a la vista
    const CUANTOS = {mar: 8, tierra: 3, "avión": 3};
    function armarFlota(visibles) {
      const n = {mar: 0, tierra: 0, "avión": 0}, ya = new Set(), previa = new Map(flota.map(v => [v.k, v]));
      flota = [];
      for (const r of [...visibles].sort((a, b) => b.v - a.v)) {
        if (n[r.m] >= CUANTOS[r.m] || ya.has(r.c + r.m)) continue;
        ya.add(r.c + r.m);
        const t = trayecto(r.k);
        flota.push({k: r.k, c: r.c, m: r.m, s: r.s, d: r.d, t, dura: 9 + t.largo / 5, u: previa.has(r.k) ? previa.get(r.k).u : 0.1 + (0.45 + 0.618 * n[r.m]) % 0.8});
        n[r.m]++;
      }
    }
    function cuadroFlota() {
      const f = focoAhora, es = v => !f ? null : f.tipo === "pais" ? v.c === f.id : f.tipo === "linea" ? v.k === f.id : f.tipo === "salida" ? v.s === f.id || v.d === f.id : `${v.s}|${v.c}|${v.m}` === f.id;
      m.getSource("flota").setData({type: "FeatureCollection", features: (estado.capas.vehiculos ? flota : []).map(v => {
        const si = es(v), punta = Math.max(0, Math.min(1, v.u * 14, (1 - v.u) * 14));
        return {type: "Feature", properties: {k: v.k, m: v.m, s: si ? 1 : 0, o: punta * (si === false ? 0.15 : 1)}, geometry: {type: "Point", coordinates: enTrayecto(v.t, v.u)}};
      })});
    }
    function andar() {
      cancelAnimationFrame(reloj);
      if (quieto || !aLaVista || !estado.capas.vehiculos) return;
      reloj = requestAnimationFrame(ahora => {
        const dt = ahora - antes;
        if (dt >= 32) {
          // después de una pausa larga (otra pestaña) sigue de donde estaba, sin saltar
          if (dt < 400) for (const v of flota) v.u = (v.u + dt / 1000 / v.dura) % 1;
          antes = ahora;
          cuadroFlota();
        }
        andar();
      });
    }
    // señalar y elegir: una ruta, un nodo de salida o de llegada
    const capasToque = ["rutas", "aereas", "nodos", "flota", "cosecha"];
    const queHay = e => {
      const f = m.queryRenderedFeatures([[e.point.x - 4, e.point.y - 4], [e.point.x + 4, e.point.y + 4]], {layers: capasToque})[0];
      if (!f) return null;
      const p = f.properties;
      if (f.layer.id === "nodos") return p.t === "destino" ? {tipo: "pais", id: p.id} : {tipo: "salida", id: p.id};
      if (f.layer.id === "cosecha") return {tipo: "dep", id: p.id};
      return {tipo: "linea", id: p.k};
    };
    const tipHTML = sel => {
      if (sel.tipo === "dep") {
        const k = cosechaDe(), t = k && k.de.get(sel.id);
        return t ? `<strong>${esc(nombreDep(sel.id))}</strong><span>${esc(toneladas(t))} de ${esc(COSECHA[estado.sub][0])}</span><span>${pct(100 * t / k.tot)} de la cosecha del país, ${esc(k.camp)}</span>` : "";
      }
      if (sel.tipo === "pais") { const v = suma(vista.fs.filter(f => f.pais_cod === sel.id)); return `<strong>${bandera(sel.id)}${esc(D.paises[sel.id])}</strong><span>${esc(corto(v))}, ${pct(100 * v / (vista.tot || 1))}</span>`; }
      if (sel.tipo === "salida") return `<strong>${emojiSalida(sel.id)} ${esc(sinAvion(sel.id))}</strong><span>Tocá para ver ${T().queAca.toLowerCase()}</span>`;
      const r = vista.rutas.find(x => x.k === sel.id);
      const lider = r && [...r.prods].sort((a, b) => b[1] - a[1])[0];
      return r ? `<strong>${bandera(r.c)}${esc(D.paises[r.c])}</strong><span>${esc(camino(r))}</span><span>${esc(corto(r.v))}, ${pct(100 * r.v / (vista.tot || 1))}</span>${lider && lider[0] ? `<span>${emojiDe(lider[0])} ${esc(nombreSub(lider[0]))}</span>` : ""}` : "";
    };
    m.on("mousemove", e => {
      if (!listo) return;
      const sel = queHay(e);
      m.getCanvas().style.cursor = sel ? "pointer" : "";
      if (sel && !CELULAR.matches) { mostrarTip(tipHTML(sel), e.point.x, e.point.y); api.foco(sel, true); }
      else { ocultarTip(); api.foco(estado.sel, true); }
    });
    m.getCanvas().addEventListener("mouseleave", () => { ocultarTip(); if (listo) api.foco(estado.sel, true); });
    m.on("click", e => { if (!listo) return; const sel = queHay(e); if (sel) abrirFicha(sel); else if (estado.sel) cerrarFicha(); });
    m.on("zoom", () => api.etiquetas());
    // el zoom a la vista, para las pruebas de la página (scripts/prueba_paginas.mjs)
    m.on("zoomend", () => { raiz.dataset.zoom = m.getZoom().toFixed(2); });

    const ancho = v => v > 0 ? 0.7 + 6.3 * Math.sqrt(v / (api.max || 1)) : 0;
    // en el celular, lo más lejos que deja el alto del mapa y con el borde izquierdo en México: así entra la Argentina entera y todo lo que se pueda hacia Asia
    const delCelular = () => {
      const {clientWidth: w, clientHeight: h} = m.getContainer(), zoom = Math.max(0, Math.log2(h / 512));
      return {zoom, center: [-103 + 180 * w / (512 * 2 ** zoom), 2]};
    };
    const conNombre = () => vista.destinos.slice(0, TOP).map(([c]) => c).filter(c => D.lugares[c]);
    const api = {
      max: 1,
      datos() {
        if (!listo) return;
        const rutas = vista.rutas, rango = vista.rango;
        api.max = Math.max(1, ...rutas.map(r => r.v));
        const visibles = rutas.filter(r => estado.capas.secundarias || (rango.get(r.c) || 99) <= TOP).sort((a, b) => a.v - b.v);
        m.getSource("rutas").setData({type: "FeatureCollection", features: visibles.map(r => ({type: "Feature",
          properties: {k: r.k, c: r.c, m: r.m, s: r.s, d: r.d, w: ancho(r.v), rk: rango.get(r.c) || 99}, geometry: {type: "LineString", coordinates: curva(r.k)}}))});
        armarFlota(visibles);
        // los nodos: las salidas y los pasos, por lo que sale por ellos, y la llegada de cada país, por lo que recibe
        const nodos = new Map();
        const sumar = (id, t, punto, v) => { if (!punto) return; const n = nodos.get(t + id) || {id, t, punto, v: 0}; n.v += v; nodos.set(t + id, n); };
        for (const r of visibles) {
          if (estado.capas.salidas) {
            sumar(r.s, "salida", D.salidas[r.s], r.v);
            if (r.m === "tierra") sumar(r.d, "salida", D.pasos[r.d], r.v);
          }
          sumar(r.c, "destino", D.lugares[r.c], r.v);
        }
        const conBandera = new Set(estado.capas.etiquetas ? conNombre() : []);
        const nmax = Math.max(1, ...[...nodos.values()].map(n => n.v));
        m.getSource("nodos").setData({type: "FeatureCollection", features: [...nodos.values()].map(n => ({type: "Feature",
          properties: {id: n.id, t: n.t, b: n.t === "destino" && conBandera.has(n.id), r: n.t === "destino" && conBandera.has(n.id) ? 10.5 : (n.t === "destino" ? 2 : 3) + 3 * Math.sqrt(n.v / nmax)}, geometry: {type: "Point", coordinates: n.punto}}))});
        api.etiquetas();
        api.cosecha();
        // con datos nuevos se pinta otra vez aunque lo elegido sea lo mismo
        focoAhora = undefined;
        api.foco(estado.sel, true);
      },
      // los departamentos de la cosecha: el mapa de departamentos (el mismo de las fichas) se baja la primera vez que hace falta
      cosecha() {
        if (!listo) return;
        const k = cosechaDe();
        if (k && !deptos) {
          if (!deptosPedido) {
            deptosPedido = true;
            fetch(raiz.dataset.deptos).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
              .then(t => { deptos = topojson.feature(t, t.objects.departamentos).features; api.cosecha(); })
              .catch(() => { deptos = []; });
          }
          return;
        }
        m.getSource("cosecha").setData({type: "FeatureCollection", features: !k ? [] : deptos.filter(f => k.de.has(f.properties.id)).map(f => ({type: "Feature",
          geometry: f.geometry, properties: {id: f.properties.id, col: colorCos(100 * k.de.get(f.properties.id) / k.tot)}}))});
        $("rt-cos-ver").hidden = !(k && deptos.length);
        api.paises(focoAhora);
      },
      verArgentina() { m.fitBounds([[-73.6, -55.1], [-53.6, -21.8]], {padding: 24, duration: REDUCIR_MOV ? 0 : 280}); },
      // la bandera de los diez primeros destinos. El nombre, los cinco primeros siempre y los demás al acercar. De cerca, también el nombre de cada salida
      etiquetas() {
        const z = m.getZoom(), quiero = new Map();
        if (estado.capas.etiquetas) conNombre().forEach((c, i) => quiero.set(c, i < 5 || z >= 1.9));
        if (estado.capas.salidas && z >= 3.4) for (const s of Object.keys({...D.salidas, ...D.pasos})) quiero.set("⚓" + s, true);
        for (const [c, e] of etiquetas) if (!quiero.has(c)) { e.mk.remove(); etiquetas.delete(c); }
        for (const [c, con] of quiero) {
          if (!etiquetas.has(c)) {
            const el = document.createElement("span"), s = c[0] === "⚓" ? c.slice(1) : "";
            // en la costa del Pacífico el nombre va a la izquierda: a la derecha lo tapan las demás banderas
            const izq = !s && ["CL", "PE", "EC", "MX", ...(flujo === "exp" ? [] : ["PY"])].includes(c);
            el.className = s ? "rt-etiq-salida" : izq ? "rt-etiq rt-izq" : "rt-etiq"; el.setAttribute("aria-hidden", "true");
            el.innerHTML = s ? esc(sinAvion(s)) : `${bandera(c)}<span>${esc(D.paises[c])}</span>`;
            etiquetas.set(c, {el, mk: new maplibregl.Marker({element: el, anchor: izq ? "right" : "left", offset: [s ? 9 : izq ? 10 : -10, 0], opacityWhenCovered: "0"}).setLngLat(s ? D.salidas[s] || D.pasos[s] : D.lugares[c]).addTo(m)});
          }
          etiquetas.get(c).el.classList.toggle("rt-sola", !con);
        }
        for (const mk of nombres) mk.getElement().hidden = z > 3;
      },
      // los países: la Argentina con el color del sol, los que compran de más claro a más celeste según cuánto, y lo elegido más fuerte
      paises(sel) {
        // en los servicios Estados Unidos compra tanto más que los demás que con la misma escala casi todos quedarían blancos: va más pareja
        const max = vista.destinos.length ? vista.destinos[0][1] : 1, k = flujo === "ser" ? 0.4 : 0.75;
        const con = new Map(vista.destinos.filter(([c]) => D.iso[c]).map(([c, v]) => [D.iso[c], compra((v / max) ** k)]));
        if (sel && sel.tipo === "pais" && D.iso[sel.id]) con.set(D.iso[sel.id], css("--celeste"));
        // con la cosecha dibujada, la Argentina va del color del suelo: el amarillo se mezclaba con los celestes de los departamentos
        const arPinta = cosechaDe() && deptos && deptos.length ? suelo : arg;
        m.setPaintProperty("tierra", "fill-color", ["match", ["get", "c"], "AR", arPinta, ...[...con].flat(), suelo]);
      },
      mover(si) {
        quieto = !si;
        const b = raiz.querySelector('[data-z="mover"]'), t = quieto ? "Poner en movimiento" : "Pausar el movimiento";
        b.classList.toggle("rt-quieto", quieto);
        b.setAttribute("aria-label", t); b.title = t;
        andar();
      },
      vehiculos() { if (listo) { cuadroFlota(); andar(); } },
      otroFlujo() {
        curvas.clear(); trayectos.clear(); flota = [];
        for (const e of etiquetas.values()) e.mk.remove();
        etiquetas.clear();
      },
      get quieto() { return quieto; },
      // foco y contexto: lo elegido (o lo señalado) a pleno y con halo, lo demás casi transparente
      foco(sel, soloPintura) {
        if (!listo) return;
        // señalar lo mismo no vuelve a pintar: el mouse se mueve muchas veces sobre la misma ruta
        const igual = focoAhora !== undefined && JSON.stringify(focoAhora) === JSON.stringify(sel);
        focoAhora = sel || null;
        if (igual) { if (!soloPintura && sel) api.encuadrar(sel); return; }
        // un departamento se marca con su borde y no cambia las rutas
        m.setFilter("cosecha-sel", ["==", ["get", "id"], sel && sel.tipo === "dep" ? sel.id : ""]);
        if (sel && sel.tipo === "dep") { if (!soloPintura) api.encuadrar(sel); sel = null; soloPintura = true; }
        cuadroFlota();
        api.paises(sel);
        const suyo = !sel ? "" : sel.tipo === "pais" ? sel.id : sel.tipo === "linea" ? (vista.rutas.find(r => r.k === sel.id) || {}).c : sel.tipo === "corredor" ? sel.id.split("|")[1] : "";
        for (const [c, e] of etiquetas) if (c[0] !== "⚓") e.el.classList.toggle("rt-lejos", !!sel && sel.tipo !== "salida" && c !== suyo);
        let cond = null;
        if (sel) cond = sel.tipo === "pais" ? ["==", ["get", "c"], sel.id] : sel.tipo === "linea" ? ["==", ["get", "k"], sel.id]
          : sel.tipo === "salida" ? ["any", ["==", ["get", "s"], sel.id], ["==", ["get", "d"], sel.id]]
          : ["all", ["==", ["get", "s"], sel.id.split("|")[0]], ["==", ["get", "c"], sel.id.split("|")[1]], ["==", ["get", "m"], sel.id.split("|")[2]]];
        const op = cond ? ["case", cond, 1, 0.06] : ["case", ["<=", ["get", "rk"], TOP], 0.82, 0.38];
        m.setPaintProperty("rutas", "line-opacity", op);
        m.setPaintProperty("aereas", "line-opacity", op);
        m.setPaintProperty("halo", "line-opacity", cond ? ["case", cond, 0.95, 0] : ["case", ["<=", ["get", "rk"], TOP], 0.6, 0]);
        const nodoCond = !sel ? null : sel.tipo === "pais" ? ["==", ["get", "id"], sel.id] : sel.tipo === "salida" ? ["==", ["get", "id"], sel.id] : null;
        m.setPaintProperty("nodos", "circle-opacity", sel ? (nodoCond ? ["case", nodoCond, 1, 0.35] : 0.35) : 1);
        m.setPaintProperty("nodos", "circle-stroke-opacity", sel ? (nodoCond ? ["case", nodoCond, 1, 0.35] : 0.35) : 1);
        if (!soloPintura && sel) api.encuadrar(sel);
      },
      // acercarse a lo elegido
      encuadrar(sel) {
        const pts = [];
        if (sel.tipo === "dep") {
          const f = deptos && deptos.find(x => x.properties.id === sel.id);
          if (!f) return;
          const ps = f.geometry.type === "Polygon" ? f.geometry.coordinates.flat() : f.geometry.coordinates.flat(2), lon = ps.map(p => p[0]), lat = ps.map(p => p[1]);
          m.fitBounds([[Math.min(...lon), Math.min(...lat)], [Math.max(...lon), Math.max(...lat)]], {padding: m.getContainer().clientWidth > 640 ? {top: 40, bottom: 60, left: 340, right: 60} : 30, maxZoom: 6.5, duration: REDUCIR_MOV ? 0 : 280});
          return;
        }
        if (sel.tipo === "pais") { const l = D.lugares[sel.id]; if (l) pts.push(D.salidas["Gran Rosario"] || [-60.6, -33], l); }
        else if (sel.tipo === "salida") { const p = D.salidas[sel.id] || D.pasos[sel.id]; if (p) { m.easeTo({center: p, zoom: Math.max(m.getZoom(), 3), duration: REDUCIR_MOV ? 0 : 280}); return; } }
        else vista.rutas.filter(r => sel.tipo === "linea" ? r.k === sel.id : `${r.s}|${r.c}|${r.m}` === sel.id).forEach(r => pts.push(...curva(r.k)));
        if (pts.length < 2) return;
        const lon = pts.map(p => p[0]), lat = pts.map(p => p[1]);
        m.fitBounds([[Math.min(...lon), Math.min(...lat)], [Math.max(...lon), Math.max(...lat)]], {padding: m.getContainer().clientWidth > 640 ? {top: 40, bottom: 60, left: 340, right: 60} : 30, maxZoom: 4.5, duration: REDUCIR_MOV ? 0 : 280});
      },
      centrar() {
        const duration = REDUCIR_MOV ? 0 : 280;
        if (CELULAR.matches) m.easeTo({...delCelular(), duration}); else m.fitBounds(MUNDO, {padding: AIRE, duration});
      },
      zoom(d) { (d > 0 ? m.zoomIn : m.zoomOut).call(m, {duration: REDUCIR_MOV ? 0 : 200}); },
      // el globo, de frente al Atlántico sur y del alto del mapa. Fuera del globo, el fondo de la tarjeta
      globo(si) {
        $("rt-mapa-caja").classList.toggle("rt-globo", si);
        m.setProjection({type: si ? "globe" : "mercator"});
        if (si) m.jumpTo({center: [-32, -18], zoom: Math.log2(Math.min(m.getContainer().clientHeight, m.getContainer().clientWidth) * 1.08 * Math.PI / 512) + Math.log2(Math.cos(18 * Math.PI / 180))}); else api.centrar();
      },
      mapa: m
    };
    return api;
  }

  /* ---------- los controles ---------- */
  function armarRubros() {
    const g = [["", "Todo"], ...Object.entries(D.rubros).filter(([k]) => k !== "otro").map(([k, n]) => [k, CORTO_RUBRO[k] || n])];
    const c = raiz.querySelector(".rt-rubros");
    c.style.setProperty("--n", g.length);
    c.setAttribute("aria-label", flujo === "ser" ? "Tipo de servicio" : flujo === "imp" ? "Grupo" : "Rubro");
    c.innerHTML = g.map(([k, n]) => `<button type="button" data-r="${k}" aria-pressed="${k === ""}">${esc(n)}</button>`).join("");
    $("rt-prod").placeholder = T().buscar;
    $("rt-prod").closest("label").querySelector(".solo-lector").textContent = T().prod;
  }
  function elegirRubro(r) {
    estado.rubro = r; estado.sub = "";
    raiz.querySelectorAll(".rt-rubros button").forEach((x, i) => { const si = x.dataset.r === r; x.setAttribute("aria-pressed", String(si)); if (si) x.parentNode.style.setProperty("--i", i); });
    opcionesProducto();
  }
  function restablecer() {
    estado.vias = new Set(VIAS); estado.sel = null; estado.sub = "";
    elegirRubro("");
    $("rt-ficha").hidden = true;
    pintar();
  }
  raiz.querySelector(".rt-vias").addEventListener("click", e => {
    const b = e.target.closest(".rt-via"); if (!b || !D) return;
    const m = b.dataset.via;
    if (estado.vias.has(m)) estado.vias.delete(m); else estado.vias.add(m);
    pintar();
  });
  raiz.querySelector(".rt-rubros").addEventListener("click", e => { const b = e.target.closest("button[data-r]"); if (!b || !D) return; elegirRubro(b.dataset.r); pintar(); });
  $("rt-prod").addEventListener("change", e => {
    const t = e.target.value.trim().toLowerCase();
    const hit = Object.entries(D.subrubros).find(([, [n]]) => n.toLowerCase() === t) || (t ? Object.entries(D.subrubros).find(([, [n]]) => n.toLowerCase().includes(t)) : null);
    if (!hit) return;
    estado.sub = hit[0];
    if (estado.rubro && hit[1][1] !== estado.rubro) elegirRubro(""), (estado.sub = hit[0]);
    e.target.value = hit[1][0];
    pintar();
  });
  $("rt-prod-quitar").addEventListener("click", () => { estado.sub = ""; pintar(); $("rt-prod").focus(); });
  $("rt-anio").addEventListener("input", e => { estado.anio = +e.target.value; ocultarTip(); pintar(); });
  // Reproducir: un año cada poco más de un segundo, del primero al último. Con movimiento reducido igual avanza, sin animaciones en el mapa
  function parar() { clearInterval(jugando); jugando = null; $("rt-play").setAttribute("aria-pressed", "false"); $("rt-play").textContent = "Reproducir"; }
  $("rt-play").addEventListener("click", () => {
    if (jugando) return parar();
    const r = $("rt-anio");
    if (+r.value >= +r.max) { r.value = r.min; estado.anio = +r.min; pintar(); }
    $("rt-play").setAttribute("aria-pressed", "true"); $("rt-play").textContent = "Pausa";
    jugando = setInterval(() => {
      if (+r.value >= +r.max) return parar();
      r.value = +r.value + 1; estado.anio = +r.value; pintar();
    }, 1200);
  });
  raiz.querySelector(".rt-capas").addEventListener("change", e => { const c = e.target.dataset.capa; if (!c) return; estado.capas[c] = e.target.checked; if (!mapa) return; if (c === "vehiculos") mapa.vehiculos(); else mapa.datos(); });
  // las tarjetas: señalar ilumina en el mapa, elegir abre la ficha (destino y corredor) o filtra (producto)
  const marca = el => el.dataset.pais ? {tipo: "pais", id: el.dataset.pais} : el.dataset.corr ? {tipo: "corredor", id: el.dataset.corr}
    : el.dataset.dep ? {tipo: "dep", id: el.dataset.dep} : null;
  for (const id of ["rt-destinos", "rt-corredores", "rt-cos-lista"]) {
    const el = $(id);
    el.addEventListener("pointerover", e => { const b = e.target.closest("button"); if (b && mapa) mapa.foco(marca(b), true); });
    el.addEventListener("pointerleave", () => mapa && mapa.foco(estado.sel, true));
    el.addEventListener("focusin", e => { const b = e.target.closest("button"); if (b && mapa) mapa.foco(marca(b), true); });
    el.addEventListener("focusout", e => { if (!el.contains(e.relatedTarget) && mapa) mapa.foco(estado.sel, true); });
    el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || !marca(b)) return; abrirFicha(marca(b), e.detail === 0);
      if (mapa) $("rt-mapa-caja").scrollIntoView({behavior: REDUCIR_MOV ? "auto" : "smooth", block: "nearest"}); });
  }
  $("rt-productos").addEventListener("click", e => { const b = e.target.closest("button[data-sub]"); if (!b) return; estado.sub = b.dataset.sub; pintar(); });
  $("rt-ficha-cerrar").addEventListener("click", cerrarFicha);
  $("rt-cos-ver-tabla").addEventListener("click", e => {
    const t = $("rt-cos-tabla-caja"), abrir = t.hidden;
    t.hidden = !abrir;
    e.currentTarget.setAttribute("aria-expanded", String(abrir));
    e.currentTarget.textContent = abrir ? "Ocultar tabla" : "Ver tabla";
  });
  $("rt-cos-ver").addEventListener("click", () => { if (!mapa) return; mapa.verArgentina(); $("rt-mapa-caja").scrollIntoView({behavior: REDUCIR_MOV ? "auto" : "smooth", block: "nearest"}); });
  raiz.querySelectorAll("[data-restablecer]").forEach(b => b.addEventListener("click", restablecer));
  raiz.querySelector(".rt-ctrl").addEventListener("click", e => {
    const b = e.target.closest("button[data-z]"); if (!b || !mapa) return;
    const z = b.dataset.z;
    if (z === "mas" || z === "menos") mapa.zoom(z === "mas" ? 1 : -1);
    else if (z === "todo") mapa.centrar();
    else if (z === "mover") mapa.mover(mapa.quieto);
    else { const si = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(si)); mapa.globo(si); }
  });
  // el panel de filtros: en la computadora va a la vista; en el celular abre abajo y se cierra con Listo, Escape o tocando afuera
  const panel = $("rt-panel"), btnPanel = $("rt-filtros-btn");
  const abrirPanel = si => { raiz.classList.toggle("rt-panel-abierto", si); btnPanel.setAttribute("aria-expanded", String(si)); if (si) panel.querySelector("button, input").focus(); else btnPanel.focus(); };
  btnPanel.addEventListener("click", () => abrirPanel(!raiz.classList.contains("rt-panel-abierto")));
  $("rt-panel-cerrar").addEventListener("click", () => abrirPanel(false));
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (raiz.classList.contains("rt-panel-abierto")) abrirPanel(false);
    else if (!$("rt-ficha").hidden) cerrarFicha();
  });
  $("rt-ver-tabla").addEventListener("click", e => {
    const t = $("rt-tabla-caja"), abrir = t.hidden;
    t.hidden = !abrir;
    e.currentTarget.setAttribute("aria-expanded", String(abrir));
    e.currentTarget.textContent = abrir ? "Ocultar tabla" : "Ver tabla";
  });

  /* ---------- arranque ---------- */
  function sinMapa() { $("rt-lienzo").hidden = true; raiz.querySelector(".rt-ctrl").hidden = true; raiz.querySelector(".rt-vias").hidden = true; $("rt-sin-mapa").hidden = false; }
  const ARCHIVO = {exp: raiz.dataset.datos, imp: raiz.dataset.datosImp, ser: raiz.dataset.datosSer};
  const cargar = f => DATOS[f] ? Promise.resolve(DATOS[f]) : fetch(ARCHIVO[f]).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => (DATOS[f] = d));
  // muestra el flujo f con sus datos: los grupos, el año, los textos fijos de la página (data-flujo) y el mapa
  function usar(f, d) {
    if (jugando) parar();
    flujo = f; D = d;
    estado.anio = D.anio; estado.sub = ""; estado.sel = null; estado.vias = new Set(VIAS);
    $("rt-ficha").hidden = true;
    Object.assign($("rt-anio"), {min: D.anios[0], max: D.anios[D.anios.length - 1], value: D.anio, disabled: false});
    $("rt-play").disabled = false; $("rt-prod").disabled = false;
    raiz.querySelectorAll("[data-flujo-btn]").forEach((b, i) => { const si = b.dataset.flujoBtn === f; b.setAttribute("aria-pressed", String(si)); if (si) b.parentNode.style.setProperty("--i", i); });
    raiz.querySelectorAll("[data-flujo]").forEach(el => { el.hidden = !el.dataset.flujo.split(" ").includes(f); });
    raiz.dataset.flujo = f;
    $("rt-mapa-tit").textContent = f === "ser" ? "Mapa de los países que compran" : "Mapa de las rutas";
    // sin caminos no hay barcos, camiones ni aviones que pausar
    raiz.querySelector('[data-z="mover"]').hidden = f === "ser";
    raiz.querySelector('[data-capa="vehiculos"]').closest("label").hidden = raiz.querySelector('[data-capa="salidas"]').closest("label").hidden = f === "ser";
    armarRubros();
    elegirRubro("");
    if (mapa) mapa.otroFlujo();
    $("rt-estado").textContent = "";
    pintar();
  }
  raiz.querySelector(".rt-flujos").addEventListener("click", e => {
    const b = e.target.closest("[data-flujo-btn]"); if (!b || b.dataset.flujoBtn === flujo) return;
    const f = b.dataset.flujoBtn;
    $("rt-estado").textContent = "Cargando los datos.";
    raiz.setAttribute("aria-busy", "true");
    cargar(f).then(d => {
      usar(f, d);
      const u = new URL(location.href);
      if (f === "exp") u.searchParams.delete("flujo"); else u.searchParams.set("flujo", f);
      history.replaceState(null, "", u);
    }).catch(() => { raiz.removeAttribute("aria-busy"); $("rt-estado").textContent = "No se pudieron cargar los datos."; $("rt-falla").hidden = false; });
  });
  const pedido = new URLSearchParams(location.search).get("flujo");
  const inicial = ARCHIVO[pedido] && pedido !== "exp" ? pedido : "exp";
  cargar(inicial).then(d => {
    usar(inicial, d);
    if (!window.maplibregl || !window.topojson) return sinMapa();
    fetch(raiz.dataset.mundo).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(mundo => {
      try { mapa = armarMapa(mundo); } catch (_) { mapa = null; return sinMapa(); }
      mapa.mapa.on("error", ev => { if (/webgl/i.test(String(ev && ev.error && ev.error.message))) sinMapa(); });
      pintarVias();
    }).catch(sinMapa);
  }).catch(() => {
    raiz.removeAttribute("aria-busy");
    $("rt-estado").textContent = "No se pudieron cargar los datos.";
    $("rt-falla").hidden = false;
    sinMapa();
  });
})();
