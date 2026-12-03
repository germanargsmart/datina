// La página Población en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/poblacion.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/poblacion.js y lo pide sitio/en/poblacion.html después de nucleo.js, antes de datina.js. Los textos fijos de
// las fichas (pregunta, descripción, botones, pestañas y fuente) van en scripts/en/textos.json. Solo textos: los gráficos son los del
// castellano, que leen sus rótulos y sus cuadros de TXP.poblacion.
(() => {
const {per, nom, mes, lista, val} = EN;
// el mes de los pesos sin inflación de las jubilaciones ("2026-10")
const mesReal = () => `${EN.mes(+R.haberes.mes_real.slice(5))} ${R.haberes.mes_real.slice(0, 4)}`;
// la interpretación de cada ficha que está en el núcleo (TX en datina.js: la lee también la lupa)
EN.anotar("TX", () => {
  const ESC = R.chicos_escuela, PPY = R.poblacion_proy, PI = R.piramide, HB = R.haberes, nac = R.nacimientos;
  const miles = v => n0(Math.round(Math.abs(v) / 1000) * 1000);
  return {
    "chicos-escuela": `In ${ESC.anio}, there are ${n1(ESC.hoy / 1e6)} million children ages 5 to 14 in Argentina. According to INDEC projections, there will be ` +
      `${n1(ESC.fin / 1e6)} million in ${ESC.anio_fin}, about ${miles(ESC.var)} ${ESC.var < 0 ? "fewer" : "more"}. ` +
      (ESC.suben.length ? `The number rises only in ${lista(ESC.suben.map(nom))}. ` : ESC.n_bajan === 24 ? "The number falls in all 24 jurisdictions. " : "") +
      (ESC.max_v < 0 ? `The steepest percentage drop is in ${nom(ESC.min)} (${conSigno(ESC.min_v)}) and the smallest in ${nom(ESC.max)} (${conSigno(ESC.max_v)}). `
        : ESC.min_v < 0 ? `The steepest percentage drop is in ${nom(ESC.min)} (${conSigno(ESC.min_v)}) and the biggest rise in ${nom(ESC.max)} (${conSigno(ESC.max_v)}). `
        : `The biggest percentage rise is in ${nom(ESC.max)} (${conSigno(ESC.max_v)}) and the smallest in ${nom(ESC.min)} (${conSigno(ESC.min_v)}). `) +
      `The children ages 5 to 14 in ${ESC.anio_fin} will be those born between ${ESC.nacen_desde} and ${ESC.nacen_hasta}. ` +
      `Between ${nac.anio_pico} and ${nac.anio_ult}, births had already fallen ${pct(Math.abs(nac.caida))}, according to vital statistics compiled by DEIS, the Ministry of Health's statistics office.`,
    "poblacion-proy": (PPY.pierden.length === 1 && PPY.pierden[0] === PPY.min
        ? `${nom(PPY.min)} is the only jurisdiction that loses residents through ${PPY.anio_fin}: about ${miles(PPY.min_personas)} fewer people than in ${PPY.anio} (${conSigno(PPY.min_v)}). `
        : PPY.pierden.length ? `${lista(PPY.pierden.map(nom))} lose residents through ${PPY.anio_fin}. The biggest percentage loss is in ${nom(PPY.min)} (${conSigno(PPY.min_v)}). `
        : `Every jurisdiction gains residents through ${PPY.anio_fin}. ${nom(PPY.min)} grows the least (${conSigno(PPY.min_v)}). `) +
      `${nom(PPY.max)} grows fastest in percentage terms (${conSigno(PPY.max_v)}). ` +
      (PPY.debajo.length ? `${lista(PPY.debajo.map(nom))} ${PPY.debajo.length > 1 ? "grow" : "grows"} more slowly than the country as a whole, so ` +
        `${PPY.debajo.length > 1 ? "their share" : "its share"} of the total shrinks` +
        (PPY.debajo.includes("Buenos Aires") && PPY.pba_pct_fin < PPY.pba_pct_hoy ? `. Buenos Aires Province goes from ${pct(PPY.pba_pct_hoy)} of the country's residents to ${pct(PPY.pba_pct_fin)}.` : ".") : ""),
    piramide: `In ${PI.anio}, half of Argentina's population is younger than about ${PI.edad_mediana_hoy}: that is the median age. According to INDEC projections, the ` +
      `median age will reach about ${PI.edad_mediana_fin} by ${PI.anio_fin}, and the share of people under 15 will go from ${pct(PI.menores15_hoy)} to ${pct(PI.menores15_fin)} ` +
      `of the population. The base of the pyramid narrows because fewer children are born, and the top widens because people live longer.`,
    haberes: `In ${HB.anio}${HB.meses < 12 ? `, through ${mes(HB.meses)},` : ""} the ANSES minimum pension, with the supplements paid on top of it, was equal to ` +
      `${pct(HB.pct_min_ad)} of the average salary of registered employees, and to ${pct(HB.pct_min)} without them. The average pension was equal to ${pct(HB.pct_jub)}. ` +
      `Since ${HB.ini}, the minimum pension with supplements peaked in ${HB.max_pct.anio}, at ${pct(HB.max_pct.v)} of the salary, and hit its low in ` +
      `${HB.min_pct.anio}, at ${pct(HB.min_pct.v)}.`,
    nacimientos: `In ${nac.anio_ult}, ${n0(nac.n_ult)} births were registered, ${pct(Math.abs(nac.caida))} fewer than in ${nac.anio_pico}, the year with the most births ` +
      `since ${nac.anio_ini} (${n0(nac.pico)}). The chart sets ${nac.anio_ini} at 100. Across the 38 OECD countries, births fell ${pct(Math.abs(nac.ocde_caida))} ` +
      `between ${nac.anio_pico} and ${nac.ocde_ult}.`,
    adolescentes: `In ${nac.anio_ini}, ${n1(nac.pct_ini)} of every 100 births nationwide were to mothers under 20. In absolute numbers, the peak since ` +
      `${nac.anio_ini} was ${n0(nac.ado_pico)} births, in ${nac.ado_anio_pico}. In ${nac.anio_ult}, there were ${n0(nac.ado_ult)}, ${pct(Math.abs(nac.ado_caida))} fewer than in ${nac.ado_anio_pico}.`,
  };
});
// lo de la parte de esta página (scripts/partes/poblacion.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("poblacion", () => {
  const ESC = R.chicos_escuela, PPY = R.poblacion_proy, PI = R.piramide, HB = R.haberes, EV = R.envejecimiento, JU = R.jubilaciones, AN = R.ado_nse;
  const ind = x => val(x.lab);
  EN.notas({
    "adonse-nota": `Each dot is a province. The vertical axis shows the share of ${AN.anio} births to mothers under 20 (DEIS, vital statistics). The horizontal ` +
      `axis shows the selected indicator from the 2022 census. The dotted line is only a guide to the trend. The correlation is Spearman's rank correlation, ` +
      `which runs from minus 1 to 1: near 0 there is no relationship, and near 1 or minus 1 the relationship is strong. With 24 jurisdictions, values between ` +
      `minus ${n1(0.4)} and ${n1(0.4)} may be due to chance. A correlation does not prove that one thing causes the other: it shows that they go together.`,
    "chicos-escuela-nota": `INDEC population projections by province, sex and age, based on the 2022 census: they estimate how many people there will be each ` +
      `year from expected births, deaths and migration. They come in five-year age groups. The 5-to-14 group covers kindergarten at age 5, primary school ` +
      `and the first years of secondary school. School is compulsory from age 4 through the end of secondary school, but the projections do not separate ` +
      `those ages. This is not a count of students: it counts all children of those ages, whether or not they go to school. Nationwide, children ages 5 ` +
      `to 14 make up ${pct(ESC.pct_hoy)} of the population in ${ESC.anio} and will make up ${pct(ESC.pct_fin)} in ${ESC.anio_fin}.` +
      (ESC.pico_anio > 2022 && ESC.pico_anio < ESC.anio_fin ? ` The projections peak in ${ESC.pico_anio}, at ${n1(ESC.pico / 1e6)} million.` : ""),
    "envejecimiento-mch": `In ${EV.anio}, there are ${n0(EV.mch_hoy)} people 65 and older for every 100 children under 15 nationwide. ` +
      (EV.cruce_pais == null ? `According to INDEC projections, children will still outnumber older people in ${EV.anio_fin}: ${n0(EV.mch_fin)} per 100. `
        : EV.cruce_pais <= EV.anio ? `Older people have outnumbered children since ${EV.cruce_pais}, and by ${EV.anio_fin} there will be ${n0(EV.mch_fin)} per 100. `
        : `According to INDEC projections, older people will outnumber children for the first time in ${EV.cruce_pais}, and by ${EV.anio_fin} there will be ` +
          `${n0(EV.mch_fin)} per 100. `) +
      (EV.ya.length ? `In ${lista(EV.ya.map(([t]) => nom(t)))}, older people already outnumber children. ` : "") +
      (EV.cruzan.length > 1 ? `Another ${EV.cruzan.length} jurisdictions reach that point by ${EV.anio_fin}: the first is ${nom(EV.cruzan[0][0])} (${EV.cruzan[0][1]}) ` +
          `and the last ${nom(EV.cruzan.at(-1)[0])} (${EV.cruzan.at(-1)[1]}). `
        : EV.cruzan.length ? `${nom(EV.cruzan[0][0])} reaches that point in ${EV.cruzan[0][1]}. ` : "") +
      (EV.no_cruzan.length ? `${lista(EV.no_cruzan.map(nom))} still ${EV.no_cruzan.length > 1 ? "have" : "has"} more children than older people in ${EV.anio_fin}.`
        : `By ${EV.anio_fin}, all 24 jurisdictions have more older people than children.`),
    "envejecimiento-mch-nota": `People 65 and older per 100 children under 15, from INDEC population projections by province, sex and age, based on the 2022 ` +
      `census. Above 100, there are more older people than children. The year listed for each province is the first year in the projections ` +
      `(${EV.cruce_desde} to ${EV.anio_fin}) with a ratio of 100 or more: ${EV.cruce_desde} means it had already crossed that line that year or earlier. There are no projections after ${EV.anio_fin}, and the ` +
      `site does not extend them. The light circle marks ${EV.anio} and the solid one ${EV.anio_fin}. The dotted line marks 100, as many older people as children.`,
    "poblacion-proy-nota": `INDEC population projections by province, based on the 2022 census. They estimate how many people there will be each year from ` +
      `expected births, deaths and migration, and they are revised with each census: they are not a count. The change compares the projected population ` +
      `in ${PPY.anio} with that in ${PPY.anio_fin}.` +
      (PPY.max_antes.length ? ` According to the same projections, ${lista(PPY.max_antes.map(([t, a]) => `${nom(t)} ${a < PPY.anio ? "had" : "has"} its largest population in ${a}`))}.` : ""),
    envejecimiento: `In ${EV.anio}, there are ${n1(EV.hoy)} people 65 and older for every 100 people ages 15 to 64: about ${n1(EV.trab_hoy)} working-age people for ` +
      `each older person. According to INDEC projections, there will be ${n1(EV.fin)} in ${EV.anio_fin}, about ${n1(EV.trab_fin)} for each. By province, in ` +
      `${EV.anio} the highest ratio is in ${nom(EV.max)} (${n1(EV.max_v)}) and the lowest in ${nom(EV.min)} (${n1(EV.min_v)}). In ${EV.anio_fin}, the highest ` +
      `will be in ${nom(EV.max_fin)} (${n1(EV.max_fin_v)}) and the lowest in ${nom(EV.min_fin)} (${n1(EV.min_fin_v)}): that is the figure the chart shows next ` +
      `to each province.`,
    "piramide-nota": `Each bar is the share of the jurisdiction's total population of that age and sex, in five-year groups (the last one includes people 90 ` +
      `and older). The solid bars are ${PI.anio} and the outline is ${PI.anio_fin}. Choosing a province switches the pyramid to it. The median age is ` +
      `estimated within the five-year groups.`,
    jubilaciones: `In ${JU.mes ? mes(JU.mes) + " " : ""}${JU.anio}, there were ${n2(JU.ratio)} contributors for each retirement or survivor benefit under the systems ` +
      `ANSES runs: ${n0(JU.aportantes)} people paying in and ${n0(JU.beneficios)} benefits. The series peaked at ${n2(JU.max)} in ${JU.max_anio} and hit its ` +
      `low of ${n2(JU.min)} in ${JU.min_anio}. In the population as a whole, according to INDEC projections, the number of people ages 15 to 64 for each ` +
      `person 65 and older goes from ${n1(EV.trab_hoy)} in ${EV.anio} to ${n1(EV.trab_fin)} in ${EV.anio_fin}.`,
    "haberes-nota": `Yearly average of the benefits ANSES pays and of the salary on which registered employees pay pension contributions, leaving out the aguinaldo, ` +
      `a mandatory bonus of half a month's pay. The minimum pension is the one set by Law 24,241. "With supplements" adds the extra amounts paid for ` +
      `several months in a row: the subsidy from August 2002 to June 2003 and the supplements since September 2022. Since 2020, only benefits that are not ` +
      `suspended are counted. The "Adjusted for inflation" view uses INDEC's consumer price index to express amounts from ${HB.ini_real} on, ` +
      `the first full year of the national index, in ${mesReal()} pesos. ${HB.meses < 12 ? `${HB.anio} is the average from January through ${mes(HB.meses)}. ` : ""}` +
      `It does not include provincial pension funds or systems that ANSES does not run. Comparing with the salary does not say whether a pension is enough ` +
      `to live on: for that, see the cost-of-living baskets on the Prices and output page.`,
    "jubilaciones-nota": `Yearly average of contributors and benefits. For the latest year, the figure is the latest month available. Contributors include employees, ` +
      `self-employed workers, small taxpayers under the simplified monotributo regime and domestic workers, as well as retirees who keep paying in. Since ` +
      `April 2019, only benefits that are not suspended are counted, and through 2008 the series includes the private individual-account pension system. The number of ` +
      `contributors depends on registered employment, not only on the population's age. Provinces are not compared because several keep their own pension ` +
      `fund for public employees, outside ANSES.`,
    "envejecimiento-nota": `Old-age dependency ratio: people 65 and older divided by people 15 to 64, times 100. Not everyone ages 15 to 64 works and not every ` +
      `older person is retired, but it is the usual measure for anticipating pressure on the pension system and demand for care. Older people go from ` +
      `${pct(EV.pct_mayores_hoy)} of the population in ${EV.anio} to ${pct(EV.pct_mayores_fin)} in ${EV.anio_fin}. The light circle marks ${EV.anio} and the dark ` +
      `one ${EV.anio_fin}.`,
  });
  const signo = v => (v > 0 ? "+" : "") + n0(v);
  EN.textos("poblacion", {
    varones: "Men",
    mujeres: "Women",
    pirTip: (d, anio) => `<b>Ages ${d.lab}</b><br>Men: ${pct(d.vh)} in ${anio} and ${pct(d.vf)} in ${PI.anio_fin}<br>Women: ${pct(d.mh)} in ${anio} and ${pct(d.mf)} in ${PI.anio_fin}`,
    totalPais: "Argentina",
    nombreProv: c => nom(NOMBRES[c]),
    nacTip: d => `${d.anio}<br><span class="suave">Argentina: ${n0(d.nacimientos)} births${d.nacimientos_ocde ? `<br>OECD: ${n1(d.nacimientos_ocde / 1e6)} million` : ""}</span>`,
    ocde: "OECD",
    // el eje en miles ("600 mil" en castellano): "600K" y "1.2M", que entran en el celular como el castellano
    ejeMil: v => v === 0 ? "0" : Math.abs(v) >= 1e6 ? sin0(n1(v / 1e6)) + "M" : n0(v / 1000) + "K",
    paisRef: v => `Argentina ${conSigno(v)}`,
    proyTip: d => `<b>${d.territorio}</b><br>${n0(d.personas_hoy)} residents in ${PPY.anio}<br>${n0(d.personas_2040)} in ${PPY.anio_fin}<br>${signo(d.var_personas)} people, ${conSigno(d.var_pct)}`,
    escTip: d => `<b>${d.territorio}</b><br>${n0(d.chicos_hoy)} children ages 5 to 14 in ${ESC.anio}<br>${n0(d.chicos_fin)} in ${ESC.anio_fin}<br>` +
      `${signo(d.var_chicos)} children, ${conSigno(d.var_pct)}`,
    tantos: "As many older people as children",
    puntos: " percentage points",
    haberesReal: () => `Adjusted for inflation, in ${mesReal()} pesos, the minimum pension with supplements averaged ${n0(HB.min_ad_real)} pesos a month in ` +
      `${HB.anio}, ${pct(Math.abs(HB.var_real_min_ad))} ${HB.var_real_min_ad < 0 ? "less" : "more"} than in ${HB.ini_real}. Over the same period, the average ` +
      `pension ${EN.cambio(HB.var_real_jub)} and the average salary of registered employees ${EN.cambio(HB.var_real_sal)}.`,
    haberesAnio: r => r.meses < 12 ? `${r.anio}, through ${mes(r.meses)}` : r.anio,
    jubPromedio: "Average pension", promedio: "Average",
    // los cortos van al final de cada línea, que en el celular deja unos 82 píxeles: del largo de "Con refuerzos"
    minimoCon: "Minimum with supplements", conRefuerzos: "With extras",
    minimoSin: "Minimum without supplements", sinRefuerzos: "No extras",
    pesos: v => n0(v) + " pesos",
    porBeneficio: "Per benefit",
    jubAnio: d => d.mes ? `${mes(d.mes)} ${d.anio}` : d.anio,
    indicador: ind,
    adonse: (i, otros) => {
      const rel = x => EN.fuerza(x.r) === "nearly nonexistent" ? "nearly nonexistent" : `${EN.fuerza(x.r)}${x.r < 0 ? " and inverse" : ""}`;
      const de = x => `the share of ${ind(x).toLowerCase()}`;
      return `Provinces with more births to mothers under 20 also tend to fare worse on social and economic indicators. For ${de(i)}, ` +
        `the relationship is ${rel(i)} (correlation of ${n2(i.r)}): where that share is higher, the share of births to mothers under 20 tends to be ` +
        `${i.r > 0 ? "higher" : "lower"}. For the other census indicators, the relationship is ${lista(otros.map(o => `${rel(o)} for ${de(o)} (${n2(o.r)})`))}. ` +
        `That two figures go together does not prove that one causes the other.`;
    },
    adonseX: i => `${ind(i)}, 2022`,
    adonseY: () => `Births to mothers under 20, ${AN.anio}`,
  });
});
})();
