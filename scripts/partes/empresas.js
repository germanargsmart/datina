// Parte de datina.js que usa solo empresas.html (Empresas): los textos y los gráficos de sus fichas. Plan técnico, fase 5 (25 de noviembre
// de 2026): 03_construir_sitio.py la publica en sitio/partes/empresas.js, achicada como datina.js, y solo esa página la pide, antes de datina.js.
// Acá solo se anota: datina.js la corre con parte("empresas") antes de cambiarVista, después de todos los gráficos del núcleo, así que tiene a
// mano todo lo que datina.js definió antes. Lleva, en el orden en que estaban, las entradas de esta página que estaban en los objetos grandes
// de datina.js (DIB, MED, TABLA_PROPIA, las notas de TX que no lee la lupa y, si hay, las de LEAD que no usa ningún texto del núcleo),
// dentro de un Object.assign, o de textosParte para los textos (los suma a TX y los escribe en su lugar), y los nombres que solo usan
// ellas. Quedan en datina.js los textos que la lupa lee de TX en todas las páginas (los que nombra el índice del sitio, con los de LEAD
// que usan) y lo que leen otras páginas. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["empresas"] = () => {
// los textos de los gráficos de esta página (rótulos, cuadros al pasar el mouse y lo que suma el texto con una provincia elegida): en
// inglés, scripts/en/partes/empresas.js los reemplaza por los suyos, con las mismas claves (docs/roadmap/INGLES.md)
const L = TXP.empresas = {
  pais: v => `País ${v}`,
  empTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_1000_hab)} cada 1.000 habitantes<br>${n0(d.empleadores)} empleadores`,
  empTipVar: d => `<b>${d.territorio}</b><br>${n0(d.empleadores)} empleadores en ${EMR.mes}<br>${n0(d.empleadores_hace12)} en ${EMR.mes_prev}`,
  empleadores: "Empleadores", mesPer,
  aperturas: "Aperturas", cierres: "Cierres",
  sectores: [["pct_servicios", "Servicios"], ["pct_comercio", "Comercio"], ["pct_industria_mineria_energia", "Industria, minería y energía"],
    ["pct_construccion", "Construcción"], ["pct_agro", "Agro y pesca"]],
  tamanos: [["pct_micro", "Micro"], ["pct_pequenas", "Pequeñas"], ["pct_medianas", "Medianas"], ["pct_grandes", "Grandes"]],
  provSec: fp => ` En ${fp.territorio}, el ${pct(fp.pct_servicios)} eran de servicios y el ${pct(fp.pct_agro)} del agro y la pesca.`,
  provTam: fp => ` En ${fp.territorio}, el ${pct(fp.pct_micro)} eran microempresas y el ${pct(fp.pct_grandes)}, grandes.`,
  socTodas: "Sociedades comerciales", socTodasCorto: "Todas", sas: "SAS",
  socProv: fp => ` En ${fp.territorio}, ${n1(fp.cada_100000)} cada 100.000 habitantes (${n0(fp.sociedades)} sociedades).`,
  socTip: d => `<b>${d.territorio}</b><br>${n0(d.sociedades)} sociedades nuevas en ${SOC.anio}<br>${n1(d.cada_100000)} cada 100.000 habitantes<br>` +
    `${pct(d.pct_sas)} SAS<br>${n0(d.sociedades_anterior)} en ${SOC.anio - 1}`,
};
textosParte({
  "empresas-nota": `Un empleador es acá una empresa o entidad con al menos una persona en su nómina y un contrato vigente con una aseguradora de riesgos del trabajo (ART), o con autoseguro, según la Superintendencia de Riesgos del Trabajo (SRT). Incluye organismos públicos. No incluye a quienes emplean en casas particulares ni a quienes trabajan por su cuenta sin empleados. ` +
    `Cada uno cuenta en todas las provincias donde declara personal, así que las provincias suman más que el país. En el total del país cuenta una sola vez. Un empleador deja de contarse cuando cierra, y también cuando se queda sin personal o sin contrato. ` +
    `La SRT corrige los meses anteriores en cada publicación. La población es la proyección del INDEC para ${R.anio_pob_ficha.empleadores_provincias}, el año del dato.`,
  "dinamica-nota": `Se cuentan las empresas locales: cada empresa es local en la provincia donde declara la mayor parte de su personal, así que las provincias suman el total del país. Una empresa abre cuando declara personal por primera vez. Se considera que cerró cuando pasan cuatro trimestres seguidos, un año, sin que declare personal ocupado, y el cierre se fecha en el primero de esos trimestres: por eso la serie termina un año antes que la del empleo. El OEDE no marca ese último año como provisorio. ` +
    `Las tasas dividen aperturas y cierres por todas las empresas activas en el año, incluidas las que abrieron y las que cerraron. La vista por provincia muestra el cambio neto de ${EM.ult}. El OEDE separa la provincia de Buenos Aires en partidos del Gran Buenos Aires y resto, que acá se suman.`,
  "empresas-tamano-nota": `Empresas privadas con al menos una persona en relación de dependencia ` +
    `declarada en el SIPA, según el Observatorio de Empleo y Dinámica Empresarial. No cuenta a quienes trabajan por su cuenta sin empleados. Una empresa con ` +
    `personal en varias provincias cuenta en cada una, y el país suma las provincias: por eso la tabla da más empresas que las que hay en el país. ` +
    `El OEDE separa la provincia de Buenos Aires en partidos del Gran Buenos Aires y resto, y una empresa con personal en las dos partes cuenta dos veces: ` +
    `sus cantidades en la tabla son un máximo. El ` +
    `tamaño es el de toda la empresa, según su personal promedio de los últimos cuatro trimestres, con topes distintos en cada rama: en el comercio minorista, ` +
    `una microempresa tiene hasta 5 personas, una pequeña hasta 26 y una mediana hasta 100. El OEDE clasifica por tamaño solo a la industria, el comercio y ` +
    `los servicios, el ${pct(EM.tam_cubre)} de las empresas del país: el agro, la minería, la construcción y la electricidad, gas y agua no entran en esa vista.`,
  "sociedades-nota": `Sociedades comerciales de la Ley General de Sociedades (anónimas, de responsabilidad ` +
    `limitada, de la Sección IV y las demás de esa ley) y sociedades por acciones simplificadas, por el año de su contrato social y la provincia de ` +
    `su domicilio fiscal, según el Registro Nacional de Sociedades del Ministerio de Justicia (registro de ${SOC.registro}). Cada sociedad se cuenta ` +
    `una vez, aunque tenga varias actividades. No incluye asociaciones civiles, fundaciones, cooperativas, mutuales ni sucursales de empresas ` +
    `extranjeras. El domicilio fiscal puede no ser donde la sociedad trabaja. Las que se dieron de baja pueden no estar en el registro. Cada ` +
    `100.000 habitantes, con la población del INDEC de ${SOC.anio}.`,
});
Object.assign(MED, {
  empresas: "cada_1000",
  dinamica: "pais",
});
Object.assign(DIB, {
  // los empleadores de la SRT (27 de diciembre de 2026): cada provincia por habitante o su cambio en un año, y el país mes por mes
  empresas: conTablas("empresas", () => MED.empresas === "serie" ? ["empleadores_pais"] : [], a => {
    const v = MED.empresas, el = G("empresas");
    $("clave-empresas").hidden = v !== "var_12m";
    $t("empresas").textContent = LEAD.empresas(v);
    if (v === "serie") return lineas(el, {anim: a, data: T.empleadores_pais.map(r => ({...r, t: tPer(r.periodo)})), x: "t", y0: 0, vf: n0, yf: ejeMil,
      xl: r => L.mesPer(r.periodo), mensual: true, series: [{k: "empleadores", lab: L.empleadores, c: css("--celeste-fuerte")}]});
    // con un decimal, como se escribe: un cambio de dos empleadores (Neuquén, septiembre de 2026) es 0% y va sin color
    if (v === "var_12m") return barrasH(el, {anim: a, data: T.empleadores_provincias.map(r => ({...r, var_12m: Math.round(r.var_12m * 10) / 10})), k: "var_12m",
      tip: L.empTipVar, vf: x => (x > 0 ? "+" : "") + pct(x), af: x => x + "%", mejor: "sube", pais: EMR.var});
    barrasH(el, {anim: a, data: T.empleadores_provincias, k: "cada_1000_hab", ref: EMR.pais_1000, tip: L.empTip, refLab: L.pais(n1(EMR.pais_1000))});
  }),
  dinamica: a => ($("clave-dinamica").hidden = MED.dinamica === "pais") ? lineas(G("dinamica"), {anim:a, data: T.empresas_serie_pais, x:"anio", y0:0, vf: pct, yf: v => v + "%",
        series: [{k:"tasa_entrada", c: css("--celeste-fuerte"), lab: L.aperturas}, {k:"tasa_salida", c: css("--sol-fuerte"), lab: L.cierres}]})
    : barrasH(G("dinamica"), {anim:a, data: T.empresas_provincias, k:`tasa_neta_${EM.ult}`, vf: v => (v > 0 ? "+" : "") + pct(v), af: v => v + "%",
        ref: EM.neta, refLab: L.pais(pct(EM.neta)), mejor: "sube"}),
});
Object.assign(MED, {
  sociedades: "prov",
  "empresas-tamano": "tam",
});
Object.assign(DIB, {
  // las empresas por tamaño o por sector (plan de mejora, etapa 4): barras apiladas, el país arriba y las provincias por la primera parte
  "empresas-tamano": conTablas("empresas-tamano", ["empresas_tamano_sector"], a => {
    const v = MED["empresas-tamano"], el = G("empresas-tamano"), fp = T.empresas_tamano_sector.find(r => r.codigo_indec === prov);
    // los nombres de cada parte salen de L (sectores y tamanos), en el mismo orden
    const lab = (lista, k) => Object.fromEntries(L[lista])[k];
    const cl = v === "sec"
      ? [{k: "pct_servicios", lab: lab("sectores", "pct_servicios"), c: "#2C74B5"}, {k: "pct_comercio", lab: lab("sectores", "pct_comercio"), c: "#74ACDF", texto: "#18212B"},
        {k: "pct_industria_mineria_energia", lab: lab("sectores", "pct_industria_mineria_energia"), c: "#1F5E97"},
        {k: "pct_construccion", lab: lab("sectores", "pct_construccion"), c: "#C3CAD2", texto: "#18212B"}, {k: "pct_agro", lab: lab("sectores", "pct_agro"), c: "#F6B40E", texto: "#18212B"}]
      : [{k: "pct_micro", lab: lab("tamanos", "pct_micro"), c: "#C6DCF1", texto: "#18212B"}, {k: "pct_pequenas", lab: lab("tamanos", "pct_pequenas"), c: "#74ACDF", texto: "#18212B"},
        {k: "pct_medianas", lab: lab("tamanos", "pct_medianas"), c: "#2C74B5"}, {k: "pct_grandes", lab: lab("tamanos", "pct_grandes"), c: "#1F5E97"}];
    leyenda("empresas-tamano-ley", cl);
    let txt = LEAD["empresas-tamano"](v);
    if (fp) txt += v === "sec" ? L.provSec(fp) : L.provTam(fp);
    $t("empresas-tamano").textContent = txt;
    const pais = T.empresas_tamano_sector.find(r => r.codigo_indec === "00");
    // los valores con un decimal, como el texto y la cifra destacada
    apiladasH(el, {anim: a, claves: cl, valF: n1, data: [pais, ...T.empresas_tamano_sector.filter(r => r.codigo_indec !== "00").sort((p, q) => q[cl[0].k] - p[cl[0].k])]});
  }),
  // las sociedades nuevas (plan de mejora, sección 10, 31 de octubre de 2026): cada provincia con la línea del país, o el país año por año,
  // con las SAS aparte
  sociedades: a => {
    const v = MED.sociedades, el = G("sociedades"), fp = T.sociedades_provincias.find(r => r.codigo_indec === prov);
    let txt = LEAD.sociedades(v);
    if (v === "serie") {
      $t("sociedades").textContent = txt;
      return lineas(el, {anim: a, data: T.sociedades_pais, x: "anio", y0: 0, vf: n0, yf: ejeMil, xl: r => String(r.anio),
        series: [{k: "sociedades", lab: L.socTodas, corto: L.socTodasCorto, c: NAR}, {k: "sas", lab: L.sas, corto: L.sas, c: FRI}]});
    }
    if (fp && ![SOC.top[0], SOC.top2[0], SOC.bajo[0]].includes(fp.territorio))
      txt += L.socProv(fp);
    $t("sociedades").textContent = txt;
    barrasH(el, {anim: a, data: T.sociedades_provincias, k: "cada_100000", vf: n1, af: n0, ref: SOC.pais, refLab: L.pais(n1(SOC.pais)), tip: L.socTip});
  },
});
};
