// Parte de datina.js que usa solo poblacion.html (Población): los textos y los gráficos de sus fichas. Plan técnico, fase 5 (25 de noviembre
// de 2026): 03_construir_sitio.py la publica en sitio/partes/poblacion.js, achicada como datina.js, y solo esa página la pide, antes de datina.js.
// Acá solo se anota: datina.js la corre con parte("poblacion") antes de cambiarVista, después de todos los gráficos del núcleo, así que tiene a
// mano todo lo que datina.js definió antes. Lleva, en el orden en que estaban, las entradas de esta página que estaban en los objetos grandes
// de datina.js (DIB, MED, TABLA_PROPIA, las notas de TX que no lee la lupa y, si hay, las de LEAD que no usa ningún texto del núcleo),
// dentro de un Object.assign, o de textosParte para los textos (los suma a TX y los escribe en su lugar), y los nombres que solo usan
// ellas. Quedan en datina.js los textos que la lupa lee de TX en todas las páginas (los que nombra el índice del sitio, con los de LEAD
// que usan) y lo que leen otras páginas. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["poblacion"] = () => {
textosParte({
  "adonse-nota": `Cada punto es una provincia. En el eje vertical, el porcentaje de los nacimientos de ${R.ado_nse.anio} cuya madre tenía menos de 20 años (DEIS, estadísticas vitales). En el horizontal, el indicador elegido del Censo 2022. La línea punteada es solo una guía de la tendencia. ` +
    `La correlación es la de rangos de Spearman, que va de menos 1 a 1: cerca de 0 no hay relación, cerca de 1 o de menos 1 la relación es fuerte. Con 24 jurisdicciones, valores menores a 0,4 pueden deberse al azar. Una correlación no prueba que una cosa cause la otra: muestra que van juntas.`,
  "chicos-escuela-nota": `Proyecciones de población del INDEC por provincia, sexo y edad, base Censo 2022: estiman cuántas personas va a haber cada año según los nacimientos, las muertes y las migraciones esperadas. ` +
    `Vienen en grupos de cinco años de edad. El de 5 a 14 años reúne la sala de 5, la primaria y los primeros años de la secundaria. La escolaridad obligatoria va de los 4 años al final de la secundaria, pero las proyecciones no separan esas edades. ` +
    `No es un conteo de alumnos: cuenta a todos los chicos de esas edades, vayan o no a la escuela. ` +
    `En el país, los chicos de 5 a 14 años son el ${pct(ESC.pct_hoy)} de la población en ${ESC.anio} y van a ser el ${pct(ESC.pct_fin)} en ${ESC.anio_fin}.` +
    (ESC.pico_anio > 2022 && ESC.pico_anio < ESC.anio_fin ? ` La cantidad más alta de las proyecciones es la de ${ESC.pico_anio}, ${n1(ESC.pico / 1e6)} millones.` : ""),
  // cuándo hay más personas mayores que chicos (3 de noviembre de 2026): el año de cada provincia sale del resumen, sin extrapolar
  "envejecimiento-mch": `En ${EV.anio} hay en el país ${n0(EV.mch_hoy)} personas de 65 años o más por cada 100 chicos de menos de 15 años. ` +
    (EV.cruce_pais == null ? `Según las proyecciones del INDEC, en ${EV.anio_fin} todavía va a haber más chicos que mayores: ${n0(EV.mch_fin)} por cada 100. `
      : EV.cruce_pais <= EV.anio ? `Hay más mayores que chicos desde ${EV.cruce_pais}, y en ${EV.anio_fin} van a ser ${n0(EV.mch_fin)} por cada 100. `
      : `Según las proyecciones del INDEC, en ${EV.cruce_pais} va a haber por primera vez más mayores que chicos, y en ${EV.anio_fin}, ${n0(EV.mch_fin)} por cada 100. `) +
    (EV.ya.length ? `En ${lista(EV.ya.map(([t]) => t))} ya hay más mayores que chicos. ` : "") +
    (EV.cruzan.length > 1 ? `Otras ${EV.cruzan.length} jurisdicciones pasan a tenerlos hasta ${EV.anio_fin}: la primera es ${EV.cruzan[0][0]} (${EV.cruzan[0][1]}) y la última, ${EV.cruzan.at(-1)[0]} (${EV.cruzan.at(-1)[1]}). `
      : EV.cruzan.length ? `${EV.cruzan[0][0]} pasa a tenerlos en ${EV.cruzan[0][1]}. ` : "") +
    (EV.no_cruzan.length ? `${lista(EV.no_cruzan)} ${EV.no_cruzan.length > 1 ? "siguen" : "sigue"} con más chicos que mayores en ${EV.anio_fin}.` : `En ${EV.anio_fin} las 24 jurisdicciones tienen más mayores que chicos.`),
  "envejecimiento-mch-nota": `Personas de 65 años o más por cada 100 menores de 15 años, de las proyecciones de población del INDEC por provincia, sexo y edad, base Censo 2022. ` +
    `Por encima de 100 hay más personas mayores que chicos. El año de cada provincia es el primero de las proyecciones (${EV.cruce_desde} a ${EV.anio_fin}) con 100 o más: ` +
    `${EV.cruce_desde} quiere decir que ya pasaba ese año o antes. Después de ${EV.anio_fin} no hay proyecciones y el sitio no las estira. ` +
    `El círculo claro marca ${EV.anio} y el lleno, ${EV.anio_fin}. La línea punteada marca 100, tantos mayores como chicos.`,
  "poblacion-proy-nota": `Proyecciones de población del INDEC por provincia, base Censo 2022. Estiman cuántas personas va a haber cada año según los nacimientos, las muertes y las migraciones esperadas, y se revisan con cada censo: no son un conteo. ` +
    `La variación compara la población proyectada de ${PPY.anio} con la de ${PPY.anio_fin}.` +
    (PPY.max_antes.length ? ` Según las mismas proyecciones, ${lista(PPY.max_antes.map(([t, a]) => `${t} ${a < PPY.anio ? "tuvo" : "tiene"} su población más alta en ${a}`))}.` : ""),
  envejecimiento: `En ${EV.anio} hay ${n1(EV.hoy)} personas de 65 años o más por cada 100 de entre 15 y 64 años: unas ${n1(EV.trab_hoy)} personas en edad de trabajar por cada persona mayor. ` +
    `Según las proyecciones del INDEC, en ${EV.anio_fin} serán ${n1(EV.fin)}, unas ${n1(EV.trab_fin)} por cada una. Por provincia, en ${EV.anio} la relación más alta es la de ${EV.max} (${n1(EV.max_v)}) y la más baja, la de ${EV.min} (${n1(EV.min_v)}). ` +
    `En ${EV.anio_fin} la más alta va a ser la de ${EV.max_fin} (${n1(EV.max_fin_v)}) y la más baja, la de ${EV.min_fin} (${n1(EV.min_fin_v)}): es el valor que el gráfico muestra al lado de cada provincia.`,
  "piramide-nota": `Cada barra es el porcentaje de la población total de la jurisdicción que tiene esa edad y ese sexo, en grupos de cinco años (el último reúne a las personas de 90 años o más). Las barras llenas son ${PI.anio} y el contorno, ${PI.anio_fin}. Al elegir una provincia, la pirámide pasa a mostrarla. La edad mediana se estima dentro de los grupos de cinco años.`,
  jubilaciones: `En ${JU.mes ? MESES[JU.mes - 1] + " de " : ""}${JU.anio} había ${n2(JU.ratio)} aportantes por cada jubilación o pensión de los regímenes que administra ANSES: ${n0(JU.aportantes)} personas aportando y ${n0(JU.beneficios)} beneficios. El valor más alto de la serie fue ${n2(JU.max)} en ${JU.max_anio} y el más bajo, ${n2(JU.min)} en ${JU.min_anio}. ` +
    `En la población, según las proyecciones del INDEC, las personas de 15 a 64 años por cada persona de 65 o más pasan de ${n1(EV.trab_hoy)} en ${EV.anio} a ${n1(EV.trab_fin)} en ${EV.anio_fin}.`,
  "haberes-nota": `Promedio de cada año de los haberes que paga ANSES y del salario de los asalariados registrados sujeto a aportes, sin aguinaldo. El haber mínimo es el que fija la ` +
    `Ley 24.241. "Con refuerzos" suma los montos adicionales que se pagaron varios meses seguidos: el subsidio de agosto de 2002 a junio de 2003 y los refuerzos desde septiembre ` +
    `de 2022. Desde 2020 se cuentan solo los beneficios no suspendidos. La vista "Sin inflación" descuenta la inflación con el IPC del INDEC: pasa los montos a pesos de ${MESES[+HB.mes_real.slice(5) - 1]} de ${HB.mes_real.slice(0, 4)} desde ${HB.ini_real}, ` +
    `el primer año completo del índice nacional. ${HB.meses < 12 ? `${HB.anio} es el promedio de enero a ${MESES[HB.meses - 1]}. ` : ""}No incluye las cajas provinciales ni los regímenes ` +
    `que no administra ANSES. Comparar con el salario no dice si alcanza para vivir: para eso están las canastas de Precios y actividad.`,
  "jubilaciones-nota": `Promedio anual de aportantes y de beneficios. El último año es el último mes disponible. Los aportantes incluyen asalariados, autónomos, monotributistas y trabajadoras de casas particulares, también jubilados que siguen aportando. Desde abril de 2019 se cuentan solo los beneficios no suspendidos y hasta 2008 la serie incluye el sistema de capitalización. ` +
    `La cantidad de aportantes depende del empleo registrado, no solo de la edad de la población. No se compara entre provincias porque varias mantienen su propia caja previsional para empleados públicos, fuera de ANSES.`,
  "envejecimiento-nota": `Relación de dependencia de la vejez: personas de 65 años o más sobre personas de 15 a 64, por 100. No todas las personas de 15 a 64 trabajan ni todas las mayores están jubiladas, pero es la medida habitual para anticipar la presión sobre el sistema previsional y la demanda de cuidados. ` +
    `Las personas mayores pasan de ser el ${pct(EV.pct_mayores_hoy)} de la población en ${EV.anio} al ${pct(EV.pct_mayores_fin)} en ${EV.anio_fin}. El círculo claro marca ${EV.anio} y el oscuro ${EV.anio_fin}.`,
});
// los textos de los gráficos de esta página (rótulos, cuadros al pasar el mouse y los textos que escribe un dibujo): en inglés,
// scripts/en/partes/poblacion.js los reemplaza por los suyos, con las mismas claves (docs/roadmap/INGLES.md)
const L = TXP.poblacion = {
  varones: "Varones",
  mujeres: "Mujeres",
  pirTip: (d, anio) => `<b>${d.lab} años</b><br>Varones: ${pct(d.vh)} en ${anio} y ${pct(d.vf)} en ${PI.anio_fin}<br>Mujeres: ${pct(d.mh)} en ${anio} y ${pct(d.mf)} en ${PI.anio_fin}`,
  totalPais: "Total del país",
  nombreProv: c => NOMBRES[c],
  lugar: t => t,
  nacTip: d => `${d.anio}<br><span class="suave">Argentina: ${n0(d.nacimientos)} nacimientos${d.nacimientos_ocde ? `<br>OCDE: ${n1(d.nacimientos_ocde / 1e6)} millones` : ""}</span>`,
  ocde: "OCDE",
  ejeMil: v => n0(v / 1000) + " mil",
  paisRef: v => `País ${conSigno(v)}`,
  proyTip: d => `<b>${d.territorio}</b><br>${n0(d.personas_hoy)} habitantes en ${PPY.anio}<br>${n0(d.personas_2040)} en ${PPY.anio_fin}<br>${(d.var_personas > 0 ? "+" : "") + n0(d.var_personas)} personas, ${conSigno(d.var_pct)}`,
  escTip: d => `<b>${d.territorio}</b><br>${n0(d.chicos_hoy)} chicos de 5 a 14 años en ${ESC.anio}<br>${n0(d.chicos_fin)} en ${ESC.anio_fin}<br>` +
    `${(d.var_chicos > 0 ? "+" : "") + n0(d.var_chicos)} chicos, ${conSigno(d.var_pct)}`,
  tantos: "Tantos mayores como chicos",
  puntos: " puntos",
  haberesReal: () => {
    const cae = v => v < 0 ? `cayó ${pct(-v)}` : `subió ${pct(v)}`;
    return `Descontada la inflación, en pesos de ${mesPer(HB.mes_real)}, el haber mínimo con refuerzos promedió ${n0(HB.min_ad_real)} pesos por mes en ${HB.anio}, ${pct(Math.abs(HB.var_real_min_ad))} ` +
      `${HB.var_real_min_ad < 0 ? "menos" : "más"} que en ${HB.ini_real}. En el mismo período la jubilación promedio ${cae(HB.var_real_jub)} y el salario promedio registrado ${cae(HB.var_real_sal)}.`;
  },
  haberesAnio: r => r.meses < 12 ? `${r.anio}, hasta ${MESES[r.meses - 1]}` : r.anio,
  jubPromedio: "Jubilación promedio", promedio: "Promedio",
  minimoCon: "Mínimo con refuerzos", conRefuerzos: "Con refuerzos",
  minimoSin: "Mínimo sin refuerzos", sinRefuerzos: "Sin refuerzos",
  pesos: v => "$ " + n0(v),
  porBeneficio: "Por beneficio",
  jubAnio: d => d.mes ? `${MESES[d.mes - 1]} de ${d.anio}` : d.anio,
  // el gráfico de madres adolescentes e indicadores del Censo: el nombre de cada indicador sale del resumen (lab), y el texto lo escribe el dibujo
  indicador: x => x.lab,
  adonse: (i, otros) => {
    const rel = x => `${fuerza(x.r)}${x.r < 0 ? " e inversa" : ""}`;
    return `Las provincias con más nacimientos de madres menores de 20 años suelen tener también peores indicadores socioeconómicos. ` +
      `Con ${L.indicador(i).toLowerCase()}, la relación es ${rel(i)} (correlación de ${n2(i.r)}): donde ese indicador es más alto, la proporción de madres adolescentes tiende a ser ${i.r > 0 ? "más alta" : "más baja"}. ` +
      `Con los otros indicadores del Censo, la relación es ${listaY(otros.map(o => `${rel(o)} con ${L.indicador(o).toLowerCase()} (${n2(o.r)})`))}. Que dos datos vayan juntos no prueba que uno cause el otro.`;
  },
  adonseX: i => `${L.indicador(i)}, 2022`,
  adonseY: () => `Nacimientos de madres menores de 20, ${AN.anio}`,
};
// Pirámide de población: barras llenas para el año en curso y contorno para 2040, en porcentaje del total
function piramidePob(el, cfg) {
  const filas = cfg.data.filter(d => d.codigo_indec === cfg.cod);
  const th = d3.sum(filas, d => d.personas_hoy), tf = d3.sum(filas, d => d.personas_2040);
  const edades = [...new Set(filas.map(d => d.edad))].sort((a, b) => a - b);
  const data = edades.map(e => {
    const v = filas.find(d => d.edad === e && d.sexo === "varones"), m = filas.find(d => d.edad === e && d.sexo === "mujeres");
    return {edad: e, lab: e >= 90 ? "90+" : `${e}-${e + 4}`, vh: v.personas_hoy / th * 100, mh: m.personas_hoy / th * 100, vf: v.personas_2040 / tf * 100, mf: m.personas_2040 / tf * 100};
  });
  const angosto = el.clientWidth < 520, fila = angosto ? 17 : 20;
  const C = lienzo(el, data.length * fila + 64, {t:48, r:8, b:16, l:8});
  const {g, iw} = C, centro = iw / 2, gap = angosto ? 22 : 28;
  const mx = d3.max(data, d => Math.max(d.vh, d.mh, d.vf, d.mf));
  const x = d3.scaleLinear().domain([0, mx]).range([0, centro - gap - 6]);
  const y = d3.scaleBand().domain(data.map(d => d.edad).reverse()).range([0, data.length * fila]).padding(.14);
  // al cambiar de provincia, cada barra pasa del valor de la anterior al de la nueva (300 ms), con la escala de cada una
  const antes = !cfg.anim && !REDUCIR && el.pir && el.pir.cod !== cfg.cod ? el.pir : null;
  el.pir = {cod: cfg.cod, mx, d: Object.fromEntries(data.map(d => [d.edad, d]))};
  const titulo = g.append("text").attr("x", centro).attr("y", -30).attr("text-anchor","middle").attr("class","etq-fuerte").text(cfg.nombre);
  g.append("text").attr("x", centro - gap).attr("y", -12).attr("text-anchor","end").attr("class","etq-fuerte").attr("fill",css("--celeste-fuerte")).text(L.varones);
  g.append("text").attr("x", centro + gap).attr("y", -12).attr("class","etq-fuerte").attr("fill",css("--sol-fuerte")).text(L.mujeres);
  const f = g.selectAll("g.f").data(data).join("g").attr("transform", d => `translate(0,${y(d.edad)})`);
  const rx = rBarra(y.bandwidth());
  const v = f.append("rect").attr("x", d => centro - gap - x(d.vh)).attr("width", d => x(d.vh)).attr("height", y.bandwidth()).attr("rx", rx).attr("fill", css("--celeste"));
  const m = f.append("rect").attr("x", centro + gap).attr("width", d => x(d.mh)).attr("height", y.bandwidth()).attr("rx", rx).attr("fill", css("--sol"));
  const ov = f.append("rect").attr("x", d => centro - gap - x(d.vf)).attr("width", d => x(d.vf)).attr("height", y.bandwidth()).attr("rx", rx).attr("fill","none").attr("stroke", css("--ink")).attr("stroke-width", 1.2);
  const om = f.append("rect").attr("x", centro + gap).attr("width", d => x(d.mf)).attr("height", y.bandwidth()).attr("rx", rx).attr("fill","none").attr("stroke", css("--ink")).attr("stroke-width", 1.2);
  f.append("text").attr("x", centro).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("text-anchor","middle").attr("class","etq-suave").style("font-size", angosto ? "10px" : null).text(d => d.lab);
  f.append("rect").attr("x", 0).attr("width", iw).attr("height", y.bandwidth()).attr("fill","transparent")
    .on("pointermove pointerdown", (ev, d) => mostrarTip(el, L.pirTip(d, cfg.anio), centro, y(d.edad) + 48))
    .on("pointerleave", ocultarSiMouse);
  const ley = g.append("g").attr("transform", `translate(${centro - 56},${data.length * fila + 8})`);
  ley.append("rect").attr("width", 12).attr("height", 9).attr("fill", css("--celeste"));
  ley.append("text").attr("x", 16).attr("y", 9).attr("class","etq-suave").text(String(cfg.anio));
  ley.append("rect").attr("x", 64).attr("width", 12).attr("height", 9).attr("fill","none").attr("stroke", css("--ink"));
  ley.append("text").attr("x", 80).attr("y", 9).attr("class","etq-suave").text(PI.anio_fin);
  if (cfg.anim) {
    v.attr("x", centro - gap).attr("width", 0).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("x", d => centro - gap - x(d.vh)).attr("width", d => x(d.vh));
    m.attr("width", 0).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("width", d => x(d.mh));
    aparecer(ov, 700); aparecer(om, 700);
  }
  if (antes) {
    const xa = d3.scaleLinear().domain([0, antes.mx]).range(x.range()), va = d => antes.d[d.edad] || d;
    const ir = sel => sel.transition().duration(DUR_G).ease(EASE);
    ir(v.attr("x", d => centro - gap - xa(va(d).vh)).attr("width", d => xa(va(d).vh))).attr("x", d => centro - gap - x(d.vh)).attr("width", d => x(d.vh));
    ir(m.attr("width", d => xa(va(d).mh))).attr("width", d => x(d.mh));
    ir(ov.attr("x", d => centro - gap - xa(va(d).vf)).attr("width", d => xa(va(d).vf))).attr("x", d => centro - gap - x(d.vf)).attr("width", d => x(d.vf));
    ir(om.attr("width", d => xa(va(d).mf))).attr("width", d => x(d.mf));
    titulo.attr("opacity", 0).transition().duration(DUR_C).attr("opacity", 1);
  }
}
Object.assign(MED, {
  "poblacion-proy": "var_pct",
  "chicos-escuela": "var_pct",
});
Object.assign(DIB, {
  nacimientos: a => {
    lineas(G("nacimientos"), {anim:a, data: T.nacimientos, x:"anio", y0:40, ref:100, refLab: `${T.nacimientos[0].anio} = 100`, yf: v => v, vf: n0,
      xl: L.nacTip,
      series:[{k:"idx_argentina", lab:"Argentina", c:NAR, w:3}, {k:"idx_ocde", lab:L.ocde, c:css("--ocde"), w:2.6}]}); },
  "poblacion-proy": a => { const pc = MED["poblacion-proy"] === "var_pct";
    return barrasH(G("poblacion-proy"), {anim: a, data: T.poblacion_proyectada_provincias.filter(r => r.codigo_indec !== "00"), k: MED["poblacion-proy"],
      vf: pc ? conSigno : v => (v > 0 ? "+" : "") + n0(v), af: pc ? (v => v + "%") : L.ejeMil,
      ...(pc ? {ref: PPY.var_pct, refLab: L.paisRef(PPY.var_pct)} : {}),
      tip: L.proyTip}); },
  "chicos-escuela": a => { const pc = MED["chicos-escuela"] === "var_pct";
    return barrasH(G("chicos-escuela"), {anim: a, data: T.chicos_escuela_provincias.filter(r => r.codigo_indec !== "00"), k: MED["chicos-escuela"],
      vf: pc ? conSigno : v => (v > 0 ? "+" : "") + n0(v), af: pc ? (v => v + "%") : L.ejeMil,
      ...(pc ? {ref: ESC.var_pct, refLab: L.paisRef(ESC.var_pct)} : {}),
      tip: L.escTip}); },
  "envejecimiento-mch": a => pesas(G("envejecimiento-mch"), {anim:a, data: T.envejecimiento_provincias, a:"mayores_chicos_hoy", b:"mayores_chicos_2040",
    la: String(EV.anio), lb: String(EV.anio_fin), vf: n0, af: v => v, ref: 100, refLab: L.tantos, refC: "--muted", pais: [EV.mch_hoy, EV.mch_fin]}),
  envejecimiento: a => pesas(G("envejecimiento"), {anim:a, data: T.envejecimiento_provincias, a:"vejez_hoy", b:"vejez_2040", la: String(EV.anio), lb: String(EV.anio_fin), vf: n1, af: v => v,
    pais: [EV.hoy, EV.fin]}),
  adolescentes: a => pesas(G("adolescentes"), {anim:a, data: T.madres_adolescentes_provincias, a: ADO_INI, b: ADO_ULT, la: String(nac.anio_ini), lb: String(nac.anio_ult),
    mejor: "baja", uDif: L.puntos, pais: [nac.pct_ini, nac.pct_ult]}),
  piramide: conTablas("piramide", ["piramide_poblacion"], a => piramidePob(G("piramide"), {anim:a, data: T.piramide_poblacion, cod: prov || "00", nombre: prov ? L.nombreProv(prov) : L.totalPais, anio: PI.anio})),
  haberes: a => {
    const real = MED.haberes === "real";
    $t("haberes").textContent = real ? L.haberesReal() : TX.haberes;
    const xl = L.haberesAnio;
    const series = real
      ? [{k: "jubilacion_promedio_real", lab: L.jubPromedio, corto: L.promedio, c: css("--celeste-fuerte")}, {k: "haber_minimo_adicionales_real", lab: L.minimoCon, corto: L.conRefuerzos, c: FRI},
         {k: "haber_minimo_real", lab: L.minimoSin, corto: L.sinRefuerzos, c: GRIS}]
      : [{k: "pct_jubilacion", lab: L.jubPromedio, corto: L.promedio, c: css("--celeste-fuerte")}, {k: "pct_minimo_adicionales", lab: L.minimoCon, corto: L.conRefuerzos, c: FRI},
         {k: "pct_minimo", lab: L.minimoSin, corto: L.sinRefuerzos, c: GRIS}];
    lineas(G("haberes"), {anim: a, data: T.haberes_previsionales.filter(r => !real || r.haber_minimo_adicionales_real != null), x: "anio", y0: 0, xl, series,
      vf: real ? L.pesos : pct, yf: real ? L.ejeMil : v => n0(v) + "%"});
  },
  jubilaciones: a => lineas(G("jubilaciones"), {anim:a, data: T.jubilaciones_aportantes, x:"anio", y0:0, vf: n2, yf: v => n1(v),
    series: [{k:"aportantes_por_beneficio", c: css("--celeste-fuerte"), lab:L.porBeneficio}], xl: L.jubAnio}),
});
DIB.adonse = a => {
  const i = AN.indicadores.find(x => x.k === MED.adonse), otros = AN.indicadores.filter(x => x !== i);
  document.querySelector('[data-t="adonse"]').textContent = L.adonse(i, otros);
  dispersion(G("adonse"), {anim: a, data: T.madres_adolescentes_nse, x: i.k, y: ADO_ULT, xLab: L.adonseX(i), yLab: L.adonseY()});
};
MED.haberes = "pct";
/* ---------- Matrimonios y divorcios (23 de diciembre de 2026, pedido del autor, docs/roadmap/DIVORCIOS.md) ----------
   El capítulo tiene siete fichas. El Registro Civil (inscripciones) y la Justicia (causas que entran) cuentan cosas distintas: nunca van en una
   misma lista ni se suman. En los gráficos entran solo las cifras oficiales, cotejadas, de toda la provincia y de un año completo ("comparable" en
   divorcios_provincias). Las demás están en "Ver tabla" y en el CSV, con lo que cuenta cada una */
