/* Salud democrática (28 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md). Pedido del autor: los indicadores de democracia de
   Latinobarómetro, LAPOP, Pew y V-Dem, conectados e interactivos, con notas de trabajos académicos y el diseño de Rutas comerciales y Migración
   interna. Diseño: la propuesta A de las maquetas, elegida por el autor (tarjetas con cifras, un color por encuesta, el margen en cada punto y el
   mapa con el AMBA ampliado).
   Lo copia 03_construir_sitio.py a sitio/salud.js y lo pide solo salud-democratica.html, después de encuestas.js (lo común con Mapa de
   creencias: las reglas de las dos herramientas están al comienzo de ese archivo). Lee datos/salud_democratica.json (scripts/democracia_sitio.py)
   y datos/departamentos.topo.json. Dibuja con D3 y topojson-client, sin otra biblioteca. */
(() => {
  "use strict";
  const raiz = document.getElementById("sd");
  if (!raiz) return;
  const $ = id => document.getElementById(id);
  if (!window.DatinaEncuestas) { raiz.setAttribute("aria-busy", "false"); $("sd-falla").hidden = false; $("sd-estado").textContent = ""; return; }
  const {esc, dec, pct, puntos, masMenos, lista, ultimo, mayus, bajar, formasDe, kpi, paneles, zonasDe, mapaZonas, listaZonas, notaZonas,
    tablaRegiones, notasHtml} = window.DatinaEncuestas;
  const FUENTES = ["Latinobarómetro", "LAPOP", "Pew"];
  const IND = {
    encuestas: [["apoyo_democracia", "Apoyo a la democracia"], ["satisfaccion_democracia", "Satisfacción con la democracia"]],
    expertos: [["v2x_libdem", "Democracia liberal"], ["v2x_polyarchy", "Democracia electoral"], ["v2x_freexp_altinf", "Libertad de expresión"],
      ["v2xel_frefair", "Elecciones limpias"], ["v2x_jucon", "Límites judiciales al Poder Ejecutivo"], ["v2xlg_legcon", "Límites legislativos al Poder Ejecutivo"],
      ["v2x_civlib", "Libertades civiles"], ["v2xca_academ", "Libertad académica"]],
  };
  const REGIMEN = ["autocracia cerrada", "autocracia electoral", "democracia electoral", "democracia liberal"];

  let D, formas = null;
  const E = {vista: "encuestas", ind: "", fuente: "Latinobarómetro", periodo: "", tabla: false};
  const q = new URLSearchParams(location.search);
  if (["encuestas", "expertos"].includes(q.get("vista"))) E.vista = q.get("vista");
  if (q.get("pregunta")) E.ind = q.get("pregunta");
  if (FUENTES.includes(q.get("encuesta"))) E.fuente = q.get("encuesta");

  // sin el mapa quedan las cifras de cada zona en la lista
  const mapa = bajar("datos/departamentos.topo.json").catch(() => null);
  bajar("datos/salud_democratica.json").then(async d => {
    D = d;
    formas = formasDe(await mapa);
    raiz.setAttribute("aria-busy", "false");
    $("sd-estado").textContent = "Datos cargados.";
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
      $("sd-kpis").innerHTML = kpi(`${nombreInd()}, ${u[0]}`, dec(u[1], 2), `de 0 a 1. Banda de ${dec(u[2], 2)} a ${dec(u[3], 2)}`) +
        kpi(`Cambio desde ${a[0]}`, `${u[1] - a[1] < 0 ? "−" : "+"}${dec(Math.abs(u[1] - a[1]), 2)}`, fuera ? "más que la incertidumbre de la estimación" : "dentro de la incertidumbre de la estimación") +
        kpi("El valor más alto", `${dec(max[1], 2)} en ${max[0]}`, `desde ${s[0][0]}`) +
        kpi(`Clasificación de V-Dem en ${reg[0]}`, mayus(REGIMEN[reg[1]]), desde.length ? `${racha} años seguidos como democracia` : "");
      return;
    }
    $("sd-kpis").innerHTML = fuentesDe(E.ind).map(f => {
      const s = serie(f, E.ind), u = ultimo(s), p = s[s.length - 2];
      return kpi(`${f}, ${u.a}`, pct(u.v), (p ? `${masMenos(u.v - p.v)} frente a ${p.a}` : "") + (u.m ? `. Margen: ${puntos(u.m)}` : ". Sin margen"));
    }).join("") + (fuentesDe(E.ind).length < 3 ? kpi("Pew", "No lo pregunta", "pregunta por la satisfacción con la democracia, no por el apoyo") : "") +
      kpi("Mediciones en el gráfico", String(fuentesDe(E.ind).reduce((n, f) => n + serie(f, E.ind).length, 0)),
        `de ${fuentesDe(E.ind).length} encuestas, desde ${Math.min(...fuentesDe(E.ind).map(f => serie(f, E.ind)[0].a))}`);
  }

  // ---- el gráfico
  const graf = $("sd-graf"), notaPunto = $("sd-nota-punto");
  const ancho = () => graf.clientWidth || 600;
  function mostrar(t) { notaPunto.textContent = t; }
  function graficoEncuestas() {
    const fs = fuentesDe(E.ind);
    const todas = fs.flatMap(f => serie(f, E.ind)), desde = d3.min(todas, d => d.a), hasta = d3.max(todas, d => d.a);
    $("sd-graf-tit").textContent = E.ind === "apoyo_democracia" ? "¿Cuántos prefieren la democracia?" : "¿Cuántos están satisfechos con cómo funciona la democracia?";
    $("sd-graf-sub").textContent = `Porcentaje de la población, ${desde} a ${hasta}. Cada encuesta en su panel, con su pregunta: no se unen entre sí`;
    paneles(graf, fs.map(f => { const [, , q, base] = pregunta(f, E.ind); return {f, s: serie(f, E.ind), q, base}; }), mostrar);
    if (fs.length < 3) graf.insertAdjacentHTML("beforeend", `<p class="sd-sin-panel">Pew no pregunta por el apoyo a la democracia: su pregunta es la satisfacción.</p>`);
  }
  function graficoExpertos() {
    const s = vdem(E.ind), reg = vdem("v2x_regime"), W = ancho(), h = W < 520 ? 260 : 330, m = {l: 36, r: 46, t: 14, b: 44};
    const x = d3.scaleLinear([s[0][0], ultimo(s)[0]], [m.l, W - m.r]), y = d3.scaleLinear([0, 1], [h - m.b, m.t]);
    $("sd-graf-tit").textContent = `${nombreInd()}, según los expertos de V-Dem`;
    $("sd-graf-sub").textContent = `Índice de 0 a 1, ${s[0][0]} a ${ultimo(s)[0]}. La banda es la incertidumbre de la estimación`;
    graf.innerHTML = "";
    const svg = d3.select(graf).append("svg").attr("viewBox", `0 0 ${W} ${h}`).attr("role", "group").attr("aria-label", `${nombreInd()} de V-Dem por año`);
    const TONO = ["var(--sd-reg-0)", "var(--sd-reg-1)", "var(--sd-reg-2)", "var(--sd-reg-3)"];
    svg.selectAll(null).data(reg).join("rect").attr("x", d => x(d[0])).attr("width", Math.max(1, x(1) - x(0)) + .5).attr("y", h - m.b + 22).attr("height", 8).attr("fill", d => TONO[d[1]]);
    [0, .5, 1].forEach(v => {
      svg.append("line").attr("class", "sd-reja").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v));
      svg.append("text").attr("class", "sd-eje").attr("x", m.l - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(dec(v, 1));
    });
    svg.append("g").attr("class", "sd-eje").attr("transform", `translate(0,${h - m.b + 6})`).call(d3.axisBottom(x).ticks(W < 520 ? 4 : 10).tickFormat(d3.format("d")).tickSize(0)).call(g => g.select(".domain").remove());
    svg.append("path").attr("class", "sd-banda").attr("d", d3.area().x(d => x(d[0])).y0(d => y(d[2] ?? d[1])).y1(d => y(d[3] ?? d[1]))(s));
    svg.append("path").attr("class", "sd-linea sd-linea-vdem").attr("d", d3.line().x(d => x(d[0])).y(d => y(d[1]))(s));
    const u = ultimo(s), max = s.reduce((a, b) => b[1] > a[1] ? b : a);
    svg.append("circle").attr("cx", x(u[0])).attr("cy", y(u[1])).attr("r", 3.5).attr("class", "sd-punto-vdem");
    svg.append("text").attr("class", "sd-etq").attr("x", x(u[0]) + 6).attr("y", y(u[1]) + 4).text(dec(u[1], 2));
    if (max[0] !== u[0]) svg.append("text").attr("class", "sd-etq").attr("x", x(max[0])).attr("y", y(max[1]) - 8).attr("text-anchor", "end").text(`${dec(max[1], 2)} en ${max[0]}`);
    // con el teclado o tocando: el valor de cada año
    const capa = svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", W - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent").attr("tabindex", 0)
      .attr("aria-label", "Valores por año: usá las flechas");
    let i = s.length - 1;
    const decir = () => { const r = s[i], c = reg.find(z => z[0] === r[0]); mostrar(`${r[0]}: ${dec(r[1], 2)}${r[2] != null ? ` (banda de ${dec(r[2], 2)} a ${dec(r[3], 2)})` : ""}${c ? `. Clasificación: ${REGIMEN[c[1]]}` : ""}.`); };
    capa.on("mousemove click", ev => { const a = Math.round(x.invert(d3.pointer(ev)[0])); i = Math.max(0, Math.min(s.length - 1, s.findIndex(r => r[0] === a))); decir(); })
      .on("mouseleave blur", () => mostrar("")).on("focus", decir)
      .on("keydown", ev => { if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); i = Math.max(0, Math.min(s.length - 1, i + (ev.key === "ArrowRight" ? 1 : -1))); decir(); } });
    graf.insertAdjacentHTML("beforeend", `<p class="sd-ley-reg">${REGIMEN.map((n, k) => `<span><i style="background:${TONO[k]}"></i>${mayus(n)}</span>`).join("")}<span>La franja de abajo es la clasificación de V-Dem de cada año, desde ${reg[0][0]}</span></p>`);
  }

  // ---- el costado: las zonas, o lo que cambió en V-Dem
  function costado() {
    if (E.vista === "expertos") {
      const u = ultimo(vdem("v2x_libdem"))[0], antes = u - 2;
      $("sd-lado-tit").textContent = `Qué cambió entre ${antes} y ${u}`;
      $("sd-lado-sub").textContent = "Índices y componentes de V-Dem, de 0 a 1. Rayado: el cambio es menor que la incertidumbre";
      $("sd-fuentes").innerHTML = ""; $("sd-fuentes").hidden = true; $("sd-mapa").innerHTML = ""; $("sd-nota-lado").textContent = ""; $("sd-per-caja").hidden = true;
      const l = IND.expertos.map(([k, n]) => { const s = vdem(k), a = s.find(r => r[0] === antes), b = s.find(r => r[0] === u); return {n, d: b[1] - a[1], fuera: b[3] < a[2] || b[2] > a[3]}; }).sort((p, r) => p.d - r.d);
      const max = Math.max(...l.map(r => Math.abs(r.d)), .01);
      $("sd-zonas").innerHTML = l.map(r => `<li><span class="rt-b-n">${esc(r.n)}</span><span class="rt-b-x">${r.d < 0 ? "−" : "+"}${dec(Math.abs(r.d), 2)}</span>
        <span class="sd-doble" aria-hidden="true"><i class="${r.fuera ? (r.d < 0 ? "baja" : "sube") : "dentro"}" style="${r.d < 0 ? "right" : "left"}:50%;width:${Math.abs(r.d) / max * 50}%"></i></span>
        <small>${r.fuera ? "más que la incertidumbre" : "dentro de la incertidumbre"}</small></li>`).join("");
      return;
    }
    const fs = fuentesDe(E.ind).filter(f => D.zonas.some(r => r[0] === f && r[4] === E.ind));
    if (!fs.includes(E.fuente)) E.fuente = fs[0];
    const caja = $("sd-fuentes");
    caja.hidden = false;
    caja.style.setProperty("--n", fs.length);
    caja.innerHTML = fs.map(f => `<button type="button" data-f="${f}" aria-pressed="${f === E.fuente}">${f}</button>`).join("");
    caja.style.setProperty("--i", fs.indexOf(E.fuente));
    const filas = D.zonas.filter(r => r[0] === E.fuente && r[4] === E.ind), pers = [...new Set(filas.map(r => r[1]))];
    if (!pers.includes(E.periodo)) E.periodo = ultimo(pers);
    $("sd-per-caja").hidden = false;
    $("sd-per").innerHTML = pers.map(p => `<option value="${p}"${p === E.periodo ? " selected" : ""}>${p.replace("-", " a ")}</option>`).join("");
    const l = filas.filter(r => r[1] === E.periodo), pais = l.find(r => r[3] === "Argentina"), zs = zonasDe(l);
    $("sd-lado-tit").textContent = "Por zona";
    $("sd-lado-sub").textContent = `${E.fuente}, ${pais[2].split(" ").length > 1 ? lista(pais[2].split(" ")) : pais[2]}. Cada zona contra el país en sus mismos años`;
    const m = mapaZonas(formas, zs);
    if (m) $("sd-mapa").replaceChildren(m); else $("sd-mapa").innerHTML = "";
    $("sd-zonas").innerHTML = listaZonas(zs);
    $("sd-nota-lado").textContent = notaZonas(pais[5], zs);
  }

  // ---- abajo: las seis regiones de Latinobarómetro, o las clasificaciones de V-Dem
  function abajo() {
    if (E.vista === "expertos") {
      $("sd-reg-tit").textContent = `Las clasificaciones de V-Dem desde ${vdem("v2x_regime")[0][0]}`;
      $("sd-reg-sub").textContent = "Cuántos años en cada una";
      const c = [0, 0, 0, 0];
      vdem("v2x_regime").forEach(r => c[r[1]]++);
      $("sd-reg").innerHTML = `<ol class="rt-barras sd-zonas">${REGIMEN.map((n, i) => `<li><span class="rt-b-n">${mayus(n)}</span><span class="rt-b-x">${c[i]} años</span><span class="sd-doble sd-simple" aria-hidden="true"><i class="sube" style="left:0;width:${c[i] / Math.max(...c) * 100}%"></i></span></li>`).join("")}</ol>`;
      return;
    }
    $("sd-reg-tit").textContent = "Las seis regiones del INDEC, Latinobarómetro";
    $("sd-reg-sub").textContent = "Por período. Debajo, la diferencia con el país en los mismos años de cada región";
    $("sd-reg").innerHTML = tablaRegiones(D.regiones.filter(r => r[3] === E.ind));
  }

  // ---- textos
  function textos() {
    const lb = serie("Latinobarómetro", E.vista === "encuestas" ? E.ind : "apoyo_democracia"), u = ultimo(lb), p = lb[lb.length - 2], lib = vdem("v2x_libdem"), v = ultimo(lib), v2 = lib.find(r => r[0] === v[0] - 2);
    const sube = (a, b) => a > b ? "subió" : a < b ? "bajó" : "no cambió";
    let f;
    if (E.vista === "encuestas") {
      const dice = E.ind === "apoyo_democracia" ? "eligió la democracia como preferible a cualquier otra forma de gobierno" : "dijo estar muy o más bien satisfecho con cómo funciona la democracia";
      f = `En ${u.a} el ${pct(u.v)} ${dice} en Latinobarómetro, ${puntos(u.v - p.v)} ${u.v >= p.v ? "más" : "menos"} que en ${p.a}. ` +
          `En V-Dem, la democracia liberal ${sube(v[1], v2[1])} de ${dec(v2[1], 2)} en ${v2[0]} a ${dec(v[1], 2)} en ${v[0]}. Las encuestas miden lo que piensa la gente y V-Dem lo que ven los expertos en las instituciones: pueden ir en sentidos distintos.`;
    } else {
      const max = lib.reduce((a, b) => b[1] > a[1] ? b : a), reg = ultimo(vdem("v2x_regime"));
      const cambios = fuera => IND.expertos.slice(2).filter(([k]) => { const s = vdem(k), a = s.find(r => r[0] === v[0] - 2), b = s.find(r => r[0] === v[0]); const baja = b[3] < a[2]; return fuera ? baja : !baja && !(b[2] > a[3]); }).map(([, n]) => n[0].toLowerCase() + n.slice(1));
      const bajaron = cambios(true), no = cambios(false);
      f = `V-Dem clasifica a la Argentina como ${REGIMEN[reg[1]]} en ${reg[0]}. Su índice de democracia liberal llegó a ${dec(max[1], 2)} en ${max[0]} y está en ${dec(v[1], 2)} en ${v[0]}.` +
          (bajaron.length ? ` Entre ${v[0] - 2} y ${v[0]} bajaron más que la incertidumbre de la estimación: ${lista(bajaron)}.` : "") +
          (no.length ? ` Cambiaron menos que ella: ${lista(no)}.` : "");
    }
    $("sd-frase").innerHTML = `<p>${esc(f)}</p>`;
    $("sd-ayuda").textContent = E.vista === "expertos" ? "Tocá el gráfico, o usá las flechas del teclado sobre él, para ver el valor de cada año."
      : "Tocá un punto, o pasá por los puntos con Tab, para ver su cifra y su margen. Las líneas verticales son el margen. Un asterisco marca una aclaración, que va debajo del panel.";
    $("sd-notas").innerHTML = notasHtml(D.notas);
  }

  // ---- "Ver tabla": los datos del gráfico de la vista
  function tabla() {
    const t = $("sd-tabla");
    if (E.vista === "expertos") {
      t.innerHTML = `<caption>${esc(nombreInd())}, V-Dem</caption><thead><tr><th scope="col">Año</th><th scope="col">Valor</th><th scope="col">Banda</th><th scope="col">Clasificación</th></tr></thead><tbody>` +
        [...vdem(E.ind)].reverse().map(r => { const c = vdem("v2x_regime").find(z => z[0] === r[0]); return `<tr><th scope="row">${r[0]}</th><td>${dec(r[1], 3)}</td><td>${r[2] != null ? `${dec(r[2], 3)} a ${dec(r[3], 3)}` : ""}</td><td>${c ? REGIMEN[c[1]] : ""}</td></tr>`; }).join("") + "</tbody>";
      return;
    }
    const filas = fuentesDe(E.ind).flatMap(f => serie(f, E.ind).map(r => ({f, ...r})));
    t.innerHTML = `<caption>${esc(nombreInd())}, por encuesta y año</caption><thead><tr><th scope="col">Encuesta</th><th scope="col">Año</th><th scope="col">Porcentaje</th><th scope="col">Margen</th><th scope="col">Aclaración</th></tr></thead><tbody>` +
      filas.map(r => `<tr><th scope="row">${r.f}</th><td>${r.a}</td><td>${dec(r.v, 1)}%</td><td>${r.m ? "±" + dec(r.m, 1) : ""}</td><td>${esc(r.nota || "")}</td></tr>`).join("") + "</tbody>";
  }

  function pintar() {
    controles(); tarjetas();
    mostrar("");
    if (window.d3) { E.vista === "encuestas" ? graficoEncuestas() : graficoExpertos(); } else graf.innerHTML = `<p class="sd-sin-panel">Este navegador no puede dibujar el gráfico. "Ver tabla" tiene los mismos datos.</p>`;
    costado(); abajo(); textos(); tabla(); enlace();
  }
  raiz.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.vista) { E.vista = b.dataset.vista; E.ind = ""; pintar(); }
    else if (b.dataset.f) { E.fuente = b.dataset.f; E.periodo = ""; costado(); enlace(); raiz.querySelector(`#sd-fuentes [data-f="${E.fuente}"]`)?.focus(); }
    else if (b.id === "sd-ver-tabla") { E.tabla = !E.tabla; $("sd-tabla-caja").hidden = !E.tabla; b.setAttribute("aria-expanded", String(E.tabla)); b.textContent = E.tabla ? "Ocultar tabla" : "Ver tabla"; }
  });
  $("sd-ind").addEventListener("change", ev => { E.ind = ev.target.value; pintar(); });
  $("sd-per").addEventListener("change", ev => { E.periodo = ev.target.value; costado(); });
  let t, anchoAntes = innerWidth;
  addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (D && innerWidth !== anchoAntes) { anchoAntes = innerWidth; pintar(); } }, 200); });
})();
