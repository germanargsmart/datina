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
const L = textosDe("empresas", {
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
  // las grandes empresas de cada provincia
  nomTerr: t => t,
  geNinguna: "Ninguna confirmada",
  geDonde: "Dónde produce:",
  geElegida: "La provincia elegida",
  geCuantas: n => n === 1 ? "Una gran empresa en la lista" : `${n} grandes empresas en la lista`,
  geQue: r => `${esc(r.actividad)}, ${esc(r.lugar)}${L.geGrupo(r)}`,
  geQueMin: r => `${esc(r.actividad.charAt(0).toLowerCase() + r.actividad.slice(1))}, ${esc(r.lugar)}${L.geGrupo(r)}`,
  // el dueño, cuando el nombre de la empresa no lo dice
  geGrupo: r => r.empresa.includes(r.grupo) ? "" : ` (del grupo ${esc(r.grupo)})`,
  gePrimera: r => `Primera en ${r.primera_en}: ${pct(r.primera_pct)} ${/petróleo|gas/.test(r.primera_en) ? `en los doce meses hasta ${GEM.pet_mes}` : `en ${r.primera_anio}`}`,
  geFuentes: r => `<a href="${esc(r.fuente)}" target="_blank" rel="noopener">Fuente</a>${r.senal_fuente === r.fuente ? "" : `, <a href="${esc(r.senal_fuente)}" target="_blank" rel="noopener">última señal, ${geMes(r.senal_fecha)}</a>`}`,
  geOtras: "También producen acá",
  geHechos: `Con una parada, un recorte o un cierre en ${GEM.anio}`,
  geHecho: r => `<a href="${esc(r.hecho_fuente)}" target="_blank" rel="noopener">${esc(r.hecho)}</a>`,
  geMapa: g => g ? `Mapa: las provincias donde produce ${g}` : "Mapa: hasta tres grandes empresas que producen en cada provincia",
  geTip: (t, xs) => `<b>${t}</b><br>${xs.map(r => esc(r.empresa)).join(", ") || "Ninguna confirmada"}`,
  geLeyFab: "Con al menos una fábrica",
  geLeySin: "Solo yacimientos, minas, campos, centrales o puertos",
  geLeyPri: "Primera en su actividad, con una medida oficial o del sector",
  geOrden: "Los nombres van en orden alfabético, no por tamaño.",
  geLeyGrupo: g => `En azul, las provincias donde produce ${esc(g)}. Si no está entre las tres del mapa, figura en el detalle de la provincia.`,
  geTexto: (g, c, xs) => {
    const [a, b] = GEM.grupos, sig = GEM.grupos.filter(x => x !== a && x[1] === b[1]).map(x => x[0]), e = g && GEM.grupos.find(x => x[0] === g), t = xs.filter(r => r.en_el_mapa === "sí").map(r => r.empresa), otras = xs.length - t.length;
    return (e ? `${e[0]} produce en ${e[1]} de las 24 jurisdicciones${e[2] ? ", siempre con una fábrica" : ""}. `
      : `${a[0]} es el grupo que produce en más jurisdicciones: ${a[1]} de las 24${a[2] ? ", siempre con una fábrica" : ""}. ${sig.length > 1 ? `Le siguen ${lista(sig)}, en ${b[1]} cada uno` : `Le sigue ${b[0]}, en ${b[1]}`}. `) +
      (!c ? "" : t.length ? `En ${NOMBRES[c]}, el mapa muestra ${t.length === 1 ? "una" : t.length === 2 ? "dos" : "tres"}: ${lista(t)}${otras ? `. La lista suma ${otras === 1 ? "otra" : `otras ${otras}`}` : ""}.`
        : `En ${NOMBRES[c]} no encontramos ninguna confirmada.`);
  },
  // quién lidera en cada provincia
  liNo: {petroleo: "No produce petróleo", gas: "No produce gas"},
  liPer: k => ({petroleo: "Qué parte del petróleo de cada provincia sale de las áreas que opera cada empresa", gas: "Qué parte del gas de cada provincia sale de las áreas que opera cada empresa",
    nafta: "Qué parte de la nafta y el gasoil que se venden al público en cada provincia es de cada petrolera", bancos: "Qué parte de las sucursales bancarias de cada provincia es de cada entidad",
    autos: "Qué parte de los vehículos nuevos inscriptos en cada provincia es de cada marca"})[k] + (LID[k].desde === LID[k].hasta ? `, ${LID[k].hasta}` : `, ${LID[k].desde} a ${LID[k].hasta}`),
  liMapa: k => `Mapa: ${({petroleo: "la empresa que más petróleo produce", gas: "la empresa que más gas produce", nafta: "la petrolera que más nafta y gasoil vende", bancos: "la entidad con más sucursales", autos: "la marca con más autos nuevos inscriptos"})[k]} en cada provincia`,
  liIgual: e => `, casi igual que ${e}`, liDespues: e => `Después, ${e}`,
  liTip: (t, xs, no) => `<b>${t}</b><br>${xs.length ? xs.map(r => `${esc(r.empresa)}, ${pct(r.pct)}`).join("<br>") : no}`,
  liDetalle: (k, n) => `${({petroleo: "Petróleo", gas: "Gas", nafta: "Nafta y gasoil", bancos: "Bancos", autos: "Autos nuevos"})[k]}: ${n === 1 ? "una sola empresa" : `las ${["", "", "dos", "tres", "cuatro", "cinco"][n]} primeras`}`,
  liParte: k => ({petroleo: "Parte de la producción de petróleo de la provincia", gas: "Parte de la producción de gas de la provincia", nafta: "Parte de la venta de nafta y gasoil al público en la provincia",
    bancos: "Parte de las sucursales de la provincia", autos: "Parte de las inscripciones de la provincia"})[k],
  liLeyUna: "Lidera en una sola", liLeyOtras: "Las demás", liLeyVeces: (e, n) => `${esc(e)} (${n})`, liLeyMas: e => `Más oscuro, más parte de ${esc(e)}`, liLeyMasNoche: e => `Más claro, más parte de ${esc(e)}`,
  liTexto: (k, c, xs) => {
    const {jur, primeras: p} = LID[k], [e, n, cods] = p[0], solas = p.filter(x => x[1] === 1).length, medio = p.slice(1).filter(x => x[1] > 1);
    const que = ({petroleo: "la que más petróleo produce", gas: "la que más gas produce", nafta: "la que más nafta y gasoil vende al público", bancos: "el que tiene más sucursales", autos: "la marca con más autos nuevos inscriptos"})[k];
    const donde = ({petroleo: `las ${jur} provincias petroleras`, gas: `las ${jur} provincias gasíferas`})[k] || `las ${jur} jurisdicciones`;
    return (n === jur ? `${e} es ${que} en ${donde}.` : `${e} es ${que} en ${n} de ${donde}${n < 6 ? `: ${lista(cods.map(x => NOMBRES[x]))}` : ""}.` + (medio.length ? ` Le ${medio.length > 1 ? "siguen" : "sigue"} ${lista(medio.map(x => `${x[0]} (en ${x[1]})`))}.` : "") +
        (solas > 1 ? ` En las otras ${solas}, lidera ${k === "bancos" ? "uno distinto" : "una distinta"} en cada una.` : solas ? ` En la otra lidera ${p.at(-1)[0]}.` : "")) +
      (!c ? "" : !xs.length ? ` ${NOMBRES[c]} no produce ${k === "gas" ? "gas" : "petróleo"}.` : ` En ${NOMBRES[c]}, ${xs[0].empresa} tiene el ${pct(xs[0].pct)}${xs[1] ? ` y ${xs[1].empresa}, el ${pct(xs[1].pct)}` : ""}.`);
  },
});
// "2026-09-15" o "2026-09": septiembre de 2026. Con el año solo, el año
const geMes = f => f.length > 4 ? mesPer(f.slice(0, 7)) : f;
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
  "grandes-empresas-nota": `No es un orden de tamaño: ningún organismo publica cuánto vende cada empresa en cada provincia, porque lo que declara es secreto. Una empresa entra si está en la lista de empresas grandes de ARCA (altas de ${GEM.arca}) ` +
    `y tiene en la provincia un establecimiento que produce, con una fuente pública y una señal de ${GEM.anio} de que sigue en marcha. Para ARCA, una empresa es grande por sus ventas de todo el país, no por las de la provincia. ` +
    `Las empresas de un mismo dueño cuentan como un grupo, y Mastellone, que es de Arcor y Danone por partes iguales, cuenta aparte. Las tres del mapa las elige Datina: primero las fábricas, de industrias distintas cuando las hay, y una sola por grupo. Van en orden alfabético. ` +
    `No van en el mapa las que en ${GEM.anio} pararon cuatro semanas o más, redujeron o suspendieron al menos el 10% de su personal en la provincia o cerraron una de sus plantas ahí: figuran aparte, con su fuente. Son las que encontramos, y puede haber otras. ` +
    `No incluye bancos, comercios ni servicios. La marca amarilla en petróleo y gas sale de lo que declaró cada empresa en la provincia, la misma cuenta que la ficha siguiente. La lista no se actualiza sola: Datina la revisa cada seis meses.`,
  "empresas-lideres-nota": `Cada botón mide una cosa distinta, y ninguna es la facturación: ningún organismo publica cuánto vende cada empresa en cada provincia. Petróleo y gas: cuenta la empresa que opera el área y declara lo que produce, y puede tener socias. ` +
    `No incluye lo que se extrae en el mar bajo jurisdicción nacional. Las empresas que en esos meses se fusionaron o cambiaron de nombre cuentan como una sola. Nafta y gasoil: metros cúbicos vendidos al público, con la marca de la petrolera que los vende, ` +
    `que no siempre es la dueña de la estación. Pan American Energy vende con la marca Axion, Trafigura con Puma y Delta Patagonia con Gulf. Bancos: cuenta sucursales de bancos y de compañías financieras, y no mide depósitos, préstamos ni clientes. ` +
    `Autos nuevos: incluye camionetas, camiones, acoplados y otros vehículos, fabricados en el país o importados. Cada uno cuenta en la provincia del registro donde se inscribió, que puede no ser donde circula. ` +
    `"Casi igual" quiere decir que la diferencia con la segunda es de menos de un punto porcentual.`,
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
      ? [{k: "pct_servicios", lab: lab("sectores", "pct_servicios"), c: tono("#2C74B5")}, {k: "pct_comercio", lab: lab("sectores", "pct_comercio"), c: tono("#74ACDF", "junto")},
        {k: "pct_industria_mineria_energia", lab: lab("sectores", "pct_industria_mineria_energia"), c: tono("#1F5E97")},
        {k: "pct_construccion", lab: lab("sectores", "pct_construccion"), c: tono("#C3CAD2")}, {k: "pct_agro", lab: lab("sectores", "pct_agro"), c: tono("#F6B40E")}]
      : [{k: "pct_micro", lab: lab("tamanos", "pct_micro"), c: tono("#C6DCF1", "junto")}, {k: "pct_pequenas", lab: lab("tamanos", "pct_pequenas"), c: tono("#74ACDF", "junto")},
        {k: "pct_medianas", lab: lab("tamanos", "pct_medianas"), c: tono("#2C74B5")}, {k: "pct_grandes", lab: lab("tamanos", "pct_grandes"), c: tono("#1F5E97")}];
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
/* Las grandes empresas de cada provincia (28 de diciembre de 2026, docs/roadmap/GRANDES_EMPRESAS.md): el mapa con nombres que eligió el autor. Con lugar
   (desde 760 píxeles), los nombres van a los costados del mapa, cada uno unido a su provincia, y al lado, el detalle de la elegida con la fuente de cada
   una. En pantallas chicas, el mapa solo, el detalle y la lista de las 24. El mapa, la lista y el selector eligen lo mismo, y no cambian la provincia de
   "Tu provincia". Los botones de arriba marcan dónde está cada grupo. Cada texto se dibuja a su tamaño real, medido con la letra de la página */
