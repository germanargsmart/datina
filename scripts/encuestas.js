/* Lo común de las herramientas de encuestas (29 de noviembre de 2026, docs/roadmap/DEMOCRACIA_RELIGION.md): Salud democrática (salud.js) y
   Mapa de creencias (creencias.js). Lo copia 03_construir_sitio.py a sitio/encuestas.js y lo piden esas dos páginas, antes de su propio archivo.
   Deja todo en window.DatinaEncuestas: las funciones de ayuda, los colores de cada encuesta, las cuatro zonas de Pew con su mapa (el AMBA
   ampliado al costado), el gráfico de las encuestas, la línea de V-Dem, la lista de zonas y la tabla de las seis regiones del INDEC.
   Reglas de las dos herramientas (decisiones del autor del 28 de noviembre de 2026): cada encuesta en su línea, nunca unida a otra, porque cada
   una pregunta y cuenta distinto. Desde el 29 de noviembre de 2026 (pedido del autor) van todas en un solo gráfico, en lugar de un panel por
   encuesta, con la cifra junto al punto. Un cambio de método no cambia la forma del punto: lleva una aclaración, igual en todas las fuentes.
   Un punto hueco es una medición en duda (Latinobarómetro 2020 en religión), con su aclaración. Una zona por encima del país va en celeste y una
   por debajo en gris (no en el amarillo, que es el color de Pew), y rayada si la diferencia es menor que el margen.
   Los textos no llevan cifras ni años escritos a mano: salen de los datos. */