const DCB = DVC.caba, DPB = DVC.pba, DDU = DVC.duracion, DEP = DVC.eph, DAG = DVC.aglomerados, DHI = DVC.hijos;
Object.assign(L, {
  matrimonios: "Matrimonios", divorcios: "Divorcios",
  dvCambio: (antes, hoy) => { const v = (hoy / antes - 1) * 100; return `${v < 0 ? "bajaron" : "subieron"} ${pct(Math.abs(v))}`; },
  dvCaba: () => `En ${DCB.anio} se inscribieron en CABA ${n0(DCB.mat)} matrimonios y ${n0(DCB.div)} divorcios: ${n0(DCB.cada100)} divorcios por cada 100 matrimonios. ` +
    `En ${DCB.base} eran ${n0(DCB.cada100_base)}. Desde entonces los matrimonios ${L.dvCambio(DCB.mat_base, DCB.mat)} y los divorcios ${L.dvCambio(DCB.div_base, DCB.div)}. ` +
    `El año con más divorcios fue ${DCB.record[0]}, con ${n0(DCB.record[1])}` + (DCB.record[0] === 1988 ? `, el primero completo con la ley que los permitió, de junio de 1987.` : "."),
  dvPba: () => `En ${DPB.anio} se inscribieron en la provincia de Buenos Aires ${n0(DPB.mat)} matrimonios y ${n0(DPB.div)} divorcios: ${n0(DPB.cada100)} divorcios por cada 100 matrimonios. ` +
    `En ${DPB.ini} los matrimonios habían sido ${n0(DPB.mat_ini)}. La serie oficial de divorcios empieza en ${DPB.ini_div}, y el año con más fue ${DPB.pico[0]}, con ${n0(DPB.pico[1])}.`,
  dvConAnio: (t, a) => a === DVC.tasas_fin ? t : `${t} (${a})`,
  dvTasaTip: d => `<b>${d.nombre}</b><br>${n1(d.v)} cada 1.000 habitantes en ${d.anio}<br>${n0(d.n)} ${MED["divorcios-provincias"] === "justicia" ? "causas de divorcio" : "divorcios inscriptos"}`,
  dvTasas: k => {
    const f = DVC.tasas[k], x = ([t, a, v]) => `${t} (${n1(v)} en ${a})`, u = f.at(-1);
    const sin = ` En ${n0(DVC.sin_cifra.length)} jurisdicciones no encontramos cuántos divorcios hay: ${lista(DVC.sin_cifra)}.`;
    if (k === "registro") return `Entre las ${f.length} jurisdicciones cuyo Registro Civil informa un dato que se puede comparar, la tasa más alta es la de ${f[0][0]}: ` +
      `${n1(f[0][2])} divorcios cada 1.000 habitantes en ${f[0][1]}. ${f.length > 2 ? "Le siguen" : "Le sigue"} ${lista(f.slice(1).map(x))}.${sin}`;
    return `Entre las ${f.length} provincias con datos de su Justicia que se pueden comparar, la tasa más alta es la de ${f[0][0]}: ${n1(f[0][2])} causas de divorcio cada 1.000 habitantes ` +
      `en ${f[0][1]}. La más baja es la de ${x(u)}.${sin}`;
  },
  dvEvolucion: v => DVC.series.map(([t, a0, n0_, a1, n1_, am, nm]) => v === "tasa"
    ? (() => { const s = T.divorcios_provincias.filter(r => r.territorio === t && r.organismo === "Justicia" && r.cada_1000_habitantes != null), p = s[0], u = s.at(-1);
        return `En ${t} pasaron de ${n1(p.cada_1000_habitantes)} causas de divorcio cada 1.000 habitantes en ${p.anio} a ${n1(u.cada_1000_habitantes)} en ${u.anio}.`; })()
    : `En la Justicia de ${t} entraron ${n0(n1_)} causas de divorcio en ${a1}. En ${a0} habían sido ${n0(n0_)}${am !== a0 && am !== a1 ? `, y el año con más fue ${am}, con ${n0(nm)}` : ""}.`).join(" "),
  dvDuracion: {"hasta 4 años": "Hasta 4 años", "5 a 9 años": "5 a 9 años", "10 a 19 años": "10 a 19 años", "20 años o más": "20 años o más"},
  ecLab: {casados: "Casadas", conviven: "Conviven", separados: "Separadas o divorciadas", viudos: "Viudas", solteros: "Solteras"},
  ecCorto: {casados: "Casadas", conviven: "Conviven", separados: "Separadas", viudos: "Viudas", solteros: "Solteras"},
  ecTexto: v => { const e = DEP[v], q = v === "e40" ? "de 40 a 49 años" : "de 14 años o más";
    return `En el ${DEP.ult}, el ${pct(e.casados[1])} de las personas ${q} de los 31 aglomerados urbanos estaba casada y el ${pct(e.conviven[1])} convivía con su pareja sin casarse. ` +
      `En el ${DEP.base} eran el ${pct(e.casados[0])} y el ${pct(e.conviven[0])}. Las personas separadas o divorciadas que no estaban en pareja pasaron del ${pct(e.separados[0])} al ${pct(e.separados[1])}, ` +
      `y las solteras, del ${pct(e.solteros[0])} al ${pct(e.solteros[1])}.` + (DEP.sep_supera[v] ? "" : ` El cambio en las separadas o divorciadas no supera el margen de error de la encuesta.`); },
  agRef: v => `31 aglomerados ${pct(v)}`, ag31: "31 aglomerados",
  agCorto: d => d.nombre === "Partidos del Gran Buenos Aires" ? "Partidos del GBA" : IA_CORTO[d.nombre] || d.nombre,
  agTip: d => `<b>${d.nombre}</b><br>${pct(d.separados)} separadas o divorciadas<br>Margen de error: ${n1(d.margen_separados)} puntos<br>${n0(d.encuestados)} encuestas`,
  agUno: r => ` En ${r.nombre}, el ${pct(r.separados)}.`,
  agVarios: s => ` En los aglomerados de ${NOMBRES[prov]}, ${lista(s.map(r => `${pct(r.separados)} en ${r.nombre}`))}.`,
  agSeparados: () => { const x = ([t, v]) => `${t} (${pct(v)})`;
    return `En promedio, en ${DAG.trimestres}, el ${pct(DAG.pais)} de las personas de 14 años o más de los 31 aglomerados urbanos estaba separada o divorciada: unos ${n1(DAG.miles / 1000)} millones de personas. ` +
      `Entre las mujeres era el ${pct(DAG.mujeres)} y entre los varones, el ${pct(DAG.varones)}. Los porcentajes más altos son los de ${lista(DAG.mas.map(x))}, y los más bajos, los de ${lista(DAG.menos.map(x))}.`; },
  agCasados: () => `El ${pct(DAG.casados[1])} de las personas de 14 años o más de los 31 aglomerados urbanos estaba casada, en promedio, en ${DAG.trimestres}. En los segundos trimestres de 2016 a 2018 era el ` +
    `${pct(DAG.casados[0])}. ` + (DAG.bajan === DAG.total ? `Bajó en las ${DAG.total} áreas del gráfico` : `Bajó en ${DAG.bajan} de las ${DAG.total} áreas del gráfico`) +
    `, y en ${DAG.bajan_seguro} la baja supera el margen de error de la encuesta.`,
  agAntes: "2016 a 2018", agAhora: () => "Último año",
  conMadre: "Con la madre", conPadre: "Con el padre", hijosEdad: e => `${e} años`,
  hijosTip: d => `<br>Margen de error: ${n1(d.margen)} puntos<br>Con la madre, segundos trimestres de 2016 a 2019: ${pct(d.con_la_madre_2016_2019)}`,
  hijos: () => `De cada 100 chicos de 0 a 17 años que viven con su madre o con su padre separado o divorciado, ${n0(DHI.madre)} viven con la madre y ${n0(DHI.padre)}, con el padre, en promedio, en ${DAG.trimestres}. ` +
    `En los segundos trimestres de 2016 a 2019 eran ${n0(DHI.antes)} con la madre` + (DHI.supera ? `: la diferencia supera el margen de error de la encuesta. ` : `, una diferencia que no supera el margen de error de la encuesta. `) +
    `Entre los de 0 a 5 años vive con la madre el ${pct(DHI.chicos)}, y entre los de 13 a 17, el ${pct(DHI.grandes)}.`,
});
textosParte({
  divorcios: L.dvCaba(),
  "divorcios-nota": `Cuántos divorcios hay por cada 100 matrimonios de un mismo año no dice qué parte de los matrimonios termina en divorcio: quienes se divorcian un año se casaron, casi siempre, varios años antes. ` +
    `Los de CABA los publica el Instituto de Estadística y Censos (IDECBA) y los de Buenos Aires, el Registro de las Personas de la provincia. Son inscripciones: un divorcio se anota en el acta del matrimonio, a veces mucho después de la sentencia. ` +
    `La baja de 2020 coincide con la pandemia, y parte de la suba de los dos años siguientes puede venir de trámites atrasados. Desde agosto de 2015, con el Código Civil y Comercial, para divorciarse no hace falta dar una causa ni esperar un plazo. ` +
    (DPB.sin_2018 ? `En Buenos Aires los matrimonios de 2018 están incompletos en la fuente y ese año va sin dato. ` : "") + `De ${DPB.prensa[0]} a ${DPB.prensa[1]} el Registro bonaerense dio cifras de divorcios a la prensa, unos ${n0(DPB.prensa_media)} por año en promedio: ` +
    `están en la tabla y no en el gráfico, porque no las pudimos cotejar con un documento oficial. No encontramos un total nacional: las estadísticas vitales del Ministerio de Salud no cuentan los divorcios.`,
  "divorcios-provincias": L.dvTasas("registro"),
  "divorcios-provincias-nota": `Las dos vistas cuentan cosas distintas y no se comparan entre sí. El Registro Civil cuenta los divorcios que se anotan en el acta del matrimonio, y la Justicia, las causas que entran en sus juzgados: no todas terminan en ` +
    `una sentencia y un mismo divorcio puede entrar un año y anotarse otro. Entre provincias la comparación también es aproximada, porque cada una arma su cuenta. La de Neuquén es un piso: de los juzgados de Zapala solo están los divorcios pedidos ` +
    `por los dos. Río Negro informa trámites de divorcio, sin aclarar si son causas nuevas, y en Córdoba entran juzgados del interior que atienden varias materias, pero su tablero no da la lista completa. La tasa usa la población de las proyecciones del INDEC del mismo año. ` +
    `"Ver tabla" muestra las 24 jurisdicciones con la última cifra que encontramos en cada organismo, también las que no entran en el gráfico: las que el organismo solo dio a la prensa, las de algunos juzgados o las de una parte del año.`,
  "divorcios-evolucion": L.dvEvolucion("causas"),
  "divorcios-evolucion-nota": `Causas de divorcio que entraron en los juzgados de cada provincia, según las estadísticas de su Poder Judicial. Los niveles no se comparan entre provincias, porque cada una arma su cuenta, pero sí la evolución de cada una. ` +
    `La tasa empieza en 2022, con las proyecciones de población base Censo 2022. En Santa Fe queda afuera 2025: ese año subieron cerca de 30% todas las causas de familia del cuadro, señal de que cambió la forma de contar. ` +
    `La evolución de CABA y de Buenos Aires, con las inscripciones del Registro Civil, está en la primera ficha de este capítulo. "Ver tabla" trae cada cifra que encontramos, de las provincias con algún dato, con lo que cuenta y si se puede comparar. En el CSV está además la dirección de cada una.`,
  "divorcios-duracion": `En ${DDU.anio}, el ${pct(DDU.largos)} de los varones y el ${pct(DDU.largos_mujeres)} de las mujeres que se divorciaron en CABA llevaban 20 años o más de casados. ` +
    `En ${DDU.ini} esos matrimonios eran el ${pct(DDU.largos_ini)} de los divorcios. Entre los varones, en ${DDU.anio}, los que duraron menos de 10 años fueron el ${pct(DDU.menos_de_10)}.`,
  "divorcios-duracion-nota": `Años entre el casamiento y el divorcio, de los informes del Instituto de Estadística y Censos de CABA (IDECBA). No encontramos el dato de ${lista(DDU.faltan.map(String))}: por eso el gráfico pasa de ${DDU.previo} a ${DDU.anio}. ` +
    `Para ${DDU.anio} el informe da los porcentajes de varones y de mujeres por separado: el gráfico usa los de los varones, y los de las mujeres están en la tabla. No es la duración de todos los matrimonios: solo entran los que terminaron en divorcio.`,
  "estado-conyugal": L.ecTexto("todos"),
  "estado-conyugal-nota": `La Encuesta Permanente de Hogares pregunta la situación actual y junta a las personas separadas con las divorciadas. Quien se divorció y vive con otra pareja figura como que convive o como casada: por eso no mide cuántas personas se divorciaron alguna vez. ` +
    `Se compara el segundo trimestre de cada año. El de 2020 se relevó por teléfono, en la pandemia, y no se incluye. El de 2021 tiene un margen de error mayor que los otros años. Las personas viudas están en la tabla. La encuesta cubre 31 aglomerados urbanos, donde viven cerca de dos tercios de la población, y no el campo ni las ciudades chicas. ` +
    `Los márgenes de error de cada año están en el CSV: entre las personas de 40 a 49 años, que son menos encuestas, llegan a ${n1(DEP.margen_max)} puntos.`,
  "separados-aglomerados": L.agSeparados(),
  "separados-aglomerados-nota": `Encuesta Permanente de Hogares del INDEC, con los cuatro últimos trimestres juntos para tener más casos. El Gran Buenos Aires va separado en CABA y los partidos, y por eso los 31 aglomerados dan ${DAG.total} áreas. ` +
    `El margen de error es de ${n1(DAG.margen_min)} a ${n1(DAG.margen_max)} puntos en las personas separadas y de ${n1(DAG.margen_cas_min)} a ${n1(DAG.margen_cas_max)} en las casadas, según el aglomerado: los que están cerca entre sí no se pueden ordenar. La encuesta junta a separadas y divorciadas y pregunta por la situación actual. ` +
    `Una ciudad con población más joven tiende a tener menos personas separadas, sin que eso diga cuántas parejas se separan.`,
  "hijos-separados": L.hijos(),
  "hijos-separados-nota": `Hijos e hijastros de 0 a 17 años de un jefe o una jefa de hogar que está separado o divorciado y no tiene pareja en la casa, según la Encuesta Permanente de Hogares. La encuesta anota a cada chico en una sola casa: ` +
    `no dice cuánto tiempo pasa con cada uno ni si la tenencia es compartida. Incluye a los hijos de parejas que no estaban casadas. No están los que viven en la casa de sus abuelos ni los que viven con su madre o su padre y una pareja nueva. ` +
    `El margen de error es de ${n1(DHI.margen)} puntos en el total y de ${n1(DHI.margen_chicos)} entre los de 0 a 5 años.`,
});
Object.assign(MED, {divorcios: "caba", "divorcios-provincias": "registro", "divorcios-evolucion": "causas", "estado-conyugal": "todos", "separados-aglomerados": "separados"});
const dvMatrimonios = () => T.divorcios_matrimonios.filter(r => r.codigo_indec === (MED.divorcios === "pba" ? "06" : "02"));
DIB.divorcios = conTablas("divorcios", ["divorcios_matrimonios"], a => {
  $t("divorcios").textContent = MED.divorcios === "pba" ? L.dvPba() : L.dvCaba();
  refrescarTabla("f-divorcios");
  // los divorcios que Buenos Aires dio a la prensa quedan en la tabla: el gráfico lleva solo los oficiales
  lineas(G("divorcios"), {anim: a, data: dvMatrimonios().map(r => ({...r, divorcios: r.fuente_divorcios === "oficial" ? r.divorcios : null})), x: "anio", y0: 0, vf: n0, yf: L.ejeMil, huecos: true,
    series: [{k: "matrimonios", lab: L.matrimonios, c: css("--celeste-fuerte"), w: 3}, {k: "divorcios", lab: L.divorcios, c: FRI, w: 3}]});
});
const DV_FUENTE = {oficial: "oficial", prensa: "prensa"};
TABLA_PROPIA["f-divorcios"] = () => cargarTabla("divorcios_matrimonios").then(() => dvMatrimonios().slice().reverse().map(r => ({territorio: r.territorio, codigo_indec: r.codigo_indec, "año": r.anio, matrimonios: r.matrimonios,
  divorcios: r.divorcios, "divorcios cada 100 matrimonios": r.divorcios_cada_100_matrimonios, "fuente de los divorcios": DV_FUENTE[r.fuente_divorcios] || null})));