const GE = {grupo: null}, GE_IZQ = ["38", "66", "10", "90", "46", "70", "74", "50", "58", "62", "26", "78"], GE_LETRA = 14, GE_ANCHO = 760, GE_MAPA = 340;
const selGrandes = $("grandes-prov-sel");
const geFilas = c => T.grandes_empresas.filter(r => r.codigo_indec === c), geTres = c => geFilas(c).filter(r => r.en_el_mapa === "sí");
const geColor = c => GE.grupo ? (geFilas(c).some(r => r.grupo === GE.grupo) ? css("--azul-hondo") : css("--superficie-3")) : geFilas(c).some(r => r.tipo === "fábrica") ? COLORES_DEP[1] : COLORES_DEP[0];
const gePunto = r => r.primera_en ? `<span class="ge-punto" aria-hidden="true"></span>` : "";
// los nombres de una provincia en renglones que entran en su columna
const geLienzo = document.createElement("canvas").getContext("2d");
function geRenglones(xs, ancho) {
  geLienzo.font = `600 ${GE_LETRA}px ${css("--f")}`;
  const l = [[]];
  xs.forEach(x => {
    const p = [...l.at(-1), x];
    if (l.at(-1).length && geLienzo.measureText(p.map(y => (y.primera_en ? "● " : "") + y.empresa).join(", ") + ",").width > ancho) l.push([x]); else l[l.length - 1] = p;
  });
  return l;
}
// el mapa con los nombres a los costados (nombres = true) o solo. Lo usan las dos fichas: grandes empresas y quién lidera. d: el color de cada
// provincia, cuántos renglones lleva su nombre y quién los escribe, qué dice al pasar el mouse y a quién avisa al elegir una
function mapaConNombres(caja, w, nombres, imagen, d) {
  const cods = GEO.features.map(f => f.properties.codigo_indec), lado = nombres ? (w - GE_MAPA) / 2 - 10 : 0;
  const alto = c => 24 + 17 * d.renglones(c, lado - 14);
  const izq = cods.filter(c => GE_IZQ.includes(c)), der = cods.filter(c => !GE_IZQ.includes(c));
  const h = nombres ? Math.max(720, ...[izq, der].map(l => d3.sum(l, alto) + l.length * 8 + 8)) : Math.round(Math.min(w, 300) * 1.62);
  const mw = nombres ? GE_MAPA : Math.min(w, 300), x0 = (w - mw) / 2;
  const svg = d3.select(caja).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("role", "img").attr("aria-label", d.titulo);
  const proy = d3.geoMercator().fitExtent([[x0 + 4, 10], [x0 + mw - 4, h - 10]], GEO), camino = d3.geoPath(proy);
  const provs = svg.append("g").selectAll("path").data(GEO.features).join("path").attr("class", "ge-prov").attr("d", camino).attr("fill", f => d.color(f.properties.codigo_indec));
  // el centro de cada provincia: el del trozo más grande, para que el de Tierra del Fuego no caiga en el mar
  const centro = Object.fromEntries(GEO.features.map(f => {
    const g = f.geometry, partes = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    const p = d3.greatest(partes.map(c => ({type: "Polygon", coordinates: c})), q => camino.area(q));
    return [f.properties.codigo_indec, camino.centroid(p)];
  }));
  const grupos = [];
  if (nombres) [[izq, true], [der, false]].forEach(([l, esIzq]) => {
    l = [...l].sort((a, b) => centro[a][1] - centro[b][1]);
    const aire = (h - 8 - d3.sum(l, alto)) / l.length;
    let ac = 4;
    l.forEach(c => {
      const paso = alto(c) + aire, y = ac + paso / 2, x = esIzq ? lado : w - lado, xt = esIzq ? x - 8 : x + 8, an = esIzq ? "end" : "start", y1 = y - 17 * d.renglones(c, lado - 14) / 2 + 3;
      ac += paso;
      const g = svg.append("g").attr("class", "ge-l").datum({c});
      g.append("rect").attr("x", esIzq ? 0 : x).attr("y", y - paso / 2 + 1).attr("width", lado).attr("height", paso - 2).attr("rx", 8);
      g.append("path").attr("d", `M${esIzq ? x + 4 : x - 4} ${y}L${esIzq ? x + 14 : x - 14} ${y}L${centro[c][0]} ${centro[c][1]}`);
      g.append("circle").attr("cx", centro[c][0]).attr("cy", centro[c][1]).attr("r", 2.5);
      const texto = (i, clase) => g.append("text").attr("class", clase).attr("x", xt).attr("y", y1 + 17 * i).attr("text-anchor", an);
      texto(0, "ge-a").text(L.nomTerr(NOMBRES[c]));
      d.escribir(c, texto, lado - 14, {g, x: x - 2, y: y1 - 11});
      grupos.push(g);
    });
  });
  if (!imagen) {
    provs.on("click", (ev, f) => d.elegir(f.properties.codigo_indec));
    grupos.forEach(g => g.on("click", (ev, x) => d.elegir(x.c)));
    if (!nombres) provs.on("pointermove", (ev, f) => { const el = caja.closest(".grafico"), [x, y] = d3.pointer(ev, el); mostrarTip(el, d.tip(f.properties.codigo_indec), x, y); }).on("pointerleave", ocultarSiMouse);
  }
  return k => { provs.classed("elegida", f => f.properties.codigo_indec === k).filter(".elegida").raise(); grupos.forEach(g => {
    const si = g.datum().c === k; g.classed("elegida", si);
    // la línea y el punto, solo los de la elegida, como en la maqueta que eligió el autor: las 24 a la vez tapaban el mapa
    g.selectAll("path,circle").attr("display", si ? null : "none");
  }); };
}
const geMapa = (caja, w, nombres, imagen) => mapaConNombres(caja, w, nombres, imagen, {
  titulo: L.geMapa(GE.grupo), color: geColor, elegir: c => G("grandes-empresas").elegir(c), tip: c => L.geTip(NOMBRES[c], geTres(c)),
  renglones: (c, ancho) => Math.max(1, geRenglones(geTres(c), ancho).length),
  escribir: (c, texto, ancho) => {
    const ls = geRenglones(geTres(c), ancho);
    if (!ls[0].length) { texto(1, "ge-a").text(L.geNinguna); return; }
    ls.forEach((ren, i) => {
      const t = texto(i + 1, "ge-b");
      ren.forEach((r, j) => {
        if (r.primera_en) t.append("tspan").attr("class", "ge-sol").text("● ");
        t.append("tspan").attr("class", GE.grupo && r.grupo === GE.grupo ? "ge-si" : null).text(r.empresa + (j < ren.length - 1 ? ", " : i < ls.length - 1 ? "," : ""));
      });
    });
  },
});
const geItem = r => `<li><b>${esc(r.empresa)}</b><p>${L.geQue(r)}</p>${r.primera_en ? `<p class="ge-pri">${gePunto(r)}${L.gePrimera(r)}</p>` : ""}<p class="ge-fu">${L.geFuentes(r)}</p></li>`;
function geDetalle(c) {
  const xs = geFilas(c), t = geTres(c), otras = xs.filter(r => r.en_el_mapa !== "sí" && !r.hecho), hechos = xs.filter(r => r.hecho);
  return `<div class="tt-c-cab">${bandera(c)}<div><h3>${L.nomTerr(NOMBRES[c])}</h3><p>${L.geCuantas(xs.length)}</p></div></div>` + (t.length ? `<ul class="ge-items">${t.map(geItem).join("")}</ul>` : "") +
    (otras.length ? `<h4>${L.geOtras}</h4><ul class="ge-otras">${otras.map(r => `<li>${gePunto(r)}<b>${esc(r.empresa)}</b>, ${L.geQueMin(r)}</li>`).join("")}</ul>` : "") +
    (hechos.length ? `<h4>${L.geHechos}</h4><ul class="ge-otras">${hechos.map(r => `<li><b>${esc(r.empresa)}</b>, ${L.geQueMin(r)}. ${L.geHecho(r)}</li>`).join("")}</ul>` : "");
}
function grandesEmpresas() {
  const el = G("grandes-empresas"); if (!el) return;
  if (!GEO) { if (!el.querySelector("svg")) esperando(el); cargarGeo().then(grandesEmpresas).catch(() => sinDatos(el, tr("No se pudo cargar el mapa."))); return; }
  const cods = [...PROV].map(([c]) => c).sort((a, b) => L.nomTerr(NOMBRES[a]).localeCompare(L.nomTerr(NOMBRES[b]), IDIOMA));
  if (!selGrandes.options.length) { cods.forEach(c => selGrandes.add(new Option(L.nomTerr(NOMBRES[c]), c))); selGrandes.addEventListener("change", () => el.elegir(selGrandes.value)); }
  const a = el.contains(document.activeElement) ? document.activeElement : null, conFoco = !a ? null : a.dataset.k ? `[data-k="${a.dataset.k}"]` : a.dataset.gr ? `[data-gr="${a.dataset.gr}"]` : null;
  const ancho = el.clientWidth >= GE_ANCHO + 344, nombres = (ancho ? el.clientWidth - 320 - 24 : el.clientWidth) >= GE_ANCHO, chips = GEM.grupos.filter(g => g[1] > 3).slice(0, nombres ? 7 : 4);
  el.removeAttribute("aria-busy"); el.resaltar = () => {};
  el.innerHTML = `<div class="ge-donde" role="group" aria-label="${esc(L.geDonde)}"><span>${L.geDonde}</span>${chips.map(([g, n]) => `<button type="button" class="boton chico" data-gr="${esc(g)}" aria-pressed="${g === GE.grupo}">${esc(g)} (${n})</button>`).join("")}</div>` +
    `<div class="ge-tablero${ancho ? " ge-ancho" : ""}"><div><div class="ge-mapa"></div><p class="ge-ley"></p></div><section class="ge-detalle" aria-label="${esc(L.geElegida)}"></section>` +
    (nombres ? "" : `<ol class="ge-lista">${cods.map(c => `<li><button type="button" data-k="${c}">${bandera(c)}<span><small>${L.nomTerr(NOMBRES[c])}</small>${geTres(c).length ? geTres(c).map(r => `<b${GE.grupo === r.grupo ? ` class="ge-si"` : ""}>${gePunto(r)}${esc(r.empresa)}</b>`).join(", ") : L.geNinguna}</span></button></li>`).join("")}</ol>`) +
    `</div>`;
  const caja = el.querySelector(".ge-mapa"), det = el.querySelector(".ge-detalle"), w = caja.clientWidth;
  let marcar = geMapa(caja, w, nombres);
  const pintar = k => {
    marcar(k); det.innerHTML = geDetalle(k); selGrandes.value = k;
    el.querySelectorAll(".ge-lista button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
    el.querySelector(".ge-ley").innerHTML = GE.grupo ? L.geLeyGrupo(GE.grupo) : `<span><i style="background:${COLORES_DEP[1]}"></i>${L.geLeyFab}</span><span><i style="background:${COLORES_DEP[0]}"></i>${L.geLeySin}</span><span><i class="ge-punto"></i>${L.geLeyPri}</span><span>${L.geOrden}</span>`;
    $t("grandes-empresas").textContent = L.geTexto(GE.grupo, k, geFilas(k));
  };
  el.elegir = k => {
    if (k === MED["grandes-empresas-sel"]) return;
    MED["grandes-empresas-sel"] = k; pintar(k); avisar(`${L.nomTerr(NOMBRES[k])}: ${geTres(k).map(r => r.empresa).join(", ") || L.geNinguna}`);
  };
  el.querySelectorAll(".ge-lista button").forEach(b => b.addEventListener("click", ev => {
    el.elegir(b.dataset.k);
    // la lista queda debajo del detalle: al tocar una fila, vuelve a la vista. Con el teclado la página no se mueve
    if (ev.detail) det.scrollIntoView({block: "start", behavior: REDUCIR ? "auto" : "smooth"});
  }));
  el.querySelectorAll("[data-gr]").forEach(b => b.addEventListener("click", () => { GE.grupo = GE.grupo === b.dataset.gr ? null : b.dataset.gr; grandesEmpresas(); }));
  pintar(MED["grandes-empresas-sel"]);
  el.paraImagen = c => geMapa(c, 900, true, true)(MED["grandes-empresas-sel"]);
  if (conFoco) el.querySelector(conFoco)?.focus({preventScroll: true});
  // al abrir o cerrar el índice del costado cambia el ancho de la ficha y no el de la ventana (como en los tableros de Movilidad)
  el.anchoGE = el.clientWidth;
  if (!el.vigiaGE) { let t; (el.vigiaGE = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (el.clientWidth && Math.abs(el.clientWidth - el.anchoGE) > 24) grandesEmpresas(); }, 200); })).observe(el); }
  const fi = el.closest(".ficha"), bi = fi?.querySelector(".accion.imagen"); if (bi) bi.hidden = !fuenteImagen(fi);
}
MED["grandes-empresas-sel"] = prov || "14";
// antes de bajar la tabla, el texto sin la provincia: es el que queda escrito en el HTML (scripts/texto_en_html.mjs)
if ($t("grandes-empresas")) $t("grandes-empresas").textContent = L.geTexto(null, null, []).trim();
DIB["grandes-empresas"] = conTablas("grandes-empresas", ["grandes_empresas"], grandesEmpresas);
// "Ver tabla": cada empresa con lo que hace y la dirección de sus fuentes
TABLA_PROPIA["f-grandes-empresas"] = () => cargarTabla("grandes_empresas").then(f => f.map(r => ({codigo_indec: r.codigo_indec, territorio: r.territorio, empresa: r.empresa, tipo: r.tipo, actividad: r.actividad, lugar: r.lugar,
  en_el_mapa: r.en_el_mapa, hecho: r.hecho, fuente: r.fuente, senal_fuente: r.senal_fuente, senal_fecha: r.senal_fecha})));
