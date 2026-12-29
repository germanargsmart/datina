// Parte de datina.js que usa solo trabajo.html (Trabajo): los textos y los gráficos de sus fichas. Plan técnico, fase 5 (25 de noviembre
// de 2026): 03_construir_sitio.py la publica en sitio/partes/trabajo.js, achicada como datina.js, y solo esa página la pide, antes de datina.js.
// Acá solo se anota: datina.js la corre con parte("trabajo") antes de cambiarVista, después de todos los gráficos del núcleo, así que tiene a
// mano todo lo que datina.js definió antes. Lleva, en el orden en que estaban, las entradas de esta página que estaban en los objetos grandes
// de datina.js (DIB, MED, TABLA_PROPIA, las notas de TX que no lee la lupa y, si hay, las de LEAD que no usa ningún texto del núcleo),
// dentro de un Object.assign, o de textosParte para los textos (los suma a TX y los escribe en su lugar), y los nombres que solo usan
// ellas. Quedan en datina.js los textos que la lupa lee de TX en todas las páginas (los que nombra el índice del sitio, con los de LEAD
// que usan) y lo que leen otras páginas. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["trabajo"] = () => {
textosParte({
  "rotacion-nota": `Procesamiento propio de las bases usuarias de la Encuesta Permanente de Hogares del INDEC, con ${n0(RO.casos)} respuestas de los cuatro últimos trimestres publicados. Se usa la pregunta sobre cuánto tiempo hace que la persona trabaja en ese empleo en forma continua, que se hace a los asalariados salvo el servicio doméstico. ` +
    `La antigüedad corta no siempre significa rotación: también incluye a quienes consiguieron su primer empleo o volvieron a trabajar. La generación se calcula con la edad declarada. El tamaño del lugar de trabajo es la cantidad de personas que trabajan allí, en los tramos que usa el INDEC. La calificación es la de la tarea y no la de la persona, según el Clasificador Nacional de Ocupaciones del INDEC: mide la complejidad de lo que se hace en ese puesto. Los quintiles ordenan a las personas por el ingreso per cápita de su hogar y usan el ponderador de ingresos del INDEC. La encuesta cubre solo aglomerados urbanos y no permite resultados confiables por provincia con este detalle.`,
  "desempleo-nota": DS ? `El seguro de desempleo, cuyo nombre oficial es prestación por desempleo, lo cobran los asalariados registrados de la Ley de Contrato de Trabajo y de la construcción que quedan sin ` +
    `trabajo por un despido sin causa u otro motivo que fija la ley y que aportaron al Fondo Nacional de Empleo. Dura de 2 a 12 meses según el tiempo trabajado y lo paga ANSES. Los trabajadores rurales tienen un sistema aparte, que no ` +
    `se incluye. Cada año es el promedio de los doce meses y el último dato es el de un solo mes. Cada beneficiario cuenta en la provincia donde cobra. El empleo registrado es el ` +
    `de los asalariados privados del SIPA de ${MESES[DS.sipa_mes - 1]} de ${DS.sipa_anio}, que se cuenta donde declara el empleador: por eso CABA queda muy abajo y Buenos Aires ` +
    `arriba, porque mucha gente vive en el Gran Buenos Aires y trabaja en CABA. La población es la proyección del INDEC para ${R.anio_pob_ficha.prestacion_desempleo_provincias}, el mismo año. La cantidad de beneficiarios ` +
    `depende del desempleo, pero también de cuánta gente tiene un empleo registrado y de los cambios en las reglas del seguro.` : "",
  "salarios-nota": `Remuneración bruta promedio por todo concepto (antes de los aportes y las contribuciones) de los asalariados ` +
    `registrados del sector privado, por puesto de trabajo: una persona con dos empleos cuenta dos veces. Cada puesto se cuenta en la provincia donde el trabajador ` +
    `está declarado. Es un promedio y no una mediana, así que unos pocos sueldos muy altos lo suben. Junio y diciembre incluyen el aguinaldo: por eso la comparación ` +
    `entre provincias usa ${SA.mes}, el último mes sin aguinaldo (el último publicado es ${SA.ult}). La provincia de Buenos Aires reúne los partidos del Gran Buenos Aires ` +
    `y el resto de la provincia, ponderados por su empleo. No incluye el empleo público ni el trabajo no registrado. Los dos últimos años son provisorios. La variación del salario en Precios y actividad sale de otra medida, el índice de salarios del INDEC, y puede dar otro número.`,
  "informalidad-nota": `Informal es el empleo sin la protección de la seguridad social. Para los asalariados, el que no tiene descuento jubilatorio. ` +
    `Para los patrones y los trabajadores por cuenta propia, el de quienes no tienen su actividad registrada, ` +
    `con los criterios del INDEC. Los trabajadores familiares sin remuneración son informales por ` +
    `definición. Es la clasificación que el INDEC agregó a la Encuesta Permanente de Hogares desde el ${INF.ini}, la misma de sus tasas de empleo ` +
    `formal e informal: el cálculo de Datina con las bases da su misma cifra del total. En las ciudades chicas un trimestre tiene pocas personas ` +
    `encuestadas, así que se juntan los cuatro trimestres (el aglomerado con menos casos tiene ${n0(INF.casos_min)} ocupados encuestados). La EPH ` +
    `mide 31 aglomerados urbanos, no las provincias enteras ni el campo. Este dato no dice cuánto se gana ni si el trabajo alcanza para vivir.`,
  "desocupacion-nota": `Desocupada es la persona que no tiene trabajo, lo buscó activamente y está ` +
    `disponible para trabajar. La tasa se calcula sobre la población económicamente activa: las personas que trabajan o buscan trabajo. La EPH es una ` +
    `encuesta del INDEC en 31 aglomerados urbanos, que no mide las zonas rurales ni las ciudades chicas. Un aglomerado es una ciudad con su área urbana ` +
    `y puede juntar dos ciudades (Neuquén con Plottier) o dos provincias (Viedma con Carmen de Patagones). El Gran Buenos Aires va en dos partes, CABA ` +
    `y los partidos del conurbano. En los aglomerados chicos la encuesta tiene pocos casos y la tasa de un trimestre, un margen de error grande: por eso ` +
    `cada uno va con el promedio de cuatro trimestres, y dos ciudades con tasas parecidas pueden no ser distintas. Si el INDEC no publicó la tasa de un ` +
    `aglomerado en un trimestre, por tener pocos casos, el promedio usa los otros tres. El seguro de desempleo, en la ficha siguiente, cuenta otra cosa: ` +
    `las personas que cobran la prestación.`,
  "exportaciones-nota": `Valor FOB (la mercadería puesta en el puerto o en la frontera, sin flete ni seguro) de los bienes exportados, según la provincia donde se produjeron. El ${pct(nv.ex_provincial_pct)} del total tiene una provincia de origen identificada. El resto sale de la plataforma continental, es mercadería extranjera o tiene origen indeterminado. La tabla descargable separa productos primarios, manufacturas agropecuarias, manufacturas industriales y combustibles. La población es la proyección del INDEC para ${R.anio_pob_ficha.exportaciones_provincias}, el mismo año.`,
});
// los textos de los gráficos de esta página: rótulos, cuadros y lo que el texto suma con una provincia elegida o en otra vista. La parte
// en inglés (scripts/en/partes/trabajo.js) reemplaza los mismos, sin tocar el dibujo
const L = TXP.trabajo = {
  grupo: d => d.grupo,
  totalRef: v => `Total ${pct(v)}`,
  desempleoExtra: r => `<br>${n0(r.beneficiarios)} beneficiarios en ${MESES[DS.prov_mes - 1]} de ${DS.prov_anio}<br>${pct(r.pct_pais)} de los del país`,
  desempleoSerie: () => `En ${MESES[DS.mes - 1]} de ${DS.anio} cobraban el seguro de desempleo ${n0(DS.v)} personas, contra un promedio de ${n0(DS.v_anio_ant)} ` +
    `por mes en ${DS.anio_ant}. Desde ${DS.ini}, el promedio anual más alto fue el de ${DS.max_anio}, ${n0(DS.max)}, y el más bajo, el de ${DS.min_anio}, ${n0(DS.min)}.`,
  desempleoEjeMil: v => n0(v / 1000) + " mil",
  desempleoAnio: r => r.meses < 12 ? `${MESES[r.meses - 1]} de ${r.anio}` : r.anio,
  beneficiarios: "Beneficiarios",
  desempleoAsalariados: () => `En ${MESES[DS.prov_mes - 1]} de ${DS.prov_anio} cobraban el seguro de desempleo ${n1(DS.pais_100)} personas cada 100 asalariados ` +
    `privados registrados en el país. Sin contar CABA (${n1(DS.caba_a_v)}) ni Buenos Aires (${n1(DS.pba_a_v)}), que se distorsionan porque mucha gente trabaja en una y vive ` +
    `en la otra, ${DS.top_a} tenía la proporción más alta, ${n1(DS.top_a_v)}, y ${DS.low_a} la más baja, ${n1(DS.low_a_v)}.`,
  paisRef: v => `País ${v}`,
  desempleoTipAsal: d => `<b>${d.territorio}</b><br>${n1(d.cada_100_asalariados)} cada 100 asalariados privados registrados`,
  desempleoCantidad: tot => `En ${MESES[DS.prov_mes - 1]} de ${DS.prov_anio} cobraban el seguro de desempleo ${n0(tot)} personas en todo el país.`,
  vistaCada1000: "Cada 1.000",
  desempleoTipCant: d => `<b>${d.territorio}</b><br>${n0(d.beneficiarios)} beneficiarios en ${MESES[DS.prov_mes - 1]} de ${DS.prov_anio}<br>${pct(d.pct_pais)} de los del país` +
    `<br>${n1(d.cada_1000_habitantes)} cada 1.000 habitantes`,
  desempleoTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_1000_habitantes)} cada 1.000 habitantes`,
  empleoTip100: d => `<b>${d.territorio}</b><br>${n1(d.cada_100)} cada 100 habitantes<br>${n0(d.miles * 1000)} asalariados registrados<br>${n0(d.poblacion)} habitantes`,
  empleoTipVar: d => `<b>${d.territorio}</b><br>${n0(d.miles * 1000)} asalariados registrados<br>${n0(d.miles_hace12 * 1000)} doce meses antes`,
  salariosProvMes: fp => ` En ${fp.territorio}, descontada la inflación, el salario de ${SA.mes} ${cambioPct(fp.var_real_12m)} frente a ${SA.ant}.`,
  salariosMes: r => mesPer(r.periodo),
  todoElPais: "Todo el país",
  salariosProv: fp => ` En ${fp.territorio}, ${n0(fp.salario)} pesos${conVeces(fp.salario, SA.pais)}.`,
  salariosTip: d => `<b>${d.territorio}</b><br>${n0(d.salario)} pesos en ${SA.mes}<br>Descontada la inflación, ${cambioPct(d.var_real_12m)} frente a ${SA.ant}`,
  informalidadGrupo: () => `En ${INF.trimestres}, tenía un empleo informal el ${pct(INF.asalariados)} de los asalariados, el ` +
    `${pct(INF.cuenta_propia)} de los trabajadores por cuenta propia y el ${pct(INF.patrones)} de los patrones. Entre las mujeres ocupadas, ` +
    `el ${pct(INF.mujeres)}, y entre los varones, el ${pct(INF.varones)}. Por edad, era más alta entre los ocupados de hasta 24 años, el ` +
    `${pct(INF.jovenes)}, y los de 65 y más, el ${pct(INF.mayores)}, y más baja entre los de ${INF.edad_min[0]} años, el ${pct(INF.edad_min[1])}.`,
  informalidadNombreGrupo: r => r.dimension === "edad" && r.grupo !== "Hasta 24 años" ? r.grupo + " años" : r.grupo,
  informalidadTipGrupo: d => `<b>${d.territorio}</b><br>${pct(d.informalidad)} con empleo informal, ${INF.trimestres}` +
    `<br>Solo el ${INF.ultimo}: ${pct(d.informalidad_ultimo_trimestre)}<br>${n0(d.ocupados_encuestados)} ocupados encuestados`,
  // lo que el texto suma con una provincia elegida: un aglomerado o varios
  unAglomerado: (r, v) => ` En ${r.nombre}, el ${pct(v)}.`,
  variosAglomerados: (suyas, k) => ` En los aglomerados de ${NOMBRES[prov]}, ${lista(suyas.map(r => `${pct(r[k])} en ${r.nombre}`))}.`,
  aglomeradosRef: v => `31 aglomerados ${pct(v)}`,
  aglomeradoCorto: d => d.nombre === "Partidos del Gran Buenos Aires" ? "Partidos del GBA" : IA_CORTO[d.nombre] || d.nombre,
  informalidadTip: d => `<b>${d.nombre}</b><br>${pct(d.informalidad)} de los ocupados con empleo informal, ${INF.trimestres}` +
    (d.informalidad_ultimo_trimestre != null ? `<br>Solo el ${INF.ultimo}: ${pct(d.informalidad_ultimo_trimestre)}` : "") +
    `<br>${n0(d.ocupados_encuestados)} ocupados encuestados`,
  aglomerados31: "31 aglomerados",
  trimestre: r => trimTx(r.periodo),
  desocupacionTip: d => `<b>${d.nombre}</b><br>${pct(d.desocupacion)} de desocupación, promedio de ${DSO.trimestres}` +
    (d.desocupacion_ultimo_trimestre != null ? `<br>Solo el ${DSO.ultimo}: ${pct(d.desocupacion_ultimo_trimestre)}` : `<br>Sin dato del ${DSO.ultimo}`) +
    `<br>Tasa de empleo: ${pct(d.empleo)}`,
  // la composición del empleo (12 de diciembre de 2026): las cantidades vienen en miles. cant da "6,1 millones" o "442 mil", y deM le suma
  // el "de" que piden los millones ("6,1 millones de asalariados", "442 mil asalariados")
  composicionPuestos: () => {
    const cant = v => v >= 995 ? (sin0(n1(v / 1000)) === "1" ? "1 millón" : sin0(n1(v / 1000)) + " millones") : n0(v) + " mil";
    const deM = v => cant(v) + (v >= 995 ? " de" : "");
    const mov = d => Math.abs(d) < 0.5 ? "quedaron casi iguales" : d > 0 ? `sumaron ${cant(d)}` : `perdieron ${cant(-d)}`;
    const crecen = ["asalariados_registrados", "asalariados_no_registrados", "no_asalariados"].every(k => EC["p_dif_" + k] >= 0);
    return `En el ${EC.p_ult} había en todo el país ${deM(EC.p_total)} puestos de trabajo. El ${pct(EC.p_pct_asalariados_registrados)} eran de ` +
      `asalariados registrados, el ${pct(EC.p_pct_asalariados_no_registrados)} de asalariados no registrados y el ${pct(EC.p_pct_no_asalariados)} de no ` +
      `asalariados: trabajadores por cuenta propia, patrones y familiares, registrados o no. Frente al ${EC.p_base}, el total ` +
      `${EC.p_dif_total >= 0 ? "creció en" : "bajó en"} ${deM(Math.abs(EC.p_dif_total))} puestos: los de asalariados registrados ${mov(EC.p_dif_asalariados_registrados)}, ` +
      `los de asalariados no registrados ${mov(EC.p_dif_asalariados_no_registrados)} y los de no asalariados ${mov(EC.p_dif_no_asalariados)}.` +
      (crecen && EC.p_parte_asalariados_registrados != null ? ` De cada 100 puestos que se sumaron, ${n0(EC.p_parte_asalariados_registrados)} fueron de asalariados registrados.` : "");
  },
  composicionRegistrados: () => {
    const cant = v => v >= 995 ? (sin0(n1(v / 1000)) === "1" ? "1 millón" : sin0(n1(v / 1000)) + " millones") : n0(v) + " mil";
    const deM = v => cant(v) + (v >= 995 ? " de" : "");
    const mov = d => Math.abs(d) < 0.5 ? "quedaron casi iguales" : d > 0 ? `sumaron ${cant(d)}` : `perdieron ${cant(-d)}`;
    const dif = k => EC["r_" + k] - EC["r_" + k + "_base"];
    return `En ${EC.r_mes} había en todo el país ${deM(EC.r_total)} trabajadores registrados: ${deM(EC.r_asalariados_privados)} asalariados privados, ` +
      `${deM(EC.r_asalariados_publicos)} asalariados públicos, ${deM(EC.r_monotributo)} monotributistas, ${deM(EC.r_casas_particulares)} trabajadores ` +
      `de casas particulares, ${deM(EC.r_monotributo_social)} inscriptos en el monotributo social ${yE(deM(EC.r_autonomos) + " autónomos.")} Frente a ` +
      `${EC.r_base}, el total ${EC.r_total >= EC.r_total_base ? "sumó" : "perdió"} ${cant(Math.abs(EC.r_total - EC.r_total_base))}: los asalariados privados ` +
      `${mov(dif("asalariados_privados"))}, los públicos ${mov(dif("asalariados_publicos"))} y los monotributistas ${mov(dif("monotributo"))}. ` +
      `El máximo de la serie fue en ${EC.r_max_mes}, con ${cant(EC.r_max)}.`;
  },
  capaPuestos: {asalariados_registrados: "Asalariados registrados", asalariados_no_registrados: "Asalariados no registrados", no_asalariados: "No asalariados"},
  // en el gráfico, casas particulares, autónomos y monotributo social van juntos: separados, sus capas eran tan finas que quedaban sin nombre
  capaRegistrados: {asalariados_privados: "Asalariados privados", asalariados_publicos: "Asalariados públicos", monotributo: "Monotributo",
    otras: "Otras modalidades"},
  // en el celular, los nombres de las capas no entran enteros
  capaCorta: {asalariados_registrados: "Registrados", asalariados_no_registrados: "No registrados", no_asalariados: "No asalariados",
    asalariados_privados: "Privados", asalariados_publicos: "Públicos", monotributo: "Monotributo", otras: "Otras"},
  unidadPuestos: "puestos de trabajo",
  unidadRegistrados: "personas",
  ejeMillones: v => v === 0 ? "0" : sin0(n1(v / 1000)) + " M",
  mesCorto: r => mesPer(r.mes),
};
// Barras horizontales por grupo (no por provincia), con una línea de referencia
function barrasGrupos(el, cfg) {
  const data = cfg.data, angosto = el.clientWidth < 520, fila = 32;
  const izq = angosto ? 128 : 190;
  const C = lienzo(el, data.length * fila + 40, {t:24, r:56, b:16, l: izq});
  const {g, iw} = C;
  const x = d3.scaleLinear().domain([0, d3.max(data, d => d[cfg.k]) * 1.05]).nice().range([0, iw]);
  const y = d3.scaleBand().domain(data.map(d => d.grupo)).range([0, data.length * fila]).padding(.3);
  g.append("g").attr("class","eje").call(d3.axisTop(x).ticks(angosto ? 3 : 5).tickFormat(v => v + "%").tickSize(0).tickPadding(6)).call(a => a.select(".domain").remove());
  const f = g.selectAll("g.f").data(data).join("g").attr("class", "f").attr("transform", d => `translate(0,${y(d.grupo)})`);
  const b = f.append("rect").attr("height", y.bandwidth()).attr("rx", rBarra(y.bandwidth())).attr("width", d => x(d[cfg.k])).attr("fill", css("--celeste"));
  f.append("text").attr("x", -10).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("text-anchor","end").attr("class","etq").text(L.grupo);
  const v = f.append("text").attr("x", d => x(d[cfg.k]) + 6).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("class","etq-fuerte").text(d => pct(d[cfg.k]));
  if (cfg.ref != null) {
    g.append("line").attr("x1", x(cfg.ref)).attr("x2", x(cfg.ref)).attr("y1", -4).attr("y2", data.length * fila).attr("stroke", css("--ink")).attr("stroke-dasharray","3 3").lower();
    g.append("text").attr("x", x(cfg.ref) + 5).attr("y", data.length * fila + 12).attr("class","etq-suave").text(cfg.refLab);
  }
  if (cfg.anim) {
    b.attr("width", 0).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("width", d => x(d[cfg.k]));
    aparecer(v, 400);
  }
}
Object.assign(MED, {
  rotacion: "edad",
  empleo: "cada_100",
});
Object.assign(DIB, {
  rotacion: a => barrasGrupos(G("rotacion"), {anim:a, data: T.rotacion_laboral.filter(d => d.dimension === MED.rotacion).sort((x, y) => x.orden - y.orden),
    k:"pct_un_anio_o_menos", ref: RO.total, refLab: L.totalRef(RO.total)}),
  desempleo: a => {
    const v = MED.desempleo, el = G("desempleo"), filas = T.prestacion_desempleo_provincias.filter(r => r.codigo_indec !== "00");
    const extra = L.desempleoExtra;
    if (v === "serie") {
      $t("desempleo").textContent = L.desempleoSerie();
      return lineas(el, {anim: a, data: T.prestacion_desempleo, x: "anio", y0: 0, vf: n0, yf: L.desempleoEjeMil,
        xl: L.desempleoAnio,
        series: [{k: "beneficiarios", lab: L.beneficiarios, c: css("--celeste-fuerte")}]});
    }
    if (v === "asalariados") {
      $t("desempleo").textContent = L.desempleoAsalariados();
      return barrasH(el, {anim: a, data: filas, k: "cada_100_asalariados", vf: n1, af: n0, ref: DS.pais_100, refLab: L.paisRef(n1(DS.pais_100)),
        tip: d => L.desempleoTipAsal(d) + extra(d)});
    }
    if (v === "cantidad") {
      const tot = T.prestacion_desempleo_provincias.find(r => r.codigo_indec === "00").beneficiarios;
      $t("desempleo").textContent = textoCantidad(filas, "beneficiarios", L.desempleoCantidad(tot), L.vistaCada1000);
      return barrasH(el, {anim: a, data: filas, k: "beneficiarios", vf: n0, af: ejeMil, tip: L.desempleoTipCant});
    }
    $t("desempleo").textContent = TX.desempleo;
    barrasH(el, {anim: a, data: filas, k: "cada_1000_habitantes", vf: n1, af: n0, ref: DS.pais_1000, refLab: L.paisRef(n1(DS.pais_1000)),
      tip: d => L.desempleoTip(d) + extra(d)});
  },
  empleo: a => ($("clave-empleo").hidden = MED.empleo === "cada_100") ? barrasH(G("empleo"), {anim:a, data: T.empleo_provincias, k:"cada_100", ref: R.empleo.cada_100_pais,
        tip: L.empleoTip100, refLab: L.paisRef(n1(R.empleo.cada_100_pais))})
    : barrasH(G("empleo"), {anim:a, data: T.empleo_provincias, k:"var_12m",
        tip: L.empleoTipVar, vf: v => (v > 0 ? "+" : "") + pct(v), af: v => v + "%",
        mejor: "sube", pais: R.empleo.var_nac}),
});
Object.assign(MED, {
  salarios: "prov",
  desocupacion: "ciudad",
});
Object.assign(DIB, {
  // salarios (etapa 23): por provincia en el último mes sin aguinaldo, o mes a mes en pesos de igual valor con la línea de la provincia elegida
  salarios: conTablas("salarios", () => MED.salarios === "mes" ? ["salarios_serie"] : [], a => {
    const el = G("salarios"), fp0 = T.salarios_provincias.find(r => r.codigo_indec === prov);
    // en inglés, la provincia elegida con su nombre en inglés (los dos topes son los del resumen, en castellano)
    const fp = fp0 && IDIOMA === "en" ? {...fp0, territorio: EN.nom(fp0.territorio)} : fp0;
    let txt = LEAD.salarios(MED.salarios);
    if (MED.salarios === "mes") {
      const suya = fp ? new Map(T.salarios_serie.filter(r => r.codigo_indec === prov).map(r => [r.periodo, r.salario_real])) : null;
      const data = T.salarios_serie.filter(r => r.codigo_indec === "00").map(r => ({periodo: r.periodo, t: tPer(r.periodo), pais: r.salario_real, prov: suya ? suya.get(r.periodo) ?? null : null}));
      if (fp) txt += L.salariosProvMes(fp);
      $t("salarios").textContent = txt;
      return lineas(el, {anim: a, data, x: "t", y0: 0, vf: millonesM, yf: ejeM, xl: L.salariosMes, mensual: true,
        series: [{k: "pais", lab: L.todoElPais, c: NAR}, ...(fp ? [{k: "prov", lab: fp.territorio, c: FRI}] : [])]});
    }
    if (fp && fp0.territorio !== SA.top[0] && fp0.territorio !== SA.bajo[0]) txt += L.salariosProv(fp);
    $t("salarios").textContent = txt;
    barrasH(el, {anim: a, data: T.salarios_provincias.filter(r => r.codigo_indec !== "00"), k: "salario", vf: millonesM, af: ejeM, ref: SA.pais, refLab: L.paisRef(millonesM(SA.pais)), anota: true,
      tip: L.salariosTip});
  }),
  // en los cuadros de las dos fichas de la EPH, la fila de referencia es el total de los 31 aglomerados, no el país (paisLab, revisión del
  // editor de inglés del 28 de noviembre de 2026: decía "País")
  // la informalidad (14 de noviembre de 2026): cada aglomerado de la EPH con la línea de los 31, resaltados los de la provincia elegida, como la
  // desocupación, o el total de los 31 por tipo de trabajo, sexo y edad, en ese orden (sin los trabajadores familiares, informales por definición)
  informalidad: conTablas("informalidad", () => MED.informalidad === "grupo" ? ["informalidad_grupos"] : ["informalidad_aglomerados"], a => {
    const el = G("informalidad");
    if (MED.informalidad === "grupo") {
      $t("informalidad").textContent = L.informalidadGrupo();
      const filas = T.informalidad_grupos.filter(r => r.grupo !== "Trabajadores familiares sin remuneración")
        .map(r => ({...r, codigo_indec: "g" + r.dimension + r.orden, territorio: L.informalidadNombreGrupo(r)}));
      barrasH(el, {anim: a, data: filas, k: "informalidad", vf: pct, af: v => n0(v) + "%", ref: INF.pais, refLab: L.totalRef(INF.pais), paisLab: L.aglomerados31, sinOrden: true,
        l: 150, lAngosto: 118, tip: L.informalidadTipGrupo});
      el.resaltar = null;
      return;
    }
    const filas = T.informalidad_aglomerados.filter(r => r.aglomerado > 0).map(r => ({...r, codigo_indec: "a" + r.aglomerado, territorio: r.nombre}));
    const suyas = prov ? filas.filter(r => String(r.provincias).split(",").includes(prov)) : [];
    let txt = TX.informalidad;
    if (suyas.length === 1 && suyas[0].nombre !== INF.max[0] && suyas[0].nombre !== INF.min[0]) txt += L.unAglomerado(suyas[0], suyas[0].informalidad);
    if (suyas.length > 1) txt += L.variosAglomerados(suyas, "informalidad");
    $t("informalidad").textContent = txt;
    barrasH(el, {anim: a, data: filas, k: "informalidad", vf: pct, af: v => n0(v) + "%", ref: INF.pais, refLab: L.aglomeradosRef(INF.pais), paisLab: L.aglomerados31,
      marcar: new Set(suyas.map(r => r.codigo_indec)), l: 220, lAngosto: 132, corto: L.aglomeradoCorto, tip: L.informalidadTip});
    el.resaltar = null;
  }),
  // la desocupación (plan de mejora, etapa 4): cada aglomerado de la EPH con la línea de los 31, resaltados los de la provincia elegida (se
  // redibuja al cambiarla, como los ingresos por aglomerado), o el total de los 31 trimestre a trimestre
  desocupacion: a => {
    const el = G("desocupacion");
    let txt = LEAD.desocupacion(MED.desocupacion);
    if (MED.desocupacion === "serie") {
      $t("desocupacion").textContent = txt;
      return lineas(el, {anim: a, data: T.desocupacion_serie.map(r => ({...r, t: +r.periodo.slice(2) + (+r.periodo[0] - 1) / 4})), x: "t", y0: 0,
        vf: pct, yf: v => n0(v) + "%", xl: L.trimestre, mensual: true, series: [{k: "desocupacion", lab: L.aglomerados31, c: NAR}]});
    }
    const filas = T.desocupacion_aglomerados.filter(r => r.aglomerado > 0).map(r => ({...r, codigo_indec: "a" + r.aglomerado, territorio: r.nombre}));
    const suyas = prov ? filas.filter(r => String(r.provincias).split(",").includes(prov)) : [];
    if (suyas.length === 1 && suyas[0].nombre !== DSO.max[0] && suyas[0].nombre !== DSO.min[0]) txt += L.unAglomerado(suyas[0], suyas[0].desocupacion);
    if (suyas.length > 1) txt += L.variosAglomerados(suyas, "desocupacion");
    $t("desocupacion").textContent = txt;
    barrasH(el, {anim: a, data: filas, k: "desocupacion", vf: pct, af: v => n0(v) + "%", ref: DSO.pais, refLab: L.aglomeradosRef(DSO.pais), paisLab: L.aglomerados31,
      marcar: new Set(suyas.map(r => r.codigo_indec)), l: 220, lAngosto: 132, corto: L.aglomeradoCorto, tip: L.desocupacionTip});
    el.resaltar = null;
  },
});
// la composición del empleo en todo el país (12 de diciembre de 2026, pedido del autor): los puestos de trabajo del INDEC por trimestre (asalariados
// registrados, no registrados y no asalariados) o los trabajadores registrados de la Secretaría de Trabajo por mes y por modalidad, en capas que
// suman el total. El nombre de cada capa va en un tono que se lee sobre el blanco (ct), como en las exportaciones
const EC = R.empleo_composicion;
const CAPAS_PUESTOS = [["asalariados_registrados", tono("#1F5E97")], ["asalariados_no_registrados", tono("#F6B40E"), "--sol-texto"], ["no_asalariados", tono("#C3CAD2"), "--muted"]];
const CAPAS_REGISTRADOS = [["asalariados_privados", tono("#1F5E97")], ["asalariados_publicos", tono("#74ACDF"), "--celeste-fuerte"], ["monotributo", tono("#F6B40E"), "--sol-texto"],
  ["otras", tono("#C3CAD2"), "--muted"]];
MED["empleo-composicion"] = "puestos";
// "Ver tabla": la tabla de la vista elegida, con las seis modalidades en la de registrados (el gráfico junta tres)
const EC_TABLA = () => MED["empleo-composicion"] === "registrados" ? "empleo_registrado_modalidad" : "empleo_puestos";
// con los nombres de las columnas en castellano y con su unidad (las del CSV no llevan tildes). "periodo" y "mes" quedan: el inglés los lee
const EC_COLS = {
  empleo_puestos: [["total", "total, miles de puestos"], ["asalariados_registrados", "asalariados registrados, miles de puestos"],
    ["asalariados_no_registrados", "asalariados no registrados, miles de puestos"], ["no_asalariados", "no asalariados, miles de puestos"],
    ["pct_asalariados_registrados", "asalariados registrados, % de los puestos"], ["pct_asalariados_no_registrados", "asalariados no registrados, % de los puestos"],
    ["pct_no_asalariados", "no asalariados, % de los puestos"]],
  empleo_registrado_modalidad: [["total", "total, miles de personas"], ["asalariados_privados", "asalariados privados, miles"],
    ["asalariados_publicos", "asalariados públicos, miles"], ["monotributo", "monotributo, miles"], ["casas_particulares", "casas particulares, miles"],
    ["autonomos", "autónomos, miles"], ["monotributo_social", "monotributo social, miles"]]};
TABLA_PROPIA["f-empleo-composicion"] = () => { const n = EC_TABLA(), per = n === "empleo_puestos" ? "periodo" : "mes";
  return cargarTabla(n).then(filas => filas.map(r => Object.fromEntries([[per, r[per]], ...EC_COLS[n].map(([k, nom]) => [nom, r[k]])]))); };
DIB["empleo-composicion"] = conTablas("empleo-composicion", () => MED["empleo-composicion"] === "registrados" ? ["empleo_registrado_modalidad"] : ["empleo_puestos"], a => {
  const el = G("empleo-composicion");
  if (MED["empleo-composicion"] === "registrados") {
    $t("empleo-composicion").textContent = L.composicionRegistrados();
    refrescarTabla("f-empleo-composicion");
    return areasApiladas(el, {anim: a, data: T.empleo_registrado_modalidad.map(r => ({...r, t: tPer(r.mes),
      otras: r.casas_particulares + r.autonomos + r.monotributo_social})), x: "t", xl: L.mesCorto,
      series: CAPAS_REGISTRADOS.map(([k, c, ct]) => ({k, lab: L.capaRegistrados[k], corto: L.capaCorta[k], c, ct})), vf: v => n0(v * 1000), yf: L.ejeMillones, unidad: L.unidadRegistrados});
  }
  $t("empleo-composicion").textContent = L.composicionPuestos();
  refrescarTabla("f-empleo-composicion");
  areasApiladas(el, {anim: a, data: T.empleo_puestos.map(r => ({...r, t: +r.periodo.slice(2) + (+r.periodo[0] - 1) / 4})), x: "t", xl: L.trimestre,
    series: CAPAS_PUESTOS.map(([k, c, ct]) => ({k, lab: L.capaPuestos[k], corto: L.capaCorta[k], c, ct})), vf: v => n0(v * 1000), yf: L.ejeMillones, unidad: L.unidadPuestos});
});
textosParte({
  "empleo-composicion": L.composicionPuestos(),
  "empleo-composicion-nota": `Los puestos de trabajo son la estimación del INDEC para todo el país, las ciudades y el campo, con la Encuesta Permanente de Hogares, ` +
    `otras encuestas y censos, y los registros del SIPA y del sector público. Son puestos y no personas: quien tiene dos trabajos cuenta dos veces. Un asalariado ` +
    `registrado es el que tiene descuento jubilatorio. Los no asalariados son los trabajadores por cuenta propia, los patrones y los familiares sin remuneración, ` +
    `registrados o no, porque la cuenta no los separa: esa capa no es empleo informal. Quien trabaja por su cuenta para un solo cliente puede quedar contado ` +
    `como asalariado no registrado. ` +
    `Los trabajadores registrados son de la Secretaría de Trabajo, con los registros del SIPA y el padrón de ARCA, y cuentan a cada persona una sola vez, en su ` +
    `modalidad principal, con este orden de prioridad: asalariado privado, asalariado público, monotributo, autónomo, casas particulares y monotributo social. Incluyen a los ` +
    `empleados públicos de las provincias cuyas cajas de jubilación no pasaron a la Nación, que no aportan al SIPA: por eso no coinciden con las cifras de ` +
    `aportantes al SIPA. En el gráfico, los trabajadores de casas particulares, los autónomos y el monotributo social van juntos en otras modalidades. Los monotributistas, los autónomos y los trabajadores de casas ` +
    `particulares cuentan si aportaron en alguno de los últimos tres meses, y los últimos doce meses son provisorios. Las dos series cambian con la época del año: ` +
    `por eso se compara el mismo trimestre o el mismo mes. La de puestos empieza en ${EC.p_desde} y la de registrados en ${EC.r_desde}. La parte de los ocupados ` +
    `con un empleo informal en los 31 aglomerados urbanos, que mide otra cosa con otra encuesta, está en la ficha anterior. Estos datos no dicen cuánto se gana ni cuántas horas se trabaja.`,
});
MED.desempleo = "habitantes";
};
