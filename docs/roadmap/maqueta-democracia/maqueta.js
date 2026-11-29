// Maqueta de Democracia y creencias (28 de noviembre de 2026). Desechable: se reescribe en scripts/democracia.js si el autor la aprueba.
// ?p=a o ?p=b elige la propuesta y ?vista=expertos|encuestas|creencias la vista. Todo lo que cambia con los datos sale de maqueta-datos.json
(async function () {
  const $ = id => document.getElementById(id);
  const Q = new URLSearchParams(location.search);
  const P = Q.get("p") === "b" ? "b" : "a";
  const E = {vista: Q.get("vista") || "encuestas", ind: Q.get("ind") || "", fuente: Q.get("fuente") || "Latinobarómetro"};
  const D = await (await fetch("maqueta-datos.json")).json();
  const topo = await (await fetch("datos/departamentos.topo.json")).json();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const dec = (v, n = 0) => (Math.round(v * 10 ** n) / 10 ** n).toFixed(n).replace(".", ",");
  const pct = v => (Number.isInteger(v) ? String(v) : dec(v, 1)) + "%";
  const pts = v => `${v > 0 ? "+" : v < 0 ? "−" : ""}${dec(Math.abs(v), 0)} ${Math.round(Math.abs(v)) === 1 ? "punto" : "puntos"}`;
  const ultimo = l => l[l.length - 1];
  const yE = (a, b) => `${a} ${/^h?i[^aeou]/i.test(b) ? "e" : "y"} ${b}`;

  // ---- propuestas
  const COLOR = P === "a" ? {"V-Dem": "var(--celeste-fuerte)", "Latinobarómetro": "var(--celeste)", "LAPOP": "#5B6573", "Pew": "var(--sol)", "CONICET": "#9AA3AE"}
                          : {"V-Dem": "var(--celeste-fuerte)", "Latinobarómetro": "var(--celeste-fuerte)", "LAPOP": "var(--celeste-fuerte)", "Pew": "var(--celeste-fuerte)", "CONICET": "var(--celeste-fuerte)"};
  const FORMA = {"Latinobarómetro": d3.symbolCircle, "LAPOP": d3.symbolSquare, "Pew": d3.symbolDiamond, "CONICET": d3.symbolCross, "Pew, religión": d3.symbolTriangle};
  $("dc-propuesta").textContent = P === "a"
    ? "Maqueta, propuesta A: tarjetas con cifras, un color por encuesta, margen en cada punto y mapa de las zonas."
    : "Maqueta, propuesta B: tarjetas con frases, un solo color con una forma por encuesta, margen solo en las zonas y zonas en cuadrados.";
  document.body.classList.add("dc-p-" + P);

  // ---- preguntas de cada vista
  const IND = {
    encuestas: [["apoyo_democracia", "Apoyo a la democracia"], ["satisfaccion_democracia", "Satisfacción con la democracia"]],
    creencias: [["catolicos", "Católicos"], ["sin_religion", "Sin religión"]],
    expertos: [["v2x_libdem", "Democracia liberal"], ["v2x_polyarchy", "Democracia electoral"], ["v2x_freexp_altinf", "Libertad de expresión"],
      ["v2xel_frefair", "Elecciones limpias"], ["v2x_jucon", "Límites judiciales al Poder Ejecutivo"], ["v2xca_academ", "Libertad académica"]],
  };
  // cómo pregunta cada encuesta y qué cuenta (la base: con "no sabe" o solo respuestas válidas)
  const PREG = {
    apoyo_democracia: {
      "Latinobarómetro": ["Elige \"la democracia es preferible a cualquier otra forma de gobierno\" entre tres frases", "con \"no sabe\" en la base"],
      "LAPOP": ["De acuerdo (5 a 7 de 7) con que la democracia, aun con problemas, es mejor que cualquier otra forma", "solo respuestas válidas"],
    },
    satisfaccion_democracia: {
      "Latinobarómetro": ["Muy y más bien satisfechos con el funcionamiento de la democracia", "con \"no sabe\" en la base"],
      "LAPOP": ["Muy satisfechos y satisfechos con el funcionamiento de la democracia", "solo respuestas válidas"],
      "Pew": ["Muy y algo satisfechos con cómo funciona la democracia", "con \"no sabe\" en la base"],
    },
  };
  const serie = (fuente, ind) => {
    // 2020: la oleada con la región y la ciudad que no coinciden, y en religión 11% que no contesta y 31% sin religión: hueca, con su nota
    if (fuente === "Latinobarómetro") return (D.lb[ind] || []).map(([a, v]) => ({a, v, hueco: a === 2020 && ind === "catolicos", nota: a === 2020 && ind === "catolicos" ? "oleada 2020 en duda: 11% no contesta" : ""}));
    if (fuente === "LAPOP") return (D.lapop[ind] || []).map(([a, v, m, modo]) => ({a, v, m, hueco: /telef/.test(modo), nota: /telef/.test(modo) ? "telefónica" : ""}));
    if (fuente === "Pew") return (D.pew[ind === "catolicos" ? "religion_catolica" : ind] || []).map(([a, v, m, enc]) => ({a, v, m, hueco: /publicada/.test(enc) || /Latin/.test(enc), enc}));
    if (fuente === "CONICET") return D.conicet.map(([a, v]) => ({a, v}));
    return [];
  };

  // ---- conmutador y selector
  function pintarControles() {
    document.querySelectorAll(".dc-vistas button").forEach((b, i) => { b.setAttribute("aria-pressed", b.dataset.vista === E.vista); if (b.dataset.vista === E.vista) b.parentNode.style.setProperty("--i", i); });
    const l = IND[E.vista];
    if (!l.some(x => x[0] === E.ind)) E.ind = l[0][0];
    $("dc-ind").innerHTML = l.map(([k, n]) => `<option value="${k}"${k === E.ind ? " selected" : ""}>${n}</option>`).join("");
  }
  document.querySelectorAll(".dc-vistas button").forEach(b => b.addEventListener("click", () => { E.vista = b.dataset.vista; pintar(); }));
  $("dc-ind").addEventListener("change", e => { E.ind = e.target.value; pintar(); });

  // ---- tarjetas
  const kpi = (t, cifra, sub) => `<div class="rt-kpi"><p class="rt-k-tit">${t}</p>${cifra}<p class="rt-k-sub">${sub}</p></div>`;
  const cifra = s => `<p class="rt-k-cifra">${s}</p>`;
  const frase = s => `<p class="rt-k-cifra rt-k-txt dc-k-frase">${s}</p>`;
  function pintarKpis() {
    const el = $("dc-kpis");
    if (E.vista === "expertos") {
      const s = D.vdem[E.ind], u = ultimo(s), max = s.reduce((a, b) => b[1] > a[1] ? b : a), reg = ultimo(D.vdem.v2x_regime);
      const REG = ["autocracia cerrada", "autocracia electoral", "democracia electoral", "democracia liberal"];
      const desde83 = D.vdem.v2x_regime.filter(r => r[0] >= 1983 && r[1] >= 2).length;
      const hace2 = s.find(r => r[0] === u[0] - 2), fuera = hace2 && u[3] < hace2[2];
      el.innerHTML = P === "a"
        ? kpi(`${nombreInd()}, ${u[0]}`, cifra(dec(u[1], 2)), `de 0 a 1. Banda de ${dec(u[2], 2)} a ${dec(u[3], 2)}`) +
          kpi(`Cambio desde ${hace2[0]}`, cifra(`${u[1] - hace2[1] < 0 ? "−" : "+"}${dec(Math.abs(u[1] - hace2[1]), 2)}`), fuera ? "más que la incertidumbre de V-Dem" : "dentro de la incertidumbre de V-Dem") +
          kpi("El valor más alto", cifra(`${dec(max[1], 2)} en ${max[0]}`), `desde ${s[0][0]}`) +
          kpi(`Clasificación en ${reg[0]}`, frase(REG[reg[1]][0].toUpperCase() + REG[reg[1]].slice(1)), `${desde83} años como democracia desde 1983`)
        : kpi(`${nombreInd()}, ${u[0]}`, frase(fuera ? "Bajó más que la incertidumbre" : "Cambió dentro de la incertidumbre"), `${dec(hace2[1], 2)} en ${hace2[0]} y ${dec(u[1], 2)} en ${u[0]}, en una escala de 0 a 1`) +
          kpi("El valor más alto", frase(`En ${max[0]}`), `${dec(max[1], 2)}, desde ${s[0][0]}`) +
          kpi(`Clasificación en ${reg[0]}`, frase(REG[reg[1]][0].toUpperCase() + REG[reg[1]].slice(1)), `${desde83} años como democracia desde 1983`) +
          kpi("Cómo se mide", frase("Encuesta a expertos"), "unos 4.000 en todo el mundo, cinco o más por país y pregunta");
      return;
    }
    const fuentes = E.vista === "creencias" ? ["Latinobarómetro", "LAPOP", "Pew"] : Object.keys(PREG[E.ind]);
    el.innerHTML = fuentes.map(f => {
      const s = serie(f, E.ind).filter(x => !x.hueco || f !== "Pew" || E.vista === "creencias"), u = ultimo(s), prev = s[s.length - 2];
      if (!u) return "";
      const cambio = prev ? `${pts(u.v - prev.v)} frente a ${prev.a}` : "";
      return P === "a"
        ? kpi(`${f}, ${u.a}`, cifra(pct(Math.round(u.v * 10) / 10)), cambio + (u.m ? `. Margen: ${dec(u.m, 0)} puntos` : ""))
        : kpi(f, frase(prev ? (u.v - prev.v > 2 ? `Subió en ${u.a}` : u.v - prev.v < -2 ? `Bajó en ${u.a}` : `Casi igual en ${u.a}`) : `${u.a}`), `${pct(Math.round(u.v))} en ${u.a} y ${pct(Math.round(prev.v))} en ${prev.a}`);
    }).join("") + (E.vista === "encuestas" && fuentes.length < 3 ? kpi("Pew", P === "a" ? cifra("—") : frase("No lo pregunta"), "pregunta por la satisfacción, no por el apoyo") : "") +
      (E.vista === "encuestas" ? kpi("Mediciones en el gráfico", P === "a" ? cifra(String(fuentes.reduce((n, f) => n + serie(f, E.ind).length, 0))) : frase("Cada encuesta en su panel"),
        P === "a" ? `de ${fuentes.length} encuestas, desde ${Math.min(...fuentes.map(f => serie(f, E.ind)[0].a))}` : "cada una con su pregunta: no se unen en una línea") : "");
  }
  const nombreInd = () => IND[E.vista].find(x => x[0] === E.ind)[1];

  // ---- el gráfico de cada vista
  const graf = $("dc-graf"), tip = $("dc-tip");
  function ancho() { return graf.clientWidth || 600; }
  function puntos(g, s, x, y, fuente, conMargen) {
    const c = COLOR[fuente];
    if (s.length > 1) g.append("path").attr("class", "dc-linea").attr("stroke", c).attr("d", d3.line().x(d => x(d.a)).y(d => y(d.v))(s.filter(d => !d.hueco || (fuente === "LAPOP" && d.nota === "telefónica"))));
    if (conMargen) g.selectAll(null).data(s.filter(d => d.m)).join("line").attr("class", "dc-margen").attr("stroke", c)
      .attr("x1", d => x(d.a)).attr("x2", d => x(d.a)).attr("y1", d => y(Math.min(100, d.v + d.m))).attr("y2", d => y(Math.max(0, d.v - d.m)));
    g.selectAll(null).data(s).join("path").attr("class", d => "dc-punto" + (d.hueco ? " hueco" : ""))
      .attr("transform", d => `translate(${x(d.a)},${y(d.v)})`).attr("d", d3.symbol(FORMA[fuente] || d3.symbolCircle, P === "b" ? 52 : 40))
      .attr("fill", d => d.hueco ? "#fff" : c).attr("stroke", c)
      .on("mouseenter", (ev, d) => { tip.hidden = false; tip.innerHTML = `<b>${fuente}, ${d.a}</b><br>${pct(Math.round(d.v * 10) / 10)}${d.m ? ` ±${dec(d.m, 0)}` : ""}${d.nota ? ` (${d.nota})` : ""}`; tip.style.left = ev.offsetX + 12 + "px"; tip.style.top = ev.offsetY + "px"; })
      .on("mouseleave", () => { tip.hidden = true; });
    const u = ultimo(s);
    g.append("text").attr("class", "dc-etq").attr("x", x(u.a) + 8).attr("y", y(u.v) + 4).text(pct(Math.round(u.v)));
  }
  function graficoEncuestas() {
    const fuentes = Object.keys(PREG[E.ind]), W = ancho(), chico = W < 520, h = chico ? 170 : 175, m = {l: 34, r: 40, t: chico ? 54 : 40, b: 8};
    const desde = 1995, hasta = Math.max(...Object.values(D.lapop).flat().map(r => r[0]), ...D.lb.apoyo_democracia.map(r => r[0]));
    const x = d3.scaleLinear([desde, hasta], [m.l, W - m.r]), y = d3.scaleLinear([0, 100], [h - m.b, m.t]);
    $("dc-graf-tit").textContent = E.ind === "apoyo_democracia" ? "¿Cuántos prefieren la democracia?" : "¿Cuántos están satisfechos con cómo funciona?";
    $("dc-graf-sub").textContent = `Porcentaje de la población adulta, ${desde} a ${hasta}. Cada encuesta en su panel, con su pregunta`;
    graf.innerHTML = "";
    fuentes.forEach((f, i) => {
      const svg = d3.select(graf).append("svg").attr("viewBox", `0 0 ${W} ${h + (i === fuentes.length - 1 ? 22 : 0)}`).attr("class", "dc-panel");
      svg.append("text").attr("class", "dc-panel-tit").attr("x", m.l).attr("y", 14).text(f);
      const [q, base] = PREG[E.ind][f];
      const qt = svg.append("text").attr("class", "dc-panel-q").attr("x", m.l).attr("y", 29);
      if (chico) { qt.text(q.length > 62 ? q.slice(0, 60).replace(/\s\S*$/, "") + "…" : q); svg.append("text").attr("class", "dc-panel-q").attr("x", m.l).attr("y", 43).text(base); }
      else qt.text(`${q}, ${base}`);
      [0, 50, 100].forEach(v => { svg.append("line").attr("class", "dc-reja").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v)); svg.append("text").attr("class", "dc-eje").attr("x", m.l - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(v + "%"); });
      puntos(svg.append("g"), serie(f, E.ind), x, y, f, P === "a");
      if (i === fuentes.length - 1) svg.append("g").attr("class", "dc-eje").attr("transform", `translate(0,${h + 2})`).call(d3.axisBottom(x).ticks(chico ? 4 : 8).tickFormat(d3.format("d")).tickSize(0)).call(g => g.select(".domain").remove());
    });
    if (E.ind === "apoyo_democracia") graf.insertAdjacentHTML("beforeend", `<p class="dc-sin-panel">Pew no pregunta por el apoyo a la democracia: su pregunta es la satisfacción.</p>`);
  }
  function graficoCreencias() {
    const fuentes = ["Latinobarómetro", "LAPOP", "Pew", "CONICET"], W = ancho(), h = W < 520 ? 300 : 340, m = {l: 34, r: 96, t: 12, b: 26};
    const ss = fuentes.map(f => [f, serie(f, E.ind)]).filter(([, s]) => s.length);
    const todas = ss.flatMap(([, s]) => s), x = d3.scaleLinear(d3.extent(todas, d => d.a), [m.l, W - m.r]);
    const y = d3.scaleLinear([0, 100], [h - m.b, m.t]);
    $("dc-graf-tit").textContent = E.ind === "catolicos" ? "¿Cuántos se dicen católicos?" : "¿Cuántos dicen no tener religión?";
    $("dc-graf-sub").textContent = `Porcentaje de la población adulta, ${x.domain()[0]} a ${x.domain()[1]}. Cada encuesta con su propia línea: no se unen entre sí`;
    graf.innerHTML = "";
    const svg = d3.select(graf).append("svg").attr("viewBox", `0 0 ${W} ${h}`);
    [0, 25, 50, 75, 100].forEach(v => { svg.append("line").attr("class", "dc-reja").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v)); svg.append("text").attr("class", "dc-eje").attr("x", m.l - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(v + "%"); });
    svg.append("g").attr("class", "dc-eje").attr("transform", `translate(0,${h - m.b + 6})`).call(d3.axisBottom(x).ticks(W < 520 ? 4 : 8).tickFormat(d3.format("d")).tickSize(0)).call(g => g.select(".domain").remove());
    const etiquetas = [];
    ss.forEach(([f, s]) => { puntos(svg.append("g"), s, x, y, f, P === "a"); etiquetas.push({f, y: y(ultimo(s).v), x: x(ultimo(s).a)}); });
    etiquetas.sort((a, b) => a.y - b.y).forEach((e, i, l) => { if (i && e.y - l[i - 1].y < 14) e.y = l[i - 1].y + 14; });
    svg.selectAll(".dc-etq").remove();
    etiquetas.forEach(e => svg.append("text").attr("class", "dc-etq-f").attr("x", W - m.r + 8).attr("y", e.y + 4).attr("fill", P === "a" ? COLOR[e.f] : null).text(e.f));
  }
  function graficoExpertos() {
    const s = D.vdem[E.ind], reg = D.vdem.v2x_regime, W = ancho(), h = W < 520 ? 260 : 330, m = {l: 34, r: 44, t: 14, b: 40};
    const x = d3.scaleLinear([s[0][0], ultimo(s)[0]], [m.l, W - m.r]), y = d3.scaleLinear([0, 1], [h - m.b, m.t]);
    $("dc-graf-tit").textContent = `${nombreInd()}, según los expertos de V-Dem`;
    $("dc-graf-sub").textContent = `Índice de 0 a 1, ${s[0][0]} a ${ultimo(s)[0]}. La banda es la incertidumbre de la estimación`;
    graf.innerHTML = "";
    const svg = d3.select(graf).append("svg").attr("viewBox", `0 0 ${W} ${h - 10}`);
    // la clasificación de cada año, en una franja debajo del gráfico
    const TINTA = ["#E6E9ED", "#C9D3DE", "var(--celeste-suave-2)", "var(--celeste)"];
    svg.selectAll(null).data(reg).join("rect").attr("x", d => x(d[0])).attr("width", Math.max(1, x(1) - x(0)) + .5).attr("y", h - m.b + 18).attr("height", 8).attr("fill", d => TINTA[d[1]]);
    graf.insertAdjacentHTML("beforeend", `<p class="dc-ley-reg">${["Autocracia cerrada", "Autocracia electoral", "Democracia electoral", "Democracia liberal"].map((n, i) => `<span><i style="background:${TINTA[i]}"></i>${n}</span>`).join("")}<span>La franja de abajo es la clasificación de V-Dem de cada año, desde ${reg[0][0]}</span></p>`);
    [0, .5, 1].forEach(v => { svg.append("line").attr("class", "dc-reja").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v)); svg.append("text").attr("class", "dc-eje").attr("x", m.l - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(dec(v, 1)); });
    svg.append("g").attr("class", "dc-eje").attr("transform", `translate(0,${h - m.b + 4})`).call(d3.axisBottom(x).ticks(W < 520 ? 4 : 10).tickFormat(d3.format("d")).tickSize(0)).call(g => g.select(".domain").remove());
    svg.append("path").attr("class", "dc-banda").attr("d", d3.area().x(d => x(d[0])).y0(d => y(d[2] ?? d[1])).y1(d => y(d[3] ?? d[1]))(s));
    svg.append("path").attr("class", "dc-linea dc-linea-vdem").attr("stroke", COLOR["V-Dem"]).attr("d", d3.line().x(d => x(d[0])).y(d => y(d[1]))(s));
    const u = ultimo(s), max = s.reduce((a, b) => b[1] > a[1] ? b : a);
    svg.append("circle").attr("cx", x(u[0])).attr("cy", y(u[1])).attr("r", 3.5).attr("fill", COLOR["V-Dem"]);
    svg.append("text").attr("class", "dc-etq").attr("x", x(u[0]) + 6).attr("y", y(u[1]) + 4).text(dec(u[1], 2));
    if (max[0] !== u[0]) svg.append("text").attr("class", "dc-etq").attr("x", x(max[0])).attr("y", y(max[1]) - 8).attr("text-anchor", "end").text(`${dec(max[1], 2)} en ${max[0]}`);
  }

  // ---- las zonas
  const AMBA = new Set(["06028", "06035", "06091", "06260", "06270", "06274", "06371", "06408", "06410", "06412", "06427", "06434", "06490", "06515",
    "06539", "06560", "06568", "06658", "06749", "06756", "06760", "06805", "06840", "06861"]);
  const ZONA_PROV = {"06": "Centro", "14": "Centro", "30": "Centro", "42": "Centro", "82": "Centro", "10": "Norte", "38": "Norte", "46": "Norte", "66": "Norte",
    "86": "Norte", "90": "Norte", "18": "Norte", "22": "Norte", "34": "Norte", "54": "Norte", "50": "Sur", "70": "Sur", "74": "Sur", "26": "Sur", "58": "Sur",
    "62": "Sur", "78": "Sur", "94": "Sur"};
  const zonaDe = p => p.prov === "02" || AMBA.has(p.id) ? "AMBA" : ZONA_PROV[p.prov];
  const ZONAS = ["AMBA", "Centro", "Norte", "Sur"];
  const geos = topo.objects.departamentos.geometries;
  const formas = Object.fromEntries(ZONAS.map(z => [z, topojson.merge(topo, geos.filter(g => zonaDe(g.properties) === z))]));
  const ultimoPeriodo = f => ({"Latinobarómetro": "2017-2024", "LAPOP": "2023-2026", "Pew": "2023-2025"}[f]);
  function filasZona(f) {
    const ind = E.ind === "catolicos" ? "catolicos" : E.ind;
    const l = D.zonas.filter(r => r.fuente === f && r.ind === ind);
    const per = ultimoPeriodo(f);
    return {per, l: l.filter(r => r.periodo === per)};
  }
  function pintarLado() {
    const lado = document.querySelector(".dc-lado");
    if (E.vista === "expertos") {
      lado.classList.add("dc-lado-exp");
      const u = ultimo(D.vdem.v2x_libdem)[0], antes = u - 2;
      $("dc-lado-tit").textContent = `Qué cambió entre ${antes} y ${u}`;
      $("dc-lado-sub").textContent = "Componentes de V-Dem, de 0 a 1. Oscuro: el cambio es mayor que la incertidumbre";
      $("dc-fuentes").innerHTML = ""; $("dc-mapa").innerHTML = ""; $("dc-nota-lado").textContent = "";
      const l = IND.expertos.map(([k, n]) => { const s = D.vdem[k], a = s.find(r => r[0] === antes), b = s.find(r => r[0] === u); return {n, a, b, d: b[1] - a[1], fuera: b[3] < a[2] || b[2] > a[3]}; }).sort((p, q) => p.d - q.d);
      const max = Math.max(...l.map(r => Math.abs(r.d)));
      $("dc-zonas").innerHTML = l.map(r => `<li><span class="rt-b-n">${r.n}</span><span class="rt-b-x">${r.d < 0 ? "−" : "+"}${dec(Math.abs(r.d), 2)}</span><span class="dc-doble"><i class="${r.d < 0 ? "baja" : "sube"}${r.fuera ? "" : " dentro"}" style="${r.d < 0 ? "right" : "left"}:50%;width:${Math.abs(r.d) / max * 50}%"></i></span></li>`).join("");
      return;
    }
    lado.classList.remove("dc-lado-exp");
    const fuentes = ["Latinobarómetro", "LAPOP", "Pew"].filter(f => D.zonas.some(r => r.fuente === f && r.ind === E.ind));
    if (!fuentes.includes(E.fuente)) E.fuente = fuentes[0];
    $("dc-fuentes").style.setProperty("--n", fuentes.length);
    $("dc-fuentes").innerHTML = fuentes.map(f => `<button type="button" data-f="${f}" aria-pressed="${f === E.fuente}">${f}</button>`).join("");
    $("dc-fuentes").style.setProperty("--i", fuentes.indexOf(E.fuente));
    $("dc-fuentes").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { E.fuente = b.dataset.f; pintarLado(); }));
    const {per, l} = filasZona(E.fuente), pais = l.find(r => r.t === "Argentina");
    $("dc-lado-tit").textContent = "Por zona";
    $("dc-lado-sub").textContent = `${E.fuente}, ${per.replace("-", " a ")}. Cada zona contra el país en sus mismos años`;
    const zs = ZONAS.map(z => l.find(r => r.t === z)).filter(Boolean).map(r => ({...r, dif: r.p - r.pais}));
    const dentro = r => Math.abs(r.dif) <= r.m;
    const colorZ = r => dentro(r) ? "url(#dc-rayado)" : r.dif > 0 ? "var(--celeste-fuerte)" : "var(--sol)";
    // el mapa: geográfico con el AMBA ampliado (A) o cuatro cuadros en su lugar aproximado (B)
    const W = Math.min(320, $("dc-mapa").clientWidth || 300), H = P === "a" ? 330 : 230;
    const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", `Mapa de las cuatro zonas: ${zs.map(r => `${r.t} ${pct(Math.round(r.p))}`).join(", ")}`);
    svg.append("defs").html(`<pattern id="dc-rayado" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#F2F4F7"/><line x1="0" y1="0" x2="0" y2="6" stroke="#B8C0CA" stroke-width="2"/></pattern>`);
    if (P === "a") {
      const proj = d3.geoMercator().fitExtent([[4, 4], [W * .62, H - 4]], {type: "FeatureCollection", features: ZONAS.map(z => ({type: "Feature", geometry: formas[z]}))});
      const path = d3.geoPath(proj);
      zs.forEach(r => svg.append("path").attr("d", path(formas[r.t])).attr("fill", colorZ(r)).attr("stroke", "#fff").attr("stroke-width", .8));
      // el AMBA ampliado, con una línea a su lugar
      const c = path.centroid(formas.AMBA), ins = {x: W * .7, y: H * .42, w: W * .28, h: W * .28};
      const p2 = d3.geoMercator().fitExtent([[ins.x + 4, ins.y + 4], [ins.x + ins.w - 4, ins.y + ins.h - 4]], formas.AMBA);
      const r = zs.find(z => z.t === "AMBA");
      svg.append("line").attr("x1", c[0]).attr("y1", c[1]).attr("x2", ins.x).attr("y2", ins.y + ins.h / 2).attr("stroke", "#8A94A0").attr("stroke-width", .8);
      svg.append("rect").attr("x", ins.x).attr("y", ins.y).attr("width", ins.w).attr("height", ins.h).attr("fill", "#fff").attr("stroke", "#C9D0D8").attr("rx", 4);
      svg.append("path").attr("d", d3.geoPath(p2)(formas.AMBA)).attr("fill", colorZ(r));
      svg.append("text").attr("class", "dc-etq").attr("x", ins.x).attr("y", ins.y - 6).text("AMBA, ampliado");
      zs.filter(r => r.t !== "AMBA").forEach(r => { const [cx, cy] = path.centroid(formas[r.t]); svg.append("text").attr("class", "dc-mapa-etq").attr("x", cx).attr("y", cy).attr("text-anchor", "middle").text(r.t); });
    } else {
      // cuadros: el Norte arriba, el Centro y el AMBA en el medio, el Sur abajo
      const L = {Norte: [0, 0], Centro: [0, 1], AMBA: [1, 1], Sur: [0, 2]}, tw = (W - 14) / 2, th = (H - 16) / 3;
      zs.forEach(r => { const [i, j] = L[r.t], gx = 4 + i * (tw + 6), gy = 4 + j * (th + 4);
        svg.append("rect").attr("x", gx).attr("y", gy).attr("width", tw).attr("height", th).attr("rx", 6).attr("fill", colorZ(r));
        const claro = !dentro(r) && r.dif > 0;
        svg.append("text").attr("class", "dc-cuadro-n" + (claro ? " claro" : "")).attr("x", gx + 10).attr("y", gy + 20).text(r.t);
        svg.append("text").attr("class", "dc-cuadro-v" + (claro ? " claro" : "")).attr("x", gx + 10).attr("y", gy + 42).text(pct(Math.round(r.p))); });
    }
    $("dc-mapa").replaceChildren(svg.node());
    const max = Math.max(...zs.map(r => Math.abs(r.dif) + r.m), 1);
    $("dc-zonas").innerHTML = zs.map(r => `<li><span class="rt-b-n">${r.t}</span><span class="rt-b-x">${pct(Math.round(r.p))}</span>
      <span class="dc-doble"><i class="${dentro(r) ? "dentro" : r.dif > 0 ? "sube" : "baja"}" style="${r.dif < 0 ? "right" : "left"}:50%;width:${Math.abs(r.dif) / max * 50}%"></i><b style="left:${50 - r.m / max * 50}%;width:${r.m / max * 100}%"></b></span>
      <small>${pts(r.dif)} frente al país${dentro(r) ? ", dentro del margen" : ""}</small></li>`).join("");
    const conDis = l[0]?.diseno;
    $("dc-nota-lado").textContent = `País en esos años: ${pct(Math.round(pais.p))}. Rayado: la diferencia con el país es menor que el margen (${conDis ? "con el diseño de la muestra" : "de muestreo simple, un piso: el real es mayor"}). ` +
      "Norte: Noroeste y Noreste. Sur: Cuyo y Patagonia. AMBA: la CABA y los 24 partidos.";
  }

  // ---- las seis regiones de Latinobarómetro, por período
  function pintarRegiones() {
    const ind = E.vista === "expertos" ? null : E.ind;
    if (!ind || !D.regiones_lb.some(r => r.ind === ind)) {
      $("dc-reg-tit").textContent = "Las clasificaciones de V-Dem desde 1900";
      $("dc-reg-sub").textContent = "Años de cada clasificación";
      const REG = ["Autocracia cerrada", "Autocracia electoral", "Democracia electoral", "Democracia liberal"], c = [0, 0, 0, 0];
      D.vdem.v2x_regime.forEach(r => c[r[1]]++);
      $("dc-reg").innerHTML = `<ol class="rt-barras dc-zonas">${REG.map((n, i) => `<li><span class="rt-b-n">${n}</span><span class="rt-b-x">${c[i]} años</span><span class="dc-doble dc-simple"><i class="sube" style="left:0;width:${c[i] / Math.max(...c) * 100}%"></i></span></li>`).join("")}</ol>`;
      return;
    }
    const REG = ["Gran Buenos Aires", "Pampeana", "Noroeste", "Noreste", "Cuyo", "Patagonia"];
    const l = D.regiones_lb.filter(r => r.ind === ind), pers = [...new Set(l.map(r => r.periodo))];
    $("dc-reg-tit").textContent = "Las seis regiones, Latinobarómetro";
    $("dc-reg-sub").textContent = "Por período. Debajo, la diferencia con el país en los mismos años de cada región";
    const celda = r => {
      if (!r) return "<td>—</td>";
      const dif = r.p - r.pais, dentro = Math.abs(dif) <= r.m, olas = r.oleadas.split(" "), todas = l.find(x => x.t === "Argentina" && x.periodo === r.periodo).oleadas.split(" ");
      const falta = olas.length < todas.length;
      return `<td class="${dentro ? "dentro" : dif > 0 ? "sube" : "baja"}"><b>${pct(Math.round(r.p))}</b><small>${pts(dif)}</small>${falta ? `<em>solo ${yE(olas.slice(0, -1).join(", ") || "", ultimo(olas)).replace(/^ y /, "")}, país ${pct(Math.round(r.pais))}</em>` : ""}</td>`;
    };
    $("dc-reg").innerHTML = `<div class="tabla-desliza" tabindex="0" role="region" aria-label="Las seis regiones por período"><table class="dc-tabla"><thead><tr><th>Región</th>${pers.map(p => `<th>${p.replace("-", "–")}</th>`).join("")}</tr></thead><tbody>` +
      `<tr class="pais"><th>Argentina</th>${pers.map(p => { const r = l.find(x => x.t === "Argentina" && x.periodo === p); return `<td><b>${pct(Math.round(r.p))}</b></td>`; }).join("")}</tr>` +
      REG.map(t => `<tr><th>${t}</th>${pers.map(p => celda(l.find(x => x.t === t && x.periodo === p))).join("")}</tr>`).join("") + "</tbody></table></div>";
  }

  // ---- textos
  const REGN = ["autocracia cerrada", "autocracia electoral", "democracia electoral", "democracia liberal"];
  const lista = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " " + yE("", ultimo(l)).trim();
  // los componentes que bajaron más que la incertidumbre (fuera = true) o que no cambiaron más que ella, entre hace dos años y el último
  function cambios(fuera) {
    const u = ultimo(D.vdem.v2x_libdem)[0];
    return IND.expertos.slice(2).filter(([k]) => { const s = D.vdem[k], a = s.find(r => r[0] === u - 2), b = s.find(r => r[0] === u); const f = b[3] < a[2]; return fuera ? f : !f && !(b[2] > a[3]); })
      .map(([, n]) => n[0].toLowerCase() + n.slice(1));
  }
  function pintarTextos() {
    const lbA = D.lb.apoyo_democracia, u = ultimo(lbA), p = lbA[lbA.length - 2], v = ultimo(D.vdem.v2x_libdem), vmax = D.vdem.v2x_libdem.reduce((a, b) => b[1] > a[1] ? b : a);
    $("dc-intro").textContent = `Lo que dicen los expertos de V-Dem desde ${D.vdem.v2x_libdem[0][0]}, lo que contestan los argentinos en tres encuestas desde ${D.lb.apoyo_democracia[0][0]} (Latinobarómetro, LAPOP y Pew) y en qué creen.`;
    const fr = {
      encuestas: `En ${u[0]} el ${pct(u[1])} eligió la democracia como preferible en Latinobarómetro, ${Math.abs(Math.round(u[1] - p[1]))} puntos ${u[1] >= p[1] ? "más" : "menos"} que en ${p[0]}. Para los expertos de V-Dem, en cambio, la democracia liberal bajó: ${dec(v[1], 2)} en ${v[0]}, desde ${dec(vmax[1], 2)} en ${vmax[0]}. Las encuestas y los índices de expertos miden cosas distintas: que se muevan en sentido contrario no dice que una cosa cause la otra.`,
      expertos: `V-Dem clasifica a la Argentina como ${REGN[ultimo(D.vdem.v2x_regime)[1]]}. Su índice de democracia liberal llegó a ${dec(vmax[1], 2)} en ${vmax[0]} y bajó a ${dec(v[1], 2)} en ${v[0]}. Entre ${v[0] - 2} y ${v[0]} bajaron más que la incertidumbre de la estimación: ${lista(cambios(true))}.${cambios(false).length ? ` Cambiaron menos que ella: ${lista(cambios(false))}.` : ""}`,
      creencias: `Las tres encuestas muestran menos católicos y más personas sin religión en los últimos años. Ninguna se une con otra en una línea: cada una pregunta distinto y encuesta en otro momento. El Norte es la zona más católica en las tres.`,
    };
    $("dc-frase").innerHTML = `<p>${fr[E.vista]}</p>` + (E.vista === "encuestas" ? `<p class="dc-leer">Cómo leer un cruce: dos datos que van juntos no prueban que uno cause el otro.</p>` : "");
    $("dc-ayuda").textContent = E.vista === "expertos" ? "Tocá la línea para ver el valor de cada año." : P === "a" ? "Los puntos huecos son mediciones con otro método (la ronda telefónica de LAPOP de 2021) o de otra encuesta de la misma fuente. Las líneas verticales son el margen." : "Cada forma es una encuesta: círculo Latinobarómetro, cuadrado LAPOP, rombo Pew. Los puntos huecos son mediciones con otro método.";
    $("dc-notas").innerHTML = [
      "La opinión que reacciona al gobierno de turno (Claassen, 2020) y su discusión (Tai, Hu y Solt)",
      "La caída del apoyo en América Latina después de 2010 (Latinobarómetro, LAPOP)",
      "El catolicismo que se achica y el \"cuentapropismo religioso\" (CEIL-CONICET, 2020)",
    ].map(t => `<div class="dc-nota-pend"><p>${t}</p><small>Nota pendiente: se escribe cuando el trabajo esté leído entero.</small></div>`).join("");
    $("dc-pie").innerHTML = `<p><b>Fuentes.</b> V-Dem v16 (Varieties of Democracy, marzo de 2026), con licencia CC BY-SA 4.0. Latinobarómetro, 24 oleadas de 1995 a 2024, desde los microdatos, con su cita. LAPOP, Barómetro de las Américas, nueve rondas de 2008 a 2026, cada una con su DOI. Pew Research Center, Global Attitudes y Religion in Latin America, bases de la ARDA. Pew Research Center bears no responsibility for the analyses or interpretations of the data presented here. CEIL-CONICET, encuestas de creencias de 2008 y 2019.</p>`;
  }

  function pintar() {
    document.body.dataset.vista = E.vista;
    pintarControles(); pintarKpis();
    if (E.vista === "encuestas") graficoEncuestas(); else if (E.vista === "creencias") graficoCreencias(); else graficoExpertos();
    pintarLado(); pintarRegiones(); pintarTextos();
    $("dc").setAttribute("aria-busy", "false");
  }
  pintar();
  let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(pintar, 200); });
})();