DIB["divorcios-provincias"] = a => {
  const k = MED["divorcios-provincias"];
  $t("divorcios-provincias").textContent = L.dvTasas(k);
  const cod = Object.fromEntries(Object.entries(NOMBRES).map(([c, t]) => [t, c]));
  barrasH(G("divorcios-provincias"), {anim: a, data: DVC.tasas[k].map(([t, anio, v, n]) => ({codigo_indec: cod[t], nombre: t, territorio: L.dvConAnio(t, anio), anio, v, n})), k: "v", vf: n1, af: n1, nt: 4, tip: L.dvTasaTip});
};
TABLA_PROPIA["f-divorcios-provincias"] = () => cargarTabla("divorcios_jurisdicciones").then(filas => filas.map(r => ({codigo_indec: r.codigo_indec, territorio: r.territorio,
  "Registro Civil": r.registro_civil, "divorcios inscriptos": r.registro_civil_divorcios, "año de la inscripción": r.registro_civil_anio, "período o alcance de las inscripciones": r.registro_civil_periodo,
  "Justicia": r.justicia, "causas de divorcio": r.justicia_divorcios, "año de las causas": r.justicia_anio, "período o alcance de las causas": r.justicia_periodo})));
DIB["divorcios-evolucion"] = conTablas("divorcios-evolucion", ["divorcios_provincias"], a => {
  const tasa = MED["divorcios-evolucion"] === "tasa", k = tasa ? "cada_1000_habitantes" : "divorcios";
  $t("divorcios-evolucion").textContent = L.dvEvolucion(MED["divorcios-evolucion"]);
  const quienes = DVC.series.map(s => s[0]), filas = T.divorcios_provincias.filter(r => r.organismo === "Justicia" && r.comparable === "sí" && quienes.includes(r.territorio) && r[k] != null);
  const colores = [css("--celeste-fuerte"), FRI, css("--celeste"), GRIS];
  const data = d3.range(d3.min(filas, r => r.anio), d3.max(filas, r => r.anio) + 1).map(anio => Object.fromEntries([["anio", anio], ...quienes.map(t => [t, filas.find(r => r.anio === anio && r.territorio === t)?.[k] ?? null])]));
  lineas(G("divorcios-evolucion"), {anim: a, data, x: "anio", y0: 0, vf: tasa ? n1 : n0, yf: tasa ? n1 : n0, series: quienes.map((t, i) => ({k: t, lab: L.lugar(t), c: colores[i % 4], w: 2.8}))});
});
TABLA_PROPIA["f-divorcios-evolucion"] = () => cargarTabla("divorcios_provincias").then(filas => filas.map(r => ({codigo_indec: r.codigo_indec, territorio: r.territorio, "año": r.anio, "período": r.periodo, organismo: r.organismo,
  "qué cuenta": r.que_cuenta, alcance: r.alcance, cantidad: r.divorcios, "cada 1.000 habitantes": r.cada_1000_habitantes, "se puede comparar": r.comparable, "tipo de fuente": r.tipo_de_fuente})));
