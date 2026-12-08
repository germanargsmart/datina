// La página Salud en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de datos
// en inglés y los mismos datos que el castellano (scripts/partes/salud.js y datina.js). Ninguna cifra va escrita a mano. 03 lo publica en
// sitio/en/partes/salud.js y lo pide sitio/en/salud.html después de nucleo.js y comun.js, antes de datina.js. Los textos fijos de las fichas
// van en scripts/en/textos.json y los nombres de los grupos de causas, en "valores". Solo textos: los gráficos son los del castellano, que
// leen sus rótulos y sus cuadros de TXP.salud. Las fichas de suicidio siguen las mismas reglas que en castellano: sin ranking, sin cifra
// destacada y sin lenguaje dramático, y las líneas de ayuda (en textos.json) dicen que atienden en castellano.
(() => {
const {per, nom, lista, de24} = EN;
// las causas de muerte dichas en una oración (CM_FRASE en datina.js): EN.cmFrase, en comun.js
const frase = k => EN.cmFrase[k];
// el capítulo "De qué se muere" (7 de diciembre de 2026): las causas más frecuentes de un sexo y una edad (dmRanking en datina.js), que
// escriben TX al cargar y la parte al elegir otro sexo u otra edad
const dmRanking = (tot, quien, top, poco) => `In ${R.causas_muerte.dm.ult}, ${n0(tot)} ${quien} died in Argentina. The leading causes were ` +
  `${lista(top.slice(0, 3).map(c => `${EN.dmMin(c.lab)} (${pct(c.pct)})`))}. Of those deaths, ${pct(poco)} were recorded with an imprecise ` +
  `cause, such as cardiac arrest, heart or respiratory failure, sepsis or an unknown cause, and are not on the list: if those deaths had ` +
  `their cause properly recorded, the order could change.`;
// la causa más frecuente de cada edad, en tramos de edades seguidas con la misma causa (dmEdades en datina.js)
const dmEdades = () => {
  const DM = R.causas_muerte.dm, seg = [], n = e => (e.match(/\d+/g) || []).map(Number);
  Object.entries(DM.edades).forEach(([e, v]) => { const u = seg[seg.length - 1]; if (u && u.lab === v.principal) u.eds.push([e, v.pct]); else seg.push({lab: v.principal, eds: [[e, v.pct]]}); });
  const frase = e => e.startsWith("Menores") ? "among babies under 1" : e.endsWith("más") ? `at ages ${n(e)[0]} and older` : `at ages ${n(e)[0]} to ${n(e)[1]}`;
  const rango = s => { const a = s.eds[0][0], z = s.eds[s.eds.length - 1][0];
    if (a.startsWith("Menores")) return s.eds.length === 1 ? "Among babies under 1" : `Up to age ${n(z)[1]}`;
    if (z.endsWith("más")) return `At ages ${n(a)[0]} and older`;
    return `At ages ${n(a)[0]} to ${n(z)[1]}`; };
  return `The leading cause of death changes with age (deaths from ${DM.tri_desde} to ${DM.ult}). ` + seg.map((s, i) => {
    const m = s.eds.reduce((x, y) => y[1] > x[1] ? y : x);
    return `${rango(s)}, ${i ? "" : "the leading cause is "}${EN.dmMin(s.lab)}` + (s.eds.length > 1 ? `, reaching ${pct(m[1])} of deaths ${frase(m[0])}.` : ` (${pct(m[1])} of deaths).`);
  }).join(" ");
};
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const DHO = R.distancia_hospital, HSP = R.establecimientos, MDC = R.medicos;
  return {
    "distancia-hospital": v => v === "terapia"
      ? `Half of the country's rural schools are more than ${n1(DHO.pais_ti)} km in a straight line from the nearest public hospital with ` +
        `intensive care, and ${pct(DHO.pct_ti_100)} are more than 100 km away. The longest distances are in ${nom(DHO.top_ti[0])} ` +
        `(${n1(DHO.top_ti[1])} km) and ${nom(DHO.top2_ti[0])} (${n1(DHO.top2_ti[1])} km), and the shortest in ${nom(DHO.bajo_ti[0])} ` +
        `(${n1(DHO.bajo_ti[1])} km).`
      : `Half of the country's ${n0(DHO.rurales)} rural schools are more than ${n1(DHO.pais)} km in a straight line from the nearest public ` +
        `hospital with inpatient care, and ${pct(DHO.pct_20)} are more than 20 km away. The longest distances are in ${nom(DHO.top[0])} ` +
        `(${n1(DHO.top[1])} km) and ${nom(DHO.top2[0])} (${n1(DHO.top2[1])} km), and the shortest in ${nom(DHO.bajo[0])} (${n1(DHO.bajo[1])} km).` +
        (DHO.pocas.length ? ` ${lista(DHO.pocas.map(x => nom(x[0])))} ${DHO.pocas.length > 1 ? "have" : "has"} very few rural schools ` +
          `(${lista(DHO.pocas.map(x => n0(x[1])))}), and with so few, a single school changes the median.` : ""),
    hospitales: v => v === "terapia"
      ? `In ${per(HSP.fecha)}, there were ${n0(HSP.con_terapia)} public hospitals with intensive care nationwide, ${n1(HSP.pais_ti)} per 100,000 ` +
        `residents: ${pct(HSP.pct_terapia)} of public hospitals with inpatient care. The highest figure is in ${nom(HSP.top_ti[0])}, ` +
        `${n1(HSP.top_ti[1])}, and the lowest in ${nom(HSP.bajo_ti[0])}, ${n1(HSP.bajo_ti[1])}.`
      : `In ${per(HSP.fecha)}, there were ${n0(HSP.hospitales)} public hospitals with inpatient care nationwide, ${n1(HSP.pais)} per 100,000 ` +
        `residents. The highest figures are in ${nom(HSP.top[0])} (${n1(HSP.top[1])}) and ${nom(HSP.top2[0])} (${n1(HSP.top2[1])}), and the ` +
        `lowest in ${nom(HSP.bajo[0])} (${n1(HSP.bajo[1])}) and ${nom(HSP.bajo2[0])} (${n1(HSP.bajo2[1])}). The count is of hospitals, not ` +
        `beds: a province with many small hospitals ranks above one with a few large ones.`,
    medicos: v => v === "habilitados"
      ? `At the end of ${MDC.anio}, there were ${n0(MDC.habilitados)} licensed doctors nationwide, ${n1(MDC.pais_hab)} per 10,000 residents. ` +
        `Of those, ${pct(MDC.pct_activos)} were active. The share of licensed doctors with no recorded activity was highest in ` +
        `${nom(MDC.inactivos_max[0])}, at ${pct(MDC.inactivos_max[1])}` + (MDC.inactivos_max[0] === "CABA"
          ? ", mostly because of foreign doctors who had left the country, according to OFETHuS, the Ministry of Health's workforce observatory." : ".")
      : `At the end of ${MDC.anio}, there were ${n0(MDC.activos)} active doctors nationwide, ${n1(MDC.pais)} per 10,000 residents. The ` +
        `highest figure was in ${nom(MDC.top[0])}, with ${n1(MDC.top[1])}, followed by ${nom(MDC.top2[0])}, with ${n1(MDC.top2[1])}. The ` +
        `lowest were in ${nom(MDC.bajo[0])}, with ${n1(MDC.bajo[1])}, and ${nom(MDC.bajo2[0])}, with ${n1(MDC.bajo2[1])}.`,
  };
});
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const TRN = R.transito, CM = R.causas_muerte, EV = R.envejecimiento, s = R.suicidio, mo = R.mortalidad, DG = R.dengue, VC = R.vacunas,
    nv = R.nuevos, DM = CM.dm, DMH = DM.hist;
  // los grupos con causa definida, de más a menos frecuente en el país (CMG en datina.js)
  const CMG = CM.grupos.filter(g => EN.cmFrase[g.k]).sort((a, b) => b.pct - a.pct);
  const [ta, tv] = nv.censo_top.sin_cobertura, [la, lv] = nv.censo_low.sin_cobertura;
  return {
    transito: `From ${TRN.desde} to ${TRN.hasta}, about ${n0(TRN.por_anio)} people a year died in traffic crashes nationwide, according to the ` +
      `SNIC, the National Criminal Information System: ${n1(TRN.pais)} per 100,000 residents. The lowest rate is in ${nom(TRN.min)}, ` +
      `${n1(TRN.min_v)}, and the highest is ${n1(TRN.veces)} times that.`,
    "transito-serie": `In ${TRN.ult}, ${n0(TRN.ult_v)} people died in traffic crashes nationwide, according to the SNIC. Since ${TRN.serie_desde}, ` +
      `the year with the most deaths was ${TRN.serie_max}, with ${n0(TRN.serie_max_v)}, and the year with the fewest was ${TRN.serie_min}, ` +
      `with ${n0(TRN.serie_min_v)}.`,
    "causas-muerte": `Adjusted for age, mortality ranges from ${n0(CM.min_v)} deaths per 100,000 residents a year in ${nom(CM.min)} to ` +
      `${n0(CM.max_v)} in ${nom(CM.max)}. Without the age adjustment, the highest rate is in ${nom(CM.bruta_max)} (${n0(CM.bruta_max_v)})` +
      `${CM.bruta_max === EV.max ? ", the jurisdiction with the oldest population," : ""} and the lowest in ${nom(CM.bruta_min)} (${n0(CM.bruta_min_v)})` +
      `${CM.bruta_min === EV.min ? ", the youngest" : ""}. By cause, after ${frase(CMG[0].k)} come ${frase(CMG[1].k)} (${pct(CMG[1].pct)} of ` +
      `deaths) and ${frase(CMG[2].k)} (${pct(CMG[2].pct)}).`,
    // el capítulo "De qué se muere" (DM_BAJA, DM_SUBE y DM_TOP_G salen de datina.js, con los mismos datos)
    "causas-ranking": dmRanking(DM.muertes_ult, "people", DM.top, DM.poco_pct),
    "causas-historia": `Adjusted for age, the national death rate ${DM.tasa_cambio < 0 ? "fell" : "rose"} from ${n0(DM.tasa_1979)} deaths per ` +
      `100,000 residents a year in ${DM.desde} to ${n0(DM.tasa_ult)} in ${DM.ult}, ${DM.tasa_cambio < 0 ? "a decline" : "an increase"} of ` +
      `${pct(Math.abs(DM.tasa_cambio))}. ` +
      (DM_BAJA ? `The largest decline was in ${frase(DM_BAJA)}, from ${n0(DM.grupos_1979[DM_BAJA].tasa)} to ${n0(DM.grupos_ult[DM_BAJA].tasa)}. ` : "") +
      (DM_SUBE ? `The rate for ${frase(DM_SUBE)} rose, from ${n0(DM.grupos_1979[DM_SUBE].tasa)} to ${n0(DM.grupos_ult[DM_SUBE].tasa)}. ` : "") +
      `In ${DM.covid_max_anio}, with ${n0(DM.covid_max)} deaths from COVID-19 (${pct(DM.covid_max_pct)} of the total), the age-adjusted rate ` +
      `reached ${n0(DM.covid_tasa)}, compared with ${n0(DM.antes_tasa)} in ${DM.antes_covid}.`,
    "causas-historia-pct": `In ${DM.ult}, the cause groups with the most deaths were ` +
      `${lista(DM_TOP_G.map(k => `${frase(k)} (${pct(DM.grupos_ult[k].pct)})`))}. In ${DM.desde}, their shares were ` +
      `${lista(DM_TOP_G.map(k => pct(DM.grupos_1979[k].pct)))}, respectively. The population has aged, so more people die of causes that come ` +
      `with age: the share does not say whether the risk of dying of each cause rose or fell, but the age-adjusted rate does.`,
    "defunciones-siglo": `In ${DM.hist_desde}, ${n0(DM.hist_primero)} deaths were recorded in Argentina, and in ${DM.hist_hasta}, ` +
      `${n0(DM.hist_ultimo)}. There are more deaths because the population is much larger and older, but the risk of dying has fallen: ` +
      `according to Grushka (2014), life expectancy at birth rose from ${n1(DMH.ev_1914)} years in 1913–1915 to ${n1(DMH.ev_1947)} in ` +
      `1946–1948, and age-adjusted mortality fell ${pct((1 - DMH.std_2010 / DMH.std_1960) * 100)} between 1960 and 2010. According to ` +
      `Accinelli and Müller, life expectancy in the Northwest (Tucumán, Salta and Jujuy) was ${n1(DMH.ev_bsas_1914 - DMH.ev_noa_1914)} years ` +
      `shorter than in the Buenos Aires region (the city and the province) in 1913–1915, and ${n1(DMH.ev_bsas_1970 - DMH.ev_noa_1970)} years shorter in 1969–1971.`,
    "causas-edad": dmEdades(),
    "poco-precisas": `From ${DM.tri_desde} to ${DM.ult}, ${pct(DM.poco_pais)} of deaths nationwide were recorded with an imprecise cause: a ` +
      `symptom, cardiac arrest, heart or respiratory failure, sepsis or an unknown cause, none of which says what disease led to the death. ` +
      `The share ranges from ${pct(DM.poco_min_v)} in ${nom(DM.poco_min)} to ${pct(DM.poco_max_v)} in ${nom(DM.poco_max)}. Where it is higher, ` +
      `the other causes look lower than they are.`,
    "poco-precisas-serie": `In ${DM.cie10_desde}, ${pct(DM.poco_1997)} of deaths nationwide were recorded with an imprecise cause, and in ` +
      `${DM.ult}, ${pct(DM.poco_ult)}. Deaths with an ill-defined cause (symptoms and unknown cause) accounted for ` +
      `${pct(DM.mal_def_ult)} of deaths in ${DM.ult}.`,
    suicidio: `In ${s.anio}, the SNIC recorded ${n0(s.casos)} suicides, a rate of ${n1(s.tasa)} per 100,000 residents ages 5 and older. In ` +
      `${s.anio - 1}, the rate was ${n1(s.tasa_prev)}. The rate was ${n1(s.tasa_v)} for males and ${n1(s.tasa_m)} for females.`,
    // sin nombrar la tasa más alta ni la más baja, como en castellano
    "suicidio-prov": `In ${s.anio}, the national rate was ${n1(s.tasa)} suicides per 100,000 residents ages 5 and older. The map groups the ` +
      `jurisdictions into five bands with about the same number in each. In the least populated ones, a few more or fewer cases change the ` +
      `rate a great deal from one year to the next.`,
    edad: `Of the ${n0(s.n_sat)} cases recorded from ${s.sat_desde} to ${s.sat_hasta} with known age and sex, ${pct(s.pct_varones)} were male ` +
      `and ${pct(s.pct_jovenes)} were ages 15 to 29.`,
    muertes: `In ${s.anio}, the National Criminal Information System (SNIC) recorded ${n0(s.casos)} suicides, ${n0(s.homicidios)} intentional homicides and ${n0(s.viales)} traffic ` +
      `deaths. There were ${n1(s.razon_hom)} suicides for every homicide. Since ${s.anio_cruce}, suicides have outnumbered traffic deaths ` +
      `every year. The latest figure from the National Registry of Femicides of the Argentine Judiciary is for ${R.femicidios.anio}: ` +
      `${n0(R.femicidios.n)} direct victims.`,
    mortalidad: `In ${mo.anio_inicio}, Argentina's infant mortality rate was ${n1(mo.tasa_inicio)} deaths of children under 1 per 1,000 live ` +
      `births. The chart compares three-year averages: for ${per(mo.tri_act)}, the highest rate was in ${nom(mo.top)} (${n1(mo.top_v)}) and ` +
      `the lowest in ${nom(mo.low)} (${n1(mo.low_v)}). The rate fell ${de24(mo.bajan)} compared with the ${per(mo.tri_base)} average.`,
    dengue: `Over the ${DG.prov_desde} through ${DG.temp} seasons combined, the highest rate was in ${nom(DG.top)}, with ${fDg(DG.top_v)} ` +
      `confirmed cases per 100,000 residents, followed by ${nom(DG.top2)}, with ${fDg(DG.top2_v)}. The lowest was in ${nom(DG.low)}, with ` +
      `${fDg(DG.low_v)}. Nationwide, ${n0(DG.casos_juntas)} cases were confirmed in those seasons` + (DG.max_pct_juntas != null
        ? `, ${pct(DG.max_pct_juntas)} of them in ${DG.max_temp}, the season of the largest epidemic.` : "."),
    "dengue-serie": `In the ${DG.temp} season, ${n0(DG.casos)} dengue cases were confirmed nationwide, compared with ${n0(DG.casos_ant)} in ` +
      `${DG.temp_ant}. The largest epidemic since the ${DG.ini} season was in ${DG.max_temp}, with ${n0(DG.max_casos)} cases.`,
    vacunas: `In ${VC.anio}, ${VC.bajo95_1} of the 24 jurisdictions gave the first dose to less than 95% of 1-year-olds, the coverage the Pan ` +
      `American Health Organization (PAHO) recommends to stop measles. The lowest were ${nom(VC.low)}, at ${pct(VC.low_v)}, and ${nom(VC.low_b)}, at ` +
      `${pct(VC.low_b_v)}. In ${VC.ini}, the number was ${VC.bajo95_1_ini}.`,
    "vacunas-2": `The second dose, given at school entry, was below the 95% recommended by the Pan American Health Organization (PAHO) ` +
      `${de24(VC.bajo95_2)} in ${VC.anio}. Half the jurisdictions ` +
      `vaccinated less than ${pct(VC.mediana2)} of children that age, and the lowest coverage was in ${nom(VC.low2)}, at ${pct(VC.low2_v)}.`,
    "vacunas-serie": `The median first-dose coverage across the 24 jurisdictions went from ${pct(VC.mediana1_ini)} in ${VC.ini} to ` +
      `${pct(VC.mediana1_2019)} in 2019, before the pandemic, and to ${pct(VC.mediana1)} in ${VC.anio}. For the second dose, it went from ` +
      `${pct(VC.mediana2_2019)} in 2019 to ${pct(VC.mediana2)}.`,
    esperanza: `In ${nv.ev_anio}, life expectancy at birth nationwide was ${n1(nv.ev_m)} years for women and ${n1(nv.ev_v)} for men. For ` +
      `women and men together, it ranged by province from ${n1(nv.ev_top_v)} years in ${nom(nv.ev_top)} to ${n1(nv.ev_low_v)} in ` +
      `${nom(nv.ev_low)}. The chart shows women's life expectancy beside each province.`,
    // textoCenso("sin_cobertura") en datina.js
    cobertura: `In the 2022 census, ${pct(nv.censo.sin_cobertura)} of people nationwide had no health insurance or government health ` +
      `plan, so they relied only on the public health system. The highest share was in ${nom(ta)} (${pct(tv)}) and the lowest in ` +
      `${nom(la)} (${pct(lv)}).`,
  };
});
// lo de la parte de esta página (scripts/partes/salud.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("salud", () => {
  const CM = R.causas_muerte, TRN = R.transito, MC = R.mi_causas, mo = R.mortalidad, DG = R.dengue, VC = R.vacunas, nv = R.nuevos,
    HSP = R.establecimientos, MDC = R.medicos, red = MC.reducibles, DM = CM.dm, ES = TXP.salud;
  EN.notas({
    "causas-nota": `Share of deaths of children under 1 in each province by cause group (chapters of the ICD-10, the international classification of diseases), adding up ${MC.anios[0]} to ` +
      `${MC.anios[1]} because small provinces have few deaths each year. Provinces are ordered by their infant mortality rate for the period, ` +
      `from highest to lowest. According to DEIS, in ${red.anio}, ${pct(red.neonatal)} of deaths of babies under 28 days old and ` +
      `${pct(red.posneonatal)} of deaths of babies 28 days to 11 months old nationwide were reducible with timely prevention, diagnosis or ` +
      `treatment. That figure is not published by province and cannot be calculated from the open data, which include only the first three ` +
      `characters of each cause's code. The correlations compare each cause group's rate with the share of the population without health ` +
      `insurance or a government health plan in the 2022 census.`,
    "transito-nota": `People who died in traffic crashes according to the records of the police and federal security forces (SNIC, Ministry ` +
      `of National Security), by the province where the crash occurred. Per 100,000 residents, using the population for ${TRN.anio_pob}, the ` +
      `middle year. The National Road Safety Agency also counts people who die within 30 days of a crash and reports different numbers. The ` +
      `Ministry of Health's vital statistics cannot be used to compare provinces: in Buenos Aires City and Buenos Aires Province, most deaths ` +
      `from external causes are recorded without saying whether they occurred in traffic.`,
    "causas-muerte-nota": `Age-adjusted rates using the direct method: each age group's rate in the province is weighted by the national ` +
      `population by age in ${CM.anio_std}, so that provinces with younger and older populations can be compared. Annual average for ` +
      `${CM.desde} to ${CM.hasta}, by province of residence, with the underlying cause of death grouped by chapter of the ICD-10, the ` +
      `international classification of diseases. External causes ` +
      `include accidents, assaults and intentional injuries. Nationwide, ${pct(CM.mal_def_pais)} of deaths have an ill-defined cause, from ` +
      `${pct(CM.mal_def_min_v)} in ${nom(CM.mal_def_min)} to ${pct(CM.mal_def_max_v)} in ${nom(CM.mal_def_max)}: where more causes are ` +
      `ill-defined, the others look lower than they are. Population: INDEC projections for each year. Deaths with no recorded age ` +
      `(${pct(CM.sin_edad_pct)}) are distributed proportionally.`,
    // el capítulo "De qué se muere" (7 de diciembre de 2026)
    "causas-ranking-nota": `Underlying cause of deaths recorded nationwide in ${DM.ult}, grouped into a list of causes that do not overlap, ` +
      `adapted from the one proposed by the Pan American Health Organization (Lineamientos básicos para el análisis de la mortalidad, 2017) and ` +
      `from the method of Becker and others (Bulletin of the World Health Organization, 2006). Categories that combine different diseases ` +
      `(other causes, ${pct(DM.otras_pct)} of deaths in ${DM.ult}) and imprecise causes are not ranked. Imprecise causes are symptoms and ` +
      `ill-defined conditions, including unknown cause (codes R00 to R99 of the ICD-10, the international classification of diseases), cardiac arrest (I46), ` +
      `heart failure (I50), complications and ill-defined descriptions of heart disease (I51), respiratory failure (J96) and sepsis (A40 and A41). External causes are grouped ` +
      `together: accidents, assaults, intentional injuries and injuries of undetermined intent. The table includes deaths and the rate per ` +
      `100,000 residents for each sex and age, using INDEC's population projection for ${DM.ult}.`,
    "causas-historia-nota": `Age-adjusted rate using the direct method: each year's rate for each age group is weighted by the national ` +
      `population by age in ${DM.anio_std}, so years can be compared as if the population always had the same age structure. The oldest age ` +
      `group is 75 and older, the highest one Argentina reported to the WHO for every year, and the rates of the cause groups add up to the rate for all ` +
      `causes. From ${DM.desde} to 2004, the data come from the World Health Organization's Mortality Database, which holds what DEIS reports ` +
      `to it, and since ${DM.deis_desde}, from DEIS: in the years both cover, the totals differ by less than 1%. Causes are classified with ` +
      `the ICD-9 through 1996 and with the ICD-10 from ${DM.cie10_desde} (the 9th and 10th revisions of the international ` +
      `classification of diseases), and that year the groups change partly because of the new ` +
      `classification: between 1996 and ${DM.cie10_desde}, heart and circulatory diseases went from ${pct(DM.corte.circulatorias.antes)} to ` +
      `${pct(DM.corte.circulatorias.despues)} of deaths, respiratory diseases from ${pct(DM.corte.respiratorias.antes)} to ` +
      `${pct(DM.corte.respiratorias.despues)} and ill-defined causes from ${pct(DM.corte.mal_definidas.antes)} to ` +
      `${pct(DM.corte.mal_definidas.despues)}, while tumors (${pct(DM.corte.tumores.antes)} and ${pct(DM.corte.tumores.despues)}) barely ` +
      `changed. COVID-19 has had its own code since 2020. Other causes include diabetes and other endocrine diseases, digestive diseases and ` +
      `the rest. Population: INDEC estimates based on the 2001 census for ${DM.desde} to 2009 (by sex and age every five years, with the ` +
      `years in between interpolated by Datina), based on the 2010 census for 2010 to 2021 and based on the 2022 census since 2022: each ` +
      `change of base may shift the rate slightly. Part of the rise in respiratory diseases comes from how death certificates are filled ` +
      `out: unspecified pneumonia is one of the most frequently recorded codes.`,
    "defunciones-siglo-nota": `Deaths that occurred in Argentina each year, according to DEIS's historical series through ${DM.hist_serie} ` +
      `and, after that, according to DEIS's deaths by cause, which give the same total in the years both cover. The historical series has no ` +
      `data for ${DM.hueco[0]} to ${DM.hueco[DM.hueco.length - 1]}, so the line has a gap. It does not say what people died of: causes by ` +
      `year start in ${DM.desde}. The long history comes from the literature, with the work and page of each figure in the literature ` +
      `table: Grushka, C. (2014), "Casi un siglo y medio de mortalidad en la Argentina", Revista Latinoamericana de Población 8(15), tables 2 ` +
      `and 6, and Accinelli, M. and Müller, M., "Un hecho inquietante: la evolución reciente de la mortalidad en la Argentina", Notas de ` +
      `Población 17, CELADE (the UN's Latin American and Caribbean Demographic Centre), table 2. Grushka's age-adjusted mortality uses the 1960 population. Accinelli and Müller's Northwest includes ` +
      `Tucumán, Salta and Jujuy, and their Buenos Aires region, the Federal Capital (today Buenos Aires City) and Buenos ` +
      `Aires Province.`,
    "causas-edad-nota": `Deaths from ${DM.tri_desde} to ${DM.ult} combined, by cause group (chapters of the ICD-10, the international classification of diseases) and age. Perinatal ` +
      `conditions and congenital malformations are shown together, as a group of their own: they account for most deaths of babies under ` +
      `1. Other causes include COVID-19, diabetes and other endocrine diseases, digestive diseases and the rest. Deaths with no recorded age ` +
      `are not included. The text names the leading cause at each age using the list in the chapter's first chart, which separates causes ` +
      `within each group.`,
    "poco-precisas-nota": `Imprecise causes: symptoms and ill-defined conditions, including unknown cause (R00 to R99 of the ICD-10, the international classification of diseases), ` +
      `cardiac arrest (I46), heart failure (I50), complications and ill-defined descriptions of heart disease (I51), respiratory failure (J96) and sepsis (A40 ` +
      `and A41). They describe how a person died, not the disease that started the process, which is what the death certificate asks for. ` +
      `The Pan American Health Organization calls them causas poco útiles (causes of little use), and the Global Burden ` +
      `of Disease study, garbage codes. This list is ` +
      `deliberately short: with a broader one, Macchia and González Bernaldo de Quirós (National Academy of Medicine) find that almost half ` +
      `of deaths nationwide lack a sufficiently informative cause. By province of residence, adding up the last three years. The national ` +
      `series starts in ${DM.cie10_desde}, with the ICD-10, and through 2004 it comes from the WHO Mortality Database.`,
    "muertes-nota": `Number of victims per year. Intentional homicides and traffic deaths according to the same SNIC registry. Femicides: ` +
      `direct victims according to the National Registry of Femicides of the Argentine Judiciary. The offense was added to the Penal Code in ` +
      `December 2012 (Law 26,791), and the registry's open data begin in ${R.femicidios.ini}. Includes killings of travestis and trans women ` +
      `(travesticidios and transfemicidios).`,
    "mortalidad-nota": `Deaths of children under 1 per 1,000 live births, by the mother's province of residence. In provinces with few ` +
      `births, the rate for a single year varies a lot, so three-year averages are compared. The light circle marks ${per(mo.tri_base)} and ` +
      `the filled one ${per(mo.tri_act)}. The downloadable table also includes the value for ${mo.anio}. The dotted purple line marks the ` +
      `simple average of OECD countries in ${OC.mortalidad_infantil.anio}, according to the World Bank.`,
    "distancia-hospital-nota": `Straight-line distance, not by road: the actual trip is longer. Rural schools (regular primary and secondary ` +
      `schools in the official registry) serve as a marker of where people live in the countryside, and each one counts once, whether it has ` +
      `few or many students. The hospitals are the public hospitals with inpatient care in the chart above and, in the other view, those the ` +
      `registry classifies as having intensive care. The nearest one may be in another province. Schools without a confirmed location are ` +
      `not included. The median is the distance that leaves half the schools closer and the other half farther away. Buenos Aires City has ` +
      `no rural schools.`,
    "hospitales-nota": `Public hospitals with inpatient care in the Ministry of Health's Federal Registry of Health Facilities: national, ` +
      `provincial, municipal, university and mixed, excluding residences for older adults. They are the same ones shown on the map of ` +
      `schools and hospitals on each province's page. The count is of facilities, not beds: one with hundreds of beds in a large city counts ` +
      `the same as one with a few beds in a small town. Private clinics and hospitals are not included, and in several provinces they have a ` +
      `large share of the beds. With intensive care: those the registry classifies as high-risk with intensive care, a category each ` +
      `province reports. Per 100,000 residents, with INDEC's population for ${HSP.anio}.`,
    "medicos-nota": `Doctors by province of residence, according to the report Médicos activos en Argentina (Active Doctors in Argentina) by ` +
      `the Ministry of Health's Federal Health Workforce Observatory. Licensed: with a current license in the Federal Network of Health ` +
      `Professional Registries. Active: doctors who appear as working in at least one of six administrative sources on employment, taxes, ` +
      `pensions and migration. The report does not count retired doctors with no activity, those who emigrated or those with no recorded activity. ` +
      `Per 10,000 residents, with INDEC's population for ${MDC.anio}. A doctor may practice in a province other than the one where they live.`,
    "dengue-nota": `Confirmed dengue cases, including those in pregnant women, by each person's province of residence, reported to the ` +
      `Ministry of Health's National Health Surveillance System. The season runs from epidemiological week 31 of one year, in late July or ` +
      `early August, to week 30 of the next, as in the ministry's epidemiological bulletins: cases are concentrated in the Southern ` +
      `Hemisphere's summer and fall, which in Argentina run from late December to late June. The rate uses INDEC's population projection ` +
      `(based on the 2022 census) for the year each season ends, which is why the rates start with the ${DG.prov_desde} season. The data run through week ${DG.sem_ult} of ${DG.anio_ult}, and the most recent weeks may ` +
      `add cases in later releases.`,
    "vacunas-nota": `The MMR vaccine protects against measles, mumps and rubella. The first dose is given at age 1 and the second at school ` +
      `entry, at age 5. This is administrative coverage: the doses given as a share of the estimated population of that age, so it can ` +
      `exceed 100% when children from other provinces are vaccinated or the population estimate falls short. The Pan American Health ` +
      `Organization (PAHO) recommends reaching 95% of children to stop measles. The file does not include a national total: the trend shows the ` +
      `median of the 24 jurisdictions, the one with as many above it as below it.`,
    "esperanza-nota": `Years a person born in ${nv.ev_anio} would live on average if that year's mortality rates by age held. The light ` +
      `circle marks men and the filled one women. INDEC publishes tables for 2020, 2021 and 2022, and those for 2020 and 2021 reflect ` +
      `mortality during the COVID-19 pandemic. The dotted purple line marks the simple average of OECD countries in ` +
      `${OC.esperanza_vida.anio}, for both sexes, according to the World Bank.`,
    "cobertura-nota": `People in private households, according to the 2022 census, who had no obra social (employment-based health ` +
      `insurance, including PAMI, the program for retirees), no private plan and no government health program or plan: they relied only on ` +
      `public hospitals and health centers, which serve everyone. INDEC does not publish these provincial totals in a file of their own: ` +
      `they are added up from the results by census tract, so they may differ slightly from its tables.`,
  });
  EN.textos("salud", {
    varones: "Men", mujeres: "Women", total: "Total",
    varonesSui: "Male", mujeresSui: "Female",
    // "2012 a 2014" en la leyenda de las pesas: "2012–2014"
    tri: t => t.replace(" a ", "–"),
    ocdeRef: (anio, v) => `OECD average, ${anio}: ${n1(v)}`,
    pais: v => `Argentina ${v}`,
    anios: v => n1(v) + " years",
    suiNombre: "Suicides per 100,000 residents ages 5 and older",
    suiExtra: r => `<br>${n0(r.casos)} ${r.casos === 1 ? "case" : "cases"} in ${R.suicidio.anio}`,
    suicidios: "Suicides", viales: "Traffic", homicidios: "Homicides", femicidios: "Femicides",
    osPrepaga: "Health insurance", planEstatal: "Government health plan", ninguna: "No coverage", todoElPais: "Argentina",
    coberturaTipo: (P, CT, ft) => `In the 2022 census, ${pct(P.obra_social_prepaga)} of people had health insurance through an obra social ` +
      `or a private plan, including PAMI, which covers retirees, ${pct(P.plan_estatal)} had only a government health plan, and ` +
      `${pct(P.sin_cobertura)} had neither. Health insurance ranged from ${pct(CT.os_min[1])} in ${nom(CT.os_min[0])} to ${pct(CT.os_max[1])} in ` +
      `${nom(CT.os_max[0])}, and government plans from ${pct(CT.plan_min[1])} in ${nom(CT.plan_min[0])} to ${pct(CT.plan_max[1])} in ` +
      `${nom(CT.plan_max[0])}.` + (ft ? ` In ${nom(ft.territorio)}, ${pct(ft.obra_social_prepaga)} had health insurance, ` +
      `${pct(ft.plan_estatal)} only a government health plan and ${pct(ft.sin_cobertura)} neither.` : ""),
    coberturaProv: fp => ` In ${nom(fp.territorio)}, the share was ${pct(fp.sin_cobertura)}.`,
    dhProv: (fp, k) => ` In ${nom(fp.territorio)}, half of its ${n0(fp.escuelas_rurales)} rural schools are more than ${n1(fp[k])} km away.`,
    dhCaba: " Buenos Aires City has no rural schools.",
    dhTip: d => `<b>${d.territorio}</b><br>${n0(d.escuelas_rurales)} rural schools<br>Half are more than ${n1(d.mediana_km_hospital)} km from a ` +
      `public hospital with inpatient care (${pct(d.pct_mas_20_km)} more than 20 km)<br>Half are more than ${n1(d.mediana_km_terapia)} km from ` +
      `one with intensive care (${pct(d.pct_terapia_mas_100_km)} more than 100 km)`,
    hspProv: (fp, k, ti) => ` In ${nom(fp.territorio)}, ${n1(fp[k])} per 100,000 residents (${n0(ti ? fp.con_terapia_intensiva : fp.hospitales)} hospitals).`,
    hspTip: d => `<b>${d.territorio}</b><br>${n1(d.hospitales_cada_100000)} public hospitals with inpatient care per 100,000 residents ` +
      `(${n0(d.hospitales)})<br>${n1(d.terapia_cada_100000)} with intensive care per 100,000 (${n0(d.con_terapia_intensiva)})`,
    mdcProv: (fp, k) => ` In ${nom(fp.territorio)}, ${n1(fp[k])} per 10,000 residents.`,
    mdcTip: d => `<b>${d.territorio}</b><br>${n1(d.activos_cada_10000)} active doctors per 10,000 residents (${n0(d.activos)})<br>` +
      `${n1(d.habilitados_cada_10000)} licensed per 10,000 (${n0(d.habilitados)})<br>${pct(d.pct_activos)} of licensed doctors are active`,
    cmTip: (d, f, k, g, mk) => `<b>${d.territorio}</b><br>${f(d[k])} deaths per 100,000 residents a year, age-adjusted` +
      (g === "total" ? `<br>${n0(d.tasa_bruta)} unadjusted` : `<br>${pct(d[mk] / d.muertes * 100)} of deaths in the province`) +
      `<br>${n0(d[mk])} deaths from ${CM.desde} to ${CM.hasta}`,
    trnSerieTip: d => `<b>${d.territorio}</b><br>${n0(d.muertes)} traffic deaths`,
    trnTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_100000)} deaths per 100,000 residents a year<br>${n0(d.muertes_por_anio)} deaths a ` +
      `year, average for ${TRN.desde} to ${TRN.hasta}`,
    causaLab: x => EN.val(x.lab),
    causas: (gk, sumaVida, fuertes) => {
      const sentido = (l, s) => l.length ? `mortality from ${lista(l.map(x => `${EN.val(x.lab).toLowerCase()} (correlation of ` +
        `${n2(x.r_cobertura)})`))} tends to be ${s}` : "";
      return `From ${MC.anios[0]} to ${MC.anios[1]}, ${n0(MC.muertes)} babies died in Argentina before their first birthday. Of those, ` +
        `${pct(gk.perinatales.pct)} died of perinatal conditions, such as premature birth and complications of pregnancy and childbirth, and ` +
        `${pct(gk.malformaciones.pct)} of congenital malformations. Respiratory diseases, infectious diseases and external causes, which tend ` +
        `to be more closely linked to living conditions, accounted for ${pct(sumaVida)}. ` +
        (fuertes.length ? `In the provinces where a larger share of the population has no health insurance or government health plan, ` +
          `${lista([sentido(fuertes.filter(x => x.r_cobertura > 0), "higher"), sentido(fuertes.filter(x => x.r_cobertura < 0), "lower")].filter(Boolean))}. ` +
          `${fuertes.length > 1 ? "Those relationships are not shown in the chart and do not prove" : "That relationship is not shown in the chart and does not prove"} ` +
          `that one causes the other.` : "");
    },
    dgSerieTip: d => `<b>${d.territorio} season</b><br>${n0(d.casos)} confirmed cases` + (d.cada_100000 == null ? "" : `<br>${fDg(d.cada_100000)} per 100,000 residents`),
    dgTemp: (t, pp, top, sin) => `In the ${t} season, ${n0(pp.casos)} dengue cases were confirmed nationwide, ${fDg(pp.cada_100000)} per ` +
      `100,000 residents. The highest rate was in ${nom(top.territorio)}, with ${fDg(top.cada_100000)}.` +
      (sin ? ` There were no confirmed cases in ${sin === 1 ? "one jurisdiction" : `${sin} jurisdictions`}.` : ""),
    dgProv: (fp, t) => `In ${nom(fp.territorio)}, ${n0(fp.casos)} dengue cases were confirmed ${t === DG.juntas ? `in the ${DG.prov_desde} ` +
      `through ${DG.temp} seasons combined` : `in ${t}`}, ${fDg(fp.cada_100000)} per 100,000 residents. `,
    dgTip: d => `<b>${d.territorio}</b><br>${fDg(d.cada_100000)} cases per 100,000 residents<br>${n0(d.casos)} confirmed cases`,
    ops: "95%, the PAHO recommendation", opsCorto: "95%", opsPais: "PAHO recommendation",
    dosis1: "First dose", dosis2: "Second dose",
    vcProv: fp => `In ${nom(fp.territorio)}, the first dose reached ${pct(fp.dosis1)} of 1-year-olds and the second, ${pct(fp.dosis2)} of ` +
      `children starting school, in ${VC.anio}. `,
    vcTip: d => `<b>${d.territorio}</b><br>First dose: ${pct(d.dosis1)}<br>Second dose: ${pct(d.dosis2)}`,
    // el capítulo "De qué se muere": las opciones de los selectores son los valores de la tabla, en castellano (su texto en inglés sale de
    // "valores" en textos.json, porque la parte las escribe antes de que llegue este inglés)
    crSexos: ES.crSexos, crEdades: ES.crEdades,
    // ("men" y "women", como "Men" y "Women" del selector, salvo los menores de 15: "boys under 15")
    crQuien: (s, e) => (e === "Menores de 15" ? {"Todos": "children", "Varones": "boys", "Mujeres": "girls"} : {"Todos": "people", "Varones": "men", "Mujeres": "women"})[s] +
      (e === "Todas las edades" ? "" : e === "Menores de 15" ? " under 15" : e === "80 y más" ? " 80 and older" : ` ages ${EN.val(e)}`),
    crTexto: dmRanking,
    crCorto: l => ({"Infarto y otras enfermedades isquémicas del corazón": "Ischemic heart disease",
      "Causas externas: accidentes, agresiones y lesiones intencionales": "External causes",
      "EPOC, asma y otras enfermedades crónicas de los pulmones": "Chronic lung diseases",
      "Infecciones urinarias y otras de las vías urinarias": "Urinary tract infections", "Cirrosis y otras enfermedades del hígado": "Liver diseases",
      "Causas del embarazo, el parto y el puerperio": "Maternal causes", "Cáncer de vesícula y vías biliares": "Gallbladder cancer",
      "Causas poco precisas": "Imprecise, not ranked"})[l] || EN.val(l),
    crTip: (d, todos) => `<b>${EN.val(d.causa)}</b><br>${pct(d.pct)} of deaths<br>${n0(d.muertes)} deaths<br>${n1(d.cada_100000)} per 100,000 ` +
      (todos ? "residents" : "people of that sex and age"),
    // las columnas de "Ver tabla" quedan en castellano: EN.col las pasa al inglés con "columnas" de textos.json
    crCols: ES.crCols,
    grupo: {circulatorias: "Heart and circulation", tumores: "Tumors", respiratorias: "Respiratory", infecciosas: "Infectious", covid: "COVID-19",
      externas: "External causes", mal_definidas: "Ill-defined", perinatales_malformaciones: "Perinatal conditions and malformations", otras: "Other causes"},
    grupoCorto: {circulatorias: "Heart"},
    chUnidad: "per 100,000 residents", chCie: "ICD-10 from here on", chCieCorto: "ICD-10",
    dsMuertes: "Deaths",
    ceEdad: e => EN.val(e),
    ppTodas: "All imprecise causes", ppTodasCorto: "All", ppCardiaca: "Heart failure", ppCardiacaCorto: "Heart failure", ppMal: "Ill-defined", ppSepsis: "Sepsis",
    ppProv: fp => ` In ${nom(fp.territorio)}, the share is ${pct(fp.pct_poco_precisas)}.`,
    ppTip: d => `<b>${d.territorio}</b><br>${pct(d.pct_poco_precisas)} of deaths with an imprecise cause (${n0(d.poco_precisas)} of ` +
      `${n0(d.muertes)})<br>${pct(d.pct_mal_definidas)} with an ill-defined cause`,
    ppColsProv: ES.ppColsProv, ppColsPais: ES.ppColsPais,
  });
});
})();
