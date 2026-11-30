/* Lo común de las herramientas de encuestas (29 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md): Salud democrática (salud.js) y
   Mapa de creencias (creencias.js). Lo copia 03_construir_sitio.py a sitio/encuestas.js y lo piden esas dos páginas, antes de su propio archivo.
   Deja todo en window.DatinaEncuestas: las funciones de ayuda, los colores de cada encuesta, las cuatro zonas de Pew con su mapa (el AMBA
   ampliado al costado), los paneles de una encuesta por vez, la lista de zonas y la tabla de las seis regiones del INDEC.
   Reglas de las dos herramientas (decisiones del autor del 28 de noviembre de 2026): cada encuesta en su panel, nunca unida a otra en una línea,
   porque cada una pregunta y cuenta distinto. Un cambio de método no cambia la forma del punto: lleva una aclaración, igual en todas las fuentes.
   Un punto hueco es una medición en duda (Latinobarómetro 2020 en religión), con su aclaración. Una zona por encima del país va en celeste y una
   por debajo en gris (no en el amarillo, que es el color de Pew), y rayada si la diferencia es menor que el margen.
   Los textos no llevan cifras ni años escritos a mano: salen de los datos. */
(() => {
  "use strict";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  // el mismo redondeo que el resto del sitio: mitad hacia arriba
  const dec = (v, n) => (Math.sign(v) * Math.round(Math.abs(v) * 10 ** n + 1e-9) / 10 ** n).toLocaleString("es-AR", {minimumFractionDigits: n, maximumFractionDigits: n});
  const pct = v => dec(v, 0) + "%";
  const puntos = v => { const r = Math.round(Math.abs(v)); return `${r} ${r === 1 ? "punto" : "puntos"}`; };
  const masMenos = v => (Math.round(v) > 0 ? "+" : Math.round(v) < 0 ? "−" : "") + puntos(v);
  const yE = s => (/^h?[ií](?![aeiouáéíóú])/i.test(s) ? "e " : "y ") + s;
  const lista = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + yE(a[a.length - 1]);
  const ultimo = l => l[l.length - 1];
  const mayus = s => s[0].toUpperCase() + s.slice(1);
  const COLOR = {"Latinobarómetro": "var(--sd-lb)", "LAPOP": "var(--sd-lapop)", "Pew": "var(--sd-pew)", "V-Dem": "var(--sd-vdem)", "CONICET": "var(--sd-conicet)"};
  const ZONAS = ["AMBA", "Centro", "Norte", "Sur"];
  const REGIONES = ["Gran Buenos Aires", "Pampeana", "Noroeste", "Noreste", "Cuyo", "Patagonia"];
  // las zonas de Pew en el mapa: el AMBA es la CABA y los 24 partidos del conurbano (los códigos del INDEC de sus departamentos)
  const AMBA = new Set(["06028", "06035", "06091", "06260", "06270", "06274", "06371", "06408", "06410", "06412", "06427", "06434", "06490", "06515",
    "06539", "06560", "06568", "06658", "06749", "06756", "06760", "06805", "06840", "06861"]);
  const ZONA_PROV = {"06": "Centro", "14": "Centro", "30": "Centro", "42": "Centro", "82": "Centro", "10": "Norte", "38": "Norte", "46": "Norte", "66": "Norte",
    "86": "Norte", "90": "Norte", "18": "Norte", "22": "Norte", "34": "Norte", "54": "Norte", "50": "Sur", "70": "Sur", "74": "Sur", "26": "Sur", "58": "Sur",
    "62": "Sur", "78": "Sur", "94": "Sur"};
  const zonaDe = p => p.prov === "02" || AMBA.has(p.id) ? "AMBA" : ZONA_PROV[p.prov];

  const bajar = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
  // las cuatro zonas, unidas desde los departamentos. Sin el mapa o sin topojson quedan las cifras de cada zona en la lista
  const formasDe = t => t && window.topojson ? Object.fromEntries(ZONAS.map(z => [z, topojson.merge(t, t.objects.departamentos.geometries.filter(x => zonaDe(x.properties) === z))])) : null;
  const kpi = (t, cifra, sub) => `<div class="rt-kpi"><p class="rt-k-tit">${t}</p><p class="rt-k-cifra${/^\d|^−|^\+/.test(cifra) ? "" : " rt-k-txt"}">${cifra}</p><p class="rt-k-sub">${sub}</p></div>`;

  // ---- los puntos de una encuesta: el margen en cada uno, el asterisco de la aclaración y la cifra del último
  // sinLinea: dos mediciones que la fuente dice que no se comparan van sin la línea que las une
  function marcas(g, s, x, y, f, mostrar, nombre = f, sinLinea = false) {
    const c = COLOR[f];
    if (s.length > 1 && !sinLinea) g.append("path").attr("class", "sd-linea").attr("stroke", c).attr("d", d3.line().x(d => x(d.a)).y(d => y(d.v))(s));
    g.selectAll(null).data(s.filter(d => d.m)).join("line").attr("class", "sd-margen").attr("stroke", c)
      .attr("x1", d => x(d.a)).attr("x2", d => x(d.a)).attr("y1", d => y(Math.min(100, d.v + d.m))).attr("y2", d => y(Math.max(0, d.v - d.m)));
    const texto = d => `${nombre}, ${d.a}: ${pct(d.v)}${d.m ? `, con un margen de ${puntos(d.m)}` : ""}.${d.nota ? " " + d.nota + "." : ""}`;
    const p = g.selectAll(null).data(s).join("circle").attr("class", d => "sd-punto" + (d.hueco ? " sd-hueco" : "")).attr("cx", d => x(d.a)).attr("cy", d => y(d.v)).attr("r", 4)
      .attr("fill", d => d.hueco ? "var(--bg)" : c).attr("stroke", c).attr("tabindex", 0).attr("role", "img").attr("aria-label", texto);
    p.on("mouseenter focus click", (ev, d) => mostrar(texto(d))).on("mouseleave blur", () => mostrar(""));
    // la aclaración, junto al punto: un asterisco, y la nota debajo del panel
    g.selectAll(null).data(s.filter(d => d.nota)).join("text").attr("class", "sd-ast").attr("x", d => x(d.a) + 5).attr("y", d => y(d.v) - 7).text("*");
    const u = ultimo(s);
    g.append("text").attr("class", "sd-etq").attr("x", x(u.a) + 8).attr("y", y(u.v) + 4).text(pct(u.v));
  }
  // ---- un panel por encuesta, con el mismo eje de años: cada item es {f (el color), nombre, s (la serie), q (la pregunta), base, sinLinea}
  function paneles(graf, items, mostrar) {
    const W = graf.clientWidth || 600, chico = W < 520, h = 190, m = {l: 36, r: 42, t: 58, b: 8};
    const todas = items.flatMap(it => it.s), desde = d3.min(todas, d => d.a), hasta = d3.max(todas, d => d.a);
    const x = d3.scaleLinear([desde, hasta], [m.l, W - m.r]), y = d3.scaleLinear([0, 100], [h - m.b, m.t]);
    graf.innerHTML = "";
    items.forEach((it, i) => {
      const {f, s, q, base} = it, nombre = it.nombre || f, ult = i === items.length - 1;
      const caja = d3.select(graf).append("div").attr("class", "sd-panel");
      const svg = caja.append("svg").attr("viewBox", `0 0 ${W} ${h + (ult ? 22 : 0)}`).attr("role", "group").attr("aria-label", `${nombre}: ${q}, ${base}`);
      svg.append("circle").attr("cx", m.l + 4).attr("cy", 10).attr("r", 5).attr("fill", COLOR[f]);
      svg.append("text").attr("class", "sd-panel-tit").attr("x", m.l + 14).attr("y", 14).text(nombre);
      // la pregunta en una línea (cortada en el celular: entera en el cuadro del panel y en "Ver tabla") y la base debajo
      const corta = chico ? 56 : 120, qt = svg.append("text").attr("class", "sd-panel-q").attr("x", m.l).attr("y", 30);
      qt.text(q.length > corta ? q.slice(0, corta - 2).replace(/\s\S*$/, "") + "…" : q).append("title").text(q);
      svg.append("text").attr("class", "sd-panel-q").attr("x", m.l).attr("y", 45).text(base);
      [0, 50, 100].forEach(v => {
        svg.append("line").attr("class", "sd-reja").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v));
        svg.append("text").attr("class", "sd-eje").attr("x", m.l - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(v + "%");
      });
      marcas(svg.append("g"), s, x, y, f, mostrar, nombre, it.sinLinea);
      if (ult) svg.append("g").attr("class", "sd-eje").attr("transform", `translate(0,${h + 4})`).call(d3.axisBottom(x).ticks(chico ? 4 : 8).tickFormat(d3.format("d")).tickSize(0)).call(g => g.select(".domain").remove());
      const notas = s.filter(d => d.nota);
      if (notas.length) caja.append("p").attr("class", "sd-notas-panel").text(notas.map(d => `* ${d.a}: ${d.nota}.`).join(" "));
    });
    return {desde, hasta};
  }

  // ---- las zonas: cada una contra el país en sus mismos años. zs: [{t, p, m, calc, n, pa, anios, dif}]
  const dentro = r => Math.abs(r.dif) <= r.m;
  const clase = r => dentro(r) ? "dentro" : r.dif > 0 ? "sube" : "baja";
  // las filas de una tabla por zona (fuente, periodo, anios, territorio, indicador, porcentaje, margen, cálculo, casos, país): las del período
  const zonasDe = l => ZONAS.map(z => l.find(r => r[3] === z)).filter(Boolean).map(([, , anios, t, , p, mg, calc, n, pa]) => ({t, p, m: mg, calc, n, pa, anios, dif: p - pa}));
  // el mapa, con el AMBA ampliado al costado: en el mapa del país casi no se ve
  function mapaZonas(formas, zs) {
    if (!formas || !window.d3) return null;
    const W = 320, H = 330, svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", `Mapa de las cuatro zonas: ${zs.map(r => `${r.t} ${pct(r.p)}`).join(", ")}`);
    svg.append("defs").html('<pattern id="sd-rayado" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="sd-rayado-fondo"/><line x1="0" y1="0" x2="0" y2="6" class="sd-rayado-linea"/></pattern>');
    const proj = d3.geoMercator().fitExtent([[4, 4], [W * .62, H - 4]], {type: "FeatureCollection", features: ZONAS.map(z => ({type: "Feature", geometry: formas[z]}))});
    const path = d3.geoPath(proj);
    // el rayado, en el mismo dibujo: no depende de que la hoja de estilos encuentre el patrón
    const relleno = r => clase(r) === "dentro" ? "url(#sd-rayado)" : null;
    zs.forEach(r => svg.append("path").attr("d", path(formas[r.t])).attr("class", "sd-zona " + clase(r)).attr("fill", relleno(r)));
    const c = path.centroid(formas.AMBA), ins = {x: W * .7, y: H * .42, w: W * .28, h: W * .28};
    const p2 = d3.geoMercator().fitExtent([[ins.x + 4, ins.y + 4], [ins.x + ins.w - 4, ins.y + ins.h - 4]], formas.AMBA);
    const amba = zs.find(z => z.t === "AMBA");
    svg.append("line").attr("class", "sd-guia").attr("x1", c[0]).attr("y1", c[1]).attr("x2", ins.x).attr("y2", ins.y + ins.h / 2);
    svg.append("rect").attr("class", "sd-inserto").attr("x", ins.x).attr("y", ins.y).attr("width", ins.w).attr("height", ins.h).attr("rx", 4);
    if (amba) svg.append("path").attr("d", d3.geoPath(p2)(formas.AMBA)).attr("class", "sd-zona " + clase(amba)).attr("fill", relleno(amba));
    svg.append("text").attr("class", "sd-etq").attr("x", ins.x + ins.w).attr("y", ins.y - 6).attr("text-anchor", "end").text("AMBA, ampliado");
    zs.filter(r => r.t !== "AMBA").forEach(r => { const [x, y] = path.centroid(formas[r.t]); svg.append("text").attr("class", "sd-mapa-etq").attr("x", x).attr("y", y).attr("text-anchor", "middle").text(r.t); });
    return svg.node();
  }
  function listaZonas(zs) {
    const max = Math.max(...zs.map(r => Math.abs(r.dif) + r.m), 1);
    return zs.map(r => `<li><span class="rt-b-n">${r.t}</span><span class="rt-b-x">${pct(r.p)}</span>
      <span class="sd-doble" aria-hidden="true"><i class="${clase(r)}" style="${r.dif < 0 ? "right" : "left"}:50%;width:${Math.abs(r.dif) / max * 50}%"></i><b style="left:${50 - r.m / max * 50}%;width:${r.m / max * 100}%"></b></span>
      <small>${masMenos(r.dif)} frente al país${dentro(r) ? ", dentro del margen" : ""}. ${r.n.toLocaleString("es-AR")} casos</small></li>`).join("");
  }
  const notaZonas = (paisP, zs) => {
    const disenio = zs.length && zs[0].calc === "diseño";
    return `País en esos años: ${pct(paisP)}. Celeste: por encima del país. Gris: por debajo. Rayado: la diferencia es menor que el margen (${disenio ? "con el diseño de la muestra" : "de una muestra simple, un piso: el real es mayor"}). ` +
      "Norte: Noroeste y Noreste. Sur: Cuyo y Patagonia. AMBA: la CABA y los 24 partidos.";
  };

  // ---- las seis regiones del INDEC de Latinobarómetro por período. l: filas (periodo, anios, territorio, indicador, porcentaje, margen, país)
  function tablaRegiones(l) {
    const pers = [...new Set(l.map(r => r[0]))];
    const celda = r => {
      if (!r) return "<td>—</td>";
      const [per, anios, , , p, mg, pa] = r, dif = p - pa, adentro = Math.abs(dif) <= mg, todas = l.find(x => x[2] === "Argentina" && x[0] === per)[1].split(" "), suyas = anios.split(" ");
      return `<td class="${adentro ? "dentro" : dif > 0 ? "sube" : "baja"}"><b>${pct(p)}</b><small>${masMenos(dif)}</small>${suyas.length < todas.length ? `<em>solo ${lista(suyas)}, país ${pct(pa)}</em>` : ""}</td>`;
    };
    return `<div class="tabla-desliza" tabindex="0" role="region" aria-label="Las seis regiones por período"><table class="sd-tabla-reg"><thead><tr><th scope="col">Región</th>${pers.map(p => `<th scope="col">${p.replace("-", "–")}</th>`).join("")}</tr></thead><tbody>` +
      `<tr class="pais"><th scope="row">Argentina</th>${pers.map(p => `<td><b>${pct(l.find(x => x[2] === "Argentina" && x[0] === p)[4])}</b></td>`).join("")}</tr>` +
      REGIONES.map(t => `<tr><th scope="row">${t}</th>${pers.map(p => celda(l.find(x => x[2] === t && x[0] === p))).join("")}</tr>`).join("") + "</tbody></table></div>";
  }
  const notasHtml = notas => notas.map(n => `<div class="sd-nota"><h3>${esc(n.titulo)}</h3><p>${esc(n.texto)}</p><p class="sd-citas">${n.citas.map(([c, u]) => `<a href="${esc(u)}" rel="noopener">${esc(c)}</a>`).join("<br>")}</p></div>`).join("");

  window.DatinaEncuestas = {esc, dec, pct, puntos, masMenos, yE, lista, ultimo, mayus, COLOR, ZONAS, REGIONES, bajar, formasDe, kpi, marcas, paneles,
    dentro, clase, zonasDe, mapaZonas, listaZonas, notaZonas, tablaRegiones, notasHtml};
})();