DIB["divorcios-duracion"] = conTablas("divorcios-duracion", ["divorcios_duracion"], a => {
  const D = Object.keys(L.dvDuracion), cl = [["#C9DDF1", "#18212B"], [css("--celeste"), "#18212B"], [css("--azul-hondo")], [css("--sol"), "#18212B"]].map(([c, texto], i) => ({k: "d" + i, lab: L.dvDuracion[D[i]], c, texto}));
  leyenda("divorcios-duracion-ley", cl);
  const anios = [...new Set(T.divorcios_duracion.map(r => r.anio))];
  apiladasH(G("divorcios-duracion"), {anim: a, sinProv: true, izq: () => 52, claves: cl, data: anios.map(y => ({codigo_indec: "a" + y, territorio: String(y),
    ...Object.fromEntries(D.map((d, i) => ["d" + i, T.divorcios_duracion.find(r => r.anio === y && r.duracion === d).pct]))}))});
});
TABLA_PROPIA["f-divorcios-duracion"] = () => cargarTabla("divorcios_duracion").then(filas => filas.map(r => ({"año": r.anio, "duración del matrimonio": r.duracion, divorcios: r.divorcios,
  "% de los divorcios (en el último año, de los varones)": r.pct, "% de las mujeres": r.pct_mujeres})));
