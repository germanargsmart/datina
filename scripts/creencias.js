/* Mapa de creencias (29 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md). Pedido del autor: la religión de las encuestas
   (Latinobarómetro, LAPOP, Pew y el CEIL-CONICET), por año y por zona, y la libertad de religión de V-Dem con los índices de restricciones de
   Pew. Decisiones del autor: cinco preguntas, y la libertad de religión en su propia vista, con la escala de la pregunta (0 a 4) y los dos
   índices de Pew en tarjetas. Desde el 29 de noviembre de 2026, como Salud democrática, un solo gráfico con una línea por encuesta (antes, un
   panel por encuesta).
   Lo copia 03_construir_sitio.py a sitio/creencias.js y lo pide solo mapa-de-creencias.html, después de encuestas.js (lo común con Salud
   democrática: las reglas de las dos herramientas están al comienzo de ese archivo). Lee datos/mapa_creencias.json (scripts/democracia_sitio.py)
   y datos/departamentos.topo.json. Dibuja con D3 y topojson-client, sin otra biblioteca. Pew tiene dos series: "Pew" son las encuestas de
   primavera (Global Attitudes) y "Pew (religión)" sus encuestas de religión, con otra pregunta y otra muestra: van en líneas distintas, la
   segunda con rombos, porque tienen el mismo color. Desde el 21 de diciembre de 2026 (pedido del autor), la vista Países: los católicos en los
   ocho países de la primera oleada de Latinobarómetro, de esa oleada a la última medición. */