(() => {
  "use strict";
  const yE = s => (/^h?[ií](?![aeiouáéíóú])/i.test(s) ? "e " : "y ") + s;
  // todos los textos de lo común (desde el 29 de diciembre de 2026, por el inglés): el código de abajo no escribe ninguno
  const ES = {
    idioma: "es-AR",
    puntos: r => `${r} ${r === 1 ? "punto" : "puntos"}`,
    puntosCelda: r => `${r} ${r === 1 ? "punto" : "puntos"}`,
    lista: a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + yE(a[a.length - 1]),
    periodo: p => p.replace("-", " a "),
    encuestas: (n, nombres) => `${n === 1 ? "Una encuesta" : `${n} encuestas`} por año: ${nombres}`,
    punto: (nombre, a, v, m, nota) => `${nombre}, ${a}: ${v}${m ? `, con un margen de ${m}` : ""}.${nota ? " " + nota + "." : ""}`,
    margen: m => m ? `, margen de ${m}` : ", sin margen",
    preguntas: "Qué pregunta cada encuesta",
    traduccion: "",
    aclaraciones: "Aclaraciones",
    flechas: "Valores por año: usá las flechas",
    mapa: zonas => `Mapa de las cuatro zonas: ${zonas}`,
    ampliado: "AMBA, ampliado",
    frente: (dif, dentro, casos) => `${dif} frente al país${dentro ? ", dentro del margen" : ""}. ${casos} casos`,
    notaZonas: (pais, disenio) => `País en esos años: ${pais}. Celeste: por encima del país. Gris: por debajo. Rayado: la diferencia es menor que el margen (${disenio ? "con el diseño de la muestra" : "de una muestra simple, un piso: el real es mayor"}). ` +
      "Norte: Noroeste y Noreste. Sur: Cuyo y Patagonia. AMBA: la CABA y los 24 partidos.",
    regiones: "Las seis regiones por período",
    region: "Región",
    sinDato: "—",
    solo: (anios, pais) => `solo ${anios}, país ${pais}`,
  };
  // el inglés (sitio/en/, docs/roadmap/INGLES.md): los mismos textos, con las mismas claves, en scripts/en/herramientas/encuestas.js. dato() da el
  // texto de un dato en el idioma de la página y RAIZ, el camino hasta datos/. Sin sus textos en inglés, H queda vacío y sale el aviso
  const H = document.documentElement.lang === "en" ? window.DATINA_HERR?.usar("encuestas", ES) : {TX: ES, dato: s => s, RAIZ: ""};
  if (!H) return;
  const {TX, dato} = H;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  // el mismo redondeo que el resto del sitio: mitad hacia arriba
  const dec = (v, n) => (Math.sign(v) * Math.round(Math.abs(v) * 10 ** n + 1e-9) / 10 ** n).toLocaleString(TX.idioma, {minimumFractionDigits: n, maximumFractionDigits: n});
  const pct = v => dec(v, 0) + "%";
  // la cifra de una tabla: con un decimal, sin el ",0"
  const decTabla = v => dec(v, 1).replace(/[.,]0$/, "");
  const puntos = v => TX.puntos(Math.round(Math.abs(v)));
  const signo = v => Math.round(v) > 0 ? "+" : Math.round(v) < 0 ? "−" : "";
  const masMenos = v => signo(v) + puntos(v), masMenosCelda = v => signo(v) + TX.puntosCelda(Math.round(Math.abs(v)));
  const lista = TX.lista;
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

  // ---- el cuadro junto al punto (pedido del autor del 29 de noviembre de 2026: la cifra al apoyar el mouse en el punto, no escrita abajo). El
  // mismo cuadro de Migración interna y Rutas comerciales (.rt-tip), dentro del gráfico y sin pasar sus bordes. Sin html, se esconde.
  // Arriba del punto, o al costado (al costado: en una línea de muchos años, arriba tapaba la línea)
  function cartel(caja, html, x, y, costado = false) {
    let t = caja.querySelector(".sd-tip");
    if (!t) { t = document.createElement("div"); t.className = "rt-tip sd-tip"; t.setAttribute("aria-hidden", "true"); caja.appendChild(t); }
    if (!html) { t.hidden = true; return; }
    t.innerHTML = html; t.hidden = false;
    // x e y son del dibujo: si algo va arriba de él (la referencia del celular), se corre lo mismo
    const sv = caja.querySelector("svg");
    y += sv ? sv.getBoundingClientRect().top - caja.getBoundingClientRect().top : 0;
    const W = caja.clientWidth, w = t.offsetWidth, h = t.offsetHeight;
    if (costado) {
      t.style.left = (x + 18 + w <= W ? x + 18 : Math.max(0, x - w - 18)) + "px";
      t.style.top = Math.max(0, Math.min(caja.clientHeight - h, y - h / 2)) + "px";
      return;
    }
    t.style.left = Math.max(0, Math.min(W - w, x - w / 2)) + "px";
    t.style.top = (y - h - 14 < 0 ? y + 14 : y - h - 14) + "px";
  }
  // la marca de cada encuesta: un círculo, o un rombo para la segunda serie de una misma fuente (Pew y su encuesta de religión, del mismo color)
  const simbolo = (forma, tam = 64) => d3.symbol(forma === "rombo" ? d3.symbolDiamond : d3.symbolCircle, tam)();
  const muestra = (f, forma) => `<i class="sd-muestra${forma === "rombo" ? " rombo" : ""}" style="--c:${COLOR[f]}" aria-hidden="true"></i>`;

  // ---- un solo gráfico, con una línea por encuesta (pedido del autor del 29 de noviembre de 2026: "todo en un solo gráfico", en lugar de un
  // panel por encuesta). Cada línea une solo las mediciones de su encuesta, nunca las de otra. Cada item es {f (el color), nombre, s (la serie),
  // q (la pregunta), base, sinLinea (dos mediciones que la fuente dice que no se comparan: sin la línea que las une), forma, guiones}.
  // Las curvas son monótonas: pasan por cada medición sin pasarse de ella
  function grafico(graf, items, mostrar) {
    const W = graf.clientWidth || 600, chico = W < 520, h = chico ? 280 : 340, m = {l: 40, r: chico ? 16 : 176, t: 16, b: 30};
    const todas = items.flatMap(it => it.s), desde = d3.min(todas, d => d.a), hasta = d3.max(todas, d => d.a);
    const x = d3.scaleLinear([desde, hasta], [m.l, W - m.r]), y = d3.scaleLinear([0, 100], [h - m.b, m.t]);
    // en el celular no entran los nombres al final de cada línea: van arriba del gráfico, cada encuesta con su color y su marca
    graf.innerHTML = chico ? `<p class="sd-ley" aria-hidden="true">${items.map(it => `<span>${muestra(it.f, it.forma)}${esc(dato(it.nombre || it.f))}</span>`).join("")}</p>` : "";
    const svg = d3.select(graf).append("svg").attr("viewBox", `0 0 ${W} ${h}`).attr("role", "group")
      .attr("aria-label", TX.encuestas(items.length, lista(items.map(it => dato(it.nombre || it.f)))));
    [0, 25, 50, 75, 100].forEach(v => {
      svg.append("line").attr("class", "sd-reja").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v));
      svg.append("text").attr("class", "sd-eje").attr("x", m.l - 8).attr("y", y(v) + 4).attr("text-anchor", "end").text(v + "%");
    });
    svg.append("g").attr("class", "sd-eje").attr("transform", `translate(0,${h - m.b + 8})`).call(d3.axisBottom(x).ticks(chico ? 4 : 8).tickFormat(d3.format("d")).tickSize(0)).call(g => g.select(".domain").remove());
    const curva = d3.line().curve(d3.curveMonotoneX).x(d => x(d.a)).y(d => y(d.v));
    const texto = (nombre, d) => TX.punto(dato(nombre), d.a, pct(d.v), d.m ? puntos(d.m) : "", d.nota ? dato(d.nota) : "");
    const html = (p) => `<strong>${muestra(p.it.f, p.it.forma)}${esc(dato(p.nombre))}, ${p.d.a}</strong><span><b>${pct(p.d.v)}</b>${TX.margen(p.d.m ? puntos(p.d.m) : "")}</span>` +
      (p.d.nota ? `<span>${esc(dato(p.d.nota))}</span>` : "");
    const todos = [];
    let activo = null;
    const apagar = () => { if (activo) activo.el.classList.remove("activo"); activo = null; cartel(graf, ""); mostrar(""); };
    const senalar = p => { if (activo) activo.el.classList.remove("activo"); activo = p; p.el.classList.add("activo"); cartel(graf, html(p), p.px, p.py); mostrar(texto(p.nombre, p.d)); };
    items.forEach(it => {
      const c = COLOR[it.f], nombre = it.nombre || it.f, g = svg.append("g").attr("class", "sd-serie").attr("data-serie", nombre);
      // la línea une las mediciones firmes: un punto hueco (una medición en duda) queda suelto, sin torcer la curva
      const firmes = it.s.filter(d => !d.hueco);
      if (firmes.length > 1 && !it.sinLinea) g.append("path").attr("class", "sd-linea" + (it.guiones ? " sd-guiones" : "")).attr("stroke", c).attr("d", curva(firmes));
      g.selectAll(null).data(it.s.filter(d => d.m)).join("line").attr("class", "sd-margen").attr("stroke", c)
        .attr("x1", d => x(d.a)).attr("x2", d => x(d.a)).attr("y1", d => y(Math.min(100, d.v + d.m))).attr("y2", d => y(Math.max(0, d.v - d.m)));
      g.selectAll(null).data(it.s).join("path").attr("class", d => "sd-punto" + (d.hueco ? " sd-hueco" : "")).attr("d", simbolo(it.forma))
        .attr("transform", d => `translate(${x(d.a)},${y(d.v)})`).attr("fill", d => d.hueco ? "var(--bg)" : c).attr("stroke", c)
        .attr("tabindex", 0).attr("role", "img").attr("aria-label", d => texto(nombre, d))
        .each(function (d) { todos.push({el: this, d, it, nombre, px: x(d.a), py: y(d.v)}); })
        .on("focus", function () { senalar(todos.find(p => p.el === this)); }).on("blur", apagar);
      // la aclaración, junto al punto: un asterisco, y el texto debajo del gráfico, con el nombre de la encuesta
      g.selectAll(null).data(it.s.filter(d => d.nota)).join("text").attr("class", "sd-ast").attr("x", d => x(d.a) + 6).attr("y", d => y(d.v) - 8).text("*");
    });
    // el nombre de cada encuesta al final de su línea, con su última cifra, sin pisarse con las otras
    if (!chico) {
      const etq = items.map(it => { const u = ultimo(it.s); return {it, u, y: y(u.v) + 4}; }).sort((p, r) => p.y - r.y);
      for (let i = 1; i < etq.length; i++) etq[i].y = Math.max(etq[i].y, etq[i - 1].y + 17);
      for (let i = etq.length - 1; i >= 0; i--) etq[i].y = Math.min(etq[i].y, i === etq.length - 1 ? h - m.b : etq[i + 1].y - 17);
      const xe = W - m.r + 24;
      etq.forEach(({it, u, y: ye}) => {
        const nombre = it.nombre || it.f;
        svg.append("path").attr("class", "sd-lider").attr("d", `M${x(u.a) + (u.nota ? 14 : 7)},${y(u.v)}L${xe - 6},${ye - 4}`);
        const t = svg.append("text").attr("class", "sd-etq-serie").attr("x", xe).attr("y", ye);
        t.append("tspan").attr("class", "sd-etq-cifra").text(pct(u.v) + " ");
        t.append("tspan").text(dato(nombre));
      });
    }
    // con el mouse o tocando: la medición más cercana, si está a menos de 40 píxeles. Con el teclado, Tab pasa por los puntos
    svg.on("pointermove pointerdown", ev => {
      const [px, py] = d3.pointer(ev), p = d3.least(todos, q => Math.hypot(q.px - px, q.py - py));
      if (p && Math.hypot(p.px - px, p.py - py) < 40) senalar(p); else if (ev.type === "pointerdown" || activo) apagar();
    }).on("pointerleave", () => { if (activo && document.activeElement !== activo.el) apagar(); });
    return {desde, hasta};
  }
  // ---- debajo del gráfico, a todo el ancho: qué pregunta cada encuesta y sobre qué base, y las aclaraciones de cada medición
  function detalle(items, extra = []) {
    const notas = items.flatMap(it => it.s.filter(d => d.nota).map(d => ({it, d}))).sort((p, r) => p.d.a - r.d.a);
    const filas = items.map(it => `<div><dt>${muestra(it.f, it.forma)}${esc(dato(it.nombre || it.f))}</dt><dd>${esc(dato(it.q))}</dd><dd class="sd-base">${esc(dato(it.base))}</dd></div>`).join("");
    const acl = [...notas.map(({it, d}) => `<li><span class="sd-ast-m" aria-hidden="true">*</span><span><b>${esc(dato(it.nombre || it.f))}, ${d.a}.</b> ${esc(dato(d.nota))}.</span></li>`),
      ...extra.map(t => `<li><span class="sd-ast-m" aria-hidden="true">*</span><span>${esc(t)}</span></li>`)].join("");
    return (filas ? `<div class="sd-det-bloque"><h3 class="sd-det-tit">${TX.preguntas}</h3><dl class="sd-preguntas">${filas}</dl>${TX.traduccion ? `<p class="sd-nota-lado">${TX.traduccion}</p>` : ""}</div>` : "") +
      (acl ? `<div class="sd-det-bloque"><h3 class="sd-det-tit">${TX.aclaraciones}</h3><ul class="sd-aclaraciones">${acl}</ul></div>` : "");
  }
  // ---- una línea de V-Dem con su banda, las dos suaves, y la cifra del año junto al punto: s es [[año, valor, bajo, alto]] y texto(i) da
  // {html, plano} del año i. La capa de encima recibe el foco: las flechas pasan de año en año
  function lineaVdem(graf, svg, s, x, y, zona, texto, mostrar) {
    svg.append("path").attr("class", "sd-banda").attr("d", d3.area().curve(d3.curveMonotoneX).x(d => x(d[0])).y0(d => y(d[2] ?? d[1])).y1(d => y(d[3] ?? d[1]))(s));
    svg.append("path").attr("class", "sd-linea sd-linea-vdem").attr("d", d3.line().curve(d3.curveMonotoneX).x(d => x(d[0])).y(d => y(d[1]))(s));
    const guia = svg.append("line").attr("class", "sd-guia-v").attr("y1", zona.t).attr("y2", zona.b).attr("visibility", "hidden");
    const marca = svg.append("circle").attr("class", "sd-marca").attr("r", 5).attr("visibility", "hidden");
    const capa = svg.append("rect").attr("class", "sd-capa").attr("x", zona.l).attr("y", zona.t).attr("width", zona.r - zona.l).attr("height", zona.b - zona.t)
      .attr("fill", "transparent").attr("tabindex", 0).attr("aria-label", TX.flechas);
    let i = s.length - 1;
    const decir = () => {
      const r = s[i], t = texto(i);
      guia.attr("x1", x(r[0])).attr("x2", x(r[0])).attr("visibility", "visible");
      marca.attr("cx", x(r[0])).attr("cy", y(r[1])).attr("visibility", "visible");
      cartel(graf, t.html, x(r[0]), y(r[1]), true); mostrar(t.plano);
    };
    const apagar = () => { guia.attr("visibility", "hidden"); marca.attr("visibility", "hidden"); cartel(graf, ""); mostrar(""); };
    capa.on("pointermove pointerdown", ev => { const px = d3.pointer(ev)[0]; i = d3.leastIndex(s, r => Math.abs(x(r[0]) - px)); decir(); })
      .on("pointerleave", () => { if (document.activeElement !== capa.node()) apagar(); }).on("blur", apagar).on("focus", decir)
      .on("keydown", ev => {
        const paso = {ArrowLeft: -1, ArrowRight: 1}[ev.key], fin = {Home: 0, End: s.length - 1}[ev.key];
        if (paso == null && fin == null) return;
        ev.preventDefault(); i = fin ?? Math.max(0, Math.min(s.length - 1, i + paso)); decir();
      });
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
      .attr("aria-label", TX.mapa(zs.map(r => `${dato(r.t)} ${pct(r.p)}`).join(", ")));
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
    svg.append("text").attr("class", "sd-etq").attr("x", ins.x + ins.w).attr("y", ins.y - 6).attr("text-anchor", "end").text(TX.ampliado);
    zs.filter(r => r.t !== "AMBA").forEach(r => { const [x, y] = path.centroid(formas[r.t]); svg.append("text").attr("class", "sd-mapa-etq").attr("x", x).attr("y", y).attr("text-anchor", "middle").text(dato(r.t)); });
    return svg.node();
  }
  function listaZonas(zs) {
    const max = Math.max(...zs.map(r => Math.abs(r.dif) + r.m), 1);
    return zs.map(r => `<li><span class="rt-b-n">${dato(r.t)}</span><span class="rt-b-x">${pct(r.p)}</span>
      <span class="sd-doble" aria-hidden="true"><i class="${clase(r)}" style="${r.dif < 0 ? "right" : "left"}:50%;width:${Math.abs(r.dif) / max * 50}%"></i><b style="left:${50 - r.m / max * 50}%;width:${r.m / max * 100}%"></b></span>
      <small>${TX.frente(masMenos(r.dif), dentro(r), r.n.toLocaleString(TX.idioma))}</small></li>`).join("");
  }
  const notaZonas = (paisP, zs) => TX.notaZonas(pct(paisP), zs.length > 0 && zs[0].calc === "diseño");

  // ---- las seis regiones del INDEC de Latinobarómetro por período. l: filas (periodo, anios, territorio, indicador, porcentaje, margen, país)
  function tablaRegiones(l) {
    const pers = [...new Set(l.map(r => r[0]))];
    const celda = r => {
      if (!r) return `<td>${TX.sinDato}</td>`;
      const [per, anios, , , p, mg, pa] = r, dif = p - pa, adentro = Math.abs(dif) <= mg, todas = l.find(x => x[2] === "Argentina" && x[0] === per)[1].split(" "), suyas = anios.split(" ");
      return `<td class="${adentro ? "dentro" : dif > 0 ? "sube" : "baja"}"><b>${pct(p)}</b><small>${masMenosCelda(dif)}</small>${suyas.length < todas.length ? `<em>${TX.solo(lista(suyas), pct(pa))}</em>` : ""}</td>`;
    };
    return `<div class="tabla-desliza" tabindex="0" role="region" aria-label="${TX.regiones}"><table class="sd-tabla-reg"><thead><tr><th scope="col">${TX.region}</th>${pers.map(p => `<th scope="col">${p.replace("-", "–")}</th>`).join("")}</tr></thead><tbody>` +
      `<tr class="pais"><th scope="row">${dato("Argentina")}</th>${pers.map(p => `<td><b>${pct(l.find(x => x[2] === "Argentina" && x[0] === p)[4])}</b></td>`).join("")}</tr>` +
      REGIONES.map(t => `<tr><th scope="row">${dato(t)}</th>${pers.map(p => celda(l.find(x => x[2] === t && x[0] === p))).join("")}</tr>`).join("") + "</tbody></table></div>";
  }
  // (las citas van como se publicaron, también en inglés)
  const notasHtml = notas => notas.map(n => `<div class="sd-nota"><h3>${esc(dato(n.titulo))}</h3><p>${esc(dato(n.texto))}</p><p class="sd-citas">${n.citas.map(([c, u]) => `<a href="${esc(u)}" rel="noopener">${esc(c)}</a>`).join("<br>")}</p></div>`).join("");

  window.DatinaEncuestas = {esc, dec, decTabla, pct, puntos, masMenos, masMenosCelda, lista, periodo: TX.periodo, sinDato: TX.sinDato, ultimo, mayus, COLOR, ZONAS, REGIONES, bajar, formasDe, kpi, cartel, grafico, detalle, lineaVdem,
    dentro, clase, zonasDe, mapaZonas, listaZonas, notaZonas, tablaRegiones, notasHtml};
})();
