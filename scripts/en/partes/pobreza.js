// La página Pobreza y hogares en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un
// medio de datos en inglés y los mismos datos que el castellano (scripts/partes/pobreza.js y datina.js). Ninguna cifra va escrita a mano. 03
// lo publica en sitio/en/partes/pobreza.js y lo pide sitio/en/pobreza.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus rótulos y
// sus cuadros de TXP.pobreza.
(() => {
const {per, nom, lista, de24, mes, Mayus, val} = EN;
// un lugar dentro de una oración: los partidos del conurbano llevan "the" (en las barras y los cuadros, no)
const en = s => s === "Greater Buenos Aires suburbs" ? "the " + s : s;
// una región de la EPH dentro de una oración, con su artículo
const reg = EN.reg;
// los aglomerados de una provincia, como vienen en la tabla ("Gran Córdoba, Río Cuarto"): en una oración, con "and"
const agls = s => lista(String(s).split(", ").map(x => en(nom(x))));
// un semestre de las tablas (semestre 1 o 2 y el año), como los rótulos cortos de EN.per ("January through June 2026")
const sem = d => per(`${d.semestre === 1 ? "primer" : "segundo"} semestre de ${d.anio}`, true);
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const PZA = R.pobreza_aglomerados, TF = R.telefonia, TVP = R.tv_paga;
  return {
    "pobreza-aglomerados": v => {
      const C = PZA.cuidado, N = PZA.no_confiable;
      if (v === "region") return `In ${per(PZA.semestre)}, poverty ranged from ${pct(PZA.reg_min[1])} in ${reg(PZA.reg_min[0])} to ` +
        `${pct(PZA.reg_max[1])} in ${reg(PZA.reg_max[0])}. Across all 31 urban areas, it was ${pct(PZA.pais)}. Each region counts only its urban areas.`;
      if (v === "prov") return `In ${per(PZA.semestre)}, poverty in each province's urban areas ranged from ${pct(PZA.prov_min[1])} in ` +
        `${nom(PZA.prov_min[0])} to ${pct(PZA.prov_max[1])} in ${nom(PZA.prov_max[0])}. The second highest was in ${nom(PZA.prov_max2[0])}, at ` +
        `${pct(PZA.prov_max2[1])}. Across all 31 urban areas, it was ${pct(PZA.pais)}. The figures cover only the cities in the survey, not the ` +
        `rest of each province.` + (PZA.prov_varias.length ? ` ${lista(PZA.prov_varias.map(([p, n]) => `${nom(p)} (${n})`))} ` +
          `${PZA.prov_varias.length > 1 ? "each combine" : "combines"} more than one urban area (the number is in parentheses).` : "");
      return `In ${per(PZA.semestre)}, poverty ranged from ${pct(PZA.ag_min[1])} in ${en(nom(PZA.ag_min[0]))} to ${pct(PZA.ag_max[1])} in ` +
        `${en(nom(PZA.ag_max[0]))}. Across all 31 urban areas, it was ${pct(PZA.pais)}. ` +
        (C.length ? `INDEC advises caution with the ${C.length > 1 ? "estimates" : "estimate"} for ${lista(C.map(x => en(nom(x))))}, which ` +
          `${C.length > 1 ? "have" : "has"} a coefficient of variation between 16% and 25%. ` : "") +
        (N.length ? `The ${N.length > 1 ? "estimates" : "estimate"} for ${lista(N.map(x => en(nom(x))))} ${N.length > 1 ? "have" : "has"} a ` +
          `coefficient of variation above 25% and ${N.length > 1 ? "are" : "is"} not reliable. ` : "") +
        `Two cities with similar figures may not be statistically different.`;
    },
    telefonia: v => v === "serie"
      ? `In ${per(TF.ini_trim)}, there were ${n1(TF.pais_ini)} fixed telephone lines per 100 households nationwide, and in ${per(TF.trim)}, ` +
        `${n1(TF.pais)}. Per 100 residents, the figure went from ${n1(TF.pais_hab_ini)} to ${n1(TF.pais_hab)}.`
      : `In ${per(TF.trim)}, there were ${n1(TF.pais)} fixed telephone lines per 100 households nationwide. The highest figure was in ` +
        `${nom(TF.top[0])}, at ${n1(TF.top[1])}, followed by ${nom(TF.top2[0])}, at ${n1(TF.top2[1])}. The lowest was in ${nom(TF.bajo[0])}, ` +
        `at ${n1(TF.bajo[1])}. Since ${per(TF.ini_trim)}, the number of lines per 100 households has fallen ${de24(TF.bajaron)}.`,
    "tv-paga": v => v === "serie"
      ? `In ${per(TVP.ini_trim)}, there were ${n1(TVP.pais_ini)} subscription TV accounts per 100 households nationwide and ${n1(TVP.sat_ini)} ` +
        `satellite TV accounts. In ${per(TVP.trim)}, there were ${n1(TVP.pais)} and ${n1(TVP.sat)}.`
      : `The highest figure was in ${nom(TVP.top[0])}, at ${n1(TVP.top[1])} subscription TV accounts per 100 households, followed by ` +
        `${nom(TVP.top2[0])}, at ${n1(TVP.top2[1])}. The lowest was in ${nom(TVP.bajo[0])}, at ${n1(TVP.bajo[1])}. Since ${per(TVP.ini_prov_trim)}, ` +
        `the number of accounts per 100 households has fallen ${de24(TVP.bajaron)}. Satellite TV adds ${n1(TVP.sat)} accounts per 100 households nationwide.`,
  };
});
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const P = R.pobreza, PNZ = R.pobreza_ninez, PIN = R.pensiones_invalidez, AU = R.auh, nv = R.nuevos;
  // la aclaración de la jurisdicción con más accesos a internet (distorsiones.json): DIST va por nombre y "distorsiones" de textos.json, por código
  const inCod = T.empleo_provincias.find(r => r.territorio === nv.in_top)?.codigo_indec;
  return {
    pobreza: `In ${per(P.sem)}, ${pct(P.ind)} of people in the 31 urban areas covered by INDEC's household survey (EPH) lived below the ` +
      `extreme poverty line. A year earlier, in ${per(P.sem_prev)}, poverty was ` +
      `${P.pob > P.pob_prev ? "lower" : P.pob < P.pob_prev ? "higher" : "the same"}: ${pct(P.pob_prev)}. Extreme poverty was ${pct(P.ind_prev)}. ` +
      `The highest poverty rate in the series was ${pct(P.max)}, in ${per(P.max_sem)}.`,
    "pobreza-ninez": `In the same half-year, the poverty rate for the whole population was ${pct(PNZ.ptotal)}: the rate for children was ` +
      `${n1(PNZ.veces)} times as high${PNZ.siempre_mas ? ", and it has been higher than the overall rate in every half-year of the series" : ""}. ` +
      `A year earlier, in ${per(PNZ.anterior)}, the rate for children was ${pct(PNZ.p0_17_ant)}. The highest rate in the series was ${pct(PNZ.max_v)}, in ${per(PNZ.max)}, and the ` +
      `lowest, ${pct(PNZ.min_v)}, in ${per(PNZ.min)}. The extreme poverty rate for children was ${pct(PNZ.i0_17)}.`,
    "pobreza-ninez-edad": `In ${per(PNZ.fin)}, ${pct(PNZ.p0_5)} of children ages 0 to 5 lived in poor households, as did ${pct(PNZ.p6_11)} of ` +
      `those ages 6 to 11 and ${pct(PNZ.p12_17)} of those ages 12 to 17. Among people 65 and older, the figure was ${pct(PNZ.p65_y_mas)}.`,
    "pensiones-invalidez": `In ${mes(PIN.prov_mes)} ${PIN.prov_anio}, there were ${n1(PIN.pais_cada_1000)} non-contributory disability pensions ` +
      `per 1,000 residents nationwide. ${nom(PIN.top)} had the highest rate, ${n1(PIN.top_v)} per 1,000, and ${nom(PIN.low)} the lowest, ` +
      `${n1(PIN.low_v)}. Buenos Aires Province accounted for ${pct(PIN.pba_pct)} of all these pensions.`,
    auh: `In ${mes(AU.mes)} ${AU.anio}, ${n0(AU.beneficios)} children received the Universal Child Allowance (AUH), ${n1(AU.pais_100)} per ` +
      `100 people under 18. It was paid to ${n0(AU.titulares)} parents or guardians. ${nom(AU.top)} had the highest rate, ${n1(AU.top_v)} per ` +
      `100, and ${nom(AU.low)} the lowest, ${n1(AU.low_v)}.`,
    internet: `In ${per(nv.in_trim)}, the highest figure was in ${nom(nv.in_top)}, at ${n1(nv.in_top_v)} fixed internet connections per 100 ` +
      `households, and the lowest was in ${nom(nv.in_low)}, at ${n1(nv.in_low_v)}.` +
      (DIST["internet_fijo_provincias.accesos_100_hogares"]?.[nv.in_top]?.accion === "aclarar"
        ? ` ${EN.f.notaDist("internet_fijo_provincias.accesos_100_hogares", inCod)}.` : "") +
      ` Average download speed ranged from ${n1(nv.ve_top_v)} megabits per second in ${nom(nv.ve_top)} to ${n1(nv.ve_low_v)} in ${nom(nv.ve_low)}.`,
  };
});
// lo de la parte de esta página (scripts/partes/pobreza.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("pobreza", () => {
  const PIN = R.pensiones_invalidez, AU = R.auh, PNZ = R.pobreza_ninez, PZA = R.pobreza_aglomerados, TF = R.telefonia, TVP = R.tv_paga,
    IA = R.ingresos_aglomerados, nv = R.nuevos;
  const pinMes = `${mes(PIN.prov_mes)} ${PIN.prov_anio}`;
  EN.notas({
    "ingresos-aglomerados-nota": IA ? `Datina's own processing of the public microdata of INDEC's Permanent Household Survey (EPH). Household ` +
      `income per person is the household's total income divided by the number of members (per capita family income). Income from work is ` +
      `income from the main job of employed people who are paid for their work, excluding those who work without pay. These are the incomes ` +
      `that respondents report, weighted as INDEC specifies for income. The median is the value with half of people below it and half above: ` +
      `unlike the average, very high incomes do not move it. In small cities, a single quarter has few respondents, so ${per(IA.trimestres)} ` +
      `are pooled: each income is compared with the median of the 31 urban areas in its quarter, so that price increases from one quarter to ` +
      `the next do not weigh in, and that ratio is converted into ${per(IA.trimestre, true)} pesos. Answers tend to be round numbers, so amounts ` +
      `are rounded to the nearest thousand. The amounts do not account for price differences between regions: the basic basket costs less ` +
      `in the Northeast than in Greater Buenos Aires. The EPH measures urban areas, not provinces: Buenos Aires City and the Greater Buenos ` +
      `Aires suburbs are two separate urban areas.` : "",
    "pensiones-invalidez-nota": `The non-contributory disability pension is for people who cannot work because of a disability and do not ` +
      `have enough income, assets or another retirement or survivor benefit. It is paid by ANSES, the national social security agency. Each ` +
      `year is the average of its 12 months, and the latest figure is for a single month. Since April 2019, the Social Security Statistical Bulletin has ` +
      `listed suspended benefits separately: in ${mes(PIN.mes)} ${PIN.anio}, there were ${n0(PIN.v - PIN.v_no_susp)}. By province, the latest month is ` +
      `${pinMes}, and the population is the projection of INDEC, the national statistics institute, for ${R.anio_pob_ficha.pensiones_invalidez_provincias}, the same year. It does not ` +
      `include disability pensions paid by the provinces or the allowance for children with a disability. The rate depends on each ` +
      `population's age and circumstances, not only on how pensions are granted.`,
    "auh-nota": `The Universal Child Allowance (AUH) is paid for each child under 18, or with a disability, to parents who have no job, work ` +
      `informally or as domestic workers, are registered in the social monotributo (a simplified tax regime for low-income self-employed ` +
      `workers) or earn less than the minimum wage. It is paid by ANSES, the national social security agency. Each benefit is one child: ${n0(AU.discapacidad)} are for children ` +
      `with a disability, who have no age limit. The number of people under 18 in each province comes from the projections of INDEC, the national statistics institute, for ` +
      `${R.anio_pob_ficha.auh_provincias}, the same year, which come in five-year groups (those ages 15 to 17 are taken as three-fifths of the ` +
      `15-to-19 group), so the rate is approximate. "Coverage" is the bulletin's coverage table, which estimates the population with United ` +
      `Nations projections and ANSES records. Programs such as Volver al Trabajo (job training), Acompañamiento Social (social support) and ` +
      `Prestación Alimentar (food assistance) do not publish open data by province.`,
    "pobreza-ninez-nota": `People ages 0 to 17 living in households whose income does not cover the total basic basket (poverty) or the ` +
      `basic food basket (extreme poverty). Poverty is measured by household: a child is poor if their household is. INDEC's Permanent Household Survey (EPH) covers only the ` +
      `31 urban areas, not the countryside or small towns, and it does not measure other deprivations, such as housing, health or schooling.`,
    "pobreza-nota": `Share of people in households whose income does not cover the total basic basket (poverty) or the basic food basket ` +
      `(extreme poverty). INDEC's Permanent Household Survey (EPH) covers only the 31 urban areas, not the whole country or the provinces. ` +
      `The poverty explorer (in Spanish) breaks poverty down by urban area, by municipality of the Greater Buenos Aires suburbs and by comuna, ` +
      `Buenos Aires City's administrative districts, with confidence intervals.`,
    "pobreza-aglomerados-nota": `People in households whose income does not cover the total basic basket, according to INDEC's Permanent ` +
      `Household Survey (EPH), which covers 31 urban areas and does not measure rural areas or small towns. The regions are the survey's: ` +
      `Greater Buenos Aires (Buenos Aires City and the Greater Buenos Aires suburbs), Northwest, Northeast, Cuyo, Pampas and Patagonia. In the ` +
      `city view, Greater Buenos Aires appears as two urban areas: Buenos Aires City and the Greater Buenos Aires suburbs. An urban area is a city with its built-up surroundings, and it can join two ` +
      `cities or two provinces. The coefficient of variation measures the precision of each estimate: the higher it is, the less precise ` +
      `the estimate. It appears with extreme poverty when you hover over or tap each bar. Poverty by province is Datina's own calculation, ` +
      `not an INDEC figure: it combines the survey's urban areas in each province, each weighted by the number of people it represents, and ` +
      `does not measure the rest of the province. San Nicolás-Villa Constitución, which spans two provinces, is not included in either. The ` +
      `poverty explorer (in Spanish) breaks poverty down by municipality of the Greater Buenos Aires suburbs and by comuna, Buenos Aires ` +
      `City's administrative districts.`,
    "telefonia-nota": `Fixed telephone lines in service, according to ENACOM, the national communications agency. They are lines, not ` +
      `households: they include those of homes and also those of businesses, government offices and other users, so a jurisdiction can ` +
      `exceed 100 per 100 households. Fixed internet connections are in the previous chart.`,
    "tv-paga-nota": `Subscription TV accounts (cable and fiber) in service, according to ENACOM, the national communications agency. They are subscriptions, not households: ` +
      `they also include those of businesses and other users. By province, ENACOM publishes only subscription TV, without satellite TV, ` +
      `which appears in the national figures in the “Over time” view. This figure does not count streaming services, such as those for ` +
      `movies and TV shows.`,
    "censo-nota": `Households in private dwellings, according to the 2022 census. Piped water: running water from the public network. Sewer ` +
      `connection: a flush toilet draining to the public sewer system. Internet: a connection at home, including through a cell phone. Unmet basic needs: ` +
      `overcrowding, substandard housing, no toilet, children not attending school or low capacity to support the household, as defined by ` +
      `INDEC. INDEC does not publish these provincial totals in a file of their own: they are added up from the results by census tract, so ` +
      `they may differ slightly from its tables.`,
    "internet-nota": `Fixed internet connections reported by providers to ENACOM, the national communications agency, divided by the number of households. They include ` +
      `connections of companies and offices, which is why some jurisdictions exceed 100. Speed is the average contracted download speed. It ` +
      `does not include mobile internet, which the 2022 census does count, in the previous chart.`,
  });
  // el texto del censo de cada vista (textoCenso en datina.js)
  const CENSO = {agua_red: "had piped water from the public network", cloaca: "had a toilet draining to the public sewer system",
    internet: "had internet at home", computadora: "had a computer, laptop or tablet", nbi: "had at least one unmet basic need"};
  EN.textos("pobreza", {
    pais: v => `Argentina ${v}`,
    paisLab: "31 urban areas",
    aglomerados31: v => `31 urban areas ${v}`,
    semestre: sem,
    trimestre: r => `Q${r.periodo[0]} ${r.periodo.slice(2)}`,
    auhCobertura: () => `In ${mes(AU.cob_mes)} ${AU.cob_anio}, ${pct(AU.cob_total)} of people under 18 nationwide received some family ` +
      `allowance: ${pct(AU.cob_auh)} through the AUH and ${pct(AU.cob_rd)} through a parent's registered job. The other ` +
      `${pct(100 - AU.cob_total)} received none: they include children whose parents earn above the income cap and claim them as dependents ` +
      `on their income tax, and children with no coverage at all.`,
    auhVia: r => val(r.nombre),
    auhCorto: {RD: "Registered employee", Monotributo: "Simplified tax regime", PNC: "Non-contrib. pension", SIPA: "Retiree or survivor",
      Desempleo: "Unemployment insurance", AUH: "AUH", ninguna: "None"},
    auhTipCobertura: d => `<b>${d.territorio}</b><br>${pct(d.v)} of people under 18`,
    auhCantidad: () => `In ${mes(AU.mes)} ${AU.anio}, ${n0(AU.beneficios)} children received the AUH nationwide.`,
    vistaCada100: "Per 100",
    auhTipCantidad: d => `<b>${d.territorio}</b><br>${n0(d.beneficios)} children with the AUH<br>${pct(d.pct_pais)} of the national total` +
      `<br>${n1(d.cada_100_menores)} per 100 people under 18`,
    auhExtra: r => `<br>${n0(r.beneficios)} children with the AUH<br>${n0(r.menores)} people under 18 (estimated)`,
    auhMapa: "Children with the AUH per 100 people under 18",
    auhTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_100_menores)} per 100 people under 18`,
    pinExtra: r => `<br>${n0(r.pensiones)} pensions in ${pinMes}<br>${pct(r.pct_pais)} of the national total`,
    pinSerie: () => `In ${mes(PIN.mes)} ${PIN.anio}, ${n0(PIN.v)} non-contributory disability pensions were paid, compared with a monthly ` +
      `average of ${n0(PIN.ini_v)} in ${PIN.ini}. The highest annual average was in ${PIN.max_anio}, at ${n0(PIN.max)} a month. In ` +
      `${PIN.anio_ant}, the average was ${n0(PIN.v_anio_ant)}.`,
    // el eje, corto como en los gráficos de Educación ("1.2M"): "1.2 million" no entra en 390 píxeles
    pinEje: v => v === 0 ? "0" : v >= 1e6 ? sin0(n1(v / 1e6)) + "M" : n0(v / 1000) + "K",
    pinAnio: r => r.meses < 12 ? `${mes(r.meses)} ${r.anio}` : r.anio,
    pinTodas: "All", pinSinSusp: "Excluding suspended", pinSinSuspCorto: "Excl. suspended",
    pinCantidad: tot => `In ${pinMes}, ${n0(tot)} non-contributory disability pensions were paid nationwide.`,
    vistaCada1000: "Per 1,000",
    pinTipCantidad: d => `<b>${d.territorio}</b><br>${n0(d.pensiones)} pensions in ${pinMes}<br>${pct(d.pct_pais)} of the national total` +
      `<br>${n1(d.cada_1000)} per 1,000 residents`,
    pinTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_1000)} per 1,000 residents`,
    pinMapa: "Disability pensions per 1,000 residents",
    pobreza: "Poverty", indigencia: "Extreme poverty",
    edades: [["0_5", "Ages 0 to 5"], ["6_11", "Ages 6 to 11"], ["12_17", "Ages 12 to 17"], ["65_y_mas", "Ages 65 and older"], ["total", "Total population"]],
    edadTip: d => `<b>${d.territorio}</b><br>${pct(d.p)} below the poverty line<br>${pct(d.i)} below the extreme poverty line<br>${per(PNZ.fin, true)}`,
    ninez: "Ages 0 to 17", ninezCorto: "0 to 17", total: "Total population", totalCorto: "Total",
    censo: k => {
      const pais = nv.censo[k], [ta, tv] = nv.censo_top[k], [la, lv] = nv.censo_low[k];
      // la cifra destacada ya dice la parte de los hogares del país con cloacas: en esa vista el texto empieza por los extremos
      if (k === "cloaca") return `In the 2022 census, the share of households with a toilet draining to the public sewer system ranged from ` +
        `${pct(tv)} in ${nom(ta)} to ${pct(lv)} in ${nom(la)}.`;
      return `In the 2022 census, ${pct(pais)} of households nationwide ${CENSO[k]}. The highest figure was in ${nom(ta)} (${pct(tv)}) and ` +
        `the lowest in ${nom(la)} (${pct(lv)}).`;
    },
    pzaProv: fp => ` In ${nom(fp.territorio)}, the figure was ${pct(fp.pobreza)}` +
      (fp.n_aglomerados > 1 ? ` across ${agls(fp.aglomerados)} combined.` : `, measured in ${agls(fp.aglomerados)}.`),
    pzaTipProv: d => `<b>${d.territorio}</b><br>${pct(d.pobreza)} below the poverty line in ${per(PZA.semestre, true)}<br>` +
      `${d.n_aglomerados > 1 ? "Urban areas" : "Urban area"}: ${String(d.aglomerados).split(", ").map(nom).join(", ")}<br>Extreme poverty: ${pct(d.indigencia)}`,
    pzaRegion: suyas => ` ${nom(NOMBRES[prov])} is in ${lista(suyas.map(r => `${reg(r.nombre)} (${pct(r.pobreza)})`))}.`,
    pzaCiudad: r => ` In ${en(nom(r.nombre))}, the figure was ${pct(r.pobreza)}.`,
    pzaCiudades: suyas => ` In the urban areas of ${nom(NOMBRES[prov])}, the figure was ${lista(suyas.map(r => `${pct(r.pobreza)} in ${en(nom(r.nombre))}`))}.`,
    pzaNombre: r => r.nombre,
    pzaCorto: d => EN.corto(nom(IA_CORTO[d.nombre] || d.nombre)),
    pzaTip: d => `<b>${nom(d.nombre)}</b><br>${pct(d.pobreza)} below the poverty line in ${per(PZA.semestre, true)}<br>Coefficient of variation: ` +
      `${pct(d.cv_pobreza)}<br>Extreme poverty: ${pct(d.indigencia)}`,
    tfHogares: "Per 100 households", tfHogaresCorto: "Households", tfHabitantes: "Per 100 residents", tfHabitantesCorto: "Residents",
    tfProv: fp => ` In ${nom(fp.territorio)}, there were ${n1(fp.accesos_100_hogares)} lines per 100 households, compared with ${n1(fp[`accesos_100_hogares_${TF.ini}`])} in ` +
      `${per(TF.ini_trim)}.`,
    tfTip: d => `<b>${d.territorio}</b><br>${n1(d.accesos_100_hogares)} lines per 100 households in ${per(TF.trim, true)}<br>` +
      `${n1(d.accesos_100_habitantes)} per 100 residents<br>${per(TF.ini_trim, true)}: ${n1(d[`accesos_100_hogares_${TF.ini}`])} per 100 households`,
    tvSuscripcion: "Subscription TV", tvSuscripcionCorto: "Subscription", tvSatelital: "Satellite TV", tvSatelitalCorto: "Satellite",
    tvProv: fp => ` In ${nom(fp.territorio)}, there were ${n1(fp.accesos_100_hogares)} subscription TV accounts per 100 households, compared with ${n1(fp[`accesos_100_hogares_${TVP.ini_prov}`])} in ` +
      `${per(TVP.ini_prov_trim)}.`,
    tvTip: d => `<b>${d.territorio}</b><br>${n1(d.accesos_100_hogares)} accounts per 100 households in ${per(TVP.trim, true)}<br>` +
      `${n1(d.accesos_100_habitantes)} per 100 residents<br>${per(TVP.ini_prov_trim, true)}: ${n1(d[`accesos_100_hogares_${TVP.ini_prov}`])} per 100 households`,
    iaTexto: (t, E, mil) => (t === "ipcf"
      ? `Over ${per(IA.trimestres)}, half the people in the 31 urban areas lived in households with a monthly income of ${mil(E.pais)} ` +
        `pesos or less per member, in ${per(IA.trimestre, true)} pesos. `
      : `Over ${per(IA.trimestres)}, half of employed people who are paid for their work in the 31 urban areas earned ${mil(E.pais)} pesos ` +
        `or less a month from their main job, in ${per(IA.trimestre, true)} pesos. `) +
      `${Mayus(en(nom(E.max)))} had the highest median, ${mil(E.max_v)} pesos, and ${en(nom(E.min))} the lowest, ${mil(E.min_v)} pesos. ` +
      `The highest median is ${n1(E.veces)} times the lowest.`,
    iaEje: EN.f.ejeMil,
    iaCorto: d => EN.corto(nom(IA_CORTO[d.nombre] || d.nombre)),
    iaTip: (d, t, mil) => `<b>${nom(d.nombre)}</b><br>${mil(d[t + "_pesos"])} pesos a month, ${pct(d[t + "_pct_pais"])} of the median of the ` +
      `31 urban areas<br>${n0(d[t + "_casos"])} ${t === "ipcf" ? "people" : "employed people"} surveyed over the four quarters<br>` +
      `${per(IA.trimestre, true)} alone: ${mil(d[t + "_pesos_ultimo_trimestre"])} pesos`,
  });
});
})();