const ecFilas = () => T.estado_conyugal_serie.filter(r => r.edad === (MED["estado-conyugal"] === "e40" ? "40 a 49" : "14 o más"));
DIB["estado-conyugal"] = conTablas("estado-conyugal", ["estado_conyugal_serie"], a => {
  $t("estado-conyugal").textContent = L.ecTexto(MED["estado-conyugal"]);
  refrescarTabla("f-estado-conyugal");
  // las viudas van en el texto de la nota y en "Ver tabla": su línea quedaba pegada al eje
  const C = {solteros: [GRIS], casados: [css("--celeste-fuerte")], conviven: [css("--celeste"), "--celeste-fuerte"], separados: [FRI]};
  lineas(G("estado-conyugal"), {anim: a, data: d3.range(DEP.ini, DEP.anio + 1).map(y => ecFilas().find(r => r.anio === y) || {anio: y, casados: null, conviven: null, separados: null, viudos: null, solteros: null}), huecos: true, x: "anio", y0: 0, vf: pct, yf: v => n0(v) + "%",
    series: Object.entries(C).map(([k, [c, ct]]) => ({k, lab: L.ecLab[k], corto: L.ecCorto[k], c, ct, w: k === "solteros" ? 2 : 3}))});
});
TABLA_PROPIA["f-estado-conyugal"] = () => cargarTabla("estado_conyugal_serie").then(() => ecFilas().slice().reverse().map(r => ({"año (segundo trimestre)": r.anio, "casadas (%)": r.casados, "conviven (%)": r.conviven,
  "separadas o divorciadas (%)": r.separados, "viudas (%)": r.viudos, "solteras (%)": r.solteros})));