(() => {
  "use strict";
  const raiz = document.getElementById("mc");
  if (!raiz) return;
  const $ = id => document.getElementById(id);
  const falla = () => { raiz.setAttribute("aria-busy", "false"); $("mc-falla").hidden = false; $("mc-estado").textContent = ""; };
  if (!window.DatinaEncuestas) { falla(); return; }
  const {esc, dec, pct, puntos, masMenos, lista, ultimo, mayus, bajar, formasDe, kpi, cartel, grafico, detalle, lineaVdem, zonasDe, mapaZonas, listaZonas, notaZonas,
    tablaRegiones, notasHtml} = window.DatinaEncuestas;
  const SERIES = ["Latinobarómetro", "LAPOP", "Pew", "Pew (religión)", "CONICET"];
  const FUENTES = ["Latinobarómetro", "LAPOP", "Pew", "CONICET"];
  const color = s => s.startsWith("Pew") ? "Pew" : s;
  const fuenteDe = s => s.startsWith("Pew") ? "Pew" : s;
  const IND = [["catolicos", "Católicos"], ["sin_religion", "Sin religión"], ["evangelicos", "Evangélicos"], ["confianza_iglesia", "Confianza en la Iglesia"],
    ["religion_muy_importante", "Importancia de la religión"]];
  const TIT = {catolicos: "¿Cuántos se dicen católicos?", sin_religion: "¿Cuántos dicen no tener religión?", evangelicos: "¿Cuántos se dicen evangélicos?",
    confianza_iglesia: "¿Cuántos confían en la Iglesia?", religion_muy_importante: "¿Para cuántos la religión es muy importante?"};
  const DICE = {catolicos: "se declaró católico", sin_religion: "dijo no tener religión o ser ateo o agnóstico", evangelicos: "se declaró evangélico",
    confianza_iglesia: "dijo tener mucha o algo de confianza en la Iglesia", religion_muy_importante: "dijo que la religión es muy importante en su vida"};
  // las cinco respuestas de la pregunta de V-Dem ("Is there freedom of religion?"), de 0 a 4, y lo que dice de cada una el codebook de la
  // versión 16 (v2clrelig, "responses"), resumido
  const ESCALA = ["no se respeta", "poco", "en parte", "en general", "plenamente"];
  const ESCALA_DICE = ["Casi no hay libertad de religión: el gobierno prohíbe toda práctica religiosa o la controla.",
    "Hay prácticas religiosas reconocidas, pero se reprime o se prohíbe a comunidades importantes, y la discriminación por la religión es común.",
    "Las prácticas religiosas están reconocidas, pero se reprime a comunidades menores o hay discriminación por la religión de vez en cuando.",
    "Restricciones menores, en pocos casos aislados.",
    "Cada uno practica la religión que elige, y los grupos religiosos se organizan sin interferencias indebidas."];
  const CONICET_REG = ["Argentina", "AMBA", "Centro", "NOA", "NEA", "Cuyo", "Patagonia"];
  const NOMBRE_REG = {NOA: "Noroeste", NEA: "Noreste"};

  let D, formas = null;
  const E = {vista: "encuestas", ind: "catolicos", fuente: "Latinobarómetro", periodo: "", tabla: false};
  const q = new URLSearchParams(location.search);
  if (["paises", "libertad"].includes(q.get("vista"))) E.vista = q.get("vista");
  if (IND.some(x => x[0] === q.get("pregunta"))) E.ind = q.get("pregunta");
  if (FUENTES.includes(q.get("encuesta"))) E.fuente = q.get("encuesta");

  // sin el mapa quedan las cifras de cada zona en la lista
  const mapa = bajar("datos/departamentos.topo.json").catch(() => null);
  bajar("datos/mapa_creencias.json").then(async d => {
    D = d;
    formas = formasDe(await mapa);
    raiz.setAttribute("aria-busy", "false");
    $("mc-estado").textContent = "Datos cargados.";
    pintar();
  }).catch(falla);

  // ---- los datos
  const serie = (s, ind) => D.encuestas.filter(r => r[0] === s && r[2] === ind).map(([, a, , v, m, nota, hueco]) => ({a, v, m, nota, hueco})).sort((x, y) => x.a - y.a);
  const pregunta = (s, ind) => D.preguntas.find(p => p[0] === s && p[1] === ind);
  const seriesDe = ind => SERIES.filter(s => pregunta(s, ind) && serie(s, ind).length);
  const nombreInd = () => IND.find(x => x[0] === E.ind)[1];
  const sinLinea = (s, ind) => D.sin_linea.some(([a, b]) => a === s && b === ind);
  const vdem = k => D.vdem[k];
  // las encuestas con cifras por zona para la pregunta: la primera es la que se ve al llegar
  const fuentesZona = ind => FUENTES.filter(f => D.zonas.some(r => r[0] === f && r[4] === ind));
  const enEscala = v => { const i = Math.floor(v + 1e-9); return v >= 4 - 1e-9 ? `"${ESCALA[4]}"` : Math.abs(v - i) < 1e-9 ? `"${ESCALA[i]}"` : `entre "${ESCALA[i]}" y "${ESCALA[i + 1]}"`; };
  // lo que contestaron los expertos el último año: con el promedio y cuántos, cuántos escalones debajo de "plenamente" suman sus respuestas
  function expertos() {
    const m = vdem("v2clrelig_mean"), n = vdem("v2clrelig_nr"), u = ultimo(m), nr = ultimo(n)[1], falta = Math.round(nr * (4 - u[1]));
    let desde = u[0];
    for (let i = m.length - 1; i >= 0 && m[i][1] === u[1]; i--) desde = m[i][0];
    const antes = m.find(r => r[0] === desde - 1);
    if (falta === 0) return {u, nr, desde, falta, texto: `Los ${nr} expertos contestaron "plenamente"`};
    if (falta === 1) return {u, nr, desde, falta, texto: `Desde ${desde}, uno de los ${nr} expertos contesta "en general" y los demás, "plenamente"${antes && antes[1] === 4 ? `. Hasta ${antes[0]}, todos contestaban "plenamente"` : ""}`};
    return {u, nr, desde, falta, texto: `El promedio de las respuestas de los ${nr} expertos es ${dec(u[1], 2)} de 4`};
  }
  const pewEtq = r => (r[3].match(/\((\w+), según Pew\)/) || [])[1] || "";
  const pewNombre = r => r[3].replace(/, de 0 a 10.*$/, "");

  // ---- controles
  function controles() {
    raiz.querySelectorAll(".sd-vistas button").forEach((b, i) => {
      b.setAttribute("aria-pressed", String(b.dataset.vista === E.vista));
      if (b.dataset.vista === E.vista) b.parentNode.style.setProperty("--i", i);
    });
    raiz.dataset.vista = E.vista;
    $("mc-ind-caja").hidden = E.vista !== "encuestas";
    $("mc-ind").innerHTML = IND.map(([k, n]) => `<option value="${k}"${k === E.ind ? " selected" : ""}>${esc(n)}</option>`).join("");
  }
  function enlace() {
    const u = new URL(location.href);
    u.searchParams.delete("vista"); u.searchParams.delete("pregunta"); u.searchParams.delete("encuesta");
    if (E.vista !== "encuestas") u.searchParams.set("vista", E.vista);
    else {
      if (E.ind !== IND[0][0]) u.searchParams.set("pregunta", E.ind);
      if (D && E.fuente !== fuentesZona(E.ind)[0]) u.searchParams.set("encuesta", E.fuente);
    }
    history.replaceState(history.state, "", u);
  }

  // ---- tarjetas: las tres series con la medición más reciente, y cuántas mediciones hay
  function tarjetas() {
    if (E.vista === "paises") {
      const {anios, informe} = D.paises, p = paises(), ar = p.find(x => x.t === "Argentina"), pr = promedio(), {mas, menos} = extremos();
      $("mc-kpis").innerHTML = kpi(`Católicos en la Argentina, ${informe}`, pct(ar.fin), `${masMenos(ar.dif)} frente a ${anios[0]}`) +
        kpi(`Promedio de los ${p.length} países, ${informe}`, pct(pr.fin), `${masMenos(pr.dif)} frente a ${anios[0]}`) +
        kpi("La mayor caída", masMenos(mas[0].dif), `${lista(mas.map(x => x.t))}, entre estos ${p.length} países`) +
        kpi("La menor caída", masMenos(menos[0].dif), `${lista(menos.map(x => x.t))}, entre estos ${p.length} países`);
      return;
    }
    if (E.vista === "libertad") {
      const s = vdem("v2clrelig_osp"), u = ultimo(s), ex = expertos();
      $("mc-kpis").innerHTML = kpi(`Libertad de religión, V-Dem, ${u[0]}`, dec(u[1], 2), `de 0 a 4: ${enEscala(u[1])}. Banda de ${dec(u[2], 2)} a ${dec(u[3], 2)}`) +
        kpi(`Expertos de V-Dem, ${ex.u[0]}`, String(ex.nr), `promedio de sus respuestas: ${dec(ex.u[1], 2)} de 4`) +
        D.restricciones.map(r => kpi(`Pew, ${r[1]}`, dec(r[2], 1), `${esc(pewNombre(r))}, de 0 a 10${pewEtq(r) ? `: "${pewEtq(r)}", según Pew` : ""}`)).join("");
      return;
    }
    const ss = seriesDe(E.ind), top = [...ss].sort((a, b) => ultimo(serie(b, E.ind)).a - ultimo(serie(a, E.ind)).a || SERIES.indexOf(a) - SERIES.indexOf(b)).slice(0, 3);
    const faltan = FUENTES.filter(f => !ss.some(s => fuenteDe(s) === f));
    $("mc-kpis").innerHTML = top.map(s => {
      const l = serie(s, E.ind), u = ultimo(l), p = l[l.length - 2];
      return kpi(`${s}, ${u.a}`, pct(u.v), [p ? `${masMenos(u.v - p.v)} frente a ${p.a}` : "", u.m ? `Margen: ${puntos(u.m)}` : "Sin margen"].filter(Boolean).join(". "));
    }).join("") + (ss.length < 3 ? kpi("Encuestas sin esta pregunta acá", String(faltan.length), `${lista(faltan)}: puede estar en sus cuestionarios, pero no está calculada en esta herramienta`) : "") +
      kpi("Mediciones en el gráfico", String(ss.reduce((n, s) => n + serie(s, E.ind).length, 0)),
        `de ${ss.length} ${ss.length === 1 ? "serie" : "series"}, desde ${Math.min(...ss.map(s => serie(s, E.ind)[0].a))}`);
  }

  // ---- los países: la primera oleada (ini), la última con microdatos (medio) y la medición del informe (fin)
  const paises = () => D.paises.paises.map(([t, ban, olas, [fin, evan, sin]]) => ({t, ban, olas, ini: olas[0][0], medio: ultimo(olas)[0], fin, evan, sin, dif: fin - olas[0][0]}));
  function promedio() {
    const p = paises(), m = k => p.reduce((s, x) => s + x[k], 0) / p.length;
    return {t: "Promedio", prom: true, ini: m("ini"), medio: m("medio"), fin: m("fin"), evan: m("evan"), sin: m("sin"), dif: m("fin") - m("ini")};
  }
  // los empates se miran con el redondeo que se muestra
  function extremos() {
    const p = paises(), r = x => Math.round(x.dif), v = p.map(r), a = Math.min(...v), b = Math.max(...v);
    return {mas: p.filter(x => r(x) === a), menos: p.filter(x => r(x) === b)};
  }
  const filasPaises = () => [...paises(), promedio()].sort((a, b) => b.fin - a.fin);

  // ---- el gráfico
  const graf = $("mc-graf"), notaPunto = $("mc-nota-punto");
  function mostrar(t) { notaPunto.textContent = t; }
  function graficoEncuestas() {
    const ss = seriesDe(E.ind);
    const todas = ss.flatMap(s => serie(s, E.ind)), desde = d3.min(todas, d => d.a), hasta = d3.max(todas, d => d.a);
    $("mc-graf-tit").textContent = TIT[E.ind];
    $("mc-graf-sub").textContent = `Porcentaje de la población, ${desde} a ${hasta}. Una línea por encuesta: cada una pregunta distinto, así que se compara cada una consigo misma`;
    const items = ss.map(s => { const [, , qq, base] = pregunta(s, E.ind); return {f: color(s), nombre: s, s: serie(s, E.ind), q: qq, base, sinLinea: sinLinea(s, E.ind),
      forma: s === "Pew (religión)" ? "rombo" : "", guiones: s === "CONICET"}; });
    grafico(graf, items, mostrar);
    $("mc-detalle").innerHTML = detalle(items);
  }
  // una fila por país, de más a menos católicos en la última medición: la línea va de la primera a la última y la raya corta es la del medio
  function graficoPaises() {
    const {anios, informe} = D.paises, l = filasPaises(), W = graf.clientWidth || 600, chico = W < 520, alto = 40, m = {l: chico ? 104 : 132, r: chico ? 38 : 48, t: 8, b: 28};
    const h = m.t + l.length * alto + m.b, x = d3.scaleLinear([20, 100], [m.l, W - m.r]);
    $("mc-graf-tit").textContent = "¿Cuánto cambió la proporción de católicos en cada país?";
    $("mc-graf-sub").textContent = `Porcentaje que se declara católico, ${anios[0]} a ${informe}, en los ${l.length - 1} países que Latinobarómetro encuestó en su primera oleada`;
    graf.innerHTML = `<p class="sd-ley mc-ley" aria-hidden="true"><span><i class="mc-l-ini"></i>${anios[0]}</span><span><i class="mc-l-medio"></i>${ultimo(anios)}</span><span><i class="mc-l-fin"></i>${informe}</span></p>`;
    const svg = d3.select(graf).append("svg").attr("viewBox", `0 0 ${W} ${h}`).attr("role", "group").attr("aria-label", `Católicos por país, ${anios[0]} a ${informe}`);
    d3.range(20, 101, 20).forEach(v => {
      svg.append("line").attr("class", "sd-reja").attr("x1", x(v)).attr("x2", x(v)).attr("y1", m.t).attr("y2", h - m.b);
      svg.append("text").attr("class", "sd-eje").attr("x", x(v)).attr("y", h - 8).attr("text-anchor", "middle").text(v + "%");
    });
    const margen = o => o ? `, margen de ${puntos(o[1])}` : "";
    const apagar = () => { svg.selectAll(".mc-pais").classed("activo", false); cartel(graf, ""); mostrar(""); };
    l.forEach((p, i) => {
      const y = m.t + i * alto + alto / 2, nombre = p.prom ? `Promedio de los ${l.length - 1} países` : p.t, o = p.olas || [];
      const plano = `${nombre}: ${pct(p.ini)} en ${anios[0]}${margen(o[0])}, ${pct(p.medio)} en ${ultimo(anios)}${margen(o[1])}, y ${pct(p.fin)} en ${informe}. ${masMenos(p.dif)} de punta a punta.`;
      const html = `<strong>${esc(nombre)}</strong><span>${anios[0]}: <b>${pct(p.ini)}</b>${margen(o[0])}</span><span>${ultimo(anios)}: <b>${pct(p.medio)}</b>${margen(o[1])}</span>` +
        `<span>${informe}: <b>${pct(p.fin)}</b>${p.prom ? "" : ", sin margen"}</span><span>${masMenos(p.dif)} desde ${anios[0]}</span>`;
      const g = svg.append("g").attr("class", `mc-pais${p.t === "Argentina" ? " ar" : p.prom ? " prom" : ""}`).attr("tabindex", 0).attr("role", "img").attr("aria-label", plano);
      g.append("rect").attr("class", "mc-fila").attr("x", 0).attr("y", y - alto / 2 + 1).attr("width", W).attr("height", alto - 2).attr("rx", 6);
      if (p.ban) g.append("image").attr("href", `img/paises/${p.ban}.svg`).attr("x", 4).attr("y", y - 9).attr("width", 18).attr("height", 18);
      g.append("text").attr("class", "mc-nom").attr("x", p.ban ? 28 : 4).attr("y", y + 5).text(p.t);
      g.append("line").attr("class", "mc-tramo").attr("x1", x(p.ini)).attr("x2", x(p.fin)).attr("y1", y).attr("y2", y);
      g.append("line").attr("class", "mc-medio").attr("x1", x(p.medio)).attr("x2", x(p.medio)).attr("y1", y - 7).attr("y2", y + 7);
      g.append("circle").attr("class", "mc-ini").attr("cx", x(p.ini)).attr("cy", y).attr("r", 5);
      g.append("circle").attr("class", "mc-fin").attr("cx", x(p.fin)).attr("cy", y).attr("r", 7);
      // la cifra final, a la izquierda del punto. Si la raya del medio cae ahí, a la izquierda de la raya
      const hueco = x(p.fin) - x(p.medio), xf = Math.min(x(p.fin) - 12, hueco > 0 && hueco < 48 ? x(p.medio) - 6 : Infinity);
      g.append("text").attr("class", "mc-cifra").attr("x", xf).attr("y", y + 5).attr("text-anchor", "end").text(pct(p.fin));
      g.append("text").attr("class", "mc-cifra-ini").attr("x", x(p.ini) + 10).attr("y", y + 5).text(pct(p.ini));
      const decir = () => { apagar(); g.classed("activo", true); cartel(graf, html, x((p.ini + p.fin) / 2), y); mostrar(plano); };
      g.on("pointerenter pointerdown focus", decir).on("pointerleave", () => { if (document.activeElement !== g.node()) apagar(); }).on("blur", apagar);
    });
    // las diferencias grandes entre las dos últimas mediciones, de la mayor a la menor, y una oleada en la que muchos no contestan
    const saltos = paises().map(p => ({t: p.t, d: p.fin - p.medio})).filter(p => Math.round(Math.abs(p.d)) >= 8).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
    const callan = paises().filter(p => ultimo(p.olas)[3] >= 10), pre = pregunta("Latinobarómetro", "catolicos");
    $("mc-detalle").innerHTML = detalle([{f: "Latinobarómetro", nombre: "Latinobarómetro", s: [], q: pre[2], base: pre[3]}], [
      `La medición de ${informe} es la cifra redondeada del informe de Latinobarómetro: todavía no hay microdatos, y no tiene margen.`,
      ...(saltos.length ? [`Entre ${ultimo(anios)} y ${informe} hay cambios grandes en poco tiempo: ${lista(saltos.map(p => `${p.t} (${masMenos(p.d)})`))}. Son muestras distintas, y una diferencia así puede venir de la encuesta y no solo de lo que cree la gente. Lo que se compara es el recorrido completo.`] : []),
      ...callan.map(p => `En ${p.t}, en ${ultimo(anios)}, el ${pct(ultimo(p.olas)[3])} no contestó su religión: la cifra de católicos de ese año puede quedar baja.`)]);
  }
  function graficoLibertad() {
    const s = vdem("v2clrelig_osp"), W = graf.clientWidth || 600, chico = W < 520, h = chico ? 260 : 320, m = {l: chico ? 78 : 92, r: 46, t: 14, b: 30};
    const x = d3.scaleLinear([s[0][0], ultimo(s)[0]], [m.l, W - m.r]), y = d3.scaleLinear([0, 4], [h - m.b, m.t]);
    $("mc-graf-tit").textContent = "¿Hay libertad de religión, según los expertos de V-Dem?";
    $("mc-graf-sub").textContent = `Escala de la pregunta, de 0 a 4, ${s[0][0]} a ${ultimo(s)[0]}. La banda es la incertidumbre de la estimación`;
    graf.innerHTML = "";
    const svg = d3.select(graf).append("svg").attr("viewBox", `0 0 ${W} ${h}`).attr("role", "group").attr("aria-label", "Libertad de religión de V-Dem por año, de 0 a 4");
    ESCALA.forEach((n, v) => {
      svg.append("line").attr("class", "sd-reja").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v));
      svg.append("text").attr("class", "sd-eje").attr("x", m.l - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(mayus(n));
    });
    svg.append("g").attr("class", "sd-eje").attr("transform", `translate(0,${h - m.b + 6})`).call(d3.axisBottom(x).ticks(chico ? 4 : 10).tickFormat(d3.format("d")).tickSize(0)).call(g => g.select(".domain").remove());
    const media = vdem("v2clrelig_mean"), nr = vdem("v2clrelig_nr");
    // la cifra del año, junto al punto: con el mouse, tocando o con las flechas del teclado
    lineaVdem(graf, svg, s, x, y, {l: m.l, r: W - m.r, t: m.t, b: h - m.b}, k => {
      const r = s[k], me = media.find(z => z[0] === r[0]), n = nr.find(z => z[0] === r[0]), banda = r[2] != null ? `banda de ${dec(r[2], 2)} a ${dec(r[3], 2)}` : "";
      const exp = me && n ? `${n[1]} ${n[1] === 1 ? "experto" : "expertos"}, con un promedio de ${dec(me[1], 2)}` : "";
      return {html: `<strong>${r[0]}</strong><span><b>${dec(r[1], 2)}</b> de 4: ${esc(enEscala(r[1]))}</span>${banda ? `<span>${mayus(banda)}</span>` : ""}${exp ? `<span>${exp}</span>` : ""}`,
        plano: `${r[0]}: ${dec(r[1], 2)}, ${enEscala(r[1])}${banda ? ` (${banda})` : ""}.${exp ? ` ${exp}.` : ""}`};
    }, mostrar);
    const u = ultimo(s);
    svg.append("circle").attr("cx", x(u[0])).attr("cy", y(u[1])).attr("r", 3.5).attr("class", "sd-punto-vdem");
    svg.append("text").attr("class", "sd-etq").attr("x", x(u[0]) + 6).attr("y", y(u[1]) + 4).text(dec(u[1], 2) + " *");
    // cada escalón que falta para "plenamente" es a lo sumo un experto: si faltan menos que la mitad, la mayoría contestó "plenamente"
    const ex = expertos();
    $("mc-detalle").innerHTML = detalle([], [`${ex.texto}.${ex.falta * 2 < ex.nr ? ' La mayoría de los expertos contesta "plenamente".' : ""} Contestan pocos: un solo cambio de respuesta mueve mucho el valor.`]);
  }

  // ---- el costado: las zonas, o lo que contestaron los expertos
  function costado() {
    if (E.vista === "paises") {
      $("mc-lado-tit").textContent = "Evangélicos y sin religión";
      $("mc-lado-sub").textContent = `Porcentaje de cada país en ${D.paises.informe}, en el mismo orden que el gráfico`;
      $("mc-fuentes").innerHTML = ""; $("mc-fuentes").hidden = true; $("mc-mapa").innerHTML = ""; $("mc-per-caja").hidden = true;
      $("mc-zonas").innerHTML = filasPaises().map(p => `<li><span class="rt-b-n">${p.t}</span><span></span>
        <span class="sd-doble sd-simple" aria-hidden="true"><i class="sube" style="left:0;width:${p.evan}%"></i><i class="baja" style="left:calc(${p.evan}% + 2px);width:${p.sin}%"></i></span>
        <small>${pct(p.evan)} evangélicos, ${pct(p.sin)} sin religión</small></li>`).join("");
      $("mc-nota-lado").textContent = "Celeste: evangélicos. Gris: sin religión, que suma ninguna, ateos y agnósticos. El resto son católicos, otras religiones y los que no contestan.";
      return;
    }
    if (E.vista === "libertad") {
      const m = vdem("v2clrelig_mean"), n = vdem("v2clrelig_nr");
      // los tramos de años con el mismo promedio y la misma cantidad de expertos, los más recientes
      const tramos = [];
      m.forEach(([a, v]) => { const k = (n.find(z => z[0] === a) || [])[1]; const t = ultimo(tramos); if (t && t.v === v && t.k === k) t.hasta = a; else tramos.push({desde: a, hasta: a, v, k}); });
      const ult = tramos.slice(-6).reverse();
      $("mc-lado-tit").textContent = "Qué contestaron los expertos";
      $("mc-lado-sub").textContent = "Promedio de sus respuestas, de 0 a 4, sin el modelo de V-Dem, y cuántos contestaron. Los tramos más recientes";
      $("mc-fuentes").innerHTML = ""; $("mc-fuentes").hidden = true; $("mc-mapa").innerHTML = ""; $("mc-per-caja").hidden = true;
      $("mc-zonas").innerHTML = ult.map(t => `<li><span class="rt-b-n">${t.desde === t.hasta ? t.desde : `${t.desde} a ${t.hasta}`}</span><span class="rt-b-x">${dec(t.v, 2)}</span>
        <span class="sd-doble sd-simple" aria-hidden="true"><i class="sube" style="left:0;width:${t.v / 4 * 100}%"></i></span>
        <small>${t.k != null ? `${t.k} ${t.k === 1 ? "experto" : "expertos"}` : ""}</small></li>`).join("");
      $("mc-nota-lado").textContent = "4 es \"plenamente\". V-Dem no publica la respuesta de cada experto ni sus motivos.";
      return;
    }
    const fs = fuentesZona(E.ind);
    const caja = $("mc-fuentes");
    if (!fs.length) {
      $("mc-lado-tit").textContent = "Por zona";
      $("mc-lado-sub").textContent = "Ninguna de las encuestas que hacen esta pregunta tiene cifras por zona";
      caja.hidden = true; $("mc-per-caja").hidden = true; $("mc-mapa").innerHTML = ""; $("mc-zonas").innerHTML = ""; $("mc-nota-lado").textContent = "";
      return;
    }
    if (!fs.includes(E.fuente)) E.fuente = fs[0];
    caja.hidden = false;
    caja.style.setProperty("--n", fs.length);
    caja.innerHTML = fs.map(f => `<button type="button" data-f="${f}" aria-pressed="${f === E.fuente}">${f}</button>`).join("");
    caja.style.setProperty("--i", fs.indexOf(E.fuente));
    const filas = D.zonas.filter(r => r[0] === E.fuente && r[4] === E.ind), pers = [...new Set(filas.map(r => r[1]))];
    if (!pers.includes(E.periodo)) E.periodo = ultimo(pers);
    $("mc-per-caja").hidden = false;
    $("mc-per").innerHTML = pers.map(p => `<option value="${p}"${p === E.periodo ? " selected" : ""}>${p.replace("-", " a ")}</option>`).join("");
    const l = filas.filter(r => r[1] === E.periodo), pais = l.find(r => r[3] === "Argentina"), zs = zonasDe(l);
    $("mc-lado-tit").textContent = "Por zona";
    $("mc-lado-sub").textContent = `${E.fuente}, ${pais[2].split(" ").length > 1 ? lista(pais[2].split(" ")) : pais[2]}. Cada zona contra el país en sus mismos años`;
    const mp = mapaZonas(formas, zs);
    if (mp) $("mc-mapa").replaceChildren(mp); else $("mc-mapa").innerHTML = "";
    $("mc-zonas").innerHTML = listaZonas(zs);
    $("mc-nota-lado").textContent = notaZonas(pais[5], zs);
  }

  // ---- abajo: las seis regiones de Latinobarómetro y las del CEIL-CONICET, o las cinco respuestas de V-Dem
  function abajo() {
    const card = $("mc-reg").closest("section");
    card.hidden = E.vista === "paises";
    if (card.hidden) { $("mc-reg").innerHTML = ""; return; }
    if (E.vista === "libertad") {
      // la escala de la pregunta (pedido del autor del 29 de noviembre de 2026: la lista de antes estaba "desbalanceada"): una regla de 0 a 4
      // con la Argentina marcada, y debajo las cinco respuestas, cada una con lo que dice el codebook. Las dos que rodean el valor, resaltadas
      const u = ultimo(vdem("v2clrelig_osp")), pos = v => `${10 + v / 4 * 80}%`, cerca = v => Math.abs(v - u[1]) < 1;
      $("mc-reg-tit").textContent = "La escala de la pregunta";
      $("mc-reg-sub").textContent = `Las cinco respuestas que pueden dar los expertos, de 0 a 4, y dónde está la Argentina en ${u[0]}`;
      $("mc-reg").innerHTML = `<div class="mc-escala"><div class="mc-regla" aria-hidden="true"><span class="mc-relleno" style="width:${u[1] / 4 * 80}%"></span>` +
        ESCALA.map((n, v) => `<span class="mc-tic" style="left:${pos(v)}" data-n="${v}"></span>`).join("") +
        // el rótulo, a la izquierda del punto si el valor está cerca del borde derecho: no se sale de la tarjeta en el celular
        `<span class="mc-punto" style="left:${pos(u[1])}"></span><span class="mc-valor${u[1] > 2.8 ? " izq" : ""}" style="left:${pos(u[1])}"><b>${dec(u[1], 2)}</b> Argentina, ${u[0]}</span></div>` +
        `<dl class="mc-pasos">${ESCALA.map((n, v) => `<div${cerca(v) ? ' class="cerca"' : ""}><dt><span class="mc-n">${v}</span>${mayus(n)}</dt><dd>${ESCALA_DICE[v]}</dd></div>`).join("")}</dl></div>` +
        `<p class="sd-nota-lado mc-esc-nota">La pregunta es "¿Hay libertad de religión?": si las personas y los grupos pueden elegir una religión, cambiarla, practicarla en privado o en público y difundirla en paz, sin restricciones de las autoridades. Un modelo estadístico junta las respuestas de los expertos y las lleva a esta escala, con su incertidumbre.</p>`;
      return;
    }
    const lb = D.regiones.filter(r => r[3] === E.ind), con = D.conicet.filter(r => r[2] === E.ind);
    if (!lb.length && !con.length) { card.hidden = true; return; }
    $("mc-reg-tit").textContent = "Por región";
    $("mc-reg-sub").textContent = lb.length ? "Las seis regiones del INDEC en Latinobarómetro, por período. Debajo, la diferencia con el país en los mismos años de cada región" : "";
    let h = lb.length ? tablaRegiones(lb) : "";
    if (con.length) {
      const anios = [...new Set(con.map(r => r[0]))].sort(), v = (t, a) => con.find(r => r[1] === t && r[0] === a);
      const notas = con.filter(r => r[4] && r[1] !== "Argentina").map(r => `${NOMBRE_REG[r[1]] || r[1]} ${r[0]}: ${r[4]}`);
      h += `<h3 class="sd-sub-reg">Las seis regiones del CEIL-CONICET, ${lista(anios.map(String))}</h3><div class="tabla-desliza" tabindex="0" role="region" aria-label="Las regiones del CEIL-CONICET"><table class="sd-tabla-reg"><thead><tr><th scope="col">Región</th>${anios.map(a => `<th scope="col">${a}</th>`).join("")}<th scope="col">Cambio</th></tr></thead><tbody>` +
        CONICET_REG.map(t => { const a = v(t, anios[0]), b = v(t, ultimo(anios)); return `<tr${t === "Argentina" ? ' class="pais"' : ""}><th scope="row">${NOMBRE_REG[t] || t}</th>${anios.map(x => `<td><b>${v(t, x) ? dec(v(t, x)[3], 1).replace(/,0$/, "") + "%" : "—"}</b></td>`).join("")}<td><small>${a && b ? masMenos(b[3] - a[3]) : ""}</small></td></tr>`; }).join("") +
        `</tbody></table></div>${notas.length ? `<p class="sd-nota-lado">Aclaraciones del artículo: ${esc(notas.join(" "))}</p>` : ""}<p class="sd-nota-lado">Localidades de 5.000 habitantes o más, sin margen publicado. Sus regiones no son las del INDEC ni las zonas de Pew.</p>`;
    }
    $("mc-reg").innerHTML = h;
  }

  // ---- textos
  function textos() {
    let f;
    if (E.vista === "encuestas") {
      const ss = seriesDe(E.ind), base = ss[0], l = serie(base, E.ind), u = ultimo(l), p0 = l.find(d => !d.hueco) || l[0];
      // la dirección entre la primera y la última medición de cada serie, solo si la diferencia pasa el margen de las dos (sin margen, el
      // de la que lo tiene). Una serie de un punto, o de dos que la fuente dice que no se comparan, no cuenta
      const cambio = s => {
        const x = serie(s, E.ind).filter(d => !d.hueco);
        if (x.length < 2 || sinLinea(s, E.ind)) return null;
        const d = ultimo(x).v - x[0].v;
        return Math.abs(d) <= Math.hypot(x[0].m || 0, ultimo(x).m || 0) || Math.round(d) === 0 ? 0 : Math.sign(d);
      };
      const dir = cambio(base), otras = ss.slice(1).filter(s => cambio(s) !== null);
      const igual = otras.filter(s => dir && cambio(s) === dir), contra = otras.filter(s => dir && cambio(s) === -dir), dentro = otras.filter(s => cambio(s) === 0);
      f = `En ${base}, el ${pct(u.v)} ${DICE[E.ind]} en ${u.a}, contra el ${pct(p0.v)} en ${p0.a}${dir === 0 ? ": una diferencia menor que el margen" : ""}.` +
        (igual.length ? ` En ${lista(igual)} también ${dir < 0 ? "baja" : "sube"} entre la primera y la última medición, más que el margen.` : "") +
        (contra.length ? ` En ${lista(contra)} va en sentido contrario.` : "") +
        (dentro.length ? ` En ${lista(dentro)} el cambio es menor que el margen.` : "") +
        " Cada encuesta pregunta distinto: se compara cada una consigo misma, con los cambios de pregunta que van en las aclaraciones, debajo del gráfico.";
    } else if (E.vista === "paises") {
      const {anios, informe} = D.paises, p = paises(), ar = p.find(x => x.t === "Argentina"), pr = promedio(), {mas} = extremos(), n = p.length;
      const bajan = p.filter(x => Math.round(x.dif) < 0).length;
      f = `En ${anios[0]}, el ${pct(ar.ini)} se declaraba católico en la Argentina, contra el ${pct(pr.ini)} en el promedio de los ${n} países. En ${informe}, el ${pct(ar.fin)}, contra el ${pct(pr.fin)}. ` +
        `El porcentaje de católicos bajó en ${bajan === n ? `los ${n} países` : `${bajan} de los ${n} países`}. Entre ellos, ${mas.length > 1 ? "las mayores caídas son las" : "la mayor caída es la"} de ${lista(mas.map(x => x.t))}, de ${puntos(mas[0].dif)}. ` +
        "Las cifras dicen cuánto cambió, no por qué.";
    } else {
      const s = ultimo(vdem("v2clrelig_osp")), r = D.restricciones;
      // Pew mide otra cosa, las restricciones: su categoría va una vez si es la misma en los dos índices
      const etqs = [...new Set(r.map(pewEtq).filter(Boolean))];
      f = `En ${s[0]}, la libertad de religión en la Argentina está en ${dec(s[1], 2)} sobre 4 para los expertos de V-Dem: ${enEscala(s[1])}. ${expertos().texto}.` +
        (r.length ? ` Pew mide otra cosa, las restricciones a la religión. En ${r[0][1]} da ${lista(r.map(x => `${dec(x[2], 1)} sobre 10 en ${pewNombre(x).toLowerCase()}` +
          (etqs.length > 1 && pewEtq(x) ? ` ("${pewEtq(x)}")` : "")))}` +
          (etqs.length === 1 ? `, ${r.length > 1 ? "los dos " : ""}en el nivel que Pew llama "${etqs[0]}"` : "") + "." : "");
    }
    $("mc-frase").innerHTML = `<p>${esc(f)}</p>`;
    $("mc-ayuda").textContent = E.vista === "libertad" ? "Pasá el mouse por la línea, o tocala, para ver cada año. Con el teclado: Tab hasta el gráfico y las flechas."
      : E.vista === "paises" ? "Pasá el mouse por un país, o tocalo, para ver sus cifras. Con el teclado, Tab recorre los países."
      : "Pasá el mouse por un punto, o tocalo, para ver su cifra. Con el teclado, Tab recorre los puntos. La raya vertical de cada punto es su margen, el asterisco, una aclaración que está debajo del gráfico, y un punto hueco, una medición en duda.";
    $("mc-notas").innerHTML = notasHtml(D.notas);
  }

  // ---- "Ver tabla": los datos del gráfico de la vista
  function tabla() {
    const t = $("mc-tabla");
    if (E.vista === "paises") {
      const {anios, informe} = D.paises, mg = o => o ? ` (±${dec(o[1], 1)})` : "";
      t.innerHTML = `<caption>Católicos por país, y evangélicos y sin religión en ${informe}</caption><thead><tr><th scope="col">País</th>${anios.map(a => `<th scope="col">Católicos, ${a}</th>`).join("")}<th scope="col">Católicos, ${informe}</th><th scope="col">Cambio desde ${anios[0]}</th><th scope="col">Evangélicos, ${informe}</th><th scope="col">Sin religión, ${informe}</th></tr></thead><tbody>` +
        filasPaises().map(p => `<tr><th scope="row">${p.t}</th><td>${pct(p.ini)}${mg(p.olas && p.olas[0])}</td><td>${pct(p.medio)}${mg(p.olas && p.olas[1])}</td><td>${pct(p.fin)}</td><td>${masMenos(p.dif)}</td><td>${pct(p.evan)}</td><td>${pct(p.sin)}</td></tr>`).join("") + "</tbody>";
      return;
    }
    if (E.vista === "libertad") {
      const me = vdem("v2clrelig_mean"), nr = vdem("v2clrelig_nr");
      t.innerHTML = `<caption>Libertad de religión, V-Dem</caption><thead><tr><th scope="col">Año</th><th scope="col">Valor, de 0 a 4</th><th scope="col">Banda</th><th scope="col">Promedio de los expertos</th><th scope="col">Expertos</th></tr></thead><tbody>` +
        [...vdem("v2clrelig_osp")].reverse().map(r => { const a = me.find(z => z[0] === r[0]), b = nr.find(z => z[0] === r[0]); return `<tr><th scope="row">${r[0]}</th><td>${dec(r[1], 3)}</td><td>${r[2] != null ? `${dec(r[2], 3)} a ${dec(r[3], 3)}` : ""}</td><td>${a ? dec(a[1], 2) : ""}</td><td>${b ? b[1] : ""}</td></tr>`; }).join("") + "</tbody>";
      return;
    }
    const filas = seriesDe(E.ind).flatMap(s => serie(s, E.ind).map(r => ({s, ...r})));
    t.innerHTML = `<caption>${esc(nombreInd())}, por encuesta y año</caption><thead><tr><th scope="col">Encuesta</th><th scope="col">Año</th><th scope="col">Porcentaje</th><th scope="col">Margen</th><th scope="col">Aclaración</th></tr></thead><tbody>` +
      filas.map(r => `<tr><th scope="row">${r.s}</th><td>${r.a}</td><td>${dec(r.v, 1).replace(/,0$/, "")}%</td><td>${r.m ? "±" + dec(r.m, 1) : ""}</td><td>${esc(r.nota || "")}</td></tr>`).join("") + "</tbody>";
  }

  function pintar() {
    controles(); tarjetas();
    mostrar("");
    if (window.d3) { ({encuestas: graficoEncuestas, paises: graficoPaises, libertad: graficoLibertad})[E.vista](); } else { graf.innerHTML = `<p class="sd-sin-panel">Este navegador no puede dibujar el gráfico. "Ver tabla" tiene los mismos datos.</p>`; $("mc-detalle").innerHTML = ""; }
    costado(); abajo(); textos(); tabla(); enlace();
  }
  raiz.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.vista) { E.vista = b.dataset.vista; pintar(); }
    else if (b.dataset.f) { E.fuente = b.dataset.f; E.periodo = ""; costado(); enlace(); raiz.querySelector(`#mc-fuentes [data-f="${E.fuente}"]`)?.focus(); }
    else if (b.id === "mc-ver-tabla") { E.tabla = !E.tabla; $("mc-tabla-caja").hidden = !E.tabla; b.setAttribute("aria-expanded", String(E.tabla)); b.textContent = E.tabla ? "Ocultar tabla" : "Ver tabla"; }
  });
  $("mc-ind").addEventListener("change", ev => { E.ind = ev.target.value; pintar(); });
  $("mc-per").addEventListener("change", ev => { E.periodo = ev.target.value; costado(); });
  let t, anchoAntes = innerWidth;
  addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (D && innerWidth !== anchoAntes) { anchoAntes = innerWidth; pintar(); } }, 200); });
})();
