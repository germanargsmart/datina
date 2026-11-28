// La página Trabajo en inglés (docs/roadmap/INGLES.md, etapa 1): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/trabajo.js y datina.js). Ninguna cifra va escrita a mano. 03 lo publica
// en sitio/en/partes/trabajo.js y lo pide sitio/en/trabajo.html después de nucleo.js, antes de datina.js. Los textos fijos de las fichas
// (pregunta, descripción, botones y fuente) van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus
// rótulos y sus cuadros de TXP.trabajo (y del núcleo, con tr() y EN.f). Lo único dibujado acá es el gráfico de las exportaciones, una
// línea del núcleo (DIB.exportaciones en datina.js): si cambia allá, cambia acá.
(() => {
const {per, nom, cambio, de24, frente, mes, Mayus, lista, trim, val} = EN;
// un lugar dentro de una oración: los partidos del conurbano llevan "the" (en las barras y los cuadros, no)
const en = s => s === "Greater Buenos Aires suburbs" ? "the " + s : s;
// la interpretación de cada ficha (TX en datina.js)
EN.anotar("TX", () => {
  const em = R.empleo, RO = R.rotacion, DS = R.desempleo, INF = R.informalidad, nv = R.nuevos;
  return {
    empleo: `In ${per(em.mes)}, there were ${n1(em.total_millones)} million registered private-sector employees. The national total ` +
      `${cambio(em.var_nac)} from 12 months earlier, and employment rose ${de24(em.suben)}. The social security registry counts each ` +
      `employee in the province where their employer reports them, so the Buenos Aires City figure includes many people who live in the Greater ` +
      `Buenos Aires suburbs.`,
    rotacion: `Between ${trim(RO.desde)} and ${trim(RO.hasta)}, ${pct(RO.total_largo)} of employees had been in their job for more than five years. ` +
      `A year or less in the job is more common among people under 25 (${pct(RO.jovenes)}), in jobs without pension contributions withheld ` +
      `(${pct(RO.sin_desc)}, compared with ${pct(RO.con_desc)} in registered jobs) and in households in the lowest income quintile (${pct(RO.q1)}, ` +
      `compared with ${pct(RO.q5)} in the highest). By type of work, it is more common in private employment (${pct(RO.privado)}) than in public ` +
      `employment (${pct(RO.estatal)}), in workplaces with up to five people (${pct(RO.chico)}, compared with ${pct(RO.grande)} where more than 40 ` +
      `work) and in unskilled tasks (${pct(RO.no_calif)}, compared with ${pct(RO.profesional)} in professional ones).`,
    desempleo: DS ? `In ${mes(DS.prov_mes)} ${DS.prov_anio}, ${n1(DS.pais_1000)} of every 1,000 residents nationwide received unemployment insurance. ` +
      `${nom(DS.top)} had the highest rate, ${n1(DS.top_v)} per 1,000, and ${nom(DS.low)} the lowest, ${n1(DS.low_v)}. Buenos Aires Province had ` +
      `${pct(DS.pba_pct)} of all beneficiaries.` : "",
    informalidad: `The share of employed people with an informal job ranged from ${pct(INF.min[1])} in ${en(nom(INF.min[0]))} to ${pct(INF.max[1])} in ` +
      `${en(nom(INF.max[0]))}. In ${per(INF.ultimo)} alone, it was ${pct(INF.pais_ultimo)} across all 31 urban areas.`,
    exportaciones: `Exports of goods produced in ${nom(nv.ex_top)} came to US$${n0(nv.ex_top_v)} per resident${frente(nv.ex_top_v, nv.ex_pc_pais)}, and ` +
      `those from ${nom(nv.ex_low)} to US$${n0(nv.ex_low_v)}${frente(nv.ex_low_v, nv.ex_pc_pais)}. In total, Argentina exported US$${n1(nv.ex_total / 1000)} ` +
      `billion in goods in ${nv.ex_anio}.` + (nv.ex_sem ? ` In the first half of ${nv.ex_sem.anio}, with provisional data, exports came to ` +
      `US$${n1(nv.ex_sem.total / 1000)} billion, ${pct(Math.abs(nv.ex_sem.var))} ${nv.ex_sem.var >= 0 ? "more" : "less"} than in the first half of ` +
      `${nv.ex_sem.anio - 1}, and they rose ${de24(nv.ex_sem.suben)}.` : ""),
  };
});
// las interpretaciones que cambian con la vista (LEAD en datina.js)
EN.anotar("LEAD", () => {
  const SA = R.salarios, DSO = R.desocupacion;
  return {
    salarios: v => {
      if (v === "mes") {
        const max = SA.real_max_mes === SA.real_desde ? `in its first month, ${per(SA.real_max_mes)}` : `in ${per(SA.real_max_mes)}`;
        return `Adjusted for inflation with INDEC's consumer price index, the national average salary in ${per(SA.mes)} was ` +
          `${pct(Math.abs(SA.real_vs_ini))} ${SA.real_vs_ini < 0 ? "lower" : "higher"} than in ${per(SA.real_ini_mes)}. The series peaked ${max}, ` +
          `at ${n0(SA.real_max)} pesos at ${per(SA.mes)} prices, and hit its low in ${per(SA.real_min_mes)}, at ${n0(SA.real_min)}. The chart leaves ` +
          `out June and December, which include the aguinaldo, a mandatory bonus of half a month's pay.`;
      }
      return `Adjusted for inflation, the national average salary ${cambio(SA.var_real_12m)} from ${per(SA.ant)}. The inflation-adjusted salary ` +
        `rose ${de24(SA.n_suben)}. The highest average salary was in ${nom(SA.top[0])}, at ${n0(SA.top[1])} pesos a month${frente(SA.top[1], SA.pais)}, ` +
        `and the lowest in ${nom(SA.bajo[0])}, at ${n0(SA.bajo[1])} pesos${frente(SA.bajo[1], SA.pais)}.`;
    },
    desocupacion: v => v === "serie"
      ? `In ${per(DSO.ultimo)}, ${pct(DSO.pais_ultimo)} of people working or looking for work in the 31 urban areas were unemployed` +
        (DSO.pais_anio_antes != null ? `, compared with ${pct(DSO.pais_anio_antes)} a year earlier` : "") + `. Since ${per(DSO.ini)}, the highest ` +
        `rate was ${pct(DSO.pico[1])}, in ${per(DSO.pico[0])}, and the lowest ${pct(DSO.piso[1])}, in ${per(DSO.piso[0])}. Work is seasonal, so ` +
        `each quarter is best compared with the same quarter of other years.`
      : `On average over ${per(DSO.trimestres)}, ${pct(DSO.pais)} of people working or looking for work in the 31 urban areas were unemployed: ` +
        `they were looking for work and had not found any. The rate ranged from ${pct(DSO.min[1])} in ${en(nom(DSO.min[0]))} to ${pct(DSO.max[1])} in ` +
        `${en(nom(DSO.max[0]))}.`,
  };
});
// la cifra destacada (CLAVE en datina.js): [cifra, texto completo, leyenda corta]
EN.anotar("CLAVE", () => {
  const em = R.empleo, SA = R.salarios, INF = R.informalidad, DSO = R.desocupacion, DS = R.desempleo, nv = R.nuevos, RO = R.rotacion;
  return {
    "f-empleo": [n1(em.cada_100_pais), `registered private-sector employees per 100 residents in ${per(em.mes)}`, "per 100 residents nationwide"],
    "f-salarios": [`${n0(SA.pais)} pesos`, `was the average gross monthly salary of registered private-sector employees in ${per(SA.mes)}`, "national gross monthly average"],
    "f-informalidad": [pct(INF.pais), `of employed people in the 31 urban areas held an informal job, on average, over ${per(INF.trimestres)}, according to ` +
      `INDEC's EPH household survey`, `of employed people held an informal job, average over ${per(INF.trimestres)}`],
    "f-desocupacion": [pct(DSO.pais), `of people working or looking for work in the 31 urban areas were unemployed, on average, over ${per(DSO.trimestres)}`,
      `unemployment in the 31 urban areas, average over ${per(DSO.trimestres)}`],
    ...(DS ? {"f-desempleo": [n1(DS.pais_1000), `people per 1,000 residents nationwide received unemployment insurance in ${mes(DS.prov_mes)} ${DS.prov_anio}`,
      "per 1,000 residents nationwide"]} : {}),
    "f-exportaciones": [n0(nv.ex_pc_pais), `US dollars in goods exports per resident nationwide in ${nv.ex_anio}`, "US dollars per resident, national average"],
    "f-rotacion": [pct(RO.total), `of employees in the 31 urban areas had been in their job for a year or less, between ${trim(RO.desde)} and ${trim(RO.hasta)}`,
      "of employees in 31 urban areas had been in their job for a year or less"],
  };
});
// los indicadores por provincia de esta página (INDP en datina.js), por "id|medida": "En cifras" con una provincia elegida
EN.anotar("INDP", () => {
  const em = R.empleo, SA = R.salarios, DS = R.desempleo, nv = R.nuevos;
  return {
    "f-empleo|cada_100": {lab: "Registered private-sector employment", det: `employees per 100 residents, ${per(em.mes)}`},
    "f-empleo|var_12m": {lab: "Change in registered private-sector employment", det: `% in the 12 months through ${per(em.mes)}`},
    "f-salarios|salario": {lab: "Registered private-sector salary", det: `gross pesos a month, average of registered private-sector employees, ${per(SA.mes)}`},
    "f-exportaciones|usd_por_habitante": {lab: "Exports", det: `US dollars per resident of goods produced in the province and exported, ${nv.ex_anio}`},
    ...(DS ? {"f-desempleo|cada_1000_habitantes": {lab: "Unemployment insurance", det: `beneficiaries per 1,000 residents, ${mes(DS.prov_mes)} ${DS.prov_anio}`}} : {}),
  };
});
// el título del minigráfico de cada tarjeta de "En cifras" (SERIE_CIFRA en datina.js)
EN.anotar("SERIE_CIFRA", () => ({
  "f-salarios": `Average gross monthly salary, pesos, ${per(R.salarios.mes)}`,
  "f-empleo": "Registered private-sector employees per 100 residents",
  "f-exportaciones": "US dollars exported per resident",
}));
// lo de la parte de esta página (scripts/partes/trabajo.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("trabajo", () => {
  const SA = R.salarios, DS = R.desempleo, INF = R.informalidad, DSO = R.desocupacion, RO = R.rotacion, nv = R.nuevos;
  EN.notas({
    "rotacion-nota": `Datina's own processing of the microdata of INDEC's Permanent Household Survey (EPH), with ${n0(RO.casos)} responses from the latest ` +
      `four quarters published. It uses the question on how long the person has worked continuously in that job, which is asked of all employees except ` +
      `domestic workers. A short tenure does not always mean turnover: it also includes people who found their first job or returned to work. Generation ` +
      `is calculated from the age people report. Workplace size is the number of people who work there, in the brackets INDEC uses. Skill level refers to ` +
      `the task, not the person, according to INDEC's National Classification of Occupations: it measures how complex the work in that job is. Quintiles ` +
      `rank people by their household income per person and use INDEC's income weights. The survey covers only urban areas and does not give reliable ` +
      `results by province at this level of detail.`,
    "desempleo-nota": DS ? `Unemployment insurance, officially the unemployment benefit (prestación por desempleo), is paid to registered employees, ` +
      `under the Employment Contract Law or the construction-industry rules, who lose their job through dismissal without cause or another reason set by ` +
      `law and who paid into the National Employment Fund. It lasts 2 to 12 months, depending on time worked, and ANSES (National Social Security ` +
      `Administration) pays it. Rural workers have a separate system, which is not included. Each year is the average of its 12 months, and the latest ` +
      `figure is a single month. Each beneficiary is counted in the province where they collect the benefit. Registered employment is SIPA's count of ` +
      `private-sector employees for ${mes(DS.sipa_mes)} ${DS.sipa_anio}, which places each employee in the province where the employer reports them. That is why Buenos Aires ` +
      `City ranks very low and Buenos Aires Province high: many people live in the Greater Buenos Aires suburbs and work in the city. Population figures ` +
      `are INDEC projections for ${R.anio_pob_ficha.prestacion_desempleo_provincias}, the same year. The number of beneficiaries depends on unemployment, ` +
      `but also on how many people hold a registered job and on changes to the program's rules.` : "",
    "salarios-nota": `Average gross pay, including every pay item (before employee and employer contributions), of registered private-sector employees, ` +
      `counted per job: a person with two jobs counts twice. Each job is counted in the province where the worker is registered. It is an average, not a ` +
      `median, so a few very high salaries pull it up. June and December include the aguinaldo, a mandatory bonus of half a month's pay, so the comparison ` +
      `between provinces uses ${per(SA.mes)}, the latest month without it (the latest published is ${per(SA.ult)}). Buenos Aires Province combines the ` +
      `Greater Buenos Aires suburbs and the rest of the province, weighted by employment. Public-sector and unregistered jobs are not included. Figures for ` +
      `the last two years are provisional. The wage change shown under Prices and output comes from a different measure, INDEC's wage index, and can give ` +
      `a different number.`,
    "informalidad-nota": `A job is informal when it lacks social security protection. For employees, that means no pension contributions are withheld. ` +
      `For employers and the self-employed, it means their business is not registered, under INDEC's criteria. Unpaid family workers are informal by ` +
      `definition. INDEC added this classification to the Permanent Household Survey starting with ${per(INF.ini)}, and it is the one behind INDEC's ` +
      `formal and informal employment rates: Datina's calculation from the microdata gives INDEC's figure for the total. In small cities a single quarter ` +
      `has few respondents, so the four quarters are pooled (the urban area with the fewest cases has ${n0(INF.casos_min)} employed respondents). The EPH ` +
      `covers 31 urban areas, not whole provinces or the countryside. This figure does not say how much people earn or whether their work is enough to ` +
      `live on.`,
    "desocupacion-nota": `An unemployed person has no job, has actively looked for one and is available to start. The rate is measured against the ` +
      `labor force: people who work or are looking for work. The EPH is a household survey by INDEC (National Institute of Statistics and Censuses) in 31 ` +
      `urban areas, and it does not cover rural areas or small towns. An urban area is a city with its built-up surroundings: it can join two cities ` +
      `(Neuquén and Plottier) or span two provinces (Viedma, in Río Negro, and Carmen de Patagones, in Buenos Aires Province). Greater Buenos Aires comes ` +
      `in two parts, Buenos Aires City and the suburbs. In the smaller areas the survey has few respondents, and a single quarter carries a wide margin ` +
      `of error. That is why each area shows the average of four quarters. Two cities with similar rates may not really differ. If INDEC did not publish ` +
      `an area's rate for a quarter because it had too few cases, the average uses the other three. The unemployment insurance figures further down this ` +
      `page measure something else: the number of people who receive the benefit.`,
    "exportaciones-nota": `Free-on-board (FOB) value, meaning goods placed at the port or the border without freight or insurance, of exported goods, by ` +
      `the province where they were produced. Of the total, ${pct(nv.ex_provincial_pct)} has an identified province of origin. The rest comes from the continental shelf, is ` +
      `foreign merchandise or has an undetermined origin. The downloadable table separates primary products, manufactures of agricultural origin, ` +
      `manufactures of industrial origin, and fuel and energy. Population figures are INDEC projections for ` +
      `${R.anio_pob_ficha.exportaciones_provincias}, the same year.`,
  });
  const M = DS ? `${mes(DS.prov_mes)} ${DS.prov_anio}` : "";
  EN.textos("trabajo", {
    grupo: d => val(d.grupo),
    totalRef: v => `Total ${pct(v)}`,
    desempleoExtra: r => `<br>${n0(r.beneficiarios)} beneficiaries in ${M}<br>${pct(r.pct_pais)} of the national total`,
    desempleoSerie: () => `In ${mes(DS.mes)} ${DS.anio}, ${n0(DS.v)} people received unemployment insurance, compared with a monthly average of ` +
      `${n0(DS.v_anio_ant)} in ${DS.anio_ant}. Since ${DS.ini}, the highest yearly average was in ${DS.max_anio}, at ${n0(DS.max)}, and the lowest in ` +
      `${DS.min_anio}, at ${n0(DS.min)}.`,
    desempleoEjeMil: v => n0(v),
    desempleoAnio: r => r.meses < 12 ? `${mes(r.meses)} ${r.anio}` : r.anio,
    beneficiarios: "Beneficiaries",
    desempleoAsalariados: () => `In ${M}, ${n1(DS.pais_100)} people per 100 registered private-sector employees received unemployment insurance ` +
      `nationwide. Leaving out Buenos Aires City (${n1(DS.caba_a_v)}) and Buenos Aires Province (${n1(DS.pba_a_v)}), which are distorted because many ` +
      `people work in one and live in the other, ${nom(DS.top_a)} had the highest rate, ${n1(DS.top_a_v)}, and ${nom(DS.low_a)} the lowest, ${n1(DS.low_a_v)}.`,
    paisRef: v => `Argentina ${v}`,
    desempleoTipAsal: d => `<b>${d.territorio}</b><br>${n1(d.cada_100_asalariados)} per 100 registered private-sector employees`,
    desempleoCantidad: tot => `In ${M}, ${n0(tot)} people received unemployment insurance nationwide.`,
    vistaCada1000: "Per 1,000",
    desempleoTipCant: d => `<b>${d.territorio}</b><br>${n0(d.beneficiarios)} beneficiaries in ${M}<br>${pct(d.pct_pais)} of the national total` +
      `<br>${n1(d.cada_1000_habitantes)} per 1,000 residents`,
    desempleoTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_1000_habitantes)} per 1,000 residents`,
    empleoTip100: d => `<b>${d.territorio}</b><br>${n1(d.cada_100)} per 100 residents<br>${n0(d.miles * 1000)} registered employees<br>${n0(d.poblacion)} residents`,
    empleoTipVar: d => `<b>${d.territorio}</b><br>${n0(d.miles * 1000)} registered employees<br>${n0(d.miles_hace12 * 1000)} a year earlier`,
    salariosProvMes: fp => ` In ${fp.territorio}, adjusted for inflation, the ${per(SA.mes)} salary ${cambio(fp.var_real_12m)} from ${per(SA.ant)}.`,
    salariosMes: r => `${mes(+r.periodo.slice(5, 7))} ${r.periodo.slice(0, 4)}`,
    todoElPais: "Argentina",
    salariosProv: fp => ` In ${fp.territorio}, the average was ${n0(fp.salario)} pesos a month${frente(fp.salario, SA.pais)}.`,
    salariosTip: d => `<b>${d.territorio}</b><br>${n0(d.salario)} pesos a month in ${per(SA.mes)}<br>${Mayus(cambio(d.var_real_12m))} from ${per(SA.ant)}, adjusted for inflation`,
    informalidadGrupo: () => `In ${per(INF.trimestres)}, ${pct(INF.asalariados)} of employees held an informal job, as did ${pct(INF.cuenta_propia)} of ` +
      `the self-employed and ${pct(INF.patrones)} of employers. The share was ${pct(INF.mujeres)} among employed women and ${pct(INF.varones)} among men. ` +
      `By age, it was highest among workers under 25 (${pct(INF.jovenes)}) and those 65 and older (${pct(INF.mayores)}), and lowest among those aged ` +
      `${val(INF.edad_min[0])} (${pct(INF.edad_min[1])}).`,
    informalidadNombreGrupo: r => r.dimension === "edad" && r.grupo !== "Hasta 24 años" ? "Ages " + val(r.grupo) : val(r.grupo),
    informalidadTipGrupo: d => `<b>${d.territorio}</b><br>${pct(d.informalidad)} with an informal job, ${per(INF.trimestres, true)}` +
      `<br>${per(INF.ultimo, true)} alone: ${pct(d.informalidad_ultimo_trimestre)}<br>${n0(d.ocupados_encuestados)} employed people surveyed`,
    unAglomerado: (r, v) => ` In ${en(nom(r.nombre))}, the figure was ${pct(v)}.`,
    variosAglomerados: (suyas, k) => ` In the urban areas of ${nom(NOMBRES[prov])}, the figure was ${lista(suyas.map(r => `${pct(r[k])} in ${en(nom(r.nombre))}`))}.`,
    aglomeradosRef: v => `31 urban areas ${pct(v)}`,
    aglomeradoCorto: d => EN.corto(nom(IA_CORTO[d.nombre] || d.nombre)),
    informalidadTip: d => `<b>${nom(d.nombre)}</b><br>${pct(d.informalidad)} of employed people with an informal job, ${per(INF.trimestres, true)}` +
      (d.informalidad_ultimo_trimestre != null ? `<br>${per(INF.ultimo, true)} alone: ${pct(d.informalidad_ultimo_trimestre)}` : "") +
      `<br>${n0(d.ocupados_encuestados)} employed people surveyed`,
    aglomerados31: "31 urban areas",
    trimestre: r => `Q${r.periodo[0]} ${r.periodo.slice(2)}`,
    desocupacionTip: d => `<b>${nom(d.nombre)}</b><br>${pct(d.desocupacion)} unemployed, average over ${per(DSO.trimestres)}` +
      (d.desocupacion_ultimo_trimestre != null ? `<br>${per(DSO.ultimo, true)} alone: ${pct(d.desocupacion_ultimo_trimestre)}` : `<br>No figure for ${per(DSO.ultimo, true)}`) +
      `<br>Employment rate: ${pct(d.empleo)}`,
  });
  // las exportaciones se dibujan en el núcleo (DIB.exportaciones en datina.js), con sus textos adentro: la misma línea, en inglés
  Object.assign(DIB, {
    exportaciones: a => barrasH(G("exportaciones"), {anim: a, data: T.exportaciones_provincias, k: "usd_por_habitante", ref: nv.ex_pc_pais,
      tip: d => `<b>${d.territorio}</b><br>US$${n0(d.usd_por_habitante)} per resident<br>US$${n0(d.millones_usd)} million in total`,
      refLab: `Argentina US$${n0(nv.ex_pc_pais)}`, vf: v => "US$" + n0(v), af: n0}),
  });
});
})();
