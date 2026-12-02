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
    nv = R.nuevos;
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
    HSP = R.establecimientos, MDC = R.medicos, red = MC.reducibles;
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
  });
});
})();
