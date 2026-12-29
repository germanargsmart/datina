/* Salud democrática (28 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md). Pedido del autor: los indicadores de democracia de
   Latinobarómetro, LAPOP, Pew y V-Dem, conectados e interactivos, con notas de trabajos académicos y el diseño de Rutas comerciales y Migración
   interna. Diseño: la propuesta A de las maquetas, elegida por el autor (tarjetas con cifras, un color por encuesta, el margen en cada punto y el
   mapa con el AMBA ampliado).
   Lo copia 03_construir_sitio.py a sitio/salud.js y lo pide solo salud-democratica.html, después de encuestas.js (lo común con Mapa de
   creencias: las reglas de las dos herramientas están al comienzo de ese archivo). Lee datos/salud_democratica.json (scripts/democracia_sitio.py)
   y datos/departamentos.topo.json. Dibuja con D3 y topojson-client, sin otra biblioteca. */
(() => {
  "use strict";
  // todos los textos de la herramienta (desde el 29 de diciembre de 2026, por el inglés): el código de abajo no escribe ninguno
  const REG_ES = ["autocracia cerrada", "autocracia electoral", "democracia electoral", "democracia liberal"];
  const ES = {
    cargados: "Datos cargados.",
    encuestas: {apoyo_democracia: "Apoyo a la democracia", satisfaccion_democracia: "Satisfacción con la democracia"},
    expertos: {v2x_libdem: "Democracia liberal", v2x_polyarchy: "Democracia electoral", v2x_freexp_altinf: "Libertad de expresión",
      v2xel_frefair: "Elecciones limpias", v2x_jucon: "Límites judiciales al Poder Ejecutivo", v2xlg_legcon: "Límites legislativos al Poder Ejecutivo",
      v2x_civlib: "Libertades civiles", v2xca_academ: "Libertad académica"},
    regimen: REG_ES,
    // tarjetas
    kBanda: (bajo, alto) => `de 0 a 1. Banda de ${bajo} a ${alto}`,
    kCambio: a => `Cambio desde ${a}`,
    kFuera: "más que la incertidumbre de la estimación",
    kDentro: "dentro de la incertidumbre de la estimación",
    kMax: "El valor más alto",
    valorEn: (v, a) => `${v} en ${a}`,
    desde: a => `desde ${a}`,
    kClasif: a => `Clasificación de V-Dem en ${a}`,
    kRacha: n => `${n} años seguidos como democracia`,
    kEncuesta: (dif, antes, m) => (antes ? `${dif} frente a ${antes}` : "") + (m ? `. Margen: ${m}` : ". Sin margen"),
    kNoPregunta: "No lo pregunta",
    kNoPreguntaSub: "pregunta por la satisfacción con la democracia, no por el apoyo",
    kMediciones: "Mediciones en el gráfico",
    kMedicionesSub: (n, a) => `de ${n} encuestas, desde ${a}`,
    // el gráfico
    tit: {apoyo_democracia: "¿Cuántos prefieren la democracia?", satisfaccion_democracia: "¿Cuántos están satisfechos con cómo funciona la democracia?"},
    sub: (desde, hasta) => `Porcentaje de la población, ${desde} a ${hasta}. Una línea por encuesta: cada una pregunta distinto, así que se compara cada una consigo misma`,
    pewNo: "Pew no pregunta por el apoyo a la democracia: su pregunta es la satisfacción.",
    titVdem: n => `${n}, según los expertos de V-Dem`,
    subVdem: (desde, hasta) => `Índice de 0 a 1, ${desde} a ${hasta}. La banda es la incertidumbre de la estimación`,
    ariaVdem: n => `${n} de V-Dem por año`,
    banda: (bajo, alto) => `banda de ${bajo} a ${alto}`,
    cuadro: (v, banda) => `<b>${v}</b> de 1${banda ? `, ${banda}` : ""}`,
    plano: (a, v, banda, reg) => `${a}: ${v}${banda ? ` (${banda})` : ""}${reg ? `. Clasificación: ${reg}` : ""}.`,
    franja: a => `La franja de abajo es la clasificación de V-Dem de cada año, desde ${a}`,
    // el costado
    ladoVdem: (antes, u) => `Qué cambió entre ${antes} y ${u}`,
    ladoVdemSub: "Índices y componentes de V-Dem, de 0 a 1. Rayado: el cambio es menor que la incertidumbre",
    fuera: "más que la incertidumbre",
    dentro: "dentro de la incertidumbre",
    lado: "Por zona",
    ladoSub: (f, anios) => `${f}, ${anios}. Cada zona contra el país en sus mismos años`,
    // abajo
    regVdem: a => `Las clasificaciones de V-Dem desde ${a}`,
    regVdemSub: "Cuántos años en cada una",
    anios: n => `${n} años`,
    reg: "Las seis regiones del INDEC, Latinobarómetro",
    regSub: "Por período. Debajo, la diferencia con el país en los mismos años de cada región",
    // la frase: x trae las cifras ya escritas, y mas y dir, para dónde van
    frase: x => `En ${x.a} el ${x.v} ${x.ind === "apoyo_democracia" ? "eligió la democracia como preferible a cualquier otra forma de gobierno" : "dijo estar muy o más bien satisfecho con cómo funciona la democracia"} en Latinobarómetro, ${x.dif} ${x.mas ? "más" : "menos"} que en ${x.antes}. ` +
      `En V-Dem, la democracia liberal ${x.dir > 0 ? "subió" : x.dir < 0 ? "bajó" : "no cambió"} de ${x.lib0} en ${x.a0} a ${x.lib1} en ${x.a1}. Las encuestas miden lo que piensa la gente y V-Dem lo que ven los expertos en las instituciones: pueden ir en sentidos distintos.`,
    fraseVdem: x => `V-Dem clasifica a la Argentina como ${REG_ES[x.reg]} en ${x.aReg}. Su índice de democracia liberal llegó a ${x.max} en ${x.aMax} y está en ${x.v} en ${x.a}.` +
      (x.bajaron ? ` Entre ${x.a - 2} y ${x.a} bajaron más que la incertidumbre de la estimación: ${x.bajaron}.` : "") +
      (x.no ? ` Cambiaron menos que ella: ${x.no}.` : ""),
    ayuda: "Pasá el mouse por un punto, o tocalo, para ver su cifra. Con el teclado, Tab recorre los puntos. La raya vertical de cada punto es su margen y el asterisco, una aclaración que está debajo del gráfico.",
    ayudaVdem: "Pasá el mouse por la línea, o tocala, para ver cada año. Con el teclado: Tab hasta el gráfico y las flechas.",
    // la tabla
    caption: n => `${n}, por encuesta y año`,
    columnas: ["Encuesta", "Año", "Porcentaje", "Margen", "Aclaración"],
    columnasVdem: ["Año", "Valor", "Banda", "Clasificación"],
    de_a: (bajo, alto) => `${bajo} a ${alto}`,
    verTabla: "Ver tabla",
    ocultarTabla: "Ocultar tabla",
    sinD3: "Este navegador no puede dibujar el gráfico. \"Ver tabla\" tiene los mismos datos.",
  };
  // el inglés (sitio/en/, docs/roadmap/INGLES.md): los mismos textos, con las mismas claves, en scripts/en/herramientas/salud.js. dato() da el
  // texto de un dato en el idioma de la página y RAIZ, el camino hasta datos/. Sin sus textos en inglés, H queda vacío y sale el aviso
  const H = document.documentElement.lang === "en" ? window.DATINA_HERR?.usar("salud", ES) : {TX: ES, dato: s => s, RAIZ: ""};
  const raiz = document.getElementById("sd");
  if (!raiz) return;
  const $ = id => document.getElementById(id);
  if (!H || !window.DatinaEncuestas) { raiz.setAttribute("aria-busy", "false"); $("sd-falla").hidden = false; $("sd-estado").textContent = ""; return; }
  const {TX, dato, RAIZ} = H;
  const {esc, dec, decTabla, pct, puntos, masMenos, lista, periodo, ultimo, mayus, bajar, formasDe, kpi, grafico, detalle, lineaVdem, zonasDe, mapaZonas, listaZonas, notaZonas,
    tablaRegiones, notasHtml} = window.DatinaEncuestas;
  const FUENTES = ["Latinobarómetro", "LAPOP", "Pew"];
  const IND = {encuestas: Object.entries(TX.encuestas), expertos: Object.entries(TX.expertos)};
  const REGIMEN = TX.regimen;

  let D, formas = null;
  const E = {vista: "encuestas", ind: "", fuente: "Latinobarómetro", periodo: "", tabla: false};
  const q = new URLSearchParams(location.search);
  if (["encuestas", "expertos"].includes(q.get("vista"))) E.vista = q.get("vista");
  if (q.get("pregunta")) E.ind = q.get("pregunta");
  if (FUENTES.includes(q.get("encuesta"))) E.fuente = q.get("encuesta");

  // sin el mapa quedan las cifras de cada zona en la lista
  const mapa = bajar(RAIZ + "datos/departamentos.topo.json").catch(() => null);
  bajar(RAIZ + "datos/salud_democratica.json").then(async d => {
    D = d;
    formas = formasDe(await mapa);
    raiz.setAttribute("aria-busy", "false");
    $("sd-estado").textContent = TX.cargados;
    pintar();
  }).catch(() => { raiz.setAttribute("aria-busy", "false"); $("sd-falla").hidden = false; $("sd-estado").textContent = ""; });

  // ---- los datos
  const serie = (f, ind) => D.encuestas.filter(r => r[0] === f && r[2] === ind).map(([, a, , v, m, nota]) => ({a, v, m, nota})).sort((x, y) => x.a - y.a);
  const pregunta = (f, ind) => D.preguntas.find(p => p[0] === f && p[1] === ind);
  const fuentesDe = ind => FUENTES.filter(f => pregunta(f, ind));
  const nombreInd = () => IND[E.vista].find(x => x[0] === E.ind)[1];
  const vdem = k => D.vdem[k];

  // ---- controles
  function controles() {
    const l = IND[E.vista];
    if (!l.some(x => x[0] === E.ind)) E.ind = l[0][0];
    raiz.querySelectorAll(".sd-vistas button").forEach((b, i) => {
      b.setAttribute("aria-pressed", String(b.dataset.vista === E.vista));
      if (b.dataset.vista === E.vista) b.parentNode.style.setProperty("--i", i);
    });
    raiz.dataset.vista = E.vista;
    $("sd-ind").innerHTML = l.map(([k, n]) => `<option value="${k}"${k === E.ind ? " selected" : ""}>${esc(n)}</option>`).join("");
  }
  function enlace() {
    const u = new URL(location.href);
    u.searchParams.delete("vista"); u.searchParams.delete("pregunta"); u.searchParams.delete("encuesta");
    if (E.vista !== "encuestas") u.searchParams.set("vista", E.vista);
    if (E.ind !== IND[E.vista][0][0]) u.searchParams.set("pregunta", E.ind);
    if (E.vista === "encuestas" && E.fuente !== "Latinobarómetro") u.searchParams.set("encuesta", E.fuente);
    history.replaceState(history.state, "", u);
  }

  // ---- tarjetas
  function tarjetas() {
    if (E.vista === "expertos") {
      const s = vdem(E.ind), u = ultimo(s), a = s.find(r => r[0] === u[0] - 2), max = s.reduce((x, y) => y[1] > x[1] ? y : x), reg = ultimo(vdem("v2x_regime"));
      const desde = vdem("v2x_regime").filter(r => r[1] >= 2), racha = (() => { let n = 0; for (let i = vdem("v2x_regime").length - 1; i >= 0 && vdem("v2x_regime")[i][1] >= 2; i--) n++; return n; })();
      const fuera = u[3] < a[2] || u[2] > a[3];
      $("sd-kpis").innerHTML = kpi(`${nombreInd()}, ${u[0]}`, dec(u[1], 2), TX.kBanda(dec(u[2], 2), dec(u[3], 2))) +
        kpi(TX.kCambio(a[0]), `${u[1] - a[1] < 0 ? "−" : "+"}${dec(Math.abs(u[1] - a[1]), 2)}`, fuera ? TX.kFuera : TX.kDentro) +
        kpi(TX.kMax, TX.valorEn(dec(max[1], 2), max[0]), TX.desde(s[0][0])) +
        kpi(TX.kClasif(reg[0]), mayus(REGIMEN[reg[1]]), desde.length ? TX.kRacha(racha) : "");
      return;
    }
    $("sd-kpis").innerHTML = fuentesDe(E.ind).map(f => {
      const s = serie(f, E.ind), u = ultimo(s), p = s[s.length - 2];
      return kpi(`${dato(f)}, ${u.a}`, pct(u.v), TX.kEncuesta(p ? masMenos(u.v - p.v) : "", p ? p.a : "", u.m ? puntos(u.m) : ""));
    }).join("") + (fuentesDe(E.ind).length < 3 ? kpi(dato("Pew"), TX.kNoPregunta, TX.kNoPreguntaSub) : "") +
      kpi(TX.kMediciones, String(fuentesDe(E.ind).reduce((n, f) => n + serie(f, E.ind).length, 0)),
        TX.kMedicionesSub(fuentesDe(E.ind).length, Math.min(...fuentesDe(E.ind).map(f => serie(f, E.ind)[0].a))));
  }

  // ---- el gráfico
  const graf = $("sd-graf"), notaPunto = $("sd-nota-punto");
  const ancho = () => graf.clientWidth || 600;
  function mostrar(t) { notaPunto.textContent = t; }
  function graficoEncuestas() {
    const fs = fuentesDe(E.ind);
    const todas = fs.flatMap(f => serie(f, E.ind)), desde = d3.min(todas, d => d.a), hasta = d3.max(todas, d => d.a);
    $("sd-graf-tit").textContent = TX.tit[E.ind];
    $("sd-graf-sub").textContent = TX.sub(desde, hasta);
    const items = fs.map(f => { const [, , q, base] = pregunta(f, E.ind); return {f, s: serie(f, E.ind), q, base}; });
    grafico(graf, items, mostrar);
    $("sd-detalle").innerHTML = detalle(items, fs.length < 3 ? [TX.pewNo] : []);
  }
  function graficoExpertos() {
    const s = vdem(E.ind), reg = vdem("v2x_regime"), W = ancho(), h = W < 520 ? 260 : 330, m = {l: 36, r: 46, t: 14, b: 44};
    const x = d3.scaleLinear([s[0][0], ultimo(s)[0]], [m.l, W - m.r]), y = d3.scaleLinear([0, 1], [h - m.b, m.t]);
    $("sd-graf-tit").textContent = TX.titVdem(nombreInd());
    $("sd-graf-sub").textContent = TX.subVdem(s[0][0], ultimo(s)[0]);
    graf.innerHTML = "";
    const svg = d3.select(graf).append("svg").attr("viewBox", `0 0 ${W} ${h}`).attr("role", "group").attr("aria-label", TX.ariaVdem(nombreInd()));
    const TONO = ["var(--sd-reg-0)", "var(--sd-reg-1)", "var(--sd-reg-2)", "var(--sd-reg-3)"];
    svg.selectAll(null).data(reg).join("rect").attr("x", d => x(d[0])).attr("width", Math.max(1, x(1) - x(0)) + .5).attr("y", h - m.b + 22).attr("height", 8).attr("fill", d => TONO[d[1]]);
    [0, .5, 1].forEach(v => {
      svg.append("line").attr("class", "sd-reja").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v));
      svg.append("text").attr("class", "sd-eje").attr("x", m.l - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(dec(v, 1));
    });
    svg.append("g").attr("class", "sd-eje").attr("transform", `translate(0,${h - m.b + 6})`).call(d3.axisBottom(x).ticks(W < 520 ? 4 : 10).tickFormat(d3.format("d")).tickSize(0)).call(g => g.select(".domain").remove());
    // la cifra del año, junto al punto: con el mouse, tocando o con las flechas del teclado
    lineaVdem(graf, svg, s, x, y, {l: m.l, r: W - m.r, t: m.t, b: h - m.b}, k => {
      const r = s[k], c = reg.find(z => z[0] === r[0]), banda = r[2] != null ? TX.banda(dec(r[2], 2), dec(r[3], 2)) : "";
      return {html: `<strong>${r[0]}</strong><span>${TX.cuadro(dec(r[1], 2), banda)}</span>${c ? `<span>${mayus(REGIMEN[c[1]])}</span>` : ""}`,
        plano: TX.plano(r[0], dec(r[1], 2), banda, c ? REGIMEN[c[1]] : "")};
    }, mostrar);
    const u = ultimo(s), max = s.reduce((a, b) => b[1] > a[1] ? b : a);
    svg.append("circle").attr("cx", x(u[0])).attr("cy", y(u[1])).attr("r", 3.5).attr("class", "sd-punto-vdem");
    svg.append("text").attr("class", "sd-etq").attr("x", x(u[0]) + 6).attr("y", y(u[1]) + 4).text(dec(u[1], 2));
    if (max[0] !== u[0]) svg.append("text").attr("class", "sd-etq").attr("x", x(max[0])).attr("y", y(max[1]) - 8).attr("text-anchor", "end").text(TX.valorEn(dec(max[1], 2), max[0]));
    $("sd-detalle").innerHTML = "";
    graf.insertAdjacentHTML("beforeend", `<p class="sd-ley-reg">${REGIMEN.map((n, k) => `<span><i style="background:${TONO[k]}"></i>${mayus(n)}</span>`).join("")}<span>${TX.franja(reg[0][0])}</span></p>`);
  }

  // ---- el costado: las zonas, o lo que cambió en V-Dem
  function costado() {
    if (E.vista === "expertos") {
      const u = ultimo(vdem("v2x_libdem"))[0], antes = u - 2;
      $("sd-lado-tit").textContent = TX.ladoVdem(antes, u);
      $("sd-lado-sub").textContent = TX.ladoVdemSub;
      $("sd-fuentes").innerHTML = ""; $("sd-fuentes").hidden = true; $("sd-mapa").innerHTML = ""; $("sd-nota-lado").textContent = ""; $("sd-per-caja").hidden = true;
      const l = IND.expertos.map(([k, n]) => { const s = vdem(k), a = s.find(r => r[0] === antes), b = s.find(r => r[0] === u); return {n, d: b[1] - a[1], fuera: b[3] < a[2] || b[2] > a[3]}; }).sort((p, r) => p.d - r.d);
      const max = Math.max(...l.map(r => Math.abs(r.d)), .01);
      $("sd-zonas").innerHTML = l.map(r => `<li><span class="rt-b-n">${esc(r.n)}</span><span class="rt-b-x">${r.d < 0 ? "−" : "+"}${dec(Math.abs(r.d), 2)}</span>
        <span class="sd-doble" aria-hidden="true"><i class="${r.fuera ? (r.d < 0 ? "baja" : "sube") : "dentro"}" style="${r.d < 0 ? "right" : "left"}:50%;width:${Math.abs(r.d) / max * 50}%"></i></span>
        <small>${r.fuera ? TX.fuera : TX.dentro}</small></li>`).join("");
      return;
    }
    const fs = fuentesDe(E.ind).filter(f => D.zonas.some(r => r[0] === f && r[4] === E.ind));
    if (!fs.includes(E.fuente)) E.fuente = fs[0];
    const caja = $("sd-fuentes");
    caja.hidden = false;
    caja.style.setProperty("--n", fs.length);
    caja.innerHTML = fs.map(f => `<button type="button" data-f="${f}" aria-pressed="${f === E.fuente}">${dato(f)}</button>`).join("");
    caja.style.setProperty("--i", fs.indexOf(E.fuente));
    const filas = D.zonas.filter(r => r[0] === E.fuente && r[4] === E.ind), pers = [...new Set(filas.map(r => r[1]))];
    if (!pers.includes(E.periodo)) E.periodo = ultimo(pers);
    $("sd-per-caja").hidden = false;
    $("sd-per").innerHTML = pers.map(p => `<option value="${p}"${p === E.periodo ? " selected" : ""}>${periodo(p)}</option>`).join("");
    const l = filas.filter(r => r[1] === E.periodo), pais = l.find(r => r[3] === "Argentina"), zs = zonasDe(l);
    $("sd-lado-tit").textContent = TX.lado;
    $("sd-lado-sub").textContent = TX.ladoSub(dato(E.fuente), lista(pais[2].split(" ")));
    const m = mapaZonas(formas, zs);
    if (m) $("sd-mapa").replaceChildren(m); else $("sd-mapa").innerHTML = "";
    $("sd-zonas").innerHTML = listaZonas(zs);
    $("sd-nota-lado").textContent = notaZonas(pais[5], zs);
  }

  // ---- abajo: las seis regiones de Latinobarómetro, o las clasificaciones de V-Dem
  function abajo() {
    if (E.vista === "expertos") {
      $("sd-reg-tit").textContent = TX.regVdem(vdem("v2x_regime")[0][0]);
      $("sd-reg-sub").textContent = TX.regVdemSub;
      const c = [0, 0, 0, 0];
      vdem("v2x_regime").forEach(r => c[r[1]]++);
      $("sd-reg").innerHTML = `<ol class="rt-barras sd-zonas">${REGIMEN.map((n, i) => `<li><span class="rt-b-n">${mayus(n)}</span><span class="rt-b-x">${TX.anios(c[i])}</span><span class="sd-doble sd-simple" aria-hidden="true"><i class="sube" style="left:0;width:${c[i] / Math.max(...c) * 100}%"></i></span></li>`).join("")}</ol>`;
      return;
    }
    $("sd-reg-tit").textContent = TX.reg;
    $("sd-reg-sub").textContent = TX.regSub;
    $("sd-reg").innerHTML = tablaRegiones(D.regiones.filter(r => r[3] === E.ind));
  }

  // ---- textos
  function textos() {
    const lb = serie("Latinobarómetro", E.vista === "encuestas" ? E.ind : "apoyo_democracia"), u = ultimo(lb), p = lb[lb.length - 2], lib = vdem("v2x_libdem"), v = ultimo(lib), v2 = lib.find(r => r[0] === v[0] - 2);
    let f;
    if (E.vista === "encuestas") {
      f = TX.frase({ind: E.ind, a: u.a, v: pct(u.v), dif: puntos(u.v - p.v), mas: u.v >= p.v, antes: p.a, dir: Math.sign(v[1] - v2[1]), lib0: dec(v2[1], 2), a0: v2[0], lib1: dec(v[1], 2), a1: v[0]});
    } else {
      const max = lib.reduce((a, b) => b[1] > a[1] ? b : a), reg = ultimo(vdem("v2x_regime"));
      const cambios = fuera => IND.expertos.slice(2).filter(([k]) => { const s = vdem(k), a = s.find(r => r[0] === v[0] - 2), b = s.find(r => r[0] === v[0]); const baja = b[3] < a[2]; return fuera ? baja : !baja && !(b[2] > a[3]); }).map(([, n]) => n[0].toLowerCase() + n.slice(1));
      const bajaron = cambios(true), no = cambios(false);
      f = TX.fraseVdem({reg: reg[1], aReg: reg[0], max: dec(max[1], 2), aMax: max[0], v: dec(v[1], 2), a: v[0], bajaron: lista(bajaron), no: lista(no)});
    }
    $("sd-frase").innerHTML = `<p>${esc(f)}</p>`;
    $("sd-ayuda").textContent = E.vista === "expertos" ? TX.ayudaVdem : TX.ayuda;
    $("sd-notas").innerHTML = notasHtml(D.notas);
  }

  // ---- "Ver tabla": los datos del gráfico de la vista
  const cabeza = l => `<thead><tr>${l.map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>`;
  function tabla() {
    const t = $("sd-tabla");
    if (E.vista === "expertos") {
      t.innerHTML = `<caption>${esc(nombreInd())}, V-Dem</caption>${cabeza(TX.columnasVdem)}` +
        [...vdem(E.ind)].reverse().map(r => { const c = vdem("v2x_regime").find(z => z[0] === r[0]); return `<tr><th scope="row">${r[0]}</th><td>${dec(r[1], 3)}</td><td>${r[2] != null ? TX.de_a(dec(r[2], 3), dec(r[3], 3)) : ""}</td><td>${c ? REGIMEN[c[1]] : ""}</td></tr>`; }).join("") + "</tbody>";
      return;
    }
    const filas = fuentesDe(E.ind).flatMap(f => serie(f, E.ind).map(r => ({f, ...r})));
    t.innerHTML = `<caption>${esc(TX.caption(nombreInd()))}</caption>${cabeza(TX.columnas)}` +
      filas.map(r => `<tr><th scope="row">${dato(r.f)}</th><td>${r.a}</td><td>${decTabla(r.v)}%</td><td>${r.m ? "±" + dec(r.m, 1) : ""}</td><td>${esc(r.nota ? dato(r.nota) : "")}</td></tr>`).join("") + "</tbody>";
  }

  function pintar() {
    controles(); tarjetas();
    mostrar("");
    if (window.d3) { E.vista === "encuestas" ? graficoEncuestas() : graficoExpertos(); } else { graf.innerHTML = `<p class="sd-sin-panel">${TX.sinD3}</p>`; $("sd-detalle").innerHTML = ""; }
    costado(); abajo(); textos(); tabla(); enlace();
  }
  raiz.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.vista) { E.vista = b.dataset.vista; E.ind = ""; pintar(); }
    else if (b.dataset.f) { E.fuente = b.dataset.f; E.periodo = ""; costado(); enlace(); raiz.querySelector(`#sd-fuentes [data-f="${E.fuente}"]`)?.focus(); }
    else if (b.id === "sd-ver-tabla") { E.tabla = !E.tabla; $("sd-tabla-caja").hidden = !E.tabla; b.setAttribute("aria-expanded", String(E.tabla)); b.textContent = E.tabla ? TX.ocultarTabla : TX.verTabla; }
  });
  $("sd-ind").addEventListener("change", ev => { E.ind = ev.target.value; pintar(); });
  $("sd-per").addEventListener("change", ev => { E.periodo = ev.target.value; costado(); });
  let t, anchoAntes = innerWidth;
  addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (D && innerWidth !== anchoAntes) { anchoAntes = innerWidth; pintar(); } }, 200); });
})();