DIB["separados-aglomerados"] = conTablas("separados-aglomerados", ["estado_conyugal_aglomerados"], a => {
  const el = G("separados-aglomerados"), casados = MED["separados-aglomerados"] === "casados";
  $("clave-casadas").hidden = !casados;
  const filas = T.estado_conyugal_aglomerados.filter(r => r.aglomerado > 0).map(r => ({...r, codigo_indec: "a" + r.aglomerado, territorio: r.nombre}));
  if (casados) {
    $t("separados-aglomerados").textContent = L.agCasados();
    pesas(el, {anim: a, data: filas.map(r => ({...r, territorio: L.agCorto(r)})), a: "casados_2016_2018", b: "casados", la: L.agAntes, lb: L.agAhora(), vf: pct, sinProv: true});
    el.resaltar = null;
    return;
  }
  const suyas = prov ? filas.filter(r => String(r.provincias).split(",").includes(prov)) : [], dichas = [...DAG.mas, ...DAG.menos].map(x => x[0]);
  $t("separados-aglomerados").textContent = L.agSeparados() + (suyas.length === 1 && !dichas.includes(suyas[0].nombre) ? L.agUno(suyas[0]) : suyas.length > 1 ? L.agVarios(suyas) : "");
  barrasH(el, {anim: a, data: filas, k: "separados", vf: pct, af: v => n0(v) + "%", ref: DAG.pais, refLab: L.agRef(DAG.pais), paisLab: L.ag31, marcar: new Set(suyas.map(r => r.codigo_indec)),
    l: 220, lAngosto: 132, corto: L.agCorto, tip: L.agTip});
  el.resaltar = null;
});
TABLA_PROPIA["f-separados-aglomerados"] = () => cargarTabla("estado_conyugal_aglomerados").then(filas => filas.map(r => ({nombre: r.nombre, "separadas o divorciadas (%)": r.separados, "margen de error, separadas (puntos)": r.margen_separados,
  "casadas (%)": r.casados, "margen de error, casadas (puntos)": r.margen_casados, "casadas, 2016 a 2018 (%)": r.casados_2016_2018, encuestas: r.encuestados})));
DIB["hijos-separados"] = conTablas("hijos-separados", ["hijos_padres_separados"], a => {
  const cl = [{k: "con_la_madre", lab: L.conMadre, c: css("--azul-hondo")}, {k: "con_el_padre", lab: L.conPadre, c: css("--sol"), texto: "#18212B"}];
  leyenda("hijos-separados-ley", cl);
  apiladasH(G("hijos-separados"), {anim: a, sinProv: true, izq: () => 84, claves: cl, data: T.hijos_padres_separados.map((r, i) => ({...r, codigo_indec: "h" + i, territorio: L.hijosEdad(r.edad)})),
    fuerte: d => d.codigo_indec === "h0", tipExtra: L.hijosTip});
});
TABLA_PROPIA["f-hijos-separados"] = () => cargarTabla("hijos_padres_separados").then(filas => filas.map(r => ({edad: r.edad, "con la madre (%)": r.con_la_madre, "con el padre (%)": r.con_el_padre, "margen de error (puntos)": r.margen,
  "con la madre, 2016 a 2019 (%)": r.con_la_madre_2016_2019, "margen de error, 2016 a 2019 (puntos)": r.margen_2016_2019, "miles de chicos": r.miles_de_chicos, encuestas: r.encuestados})));
};