/* Quién lidera en cada provincia (29 de diciembre de 2026, segunda parte de docs/roadmap/MICRODATOS_PROVINCIAS.md): el mismo mapa con nombres, con un botón
   por rubro. Llevan color las que lideran en más de una provincia, hasta cuatro. Si una sola lidera en todas (YPF en nafta y gasoil), el color
   dice con cuánto y el nombre que va es el de la segunda. Al lado, las cinco primeras de la provincia elegida. La provincia elegida es propia de la ficha */
const LI_RUBRO = {petroleo: "petróleo", gas: "gas", nafta: "nafta y gasoil", bancos: "bancos", autos: "autos nuevos"}, selLideres = $("lideres-prov-sel");
const liK = () => MED["empresas-lideres"], liFilas = (c, k = liK()) => T.empresas_lideres.filter(r => r.rubro === LI_RUBRO[k] && r.codigo_indec === c && r.puesto), liSola = () => LID[liK()].primeras.length === 1;
const liColores = () => { const cs = ["--azul-hondo", "--sol", "--sol-borde", "--celeste"].map(css); return Object.fromEntries(LID[liK()].primeras.filter(x => x[1] > 1).slice(0, 4).map((x, i) => [x[0], cs[i]])); };
function liColor(c) {
  const [r] = liFilas(c); if (!r) return css("--superficie-2");
  if (!liSola()) return liColores()[r.empresa] || css("--li-resto");
  const todas = LID[liK()].primeras[0][2].map(x => liFilas(x)[0].pct), [mn, mx] = d3.extent(todas);
  return d3.interpolateRgb(COLORES_DEP[1], COLORES_DEP[4])((r.pct - mn) / (mx - mn || 1));
}
// la segunda, cuando le falta menos de un punto para alcanzar a la primera
const liPegada = xs => xs[1] && xs[0].pct - xs[1].pct < 1 ? xs[1].empresa : null;
// lo que va debajo del nombre de la provincia: dos renglones, el primero en negrita
const liDice = xs => liSola() ? [pct(xs[0].pct), xs[1] ? L.liDespues(xs[1].empresa) : ""] : [xs[0].empresa, pct(xs[0].pct) + (liPegada(xs) ? L.liIgual(liPegada(xs)) : "")];
const liMapa = (caja, w, nombres, imagen) => mapaConNombres(caja, w, nombres, imagen, {
  titulo: L.liMapa(liK()), color: liColor, elegir: c => G("empresas-lideres").elegir(c), tip: c => L.liTip(L.nomTerr(NOMBRES[c]), liFilas(c).slice(0, 3), L.liNo[liK()]),
  renglones: c => liFilas(c).length ? 2 : 1,
  escribir: (c, texto, ancho, {g, x, y}) => {
    const xs = liFilas(c);
    if (!xs.length) { texto(1, "ge-a").text(L.liNo[liK()]); return; }
    const [uno, dos] = liDice(xs); texto(1, "ge-b").text(uno); texto(2, "ge-c").text(dos);
    if (!liSola() && liColores()[xs[0].empresa]) g.append("rect").attr("class", "li-marca").attr("x", x).attr("y", y).attr("width", 4).attr("height", 48).attr("rx", 2).style("fill", liColor(c));
  },
});
function liDetalle(c) {
  const xs = liFilas(c).slice(0, 5);
  return `<div class="tt-c-cab">${bandera(c)}<div><h3>${L.nomTerr(NOMBRES[c])}</h3><p>${xs.length ? L.liDetalle(liK(), xs.length) : L.liNo[liK()]}</p></div></div>` + (!xs.length ? "" :
    `<p class="li-parte">${L.liParte(liK())}</p><ol class="li-barras">${xs.map(r => `<li><b>${esc(r.empresa)}</b><span>${pct(r.pct)}</span><i style="--w:${(r.pct / xs[0].pct * 100).toFixed(2)}%"></i></li>`).join("")}</ol>`);
}
function empresasLideres() {
  const el = G("empresas-lideres"); if (!el) return;
  if (!GEO) { if (!el.querySelector("svg")) esperando(el); cargarGeo().then(empresasLideres).catch(() => sinDatos(el, tr("No se pudo cargar el mapa."))); return; }
  const cods = [...PROV].map(([c]) => c).sort((a, b) => L.nomTerr(NOMBRES[a]).localeCompare(L.nomTerr(NOMBRES[b]), IDIOMA));
  if (!selLideres.options.length) { cods.forEach(c => selLideres.add(new Option(L.nomTerr(NOMBRES[c]), c))); selLideres.addEventListener("change", () => el.elegir(selLideres.value)); }
  const k = liK(), ancho = el.clientWidth >= GE_ANCHO + 344, nombres = (ancho ? el.clientWidth - 320 - 24 : el.clientWidth) >= GE_ANCHO, cols = liColores(), con = cods.filter(c => liFilas(c).length);
  el.removeAttribute("aria-busy"); el.resaltar = () => {};
  const ley = liSola() ? `<span><i style="background:linear-gradient(90deg,${COLORES_DEP[1]},${COLORES_DEP[4]})"></i>${(DE_NOCHE ? L.liLeyMasNoche : L.liLeyMas)(LID[k].primeras[0][0])}</span>`
    : LID[k].primeras.filter(x => cols[x[0]]).map(x => `<span><i style="background:${cols[x[0]]}"></i>${L.liLeyVeces(x[0], x[1])}</span>`).join("") + (LID[k].primeras.some(x => !cols[x[0]]) ? `<span><i style="background:${css("--li-resto")}"></i>${LID[k].primeras.some(x => !cols[x[0]] && x[1] > 1) ? L.liLeyOtras : L.liLeyUna}</span>` : "") +
      (con.length < 24 ? `<span><i style="background:${css("--superficie-2")}"></i>${L.liNo[k]}</span>` : "");
  el.innerHTML = `<p class="li-per">${L.liPer(k)}</p><div class="ge-tablero${ancho ? " ge-ancho" : ""}"><div><div class="ge-mapa"></div><p class="ge-ley">${ley}</p></div><section class="ge-detalle" aria-label="${esc(L.geElegida)}"></section>` +
    (nombres ? "" : `<ol class="ge-lista">${con.map(c => { const [uno, dos] = liDice(liFilas(c)); return `<li><button type="button" data-k="${c}">${bandera(c)}<span><small>${L.nomTerr(NOMBRES[c])}</small><b><i class="li-punto" style="background:${liColor(c)}"></i>${esc(uno)}</b> <em>${esc(dos)}</em></span></button></li>`; }).join("")}</ol>`) + `</div>`;
  const caja = el.querySelector(".ge-mapa"), det = el.querySelector(".ge-detalle"), marcar = liMapa(caja, caja.clientWidth, nombres);
  const pintar = c => {
    marcar(c); det.innerHTML = liDetalle(c); selLideres.value = c;
    el.querySelectorAll(".ge-lista button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.k === c)));
    $t("empresas-lideres").textContent = L.liTexto(k, c, liFilas(c));
  };
  el.elegir = c => {
    if (c === MED["empresas-lideres-sel"]) return;
    MED["empresas-lideres-sel"] = c; pintar(c); avisar(`${L.nomTerr(NOMBRES[c])}: ${liFilas(c).slice(0, 3).map(r => `${r.empresa}, ${pct(r.pct)}`).join(", ") || L.liNo[k]}`);
  };
  el.querySelectorAll(".ge-lista button").forEach(b => b.addEventListener("click", ev => { el.elegir(b.dataset.k); if (ev.detail) det.scrollIntoView({block: "start", behavior: REDUCIR ? "auto" : "smooth"}); }));
  pintar(MED["empresas-lideres-sel"]);
  el.paraImagen = c => liMapa(c, 900, true, true)(MED["empresas-lideres-sel"]);
  el.anchoLI = el.clientWidth;
  if (!el.vigiaLI) { let t; (el.vigiaLI = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (el.clientWidth && Math.abs(el.clientWidth - el.anchoLI) > 24) empresasLideres(); }, 200); })).observe(el); }
  refrescarTabla("f-empresas-lideres");
}
MED["empresas-lideres"] = "autos"; MED["empresas-lideres-sel"] = prov || "14";
if ($t("empresas-lideres")) $t("empresas-lideres").textContent = L.liTexto(liK(), null, []);
DIB["empresas-lideres"] = conTablas("empresas-lideres", ["empresas_lideres"], empresasLideres);
// "Ver tabla": las diez primeras de cada provincia en el rubro elegido
TABLA_PROPIA["f-empresas-lideres"] = () => cargarTabla("empresas_lideres").then(f => f.filter(r => r.rubro === LI_RUBRO[liK()]).map(r => ({codigo_indec: r.codigo_indec, territorio: r.territorio, puesto: r.puesto, empresa: r.empresa, pct: r.pct, cantidad: r.cantidad, unidad: r.unidad, desde: r.desde, hasta: r.hasta})));
CELDA_PROPIA["f-grandes-empresas"] = Object.fromEntries(["fuente", "senal_fuente"].map(c => [c, v => `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(new URL(v).hostname.replace(/^www\./, ""))}</a>`]));
};
