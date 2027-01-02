// Lo que en inglés leen varias páginas (docs/roadmap/INGLES.md, paso 5, 28 de noviembre de 2026): las cifras destacadas (CLAVE), los
// indicadores por provincia (INDP) y los títulos de los minigráficos de "En cifras" (SERIE_CIFRA). En castellano están en el núcleo de
// datina.js, porque las leen la ficha, "En cifras", la portada (el carrusel y el mapa), la lupa y el perfil de cada provincia: acá van todos
// juntos, y 03 publica este archivo en sitio/en/comun.js y lo pide cada página en inglés, después de nucleo.js. Sus huellas son las de
// "js_comun" en scripts/en/textos.json. Cada texto se lee en varios lugares: la cifra destacada, por ejemplo, va en la ficha, en "In numbers"
// y en el carrusel de la portada.
(() => {
const {per, nom, mes, trim} = EN;
// Deportes: el deporte con más medallas y la sede de los últimos Juegos, en inglés (si cambian, el nombre nuevo va acá: sin él queda en castellano
// y la prueba del inglés lo marca)
const DEPORTE_EN = d => ({"Boxeo": "boxing", "Vela": "sailing", "Hockey sobre césped": "field hockey", "Atletismo": "track and field"})[d] || d;
const SEDE_EN = s => ({"París": "Paris", "Tokio": "Tokyo", "Río de Janeiro": "Rio de Janeiro", "Los Ángeles": "Los Angeles", "Brisbane": "Brisbane"})[s] || s;
// las causas de muerte dichas en una oración (CM_FRASE en datina.js): las leen la cifra destacada y el texto de la ficha de Salud
EN.cmFrase = {circulatorias: "heart and circulatory diseases", tumores: "tumors", respiratorias: "respiratory diseases",
  infecciosas: "infectious and parasitic diseases", covid: "COVID-19", endocrinas: "diabetes and other endocrine and metabolic diseases",
  digestivas: "digestive diseases", externas: "external causes"};
// una causa de la lista del capítulo "De qué se muere" de Salud dentro de una frase (dmMin en datina.js): en minúscula salvo las siglas y los
// nombres propios, y sin el detalle de las causas externas ("external causes")
EN.dmMin = l => { const e = EN.val(l).replace(/: .+$/, ""); return /^(COPD|COVID|HIV|Chagas|Alzheimer|Parkinson)/.test(e) ? e : e[0].toLowerCase() + e.slice(1); };
// el mapa de los pozos (mapaPozos y POZOS_TX en datina.js), que está en Petróleo y gas y en el Laboratorio
const TIPO_POZO = {"Petróleo": "oil", Gas: "gas", Otro: "other"};
EN.anotar("TXP:pozos", () => EN.textos("pozos", {
  nombre: (n, cuenca) => `Map of the ${n0(n)} unconventional wells ${cuenca ? "in the Neuquén Basin" : "in Argentina"} over the concession areas`,
  nomProv: nom,
  fecha: p => `${mes(+p.inicio.slice(5, 7))} ${p.inicio.slice(0, 4)}`,
  tipPozo: (p, fecha) => `<b>${p.sigla}</b><br>${p.empresa}<br>${tituloArea(p.area)} area<br>` +
    `${[p.recurso, (TIPO_POZO[p.tipo] ?? EN.val(p.tipo).toLowerCase()) + " well"].filter(Boolean).join(", ")}<br>Started producing in ${fecha}<br>` +
    (p.act ? `In ${per(PG.map_mes)}: ${n0(p.pet_bpd)} barrels of oil and ${n1(p.gas_miles_m3d)} thousand m³ of gas a day` : `No production in ${per(PG.map_mes)}`),
  tipArea: (f, a) => `<b>${tituloArea(f.properties.nombre)}</b>` + (a ? `<br>${a.empresa}<br>In ${PG.areas_anio}: ${kbdF(a.pet_kbd)} thousand barrels of oil ` +
    `and ${n1(a.gas_mmm3d)} million m³ of gas a day` + (a.pct_pet_nc > 0 ? `<br>Unconventional: ${pct(a.pct_pet_nc)} of the oil` : "") : `<br>No production in ${PG.areas_anio}`),
}));
// la cifra destacada (CLAVE en datina.js): [cifra, texto completo, leyenda corta]
EN.anotar("CLAVE", () => {
  const em = R.empleo, SA = R.salarios, INF = R.informalidad, DSO = R.desocupacion, DS = R.desempleo, nv = R.nuevos, RO = R.rotacion;
  return {
    "f-empleo": [n1(em.cada_100_pais), `registered private-sector employees per 100 residents in ${per(em.mes)}`, "per 100 residents nationwide"],
    "f-salarios": [`${n0(SA.pais)} pesos`, `was the average gross monthly salary of registered private-sector employees in ${per(SA.mes)}`, "national gross monthly average"],
    "f-informalidad": [pct(INF.pais), `of employed people in the 31 urban areas held an informal job, on average, over ${per(INF.trimestres)}, according to ` +
      `INDEC's EPH household survey`, `of employed people held an informal job, average over ${per(INF.trimestres)}`],
    "f-empleo-composicion": [pct(R.empleo_composicion.p_pct_asalariados_registrados), `of jobs nationwide were held by registered employees in ` +
      `${per(R.empleo_composicion.p_ult)}, according to INDEC, the national statistics institute`,
      `of jobs held by registered employees, ${per(R.empleo_composicion.p_ult, true)}`],
    "f-desocupacion": [pct(DSO.pais), `of people working or looking for work in the 31 urban areas were unemployed, on average, over ${per(DSO.trimestres)}`,
      `unemployment in the 31 urban areas, average over ${per(DSO.trimestres)}`],
    ...(DS ? {"f-desempleo": [n1(DS.pais_1000), `people per 1,000 residents nationwide received unemployment insurance in ${mes(DS.prov_mes)} ${DS.prov_anio}`,
      "per 1,000 residents nationwide"]} : {}),
    "f-exportaciones": [n0(nv.ex_pc_pais), `US dollars in goods exports per resident nationwide in ${nv.ex_anio}`, "US dollars per resident, national average"],
    "f-rotacion": [pct(RO.total), `of employees in the 31 urban areas had been in their job for a year or less, between ${trim(RO.desde)} and ${trim(RO.hasta)}`,
      "of employees in 31 urban areas had been in their job for a year or less"],
    // Población (etapa 2)
    "f-adolescentes": [n1(R.nacimientos.pct_ult), `of every 100 births in ${R.nacimientos.anio_ult} were to mothers under 20. In ${R.nacimientos.anio_ini}, ` +
      `the figure was ${n1(R.nacimientos.pct_ini)}`, `of every 100 births nationwide in ${R.nacimientos.anio_ult}`],
    "f-chicos-escuela": [conSigno(R.chicos_escuela.var_pct), `is the projected change in the number of children ages ` +
      `5 to 14 nationwide between ${R.chicos_escuela.anio} and ${R.chicos_escuela.anio_fin}, according to INDEC projections`,
      `nationwide between ${R.chicos_escuela.anio} and ${R.chicos_escuela.anio_fin}`],
    "f-poblacion-proy": [conSigno(R.poblacion_proy.var_pct), `is how much Argentina's population will grow between ${R.poblacion_proy.anio} and ` +
      `${R.poblacion_proy.anio_fin}, from ${n1(R.poblacion_proy.hoy / 1e6)} million to ${n1(R.poblacion_proy.fin / 1e6)} million people, according to INDEC projections`,
      `nationwide, from ${n1(R.poblacion_proy.hoy / 1e6)} million to ${n1(R.poblacion_proy.fin / 1e6)} million people`],
    "f-envejecimiento": [n1(R.envejecimiento.hoy), `people 65 and older for every 100 people ages 15 to 64 nationwide in ${R.envejecimiento.anio}`,
      `people 65 and older per 100 people ages 15 to 64 nationwide, ${R.envejecimiento.anio}`],
    ...(R.haberes ? {"f-haberes": [pct(R.haberes.pct_min_ad), `was the minimum pension with supplements as a share of the average salary of registered employees ` +
      `in ${R.haberes.anio}${R.haberes.meses < 12 ? `, through ${mes(R.haberes.meses)}` : ""}`,
      `of the average salary of registered employees: the minimum pension with supplements in ${R.haberes.anio}${R.haberes.meses < 12 ? `, through ${mes(R.haberes.meses)}` : ""}`]} : {}),
    // Migraciones (etapa 2)
    "f-nacidos-otro-pais": [pct(R.migraciones.censo.pct), "of people living in Argentina in 2022 had been born in another country, according to the census",
      "of the national population, according to the census"],
    "f-migracion-interna": [pct(R.migraciones.censo.otra_pct), "of people living in Argentina in 2022 had been born in another province, according to the census",
      "of the national population had been born in another province, according to the census"],
    "f-migracion-historia": [pct(R.migraciones.historia.max_pct), `of the population had been born in another country in the ${R.migraciones.historia.max_anio} ` +
      `census, the highest share of any census since the first, in ${R.migraciones.historia.ini}`,
      `of the population in the ${R.migraciones.historia.max_anio} census, the highest of any census`],
    "f-radicaciones": [n0(R.migraciones.dnm.total), `residence permits were granted by the National Migration Directorate in ${R.migraciones.dnm.anio}`,
      `permits in ${R.migraciones.dnm.anio}`],
    "f-argentinos-exterior": [n0(R.migraciones.onu.personas), `people born in Argentina were living in another country in mid-${R.migraciones.onu.anio}, ` +
      "according to the United Nations", `people in mid-${R.migraciones.onu.anio}, according to the United Nations`],
    "f-refugio": [n0(R.migraciones.refugio.solicitudes), `applications for refugee status were filed in Argentina in ${R.migraciones.refugio.anio}, ` +
      "according to CONARE, Argentina's National Commission for Refugees", `applications in ${R.migraciones.refugio.anio}, according to CONARE`],
    "f-extranjeros": [n1(R.nuevos.xt_pais), `people born in another country with an Argentine ID card per 100 residents, ${per(R.nuevos.xt_corte)}`,
      "per 100 residents nationwide"],
    // Salud (etapa 2). Las fichas de suicidio y de muertes violentas no llevan cifra destacada
    "f-distancia-hospital": [n1(R.distancia_hospital.pais), `km or more, in a straight line, separate half of the country's rural schools from ` +
      `the nearest public hospital with inpatient care, as of ${per(R.distancia_hospital.fecha)}`,
      `km, the median distance from rural schools to the nearest public hospital, ${per(R.distancia_hospital.fecha)}`],
    "f-hospitales": [n1(R.establecimientos.pais), `public hospitals with inpatient care per 100,000 residents nationwide in ${per(R.establecimientos.fecha)}`,
      `public hospitals with inpatient care per 100,000 residents, ${per(R.establecimientos.fecha)}`],
    "f-medicos": [n1(R.medicos.pais), `active doctors per 10,000 residents nationwide at the end of ${R.medicos.anio}`,
      `active doctors per 10,000 residents, ${R.medicos.anio}`],
    "f-mortalidad": [n1(R.mortalidad.tasa), `deaths of children under 1 per 1,000 live births in ${R.mortalidad.anio}. In ${R.mortalidad.anio - 1}, ` +
      `${n1(R.mortalidad.tasa_prev)}`, `per 1,000 live births nationwide in ${R.mortalidad.anio}. In ${R.mortalidad.anio - 1}, ${n1(R.mortalidad.tasa_prev)}`],
    "f-transito": [n1(R.transito.max_v), `traffic deaths per 100,000 residents a year in ${EN.lista(R.transito.max.map(nom))} from ${R.transito.desde} ` +
      `to ${R.transito.hasta}, ${R.transito.max.length > 1 ? "the highest rates" : "the highest rate"}`,
      `traffic deaths per 100,000 residents a year in ${EN.lista(R.transito.max.map(nom))}, ${R.transito.max.length > 1 ? "the highest rates" : "the highest rate"}`],
    ...(() => {
      const CM = R.causas_muerte, g = CM.grupos.filter(x => EN.cmFrase[x.k]).sort((a, b) => b.pct - a.pct)[0];
      return {"f-causas-muerte": [pct(g.pct), `of deaths nationwide from ${CM.desde} to ${CM.hasta} were caused by ${EN.cmFrase[g.k]}, the leading cause`,
        `of deaths nationwide, from ${EN.cmFrase[g.k]}, the leading cause`]};
    })(),
    // el capítulo "De qué se muere" (7 de diciembre de 2026)
    "f-causas-ranking": [pct(R.causas_muerte.dm.top[0].pct), `of deaths nationwide in ${R.causas_muerte.dm.ult} were caused by ` +
      `${EN.dmMin(R.causas_muerte.dm.top[0].lab)}, the leading cause on the list`, `of deaths nationwide, from ${EN.dmMin(R.causas_muerte.dm.top[0].lab)}, the leading cause`],
    "f-defunciones-siglo": [n0(R.causas_muerte.dm.hist_ultimo), `deaths were recorded nationwide in ${R.causas_muerte.dm.hist_hasta}`,
      `deaths recorded nationwide in ${R.causas_muerte.dm.hist_hasta}`],
    "f-poco-precisas": [pct(R.causas_muerte.dm.poco_pais), `of deaths nationwide from ${R.causas_muerte.dm.tri_desde} to ${R.causas_muerte.dm.ult} were ` +
      "recorded with an imprecise cause", "of deaths nationwide, with an imprecise cause"],
    "f-cobertura": [pct(nv.censo.sin_cobertura), "of people had no health insurance or government health plan in the 2022 census",
      "of people nationwide had no health insurance or government health plan in the 2022 census"],
    "f-dengue": [fDg(R.dengue.pais_100000_juntas), `confirmed dengue cases per 100,000 residents nationwide in the ${R.dengue.prov_desde} through ` +
      `${R.dengue.temp} seasons combined`, "dengue cases per 100,000 residents nationwide"],
    "f-vacunas": [String(R.vacunas.bajo95_1), `of the 24 jurisdictions gave the first dose of the MMR vaccine to less than 95% of 1-year-olds in ` +
      `${R.vacunas.anio}`, "of the 24 jurisdictions, below 95% for the first dose"],
    // Educación (etapa 2)
    "f-salario-docente": [`${n0(R.docentes.pais)} pesos`, `was the average gross monthly salary of a primary school teacher with 10 years ` +
      `of seniority in ${per(R.docentes.trim)}`, "a month, national average"],
    "f-inversion-educativa": [`${n0(R.inversion_edu.pais)} pesos`, `was the government's investment per student in public (state-run) ` +
      `schools in ${R.inversion_edu.anio}`, "per student, national average"],
    "f-escuelas-secundarias": [n1(R.escuelas_secundarias.pais), `secondary schools per 1,000 children ages 12 to 17 nationwide in ` +
      `${per(R.escuelas_secundarias.fecha)}`, `secondary schools per 1,000 children ages 12 to 17, ${per(R.escuelas_secundarias.fecha)}`],
    "f-escuelas-primarias": [n1(R.escuelas_primarias.pais), `primary schools per 1,000 children ages 5 to 14 nationwide in ` +
      `${per(R.escuelas_primarias.fecha)}`, `primary schools per 1,000 children ages 5 to 14, ${per(R.escuelas_primarias.fecha)}`],
    "f-abandono": [pct(R.abandono.pais), `of secondary school students in ${R.abandono.anio} did not re-enroll in ${R.abandono.sig}, nationwide`,
      `secondary school dropout, ${R.abandono.anio} to ${R.abandono.sig}`],
    "f-pisa": [String(R.pisa.mat), `points was Argentina's math score in PISA ${R.pisa.anio}, the OECD's test for 15-year-olds. The OECD ` +
      `average was ${R.pisa.ocde_mat}`,
      `math points in ${R.pisa.anio}, versus an OECD average of ${R.pisa.ocde_mat}`],
    "f-escolarizacion": [pct(R.escolarizacion.pais_fin), `of teenagers of secondary school age were enrolled at that level in ` +
      `${R.escolarizacion.fin}`, `of teenagers nationwide of secondary school age, in ${R.escolarizacion.fin}`],
    "f-aprender": [pct(R.aprender.mat), `of 6th-grade students reached a satisfactory or advanced level in math in Aprender ` +
      `${R.aprender.anio}, the national learning assessment`,
      "in math, nationwide"],
    // las de los datos destacados de la portada (paso 5): sus fichas todavía no están en inglés, pero su cifra sí
    "f-divorcios": [n0(R.divorcios.caba.div), `divorces were registered in Buenos Aires City in ${R.divorcios.caba.anio}, compared with ${n0(R.divorcios.caba.mat)} marriages`,
      `divorces registered in Buenos Aires City in ${R.divorcios.caba.anio}`],
    "f-divorcios-provincias": (x => [n1(x[2]), `divorces per 1,000 residents were recorded by the civil registry in ${nom(x[0])} in ${x[1]}`, `registered divorces per 1,000 residents in ${nom(x[0])} in ${x[1]}`])(R.divorcios.tasas.registro[0]),
    "f-divorcios-evolucion": (s => [n0(s[4]), `divorce cases were filed in the courts of ${nom(s[0])} in ${s[3]}, compared with ${n0(s[2])} in ${s[1]}`,
      `divorce cases filed in the courts of ${nom(s[0])} in ${s[3]}`])(R.divorcios.series[d3.minIndex(R.divorcios.series, s => s[1])]),
    "f-divorcios-duracion": [pct(R.divorcios.duracion.largos), `of the men who divorced in Buenos Aires City in ${R.divorcios.duracion.anio} had been married for 20 years or more`,
      `of the men who divorced in Buenos Aires City had been married for 20 years or more`],
    "f-estado-conyugal": [pct(R.divorcios.eph.todos.casados[1]), `of people ages 14 and older in the 31 urban areas were married in ${per(R.divorcios.eph.ult)}, compared with ` +
      `${pct(R.divorcios.eph.todos.casados[0])} in ${per(R.divorcios.eph.base)}`, `of people ages 14 and older in the 31 urban areas were married in ${per(R.divorcios.eph.ult, true)}`],
    "f-separados-aglomerados": [pct(R.divorcios.aglomerados.pais), `of people ages 14 and older in the 31 urban areas were separated or divorced, on average over ${per(R.divorcios.aglomerados.trimestres)}`,
      `of people ages 14 and older in the 31 urban areas were separated or divorced`],
    "f-hijos-separados": [pct(R.divorcios.hijos.madre), `of children ages 0 to 17 living with a separated or divorced parent live with their mother, on average over ${per(R.divorcios.aglomerados.trimestres)}`,
      `of children living with a separated or divorced parent live with their mother, in the 31 urban areas`],
    "f-red-vial": [pct(R.vial.nacional.pct), `of the national highway network was paved in ${R.vial.anio}, compared with ${pct(R.vial.provincial.pct)} of the provincial networks`, `of the national highway network was paved in ${R.vial.anio}`],
    "f-red-vial-historia": (h => [pct(h[0][3]), `of the national highway network was paved in ${h[0][0]}. In ${h.at(-1)[0]}, ${pct(h.at(-1)[3])} was`, `of the national highway network was paved in ${h[0][0]}`])(R.vial.historia.filas),
    "f-rutas-nacionales": (r => [`${n0(r[1])} km`, `is the length of National Highway ${r[0]}, the longest in the country, on the National Highway Administration's ${R.vial.rutas.anio_mapa} map. It crosses ${r[2].length} provinces`, `is the length of National Highway ${r[0]}, Argentina's longest`])(R.vial.rutas.top[0]),
    "f-red-vial-provincias": [`${n0(R.vial.prov.km[0][1])} km`, `of paved national and provincial roads were in ${nom(R.vial.prov.km[0][0])} in ${R.vial.anio}, more than in any other province`, `of paved roads were in ${nom(R.vial.prov.km[0][0])} in ${R.vial.anio}`],
    "f-vias-historia": [`${n0(R.trenes.vias.max[1])} km`, `of railroad track existed in ${R.trenes.vias.max[0]}, the peak of the series. In ${R.trenes.vias.fin}, there were ${n0(R.trenes.vias.km[R.trenes.vias.fin])}`, `of railroad track existed in ${R.trenes.vias.max[0]}, the peak of the series`],
    "f-vias-mapa": [`${n0(R.trenes.mapa.activas)} km`, `of railroad track are marked as active on the National Geographic Institute map, or ${pct(R.trenes.mapa.pct_activas)} of all the track it records`, `of railroad track are marked as active on the National Geographic Institute map`],
    "f-trenes-pasajeros": [`${n1(R.trenes.amba.ult[1] / 1e6)} million`, `passengers paid to ride trains in the Buenos Aires metropolitan area in ${R.trenes.amba.ult[0]}`, `paying train passengers in the Buenos Aires metropolitan area in ${R.trenes.amba.ult[0]}`],
    "f-trenes-cargas": [`${n1(R.trenes.cargas.ult[1] / 1e6)} million`, `metric tons were carried by freight trains in ${R.trenes.cargas.ult[0]}`, `metric tons of rail freight in ${R.trenes.cargas.ult[0]}`],
    "f-nacimientos": [n0(R.nacimientos.n_ult), `births were registered in Argentina in ${R.nacimientos.anio_ult}`, `births in Argentina in ${R.nacimientos.anio_ult}`],
    "f-homicidios": [n1(R.seguridad.hom_tasa), `victims of intentional homicide per 100,000 residents in ${R.seguridad.anio}`,
      `victims per 100,000 residents nationwide in ${R.seguridad.anio}`],
    "f-petroleo": [n0(Math.round(R.petroleo.kbd) * 1000), `barrels of oil a day were produced in Argentina in ${per(R.petroleo.mes)}` +
      `${R.petroleo.record ? `, the most since the series began in ${R.petroleo.anio_ini}` : ""}`,
      `barrels a day in ${per(R.petroleo.mes)}${R.petroleo.record ? ", a series high" : ""}`],
    "f-esperanza": [n1(R.nuevos.ev_pais), `years of life expectancy at birth nationwide in ${R.nuevos.ev_anio}`, "years nationwide, women and men together"],
    "f-inflacion": [pct(R.economia.ipc.interanual), `rise in consumer prices in the 12 months through ${per(R.economia.ipc.mes)}, according to INDEC, the national statistics institute`,
      `nationwide, in the 12 months through ${per(R.economia.ipc.mes)}`],
    "f-sin-condena": [pct(R.seguridad.sn_sin), `of people deprived of liberty in the country's prisons had not been convicted as of December 31, ${R.seguridad.sn_anio}`,
      `not convicted nationwide as of December 31, ${R.seguridad.sn_anio}`],
    "f-ant-bases": [n0(R.antartida.arg), `bases in Antarctica belong to Argentina: ${R.antartida.arg_anual} operate year-round and ${R.antartida.arg_verano} only in summer`,
      `Argentine bases: ${R.antartida.arg_anual} operate year-round`],
    "f-pobreza": [pct(R.pobreza.pob), `of people in the 31 urban areas covered by INDEC's household survey lived below the poverty line in ${per(R.pobreza.sem)}`,
      `of people below the poverty line in ${per(R.pobreza.sem)}`],
    // Construcción (etapa 2)
    ...(() => {
      const CN = R.construccion, VV = CN.viv;
      const masMenos = (v, mas, menos) => `${pct(Math.abs(v))} ${v < 0 ? menos : mas}`;
      return {
        "f-permisos": [`${n0(CN.per_m2 / 1000)} thousand m²`, `were approved in building permits in ${CN.per_municipios} municipalities in ` +
          `${per(CN.per_mes)}` + (CN.per_var != null ? `, ${masMenos(CN.per_var, "more", "less")} than a year earlier` : ""),
          `approved in ${per(CN.per_mes)} in ${CN.per_municipios} municipalities` + (CN.per_var != null ? `, ${masMenos(CN.per_var, "more", "less")} ` +
            `than a year earlier` : "")],
        "f-hipotecas": [`${n0(CN.hip_ult)} billion`, `pesos in inflation-indexed UVA mortgage loans granted by banks in ${per(CN.hip_mes)}`,
          `pesos in ${per(CN.hip_mes)}`],
        "f-obra-publica": [`${n0(CN.op_total)} billion`, `pesos invested by the national government in public works in ${CN.op_ult}, compared ` +
          `with ${n0(CN.op_max)} billion in ${CN.op_max_anio}, the highest since the series began in ${CN.op_desde}, all in ${CN.op_ult} pesos`],
        "f-isac": [pct(Math.abs(CN.isac_var)), `${CN.isac_var < 0 ? "drop" : "rise"} in construction activity in ${per(CN.isac_mes)} from the same ` +
          `month a year earlier`, `${CN.isac_var < 0 ? "drop" : "rise"} in ${per(CN.isac_mes)} from the same month a year earlier`],
        "f-insumos": [`${CN.ins_suben} of ${CN.ins_n}`, `building materials had higher apparent consumption in the 12 months through ` +
          `${per(CN.ins_mes)} than in the previous 12`, `materials with higher consumption in the 12 months through ${per(CN.ins_mes)} than in the ` +
          `previous 12`],
        "f-empleo-construccion": [n0(CN.emp_total), `registered private-sector construction jobs in ${per(CN.emp_trim)}`, "registered jobs nationwide"],
        "f-costo": [pct(Math.abs(CN.icc_real)), `${CN.icc_real < 0 ? "drop" : "rise"} in the cost of building in Greater Buenos Aires since ` +
          `${per(CN.costo_desde)}, adjusted for inflation`, `${CN.icc_real < 0 ? "drop" : "rise"} in building costs since ${per(CN.costo_desde)}, ` +
          `adjusted for inflation`],
        "f-vivienda": [pct(VV.pct_alquila), "of households rented their home in the 2022 census", "of households nationwide rented their home"],
      };
    })(),
    // Empresas (etapa 2)
    ...(() => {
      const EM = R.empresas, EMR = R.empleadores, SOC = R.sociedades, GEM = R.grandes_empresas, LA = R.empresas_lideres.autos;
      return {
        "f-empresas": [n0(EMR.total), `employers nationwide in ${per(EMR.mes)} (${n1(EMR.pais_1000)} per 1,000 residents), ` +
          `counting each company or other entity with staff only once`, `nationwide, ${n1(EMR.pais_1000)} per 1,000 residents`],
        "f-empresas-tamano": [pct(EM.tam_micro), `of private manufacturing, trade and services companies nationwide were microenterprises in ` +
          `${EM.anio}`, `of manufacturing, trade and services companies nationwide were microenterprises in ${EM.anio}`],
        "f-dinamica-empresas": [n0(EM.ap), `companies with employees opened in ${EM.ult}, and ${n0(EM.ci)} closed`, `opened in ${EM.ult}, and ` +
          `${n0(EM.ci)} closed`],
        "f-sociedades": [n1(SOC.pais), `business corporations per 100,000 residents were formed nationwide in ${SOC.anio}`,
          `new business corporations per 100,000 residents, ${SOC.anio}`],
        "f-grandes-empresas": [n0(GEM.grupos[0][1]), `of the 24 jurisdictions have a production site run by ${GEM.grupos[0][0]}, the group found in the most jurisdictions on the list Datina reviewed in ${per(GEM.revisado)}`,
          `of the 24 jurisdictions have a production site run by ${GEM.grupos[0][0]}, ${per(GEM.revisado)}`],
        "f-empresas-lideres": [n0(LA.primeras[0][1]), `of the 24 jurisdictions have ${LA.primeras[0][0]} as the brand with the most new car registrations, ${per(LA.desde)} through ${per(LA.hasta)}`,
          `of the 24 jurisdictions have ${LA.primeras[0][0]} as the top brand for new cars, ${per(LA.desde)} through ${per(LA.hasta)}`],
      };
    })(),
    // Cuentas públicas (etapa 2)
    ...(() => {
      const GBN = R.gobierno.nacion, GRT = R.gobierno.recaudacion, GBD = R.gobierno.deuda, GBC = R.gobierno.empleo, GBP = R.gobierno.provincial,
        CPA = R.coparticipacion, DPR = R.deuda_provincias, FZ = R.fiscal, saldo = v => v < 0 ? "deficit" : "surplus";
      const sinAt = xs => xs.length ? `, not counting ${EN.lista(xs.map(nom))}` : "";
      const pesosDeuda = v => `${v >= 1e6 ? `${n2(v / 1e6)} million` : v >= 1000 ? n0(Math.round(v / 1000) * 1000) : n0(v)} pesos`;
      return {
        "f-cuentas-nacion": [pct(Math.abs(GBN.primario)), `of GDP was the national public sector's primary ${saldo(GBN.primario)} in ${GBN.anio}, ` +
          `before interest payments on the debt`, `of GDP was the primary ${saldo(GBN.primario)} in ${GBN.anio}, before interest payments on the debt`],
        "f-recaudacion": [pct(GRT.iva), `of national tax revenue in the 12 months through ${per(GRT.doce_hasta)} came from the value-added tax (VAT)`],
        "f-deuda": [pct(GBD.pct), `of GDP was the central government's gross debt as of ${per(GBD.fecha)}`, `of GDP as of ${per(GBD.fecha)}`],
        "f-empleo-publico": [n1(GBC.cada_1000), `filled positions per 1,000 residents in provincial administrations in ${GBC.anio}`,
          "provincial positions per 1,000 residents, all 24 jurisdictions"],
        "f-coparticipacion": [`${n2(CPA.pais_hab / 1e6)} million pesos`, `per resident went to the provinces and Buenos Aires City in ${CPA.anio} ` +
          `through federal revenue sharing and other national taxes shared by law` + sinAt(Object.keys(CPA.atrasadas)),
          Object.keys(CPA.atrasadas).length ? "per resident, average of the jurisdictions with data" : "per resident, national average"],
        "f-deuda-provincias": [pesosDeuda(DPR.pais_hab), `per resident was the debt of the provinces and Buenos Aires City as of ` +
          `${per(DPR.fecha_txt)}` + sinAt(DPR.faltan), DPR.faltan.length ? "of debt per resident, average of the jurisdictions with data" :
          "of debt per resident, national average"],
        "f-impuestos-provinciales": [`${n0(GBP.pais)} pesos`, `per resident was what the provinces and Buenos Aires City collected in their ` +
          `own taxes in ${GBP.anio}` + sinAt(GBP.faltan), GBP.faltan.length ? "per resident, average of the jurisdictions with data" :
          "per resident, national average"],
        "f-presion-tributaria": [pct(PRT.pais), `of their output was what the provinces and Buenos Aires City collected in their own taxes in ` +
          `${PRT.anio}` + sinAt(PRT.faltan), PRT.faltan.length ? `of output in own taxes, not counting ${EN.lista(PRT.faltan.map(nom))}` : "of output in own taxes"],
        "f-fiscal": [pct(FZ.mediana), `was the median share of revenue that the provinces and Buenos Aires City collected on their own in ` +
          `${FZ.anio}` + sinAt(Object.keys(FZ.atrasadas)) + `: half were below it and half above`],
      };
    })(),
    // Sector externo (etapa 2)
    ...(() => {
      const SX = R.externo, VK = SX.valor_kilo, B = SX.balanza, BY = B.ytd_anio > B.anio, BS = BY ? B.ytd_saldo : B.saldo,
        BP = BY ? `from January through ${mes(B.ytd_mes)} ${B.ytd_anio}` : `in ${B.anio}`;
      const P = n => EN.art(EN.val(n)), low = s => s.charAt(0).toLowerCase() + s.slice(1), usd = v => `US$${n0(v)} million`;
      const saldoEn = v => v >= 0 ? `a surplus of ${usd(v)}` : `a deficit of ${usd(-v)}`;
      const H = SX.socios_hist, s = H.importa.reduce((m, x) => x.p1 - x.p0 > m.p1 - m.p0 ? x : m), CC = SX.cuenta_corriente;
      const fR = per(fLarga(SX.reservas.fecha)), cx = low(EN.val(SX.complejos.top[0].n));
      return {
        "f-exporta-rubros": [`US$${n1(SX.rubros.total / 1000)} billion`, `in goods exported by Argentina in ${SX.rubros.anio}`,
          `in goods exports in ${SX.rubros.anio}`],
        "f-complejos": [pct(SX.complejos.top[0].pct), `of exports in ${per(SX.complejos.periodo)} came from the ${cx}, the largest`,
          `from the ${cx}, the largest`],
        "f-destinos": [pct(SX.destinos.top[0].pct), `of exports in ${per(SX.destinos.periodo)} went to ${P(SX.destinos.top[0].n)}, the top ` +
          `destination country`, `to ${P(SX.destinos.top[0].n)}, the top destination country`],
        "f-exporta-provincias": [pct(SX.provincias.top3_pct), `of the country's exports in ${SX.provincias.anio} came from ` +
          `${EN.lista(SX.provincias.top3.map(nom))}`, `of the country's exports came from ${EN.lista(SX.provincias.top3.map(nom))}`],
        "f-balanza": [usd(Math.abs(BS)), `trade ${BS >= 0 ? "surplus" : "deficit"} ${BP}` + (BY ? `, compared with ` +
          `${saldoEn(B.ytd_saldo_ant)} in the same months a year earlier` : ""), `trade ${BS >= 0 ? "surplus" : "deficit"} ${BP}`],
        "f-importaciones": [`US$${n1(SX.importaciones.total / 1000)} billion`, `in goods imported by Argentina in ${SX.importaciones.anio}`,
          `in goods imports in ${SX.importaciones.anio}`],
        "f-socios": [usd(Math.abs(SX.socios.def[1])), `trade deficit with ${P(SX.socios.def[0])} from ${per(SX.socios.desde)} through ` +
          `${per(SX.socios.hasta)}, the largest among the ${SX.socios.n} countries with the most trade`, `deficit with ` +
          `${P(SX.socios.def[0])}, the largest among the main partners`],
        "f-valor-kilo": [`US$${n2(VK.expo)}`, `was the value of an exported kilogram in ${VK.anio}, according to INDEC (National Institute of ` +
          `Statistics and Censuses)`, `per exported kilogram in ${VK.anio}`],
        "f-socios-hist": [pct(s.p1), `of Argentina's imports in ${H.anio} came from ${P(s.lab)}, compared with ${pct(s.p0)} in ${H.desde}`,
          `of imports came from ${P(s.lab)} in ${H.anio}`],
        "f-origen": [pct(SX.origen.top[0].pct), `of imports from ${per(SX.origen.periodo)} came from ${P(SX.origen.top[0].n)}, the top source`,
          `from ${P(SX.origen.top[0].n)}, the top source`],
        "f-cuenta-corriente": [usd(Math.abs(CC.total)), `current account ${CC.total < 0 ? "deficit" : "surplus"} in ${CC.anio}: counting goods, ` +
          `services, income and transfers, ${CC.total < 0 ? "more dollars left the country than came in" : "more dollars came into the country " +
          "than left"}`, `${CC.total < 0 ? "deficit" : "surplus"} in ${CC.anio}`],
        "f-riesgo-pais": [`${n0(SX.riesgo_pais.mes_completo_valor)} basis points`, `was Argentina's average country risk in ${per(mesPer(SX.riesgo_pais.mes_completo))}`,
          `basis points in ${per(mesPer(SX.riesgo_pais.mes_completo))}`],
        "f-reservas-bcra": [`US$${n1(SX.reservas.valor / 1000)} billion`, `in gross reserves held by the Central Bank on ${fR}`, `on ${fR}`],
      };
    })(),
    // Deportes (12 de diciembre de 2026): sus cifras destacadas, que leen también la portada y Datos destacados
    "f-olimpicos-medallas": [n0(R.deportes.olim_medallas), `Summer Olympic medals won by Argentina from ${R.deportes.olim_ini} through ${R.deportes.olim_ult}`,
      `Olympic medals, ${R.deportes.olim_ini} through ${R.deportes.olim_ult}`],
    "f-olimpicos-deportes": [n0(R.deportes.olim_dep_1_n), `Olympic medals won by Argentina in ${DEPORTE_EN(R.deportes.olim_dep_1)}, more than in any other sport, from ` +
      `${R.deportes.olim_ini} through ${R.deportes.olim_ult}`, `medals in ${DEPORTE_EN(R.deportes.olim_dep_1)}, ${R.deportes.olim_ini} through ${R.deportes.olim_ult}`],
    "f-olimpicos-atletas": [n0(R.deportes.olim_ult_atletas), `athletes competed for Argentina at the ${SEDE_EN(R.deportes.olim_ult_sede)} Olympics in ${R.deportes.olim_ult}`,
      `athletes at ${SEDE_EN(R.deportes.olim_ult_sede)} ${R.deportes.olim_ult}`],
    // Deportes (13 de diciembre de 2026): quiénes ganaron más medallas y la Selección
    "f-olimpicos-medallistas": [n0(R.deportes.olim_mt_max), `Olympic medals won by ${R.deportes.olim_mt_max_quienes.length > 1 ? "each of " : ""}` +
      `${EN.lista(R.deportes.olim_mt_max_quienes)}, the most of any Argentine athlete from ${R.deportes.olim_ini} through ${R.deportes.olim_ult}`,
      `medals${R.deportes.olim_mt_max_quienes.length > 1 ? " each" : ""}: ${EN.lista(R.deportes.olim_mt_max_quienes)}`],
    // las candidatas a mejor deportista argentina (20 de diciembre de 2026)
    "f-deportistas-candidatas": [n0(R.deportes.dpc_fih_max), `times ${R.deportes.dpc_fih_quien} was named Player of the Year by the International Hockey Federation (FIH), from ${R.deportes.dpc_fih_ini} through ${R.deportes.dpc_fih_fin}, more than anyone else in field hockey`,
      `times FIH Player of the Year: ${R.deportes.dpc_fih_quien}`],
    "f-mundiales-instancia": [n0(R.deportes.fut_titulos.length), `World Cups won by Argentina's men's national soccer team: ${EN.lista(R.deportes.fut_titulos.map(String))}`,
      `World Cups: ${EN.lista(R.deportes.fut_titulos.map(String))}`],
    "f-mundiales-partidos": [n0(R.deportes.fut_g), `World Cup matches won by Argentina out of the ${n0(R.deportes.fut_pj)} it played from ` +
      `${R.deportes.fut_mund_ini} through ${R.deportes.fut_mund_ult}`, `won out of ${n0(R.deportes.fut_pj)} played`],
    "f-mundiales-goleadores": [n0(R.deportes.fut_gol_1_n), `World Cup goals scored by ${R.deportes.fut_gol_1}, more than any other Argentine player from ` +
      `${R.deportes.fut_mund_ini} through ${R.deportes.fut_mund_ult}`, `goals by ${R.deportes.fut_gol_1}, Argentina's top World Cup scorer`],
    "f-seleccion-rivales": [n0(R.deportes.fut_sel_g), `matches won by Argentina's senior men's national soccer team out of the ${n0(R.deportes.fut_sel_pj)} it played from ` +
      `${R.deportes.fut_sel_ini} through ${R.deportes.fut_sel_ult_anio}`, `won out of ${n0(R.deportes.fut_sel_pj)} played`],
    // los títulos de Primera de cada club (13 de diciembre de 2026)
    "f-titulos-clubes": [n0(R.deportes.tit_1_n), `Argentine first-division titles won by ${R.deportes.tit_1}, more than any other soccer club, from ` +
      `${R.deportes.tit_ini} through ${R.deportes.tit_ult}`, `titles for ${R.deportes.tit_1}, the most of any club`],
    "f-titulos-historia": [String(R.deportes.tit_lider_desde), `is the year ${R.deportes.tit_lider} became the soccer club with the most Argentine ` +
      `first-division titles, a lead it has held ever since. It had ${n0(R.deportes.tit_1_n)} as of ${R.deportes.tit_ult}`,
      `since then, ${R.deportes.tit_lider} has had the most titles`],
    "f-titulos-decadas": [pct(R.deportes.tit_cinco_pct), `of the ${n0(R.deportes.tit_total)} Argentine first-division titles from ` +
      `${R.deportes.tit_ini} through ${R.deportes.tit_ult} went to the five soccer clubs with the most titles: ${EN.lista(R.deportes.tit_cinco)}`,
      `of all titles, won by the five clubs that won the most`],
    "f-temporada-zonas": (() => {
      // el último torneo por zona (14 de diciembre de 2026): "each" con un empate, como f-temporada-tabla
      const d = R.deportes, P = d.lpf_ut_lideres_pts, m = Math.max(...d.lpf_ut_zonas.map(z => P[z]));
      const q = d.lpf_ut_zonas.flatMap(z => P[z] === m ? d.lpf_ut_lideres[z] : []), varios = q.length > 1;
      const fin = d.lpf_ut_regular_jugados === d.lpf_ut_regular_total;
      // con más de tres, la cantidad: pueden ser primeros de zonas distintas, así que no hay un solo primer puesto (editor-ingles)
      const quienes = q.length > 3 ? `${n0(q.length)} clubs` : EN.lista(q);
      return [n0(m), `point${m === 1 ? "" : "s"} earned by ${varios ? "each of " : ""}${quienes} in the group stage of the ${d.lpf_anio} ` +
        `${d.lpf_ut_torneo} tournament of the Argentine first division${fin ? "" : ` through ${EN.per(d.lpf_hasta)}`}, more than any other soccer club`,
        `point${m === 1 ? "" : "s"}${varios ? " each" : ""} for ` + (q.length > 3 ? `the ${n0(q.length)} clubs with the most` : `${quienes}, the most of any club`)];
    })(),
    "f-temporada-tabla": (() => {
      // la temporada de la Liga Profesional (13 de diciembre de 2026): "group stages" para la fase regular, y "each" con un empate, para que
      // no se lea como una suma (como f-olimpicos-medallistas)
      // with more than three tied, the number and not the names (as in Spanish)
      const d = R.deportes, varios = d.lpf_lider.length > 1, solo = d.lpf_lider_pts > d.lpf_seg_pts, fin = d.lpf_regular_jugados === d.lpf_regular_total;
      const quienes = d.lpf_lider.length > 3 ? `the ${n0(d.lpf_lider.length)} clubs tied for first` : EN.lista(d.lpf_lider);
      const seg = d.lpf_seg.length > 3 ? `${n0(d.lpf_seg.length)} other clubs` : EN.lista(d.lpf_seg);
      return [n0(d.lpf_lider_pts), `point${d.lpf_lider_pts === 1 ? "" : "s"} earned by ${varios ? "each of " : ""}${quienes} in the group stages of the ` +
        `${d.lpf_anio} Argentine first-division season${fin ? "" : ` through ${EN.per(d.lpf_hasta)}`}, ` +
        (solo ? "more than any other soccer club" : `the same as ${seg}, which ${d.lpf_seg.length > 1 ? "rank" : "ranks"} lower on ` +
          `goal difference or goals scored`),
        `point${d.lpf_lider_pts === 1 ? "" : "s"}${varios ? " each" : ""} for ${quienes}` +
          (d.lpf_lider.length > 3 ? "" : `, ${solo ? "the most of any club" : "first on the tiebreaker"}`)];
    })(),
    "f-temporada-goleadores": (() => {
      const d = R.deportes, varios = d.lpf_goleador.length > 1, fin = !!d.lpf_campeones.Clausura;
      const quienes = d.lpf_goleador.length > 3 ? `the ${n0(d.lpf_goleador.length)} players tied for the lead`
        : EN.lista(d.lpf_goleador.map((j, i) => `${j} (${EN.lista(d.lpf_goleador_clubes[i])})`));
      return [n0(d.lpf_goleador_n), `goal${d.lpf_goleador_n === 1 ? "" : "s"} scored by ${varios ? "each of " : ""}${quienes} in the ${d.lpf_anio} Argentine first-division ` +
        `soccer season${fin ? "" : ` through ${EN.per(d.lpf_hasta)}`}, more than any other player`,
        d.lpf_goleador.length > 3 ? `goal${d.lpf_goleador_n === 1 ? "" : "s"} each by the ${n0(d.lpf_goleador.length)} top scorers`
          : `goal${d.lpf_goleador_n === 1 ? "" : "s"}${varios ? " each" : ""} by ${quienes}, the top scorer${varios ? "s" : ""}`];
    })(),
    // Turismo (etapa 2)
    "f-receptivo": [n1(R.turismo.turistas / 1e6), `million nonresident tourists arrived in Argentina in ${R.turismo.anio}`,
      `million in ${R.turismo.anio}, through all border crossings`],
    "f-hoteles": [n1(R.turismo.eoh_total), `million travelers stayed in hotels and other lodging establishments in ${R.turismo.eoh_anio}`,
      `million in ${R.turismo.eoh_anio}, in the surveyed towns`],
    "f-eti": [n1(R.turismo.eti_pc_top_v), `tourists from abroad per 1,000 residents visited ${nom(R.turismo.eti_pc_top)} in ` +
      `${R.turismo.eti_anio}, the highest rate of any jurisdiction, among those who left the country through Ezeiza or Aeroparque`,
      `tourists per 1,000 residents visited ${nom(R.turismo.eti_pc_top)}, the highest rate of any jurisdiction`],
    // Seguridad (etapa 3)
    "f-delitos": [n0(R.seguridad.total_tasa), `crimes recorded per 100,000 residents in ${R.seguridad.anio}`,
      `crimes per 100,000 residents in ${R.seguridad.anio}`],
    "f-robos": [n0(R.seguridad.robos), `robberies recorded per 100,000 residents in ${R.seguridad.anio}`,
      `robberies per 100,000 residents nationwide in ${R.seguridad.anio}`],
    "f-carceles": [n0(R.seguridad.sn_tasa), `people deprived of liberty in prisons per 100,000 residents as of December 31, ${R.seguridad.sn_anio}`,
      `people per 100,000 residents nationwide as of December 31, ${R.seguridad.sn_anio}`],
    // Instituciones políticas (etapa 3)
    "f-mujeres-congreso": [pct(R.mujeres_congreso.total), `of the seats in Congress were held by women as of ${per(R.mujeres_congreso.fecha)}: ` +
      `${pct(R.mujeres_congreso.dip)} in the Chamber of Deputies and ${pct(R.mujeres_congreso.sen)} in the Senate`, "of the seats in Congress, held by women"],
    "f-anios-congreso": [`${n1(R.anios_congreso.top[0].total)} years`, `in Congress since 1983 for ${R.anios_congreso.top[0].nombre}, more than anyone else`,
      `for ${R.anios_congreso.top[0].nombre}, more than anyone else`],
    // Justicia (etapa 3)
    "f-corte-casos": [n0(R.justicia.corte.resueltos), `cases were resolved by the Supreme Court in ${R.justicia.corte.hasta}, with ` +
      `${n0(R.justicia.corte.fallos)} rulings: a single ruling can close several identical cases at once`, `cases resolved in ${R.justicia.corte.hasta}`],
    "f-fiscalias-federales": [n0(R.justicia.mp.fiscalias), `federal prosecutors' offices were in operation in ${per(R.justicia.mp.fecha)}, along ` +
      `with ${n0(R.justicia.mp.defensorias)} public defenders' offices`, `federal prosecutors' offices in ${per(R.justicia.mp.fecha)}`],
    "f-cortes-provinciales": [n0(R.justicia.prov.ministros), `justices sat on the high courts of the provinces and Buenos Aires City as of ` +
      `October 31, ${R.justicia.prov.anio}`, "justices on the high courts of the provinces and Buenos Aires City"],
    "f-justicia-provincial": [n1(R.justicia.prov.pais.magistratura), `judges per 100,000 residents served in the courts of the provinces and ` +
      `Buenos Aires City as of October 31, ${R.justicia.prov.anio}, including justices of the peace`, "judges per 100,000 residents, including " +
      "justices of the peace"],
    // Movilidad, Energía y Petróleo (etapa 4)
    ...(() => {
      const au = R.autos, su = R.sube, e = R.energia, PG = R.petroleo, CN = R.construccion, VV = CN.viv, ENR = R.tarifa_luz;
      const MES_ES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
      const mesEs = m => mes(MES_ES.indexOf(m) + 1), sinMotos = au.moto_excluidos.map(nom);
      return {
        "f-patentes": [n0(au.motos), `new motorcycles were registered in ${au.anio}${sinMotos.length ? ` (not counting ${EN.lista(sinMotos)})` : ""}, ` +
          `${au.motos > au.autos ? "more" : "fewer"} than cars (${n0(au.autos)})`,
          `motorcycles in ${au.anio}${sinMotos.length ? ` without ${EN.lista(sinMotos)}` : ""}, ${au.motos > au.autos ? "more" : "fewer"} than cars (${n0(au.autos)})`],
        "f-patentes-prov": [n1(au.pais_1000), `new cars per 1,000 residents in ${au.anio}`, "cars per 1,000 residents nationwide"],
        "f-sube": [n2(su.total_millones), `million distinct SUBE cards were used on a typical weekday in ${per(su.mes)}`,
          `million distinct cards in ${per(su.mes)}, on buses, trains, the subway and boats`],
        "f-hogares": [sg(e.crec_total), `growth in total electricity demand from ${e.anio_ini} to ${e.anio_ult}. Economic activity grew ${pct(e.crec_emae)}`,
          `growth in total electricity demand. Economic activity grew ${pct(e.crec_emae)}`],
        "f-electricidad-provincias": [`${n0(e.el_pais)} kWh`, `of electricity per resident was used by households nationwide in ${e.el_ult}`,
          `per resident, national average in ${e.el_ult}`],
        "f-electricidad-sectores": [pct(e.els_pct.ind), `of the country's electricity was used by industry and large businesses in ${e.el_ult}`,
          "of the country's electricity was used by industry and large businesses"],
        "f-meses": [sg(e.dif_max_min), `more electricity demand in ${mesEs(e.mes_max)} than in ${mesEs(e.mes_min)}, average for ${e.meses_desde} through ${e.meses_hasta}`,
          `more demand in ${mesEs(e.mes_max)} than in ${mesEs(e.mes_min)}`],
        "f-tarifa-luz": [pct(ENR.pct250), `of the minimum wage: the ${per(ENR.mes)} electricity bill, before taxes and without a subsidy, for a home ` +
          "served by Edenor or Edesur (Buenos Aires City and part of its suburbs) that uses 250 kWh a month", "of the minimum wage, electricity for a home that uses 250 kWh a month"],
        "f-centrales": [pct(e.pot_pct_renov_ult), `of the country's installed generating capacity was wind or solar in ${e.pot_anio}, ` +
          `compared with ${pct(e.pot_pct_renov_ini)} in ${e.pot_ini}`],
        "f-gas-hogares": [pct(VV.pct_gas_red), `of households cooked with piped natural gas in the 2022 census. ${pct(VV.pct_garrafa)} used bottled gas`,
          "of the country's households cooked with piped natural gas"],
        "f-gas-consumo": [`${n0(e.gas_pais)} m³`, `of natural gas was used, on average, by a residential customer in ${e.gas_anio}, ` +
          `and ${n0(e.gas_top[0][1])} in ${nom(e.gas_top[0][0])}`, `per customer, national average in ${e.gas_anio}`],
        "f-subsidios": [pct2(e.sub_pbi), `of gross domestic product went to economic subsidies for energy in ${e.sub_pbi_anio}, according to the ` +
          "Secretariat of the Treasury", `of gross domestic product in ${e.sub_pbi_anio}`],
        "f-gas": [n1(PG.gas), `million cubic meters of natural gas a day were produced in ${per(PG.mes)}`, `million m³ a day in ${per(PG.mes)}`],
        "f-hidro-provincias": [pct(PG.top_pct), `of the country's oil came from ${nom(PG.top)} from ${per(PG.v_desde)} through ${per(PG.v_hasta)}`,
          `of the country's oil came from ${nom(PG.top)}`],
        "f-areas-hidro": [pct(PG.areas_top10_pet), `of the country's oil came from the 10 concession areas that produced the most in ${PG.areas_anio}`],
        "f-pozos": [`${PG.veces} times`, `as much oil a day came from an average shale well as from a conventional one in ${per(PG.pozos_mes)}`],
        "f-fracturas": [n0(PG.fr_etapas), `frac stages in unconventional formations were reported by companies in ${PG.fr_ult}, ${pct(PG.fr_vm_pct)} of them in Vaca Muerta`],
        "f-productividad": [`${n0(PG.cos_kbbl_ult)} thousand`, `barrels of oil were produced in its first year by a Vaca Muerta shale well that started in ` +
          `${PG.cos_ult}, ${n1(PG.cos_veces)} times as much as one from ${PG.cos_ini}`,
          `barrels on average per well that started in ${PG.cos_ult}, ${n1(PG.cos_veces)} times as much as one from ${PG.cos_ini}`],
        "f-empresas-hidro": [pct(PG.emp_top_pct), `of the country's oil was produced by ${PG.emp_top} from ${per(PG.v_desde)} through ${per(PG.v_hasta)}`,
          `of the country's oil was produced by ${PG.emp_top}`],
        "f-empleo-hidro": [n0(CN.pet_emp), `registered private-sector jobs in oil and gas extraction in ${per(CN.emp_trim)}, in the provinces with data`,
          "registered private-sector wage jobs, total for the provinces with data"],
        "f-regalias": [pct(PG.reg_top_pct), `of ${nom(PG.reg_top)}'s total revenue came from royalties in ${PG.reg_anio}`, `of ${nom(PG.reg_top)}'s total revenue`],
        "f-balanza-energetica": [n0(PG.bal_saldo), `million US dollars: the energy trade ${PG.bal_saldo >= 0 ? "surplus" : "deficit"} in ${PG.bal_anio}`,
          `million US dollars, ${PG.bal_saldo >= 0 ? "surplus" : "deficit"} in ${PG.bal_anio}`],
        "f-reservas": [`${n1(PG.res_hor_pet)} years`, `of oil production are covered by proved reserves, at the ${PG.res_anio} rate`,
          `of oil, at the ${PG.res_anio} production rate`],
        "f-mundo-petroleo": [`No. ${PG.mundo.crudo_kbd.puesto}`, `among the world's oil producers: Argentina's rank in ${PG.mundo.crudo_kbd.anio}, according to the EIA`,
          "among oil producers, according to the EIA"],
      };
    })(),
    // Naturaleza (etapa 4)
    ...(() => {
      const nt = R.naturaleza, pe = R.pesca, SJ = R.soja, ANT = R.antartida, cu = R.curiosidades, GEI = R.emisiones, MBS = R.cobertura_suelo;
      // "Iguazú (Misiones)": el área con su provincia en inglés
      const area = s => String(s).replace(/\((.+)\)$/, (m, p) => `(${EN.lista(p.split(" y ").map(nom))})`);
      const low = s => s.charAt(0).toLowerCase() + s.slice(1);
      return {
        "f-cobertura-suelo": [pct(MBS.nat), `of the country's land had natural vegetation in ${MBS.fin}, according to MapBiomas. In ${MBS.ini}, ` +
          `${pct(MBS.nat_ini)}`, `of the land with natural vegetation, ${MBS.fin}`],
        "f-protegida": [pct(nt.pct), `of the country's mainland territory lies within protected areas, ${nt.anio}`, "of the country's mainland territory"],
        "f-parques": [n1(nt.pn_total_millones), `million hectares are protected by national areas, ${pct(nt.pn_pct_mar)} of them at sea`,
          "million hectares in national protected areas"],
        "f-cumbres": [n0(nt.cu_top_v), `meters above sea level: ${nt.cu_top}, in ${nom(nt.cu_top_prov)}, the country's highest peak`,
          `meters: ${nt.cu_top}, the country's highest peak`],
        "f-especies": [n0(nt.esp_top_v), `animal species recorded in ${area(nt.esp_top)}, the national area with the most records`,
          `animal species recorded in ${area(nt.esp_top)}, the area with the most records`],
        "f-visitas": [n1(nt.vis / 1e6), `million visits to national parks in ${nt.vis_anio}`, `million visits in ${nt.vis_anio}`],
        "f-pesca": [n0(pe.total), `metric tons of fish and shellfish landed in ${pe.anio}`,
          `metric tons of all species in ${pe.anio}, compared with ${n0(pe.total_ini)} in ${pe.ini}`],
        "f-pesca-rio": [pct(pe.rio_top_pct), `of the commercial river catch in ${pe.rio_anio} was ${low(EN.val(pe.rio_top))}`,
          `of the metric tons caught was ${low(EN.val(pe.rio_top))}`],
        "f-soja": [n1(SJ.millones_ha), `million hectares were planted with soybeans nationwide in the ${SJ.campania} season`,
          "million hectares planted nationwide"],
        "f-ant-mapa": [n0(ANT.n), `facilities of ${ANT.paises} countries are in Antarctica, according to the list of ${per(ANT.comnap_fecha)}`,
          `facilities of ${ANT.paises} countries`],
        "f-ant-paises": [n0(ANT.top_v), `facilities belong to ${EN.art(EN.val(ANT.top))}, the country with the most. Argentina has ${ANT.arg}`,
          `facilities belong to ${EN.art(EN.val(ANT.top))}. Argentina, ${ANT.arg}`],
        "f-ant-reclamos": [n0(ANT.reclaman), "countries claim sectors of Antarctica. The claims of Argentina, Chile and the United Kingdom overlap",
          "countries claim sectors of Antarctica"],
        "f-ant-tratado": [n0(ANT.partes), `countries are party to the Antarctic Treaty. Of them, ${ANT.consultivas} take part in decisions at its meetings`,
          "countries are party to the Treaty"],
        "f-ant-zonas": [n0(ANT.zaep), `Antarctic Specially Protected Areas as of ${per(ANT.ats_fecha)}. Argentina proposed ${ANT.arg_zaep}`,
          `protected areas. Argentina proposed ${ANT.arg_zaep}`],
        "f-ant-temperatura": [`${n1(ANT.temp.orcadas.dif)} °C`, `warmer: Orcadas's mean temperature in its last 10 years on record compared with its first 10, ` +
          `in a series that starts in ${ANT.temp.orcadas.ini}`, "warmer at Orcadas than in its first 10 years"],
        "f-ant-hielo": [`${n1(ANT.hielo_sep)} million`, `km² of sea ice in September ${ANT.hielo_fin}, ` +
          `${n1(ANT.hielo_sep_base - ANT.hielo_sep)} million less than the 1981–2010 average`, `km² of sea ice in September ${ANT.hielo_fin}`],
        "f-ant-turismo": [n0(ANT.tu), `people visited Antarctica with IAATO companies in the ${ANT.tu_fin} season`, `visitors in the ${ANT.tu_fin} season`],
        "f-ant-presupuesto": [`${n1(ANT.gasto)} billion`, `pesos spent by the national government on Antarctic programs in ${ANT.gasto_anio}, ` +
          `${ANT.gasto_pct.toLocaleString("en-US")}% of all its spending`, `pesos on Antarctic programs in ${ANT.gasto_anio}`],
        "f-glaciares": [n0(cu.gl_total), `glaciers inventoried in ${cu.gl_n} provinces`, `inventoried nationwide, in ${cu.gl_n} provinces`],
        "f-clima": [grados(cu.cl_max), `in ${cu.cl_max_anio} compared with the 1991–2020 average, the warmest year in a series that starts in ${cu.cl_ini}`,
          `in ${cu.cl_max_anio}, the warmest year on record`],
        "f-emisiones": [n1(GEI.pais_t_hab), `metric tons of CO₂ equivalent per resident were emitted nationwide in ${GEI.anio}: ` +
          `${n1(GEI.pais_mt)} million metric tons in total`, `metric tons per resident nationwide, ${GEI.anio}`],
      };
    })(),
    // Precios y actividad (etapa 2)
    ...(() => {
      const E = R.economia, EIP = E.ipc, EMY = E.mayoristas, ESM = E.salario_minimo, ECB = E.canasta, IND = E.industria, ECR = E.crianza,
        ESR = E.salarios, EMA = E.actividad, ESU = E.super, low = s => s.charAt(0).toLowerCase() + s.slice(1);
      return {
        "f-mayoristas": [pct(EMY.ia_ipim), `rise in wholesale prices in the 12 months through ${per(EMY.mes)}, according to INDEC`,
          `in the 12 months through ${per(EMY.mes)}`],
        "f-inflacion-rubros": [pct(EIP.div_max[1]), `rise in the prices of ${low(EN.val(EIP.div_max[0]))} in the 12 months through ${per(EIP.mes)}, ` +
          `the category that rose the most`, `${low(EN.val(EIP.div_max[0]))}, the category that rose the most`],
        "f-salario-minimo": [pct(ESM.pct), `is the share of a four-person Greater Buenos Aires household's total basic basket that the minimum wage ` +
          `covered in ${per(ESM.mes)}`, `of a four-person household's total basic basket, covered by the minimum wage in ${per(ESM.mes)}`],
        "f-canastas": [`${n0(ECB.cbt_hogar)} pesos`, `a month was what a four-person household in Greater Buenos Aires needed in ${per(ECB.mes)} to ` +
          `stay above the poverty line`, `a month, the total basic basket of a four-person household in Greater Buenos Aires in ${per(ECB.mes)}`],
        "f-industria": [pct(Math.abs(IND.ia)), `${IND.ia < 0 ? "drop" : "rise"} in manufacturing output in ${per(IND.mes)} from ${per(IND.mes_ant)}, ` +
          `according to INDEC`, `${IND.ia < 0 ? "drop" : "rise"} in manufacturing output in ${per(IND.mes)} from ${per(IND.mes_ant)}`],
        "f-crianza": [`${n0(ECR.edades.at(-1).tot)} pesos`, `a month was the cost of raising a child ages 6 to 12 in ${per(ECR.mes)}, according to ` +
          `INDEC's child-rearing basket`, `a month, the child-rearing basket for ages 6 to 12 in ${per(ECR.mes)}`],
        "f-salario-real": [pct(Math.abs(ESR.real_priv)), `${ESR.real_priv < 0 ? "drop" : "rise"} in registered private-sector wages in the 12 months ` +
          `through ${per(ESR.mes)}, adjusted for inflation`, `${ESR.real_priv < 0 ? "drop" : "rise"} in registered private-sector wages in the ` +
          `12 months through ${per(ESR.mes)}, adjusted for inflation`],
        "f-emae": [pct(Math.abs(EMA.interanual)), `${EMA.interanual < 0 ? "drop" : "rise"} in economic activity in ${per(EMA.mes)} from ` +
          `${per(EMA.mes_ant)}, according to INDEC`, `${EMA.interanual < 0 ? "drop" : "rise"} in ${per(EMA.mes)} from ${per(EMA.mes_ant)}`],
        // la del BCRA: el primer dólar de la lista o, si no es un dólar, el plazo fijo a 30 días (BCR_INI y BCR_PF en datina.js)
        ...(() => {
          const VS = R.externo.bcra.variables, INI = VS[0], PF = VS.find(x => x.id === 12) || VS[0];
          const fecha = f => `${mes(+f.slice(3, 5))} ${+f.slice(0, 2)}, ${f.slice(6)}`;
          return {"f-bcra": INI.t === "dolar"
            ? [`${n0(INI.v)} pesos`, `was the price of one US dollar (${low(EN.val(INI.n))}) on ${fecha(INI.f)}, according to the Central Bank`,
              `per dollar (${low(EN.val(INI.n))}), ${fecha(INI.f)}`]
            : [pct(PF.v), `nominal annual rate paid on average by 30-day fixed-term deposits on ${fecha(PF.f)}`,
              `nominal annual rate on 30-day fixed-term deposits, ${fecha(PF.f)}`]};
        })(),
        "f-supermercados": [pct(Math.abs(ESU.prov.pais)), `${ESU.prov.pais < 0 ? "drop" : "rise"} in supermarket sales nationwide, adjusted for each ` +
          `region's inflation, in the 12 months through ${per(ESU.mes)} from the previous 12`, `${ESU.prov.pais < 0 ? "drop" : "rise"} in ` +
          `sales nationwide in the 12 months through ${per(ESU.mes)}`],
      };
    })(),
    // Pobreza y hogares (etapa 2)
    ...(() => {
      const PZA = R.pobreza_aglomerados, PNZ = R.pobreza_ninez, TF = R.telefonia, TVP = R.tv_paga, IA = R.ingresos_aglomerados,
        PIN = R.pensiones_invalidez, AU = R.auh;
      return {
        "f-pobreza-aglomerados": [pct(PZA.reg_max[1]), `of people in the urban areas of ${EN.reg(PZA.reg_max[0])} lived below the poverty line in ` +
          `${per(PZA.semestre)}, the highest share of any region`, `of people in the urban areas of ${EN.reg(PZA.reg_max[0])}, the highest of ` +
          `any region, ${per(PZA.semestre)}`],
        "f-pobreza-ninez": [pct(PNZ.p0_17), `of people ages 0 to 17 in the 31 urban areas lived in poor households in ${per(PNZ.fin)}`,
          `of children, in poor households in ${per(PNZ.fin)}`],
        "f-tv-paga": [n1(TVP.pais), `subscription TV accounts per 100 households nationwide in ${per(TVP.trim)}`,
          `subscription TV accounts per 100 households, ${per(TVP.trim, true)}`],
        "f-telefonia": [n1(TF.pais), `fixed telephone lines per 100 households nationwide in ${per(TF.trim)}`,
          `fixed telephone lines per 100 households, ${per(TF.trim, true)}`],
        ...(IA ? {"f-ingresos-aglomerados": [`${n0(Math.round(IA.ipcf.pais / 1000) * 1000)} pesos`, `a month per household member was the median ` +
          `income in the 31 urban areas in ${per(IA.trimestres)}, in ${per(IA.trimestre, true)} pesos`, `a month per household member, median ` +
          `for the 31 urban areas, in ${per(IA.trimestre, true)} pesos`]} : {}),
        ...(PIN ? {"f-pensiones-invalidez": [n1(PIN.pais_cada_1000), `non-contributory disability pensions per 1,000 residents nationwide in ` +
          `${mes(PIN.prov_mes)} ${PIN.prov_anio}`, "disability pensions per 1,000 residents nationwide"]} : {}),
        ...(AU ? {"f-auh": [n1(AU.pais_100), `children received the Universal Child Allowance (AUH) per 100 people under 18 nationwide in ` +
          `${mes(AU.mes)} ${AU.anio}`, "per 100 people under 18 nationwide"]} : {}),
        "f-censo": [pct(nv.censo.cloaca), "of households had a toilet draining to the public sewer system in the 2022 census",
          "of households nationwide had a sewer connection"],
        "f-internet": [n1(nv.in_pais), `fixed internet connections per 100 households nationwide in ${per(nv.in_trim)}`,
          "fixed internet connections per 100 households nationwide"],
      };
    })(),
    "f-jueces-federales": [pct(R.justicia.federal.pct_sin_titular), `of federal judgeships had no permanent judge in ${per(R.justicia.federal.fecha)}`,
      "of federal judgeships, without a permanent judge"],
    "f-combustibles": [`${n0(R.combustibles.nafta)} pesos`, `a liter was the median price of regular gasoline at the pump in ${per(R.combustibles.mes)}`,
      `a liter of regular gasoline, national median in ${per(R.combustibles.mes)}`],
    // Curiosidades (29 de diciembre de 2026)
    ...(() => { const cu = R.curiosidades; return {
      "f-nombres": [cu.nena, `and ${cu.varon} were the most popular baby names in ${cu.nom_anio}`, `for girls and ${cu.varon} for boys, nationwide`],
      "f-carne": [`${n1(cu.carne_v)} kg`, `of beef per resident in ${cu.carne_anio}. In ${cu.carne_ini}, it was ${n1(cu.carne_ini_v)} kg`,
        `of beef per resident in ${cu.carne_anio}, compared with ${n1(cu.carne_ini_v)} kg in ${cu.carne_ini}`],
      "f-vino": [`${n1(cu.vh)} liters`, `of wine per resident were shipped for sale in Argentina in ${cu.vino_anio}. In ${cu.vh_max_anio}, the peak of the series, the figure was ${n1(cu.vh_max)}`,
        `per resident in ${cu.vino_anio}, compared with ${n1(cu.vh_max)} in ${cu.vh_max_anio}, the peak of the series`],
      "f-yerba": [n1(CY.razon), `kilograms of yerba mate, the leaves brewed to make a drink called mate, were consumed for every kilogram of coffee in ${CY.anio}`, `kilograms of yerba mate for every kilogram of coffee, in ${CY.anio}`],
      "f-origen-cafe-yerba": [`${CY.misiones}%`, `of the yerba mate leaf harvested in ${CY.hoja_anio} came from Misiones Province`, `of the yerba mate leaf harvested in ${CY.hoja_anio} came from Misiones Province`],
      "f-yerba-exportacion": [n1(CY.exp), `million kilograms of yerba mate were exported in ${CY.anio}`, `million kilograms exported in ${CY.anio}`],
      "f-yerba-paises": [`${n1(CY.uy_hab)} kg`, `of yerba mate per person per year were consumed in Uruguay, the average for ${CY.p1_ini} through ${CY.anio}. In Argentina, ${n1(CY.ar_hab)} kg`,
        `per person per year in Uruguay, compared with ${n1(CY.ar_hab)} kg in Argentina`],
    }; })(),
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
    // Población (etapa 2). La medida de la maternidad adolescente lleva el año del dato ("pct_2024")
    [`f-adolescentes|pct_${R.nacimientos.anio_ult}`]: {lab: "Teenage motherhood", det: `% of ${R.nacimientos.anio_ult} births to mothers under 20`},
    "f-poblacion-proy|var_pct": {lab: "Population growth", det: `projected population change between ${R.poblacion_proy.anio} and ${R.poblacion_proy.anio_fin}`},
    // Migraciones (etapa 2)
    "f-nacidos-otro-pais|pct_otro_pais": {lab: "Born in another country", det: "% of the population in private households, 2022 census"},
    "f-migracion-interna|pct_otra_provincia": {lab: "Born in another province", det: "% of the population in private households, 2022 census"},
    // Salud (etapa 2)
    "f-causas-muerte|tasa_total": {lab: "Age-adjusted mortality", det: `deaths per 100,000 residents a year, adjusted for the population's ` +
      `age structure, average for ${R.causas_muerte.desde} to ${R.causas_muerte.hasta}`},
    "f-cobertura|sin_cobertura": {lab: "No health coverage", det: "% of people without health insurance or a government health plan, 2022 census"},
    "f-vacunas|dosis1": {lab: "MMR vaccine", det: `% of 1-year-olds given the first dose, ${R.vacunas.anio}`},
    // Educación (etapa 2)
    "f-escolarizacion|tasa_final": {lab: "Secondary school enrollment", det: `% of teenagers of secondary school age attending that level ` +
      `(net rate), ${R.escolarizacion.fin}`},
    "f-aprender|len_logra": {lab: "6th-grade language (Aprender)", det: `% of 6th-grade students at a satisfactory or advanced level, ${R.aprender.anio}`},
    "f-salario-docente|bruto": {lab: "Primary school teacher salary", det: `gross pesos a month, with 10 years of seniority on a half-day ` +
      `schedule, ${per(R.docentes.trim)}`},
    "f-inversion-educativa|gasto_por_alumno": {lab: "Education investment per student", det: `pesos per public school student, ${R.inversion_edu.anio}`},
    // Pobreza y hogares (etapa 2)
    "f-censo|cloaca": {lab: "Sewer connection", det: "% of households with a toilet draining to the public sewer system, 2022 census"},
    "f-censo|internet": {lab: "Internet at home", det: "% of households with internet at home, 2022 census"},
    "f-pobreza-aglomerados|pobreza": {lab: "Poverty", det: `% of people below the poverty line in the province's urban areas, ` +
      `${per(R.pobreza_aglomerados.semestre, true)}`},
    ...(R.pensiones_invalidez ? {"f-pensiones-invalidez|cada_1000": {lab: "Disability pensions", det: `non-contributory disability pensions per ` +
      `1,000 residents, ${mes(R.pensiones_invalidez.prov_mes)} ${R.pensiones_invalidez.prov_anio}`}} : {}),
    ...(R.auh ? {"f-auh|cada_100_menores": {lab: "Universal Child Allowance", det: `children with the AUH per 100 people under 18, ` +
      `${mes(R.auh.mes)} ${R.auh.anio}`}} : {}),
    // Construcción (etapa 2)
    "f-vivienda|pct_alquila": {lab: "Households that rent", det: "% of households, 2022 census"},
    "f-obra-publica|total_hab": {lab: "National public works", det: `pesos per resident in projects with a province assigned, ${R.construccion.op_ult}`},
    "f-empleo-construccion|construccion_cada_1000": {lab: "Registered employment in construction", det: `private-sector employees per 1,000 ` +
      `residents, ${per(R.construccion.emp_trim, true)}`},
    // Cuentas públicas (etapa 2)
    "f-fiscal|autonomia": {lab: "Own-source revenue", det: `% of the province's total revenue, ${R.fiscal.anio}. The national figure adds up ` +
      `the accounts of all the provinces and Buenos Aires City${R.fiscal.pais_sin.length ? `, not counting ${EN.lista(R.fiscal.pais_sin.map(nom))}` : ""}`},
    "f-empleo-publico|cada_1000": {lab: "Provincial administration positions", det: `positions per 1,000 residents, excluding municipalities and ` +
      `provincial companies, ${R.gobierno.empleo.anio}`},
    "f-impuestos-provinciales|por_habitante": {lab: "Provincial taxes", det: `pesos collected per resident, ${R.gobierno.provincial.anio}`},
    // Turismo (etapa 2)
    "f-eti|cada_1000": {lab: "Tourists from abroad", det: `tourists who visited the province per 1,000 residents, among those who left the country ` +
      `through Ezeiza or Aeroparque, ${R.turismo.eti_anio}`},
    // Seguridad (etapa 3)
    "f-homicidios|tasa_3": {lab: "Intentional homicides", det: `victims a year per 100,000 residents, average for ${R.seguridad.hom3_desde} ` +
      `through ${R.seguridad.anio}`},
    "f-robos|robos": {lab: "Recorded robberies", det: `incidents recorded per 100,000 residents, ${R.seguridad.anio}`},
    // Precios y actividad (etapa 2)
    "f-supermercados|var_12m": {lab: "Supermarket sales", det: `change adjusted for inflation, in the 12 months through ${per(R.economia.super.mes)}`},
    // los de la tarjeta del mapa de la portada (paso 5)
    "f-esperanza|total": {lab: "Life expectancy", det: `years at birth, women and men together, ${R.nuevos.ev_anio}`},
    "f-mortalidad|tmi_actual": {lab: "Infant mortality", det: `deaths of children under 1 year old per 1,000 live births, average for ${EN.anios(R.mortalidad.tri_act)}`},
    "f-aprender|mat_logra": {lab: "6th-grade math (Aprender)", det: `% of 6th-grade students at a satisfactory or advanced level in Argentina's national assessment, ${R.aprender.anio}`},
    // Movilidad (etapa 4)
    "f-combustibles|nafta": {lab: "Price of regular gasoline", det: `pesos a liter at the pump, median of stations, ${per(R.combustibles.mes)}`},
    // Energía (etapa 4)
    "f-gas-hogares|pct_gas_red": {lab: "Households that cook with piped gas", det: "% of households, 2022 census"},
    "f-gas-consumo|m3_usuario": {lab: "Gas use per customer", det: `m³ of natural gas per residential customer in the year, ${R.energia.gas_anio}`},
    "f-electricidad-provincias|kwh_hab": {lab: "Household electricity use", det: `kilowatt-hours (kWh) per resident in the year, ${R.energia.el_ult}`},
    // Naturaleza (etapa 4)
    "f-protegida|pct_territorio": {lab: "Protected land", det: `% of the area within protected areas, ${R.naturaleza.anio}`},
  };
});
// las tarjetas extra de "En cifras" (EXTRA en datina.js): [ficha a la que lleva, cifra, texto, y true si es la versión del país de un indicador provincial]
// los espacios políticos dentro de una oración (ESP_TXT en datina.js), para "En cifras" de Instituciones políticas
const ESP_FRASE = {"Peronismo": "Peronism", "UCR y aliados": "the UCR and its allies", "PRO": "PRO", "Cambiemos y Juntos por el Cambio":
  "Cambiemos and Juntos por el Cambio", "La Libertad Avanza": "La Libertad Avanza", "Izquierda": "the left", "Fuerzas provinciales":
  "provincial parties", "Otras fuerzas": "other parties"};
EN.anotar("EXTRA", () => {
  const nac = R.nacimientos, PI = R.piramide, EV = R.envejecimiento, JU = R.jubilaciones;
  return {
    "x-nacimientos": ["f-nacimientos", n0(nac.n_ult), `births were registered in ${nac.anio_ult}, ${pct(Math.abs(nac.caida))} fewer than in ${nac.anio_pico}`],
    "x-edad-mediana": ["f-piramide", `${PI.edad_mediana_hoy} years`, `is the median age of the population in ${PI.anio}. By ${PI.anio_fin}, it will be ` +
      `${PI.edad_mediana_fin}, according to INDEC projections`],
    "x-vejez": ["f-envejecimiento", n1(EV.hoy), `people 65 and older per 100 people ages 15 to 64 in ${EV.anio}. By ${EV.anio_fin}, there will be ${n1(EV.fin)}`],
    "x-primer-pais": ["f-nacidos-otro-pais", pct(R.migraciones.censo.paises[0][2]), "of people born abroad who were living in Argentina in 2022 " +
      `had been born in ${EN.art(EN.val(R.migraciones.censo.paises[0][0]))}`],
    // Salud (etapa 2)
    "x-ev-brecha": ["f-esperanza", `${n1(R.nuevos.ev_m - R.nuevos.ev_v)} years`, `is how much longer women's life expectancy at birth was ` +
      `than men's: ${n1(R.nuevos.ev_m)} versus ${n1(R.nuevos.ev_v)} years in ${R.nuevos.ev_anio}`],
    "x-mi-reducibles": ["f-causas-infantiles", pct(R.mi_causas.reducibles.neonatal), `of deaths of babies under 28 days old in ` +
      `${R.mi_causas.reducibles.anio} were reducible with timely prevention, diagnosis or treatment`],
    "x-mi-inicio": ["f-mortalidad", n1(R.mortalidad.tasa_inicio), `deaths of children under 1 per 1,000 live births in ${R.mortalidad.anio_inicio}. ` +
      `In ${R.mortalidad.anio}, ${n1(R.mortalidad.tasa)}`],
    // Educación (etapa 2)
    "x-aprender-len": ["f-aprender", pct(R.aprender.len), `of 6th-grade students reached a satisfactory or advanced level in language in ` +
      `Aprender ${R.aprender.anio}`, true],
    "x-aprender-debajo": ["f-aprender", pct(R.aprender.mat_debajo), `of 6th-grade students scored below the basic level in math in Aprender ` +
      `${R.aprender.anio}`],
    // Construcción (etapa 2)
    "x-construccion-ytd": ["f-isac", pct(Math.abs(R.construccion.isac_ytd.var)), `${R.construccion.isac_ytd.var < 0 ? "drop" : "rise"} in ` +
      `construction activity from January through ${mes(R.construccion.isac_ytd.mes)} ${R.construccion.isac_ytd.anio}, compared with the same ` +
      `months a year earlier`],
    "x-viviendas-construccion": ["f-vivienda", n0(R.construccion.viv_abs.en_construccion), `homes were under construction on the day of the 2022 ` +
      `census, ${n1(R.construccion.viv.construccion_cada_1000)} per 1,000 homes`],
    "x-ocupados-construccion": ["f-empleo-construccion", pct(R.construccion.viv.pct_ocupados_construccion), `of employed people worked in ` +
      `construction in the 2022 census, registered or not`],
    // Empresas (etapa 2)
    "x-emp-top": ["f-empresas", n1(R.empleadores.top_v), `employers per 1,000 residents in ${nom(R.empleadores.top)} in ` +
      `${per(R.empleadores.mes)}, the most of any jurisdiction. ${nom(R.empleadores.low)} had ${n1(R.empleadores.low_v)}`],
    "x-emp-saldo": ["f-dinamica-empresas", `${R.empresas.positivas} of 24`, `jurisdictions had more companies open than close in ` +
      `${R.empresas.ult}. Nationwide, ${n1(R.empresas.te)} opened and ${n1(R.empresas.ts)} closed for every 100 active companies`],
    "x-emp-negativos": ["f-dinamica-empresas", n0(R.empresas.anios_negativos), `${R.empresas.anios_negativos === 1 ? "year" : "years"} with more ` +
      `closures than openings since ${R.empresas.ini}` + (R.empresas.ultimos_negativos.length ? `, including ${EN.lista(R.empresas.ultimos_negativos.map(String))}` : "")],
    // Turismo (etapa 2)
    "x-turistas-doce": ["f-receptivo", pct(Math.abs(R.turismo.doce_var)), `${R.turismo.doce_var < 0 ? "fewer" : "more"} nonresident tourists ` +
      `arrived in the 12 months through ${per(R.turismo.doce_hasta)} than in the previous 12 months` +
      `${R.turismo.provisorio ? ". The figures are provisional" : ""}`],
    "x-hoteles-nr": ["f-hoteles", pct(R.turismo.eoh_nr_pct), `of the travelers staying in hotels and other lodging establishments in ` +
      `${R.turismo.eoh_anio} did not live in Argentina`],
    // Seguridad (etapa 3)
    "x-hurtos": ["f-robos", n0(R.seguridad.hurtos), `thefts recorded per 100,000 residents in ${R.seguridad.anio}. In ` +
      `${R.seguridad.anio - 1}, ${n0(R.seguridad.hurtos_ant)}`],
    // Precios y actividad (etapa 2)
    "x-inflacion-mes": ["f-inflacion", pct(R.economia.ipc.mensual), `rise in consumer prices in ${per(R.economia.ipc.mes)} from the previous ` +
      `month, according to INDEC`],
    // Pobreza y hogares (etapa 2)
    "x-indigencia": ["f-pobreza", pct(R.pobreza.ind), `of people in the 31 urban areas lived below the extreme poverty line in ${per(R.pobreza.sem)}`],
    "x-jubilaciones": ["f-envejecimiento", n2(JU.ratio), `contributors to the pension system for each retirement or survivor benefit paid by ANSES, the national social security agency, in ` +
      `${JU.mes ? mes(JU.mes) + " " : ""}${JU.anio}. ` +
      `In ${JU.max_anio}, there were ${n2(JU.max)}`],
    // Instituciones políticas (etapa 3): los espacios políticos, con los mismos nombres que scripts/en/partes/politica.js
    "x-balotaje": ["f-elecciones", pct(ELU.pct_ganador), `of the votes cast for candidates went to the ticket headed by ${ELU.ganador} in the ` +
      `${ELU.vuelta === 2 ? "runoff" : "first round"} of ${ELU.anio}` + (ELU.vuelta === 2 ? `, and ${pct(100 - ELU.pct_ganador)} to that of ` +
      `${ELU.candidatos.find(c => c.c !== ELU.ganador).c}` : "") + (ELU.provisorio ? ". Provisional count results" : "")],
    "x-representacion": ["f-representacion", `${n1(CG.rep_max_v / CG.rep_min_v)} times`, `as many residents per deputy seat in ` +
      `${nom(CG.rep_max)} (${n0(CG.rep_max_v)}) as in ${nom(CG.rep_min)} (${n0(CG.rep_min_v)}), with the ${CG.anio} population`],
    "x-congreso": ["f-congreso", `${CG.dip[ESP_DIP[0]]} of ${CG.n_dip}`, `seats in the Chamber of Deputies were held by ` +
      `${ESP_FRASE[ESP_DIP[0]]} as of ${per(fLarga(CG.fecha))}, more than any other political group. Next came ${ESP_FRASE[ESP_DIP[1]]}, ` +
      `with ${CG.dip[ESP_DIP[1]]}`],
    "x-atn": ["f-atn", n0(TRR.n_atn_ult), `provinces received National Treasury Contributions (ATN) in ${TRR.ult}, totaling ` +
      `${TRR.atn_ult >= 10 ? n0(TRR.atn_ult) : n1(TRR.atn_ult)} billion pesos. The law does not set a formula for distributing them`],
    "x-presidentes": ["f-presidentes", `${PRR.amba} of ${PRR.n}`, `presidents since 1983, counting the 2001 interim presidents, were born in the ` +
      `Buenos Aires Metropolitan Area (AMBA), home to ${pct(PRR.amba_pob)} of the population`],
    // Movilidad, Energía y Petróleo (etapa 4)
    ...(() => {
      const su = R.sube, e = R.energia, PG = R.petroleo, DY = R.ytd?.demanda, PY = PG.ytd.pet;
      return {
        "x-sube-trenes": ["f-sube", `${n0(su.tren_miles)} thousand`, `SUBE cards were used on trains on a typical weekday in ${per(su.mes)}`],
        "x-sube-var": ["f-sube", pct(Math.abs(su.var_anual)), `${su.var_anual < 0 ? "fewer" : "more"} SUBE cards were used on a typical weekday in ${per(su.mes)} ` +
          `than in ${per(su.mes_prev)}`],
        "x-hogares-crec": ["f-hogares", sg(e.crec_res), `growth in household electricity demand from ${e.anio_ini} to ${e.anio_ult}. ` +
          `For all other users, ${sg(e.crec_resto)}`],
        ...(DY ? {"x-demanda-ytd": ["f-hogares", sg(DY.var), `change in electricity demand from January through ${mes(DY.mes)} ${DY.anio}, ` +
          `compared with the same months of ${DY.anio - 1}`]} : {}),
        "x-demanda-total": ["f-hogares", n0(e.gwh_ult), `gigawatt-hours: Argentina's total electricity demand in ${e.anio_ult}`],
        "x-pet-shale": ["f-petroleo", pct(PG.pct_nc), `of the oil produced in ${per(PG.mes)} came from unconventional wells, compared with ` +
          `${pct(PG.pct_nc_ult)} for all of ${PG.anio_ult}. Shale was ${pct(PG.pct_shale)} and the rest was tight oil`],
        "x-pet-ytd": ["f-petroleo", pct(Math.abs(PY.var)), `${PY.var < 0 ? "drop" : "rise"} in oil production from January through ${mes(PY.mes)} ${PY.anio}, ` +
          `compared with the same months of ${PY.anio - 1}`],
        "x-vaca-muerta": ["f-hidro-provincias", pct(PG.vm_pct), `of the country's oil came from the Vaca Muerta formation from ${per(PG.v_desde)} ` +
          `through ${per(PG.v_hasta)}`],
      };
    })(),
    // Naturaleza (etapa 4): el parque nacional más visitado
    "x-parque-top": ["f-visitas", n0(R.visitas_parque.top_v), `visits went to ${R.visitas_parque.top.replace(/\((.+)\)$/, (m, p) => `(${EN.lista(p.split(" y ").map(nom))})`)}, ` +
      `the most visited national park in ${R.visitas_parque.ult}`],
    // Curiosidades
    "x-nombres-prov": ["f-nombres", `${R.curiosidades.varon_prov_n} of 24`, `jurisdictions where ${R.curiosidades.varon_prov} was the most popular boys' name in ` +
      `${R.curiosidades.nom_anio}`],
  };
});
// Datos destacados (etapa 5): la fecha de las cifras cuyo texto no la dice (FECHA_DD en datina.js)
EN.anotar("FECHA_DD", () => { const ANT = R.antartida; return {
  "f-ant-bases": () => `According to COMNAP, the Council of Managers of National Antarctic Programs, as of ${per(ANT.comnap_fecha)}`,
  "f-ant-paises": () => `According to COMNAP, as of ${per(ANT.comnap_fecha)}`,
  "f-ant-tratado": () => `The most recent country joined in ${ANT.tr_ult_anio}`,
  "f-parques": () => `The total includes the areas created through ${R.naturaleza.pn_ultima_anio}`,
}; });
// el título del minigráfico de cada tarjeta de "En cifras" (SERIE_CIFRA en datina.js)
EN.anotar("SERIE_CIFRA", () => ({
  "x-nacimientos": "Births per year",
  "f-adolescentes": "Births to mothers under 20 per 100 births, by year",
  "f-poblacion-proy": `Projected population change between ${R.poblacion_proy.anio} and ${R.poblacion_proy.anio_fin}, %`,
  "x-vejez": "People 65 and older per 100 people ages 15 to 64, INDEC projections",
  "x-jubilaciones": "Contributors per ANSES retirement or survivor benefit, by year",
  "f-nacidos-otro-pais": "People born in another country, % of the population, 2022",
  "f-migracion-interna": "People born in another province, % of the population, 2022",
  "f-migracion-historia": "People born in another country, % of the population in each census",
  "f-radicaciones": "Residence permits granted per year",
  "f-argentinos-exterior": "People born in Argentina living in another country",
  "f-extranjeros": "People born in another country with an Argentine ID card, per 100 residents",
  "f-salarios": `Average gross monthly salary, pesos, ${per(R.salarios.mes)}`,
  "f-empleo": "Registered private-sector employees per 100 residents",
  "f-exportaciones": "US dollars exported per resident",
  // Salud (etapa 2)
  "f-esperanza": `Life expectancy at birth, years, ${R.nuevos.ev_anio}`,
  "f-transito": `Traffic deaths per 100,000 residents a year, ${R.transito.desde} to ${R.transito.hasta}`,
  "f-causas-muerte": `Deaths per 100,000 residents a year, age-adjusted, ${R.causas_muerte.desde} to ${R.causas_muerte.hasta}`,
  "x-ev-brecha": `Years by which women's life expectancy exceeds men's, ${R.nuevos.ev_anio}`,
  "f-mortalidad": `Infant mortality per 1,000 live births, average for ${per(R.mortalidad.tri_act)}`,
  // Educación (etapa 2)
  "f-salario-docente": `Gross monthly salary of a primary school teacher, pesos, ${per(R.docentes.trim)}`,
  "f-inversion-educativa": `Investment per public school student, pesos in ${R.inversion_edu.anio}`,
  "f-aprender": `6th-grade math, % at a satisfactory or advanced level, Aprender ${R.aprender.anio}`,
  "x-aprender-len": `6th-grade language, % at a satisfactory or advanced level, Aprender ${R.aprender.anio}`,
  "x-aprender-debajo": `6th-grade math, % below the basic level, Aprender ${R.aprender.anio}`,
  "f-escolarizacion": `Secondary school enrollment, %, ${R.escolarizacion.fin}`,
  "f-pisa": "Argentina's PISA math score, by round (without 2015, which is not comparable)",
  // Construcción (etapa 2)
  "f-isac": "Construction activity, annual average, index 2004 = 100",
  "x-construccion-ytd": "Construction activity, annual average, index 2004 = 100",
  "f-empleo-construccion": "Registered construction employees per 1,000 residents",
  "x-ocupados-construccion": "People employed in construction, % of employed people, 2022 census",
  "f-costo": "Construction cost divided by consumer prices, December of each year and the latest month",
  "f-vivienda": "Households that rent, %, 2022 census",
  "x-viviendas-construccion": "Homes under construction per 1,000 homes, 2022 census",
  // Empresas (etapa 2)
  "f-empresas": "Employers per 1,000 residents",
  "x-emp-top": "Employers per 1,000 residents",
  "f-dinamica-empresas": "Net change in companies per year (entry rate minus exit rate)",
  "x-emp-saldo": "Net change in companies per year (entry rate minus exit rate)",
  "x-emp-negativos": "Net change in companies per year (entry rate minus exit rate)",
  // Cuentas públicas (etapa 2)
  "f-cuentas-nacion": "National public sector primary balance, % of GDP",
  "f-deuda": "Central government gross debt, % of GDP",
  "f-empleo-publico": `Provincial administration positions per 1,000 residents, ${R.gobierno.empleo.anio}`,
  "f-impuestos-provinciales": `Provincial taxes, pesos per resident, ${R.gobierno.provincial.anio}`,
  "f-fiscal": "Own-source revenue, % of each province's revenue",
  // Sector externo (etapa 2)
  "f-exporta-rubros": "Goods exports per year, billions of dollars",
  "f-balanza": "Goods trade balance per year, millions of dollars",
  "f-importaciones": "Goods imports per year, billions of dollars",
  "f-cuenta-corriente": "Current account balance per year, millions of dollars",
  "f-reservas-bcra": "Central Bank reserves, billions of dollars, December of each year and the latest month",
  "f-riesgo-pais": "Country risk, monthly average in basis points, December of each year, the latest full month and the current month",
  "f-exporta-provincias": `Exports by province of origin, millions of dollars, ${R.externo.provincias.anio}`,
  "f-olimpicos-medallas": "Medals at each Summer Olympic Games",
  // Turismo (etapa 2)
  "f-receptivo": "Nonresident tourists per year, millions",
  "x-turistas-doce": "Nonresident tourists per year, millions",
  "f-hoteles": "Travelers in hotels and other lodging establishments per year, millions",
  "x-hoteles-nr": "Hotel travelers who do not live in Argentina, % of the total",
  "f-eti": "Tourists from abroad per 1,000 residents",
  // Seguridad (etapa 3)
  "f-homicidios": "Victims of intentional homicide per 100,000 residents",
  "f-robos": "Robberies recorded per 100,000 residents",
  "x-hurtos": "Thefts recorded per 100,000 residents",
  // Instituciones políticas (etapa 3)
  "x-representacion": "Residents per deputy seat",
  "x-atn": `National Treasury Contributions (ATN) by year, billions of ${TRR.ult} pesos`,
  "f-delitos": "Crimes recorded per 100,000 residents",
  "f-carceles": "People deprived of liberty per 100,000 residents",
  // Precios y actividad (etapa 2)
  "f-inflacion": "Inflation over 12 months, month by month",
  "x-inflacion-mes": "Inflation each month",
  "f-salario-minimo": "Minimum wage, % of the total basic basket of a four-person household in Greater Buenos Aires",
  "f-canastas": "Total basic basket of a four-person household in Greater Buenos Aires, pesos",
  "f-salario-real": "Registered private-sector wages adjusted for inflation, change over 12 months",
  "f-emae": "Economic activity, change from the same month a year earlier",
  "f-supermercados": "Supermarket sales, change from the same month a year earlier",
  // Pobreza y hogares (etapa 2)
  "f-pobreza-ninez": "Poverty among people ages 0 to 17 in the 31 urban areas, by half-year",
  "f-pobreza": "Poverty in the 31 urban areas, by half-year",
  "x-indigencia": "Extreme poverty in the 31 urban areas, by half-year",
  "f-censo": "Households with a sewer connection, %, 2022 census",
  "f-internet": "Fixed internet connections per 100 households",
  // Energía y Petróleo (etapa 4)
  "f-petroleo": "Oil production, thousand barrels a day, annual average",
  "x-pet-shale": "Unconventional oil, % of each year's production",
  "x-pet-ytd": "Oil production, thousand barrels a day, annual average",
  "f-gas": "Natural gas production, million m³ a day, annual average",
  "f-gas-hogares": "Households that cook with piped gas, %, 2022 census",
  "f-gas-consumo": `Natural gas per residential customer, m³ in ${R.energia.gas_anio}`,
  "f-electricidad-provincias": `Household electricity, kWh per resident in ${R.energia.el_ult}`,
  "f-subsidios": "Economic subsidies for energy, % of each year's GDP",
  "f-hidro-provincias": "Oil, thousand barrels a day, most recent 12 months",
  "x-vaca-muerta": "Oil, thousand barrels a day, most recent 12 months",
  "f-reservas": "Proved oil reserves, years of production",
  "f-regalias": "Royalties, % of each province's total revenue",
  "f-balanza-energetica": "Energy trade balance, US$ million a year",
  "f-empleo-hidro": "Registered private-sector jobs in oil and gas",
  // Movilidad y Energía (etapa 4): los minigráficos de las tarjetas
  "f-sube": "SUBE cards per weekday, millions, by month",
  "x-sube-var": "SUBE cards per weekday, millions, by month",
  "x-sube-trenes": "SUBE cards on trains per weekday, thousands, by month",
  "f-trenes-pasajeros": "Paying passengers on trains in the Buenos Aires metropolitan area, millions, by year",
  "f-trenes-cargas": "Rail freight, millions of metric tons, by year",
  "f-patentes": "New motorcycles registered per year",
  "f-patentes-prov": "New cars per 1,000 residents",
  "f-combustibles": `Regular gasoline, pesos a liter, median of stations, ${per(R.combustibles.mes)}`,
  "f-hogares": `Total electricity demand, index ${R.energia.anio_ini} = 100`,
  "x-hogares-crec": `Household electricity demand, index ${R.energia.anio_ini} = 100`,
  "x-demanda-total": "Total electricity demand per year, gigawatt-hours",
  "x-demanda-ytd": "Total electricity demand per year, gigawatt-hours",
  "f-meses": "Electricity demand by month, gigawatt-hours",
  // Naturaleza (etapa 4)
  "f-protegida": "Land within protected areas, %",
  "f-emisiones": `Emissions per resident, metric tons of CO₂ equivalent in ${R.emisiones.anio}`,
  "f-parques": "Area of national protected areas, million hectares, by year",
  "f-visitas": "Visits to national parks per year, millions",
  "f-pesca": "Fish and shellfish landed per year, metric tons",
  "f-clima": "Difference between the mean annual temperature and the 1991–2020 average, °C",
  // Curiosidades
  "f-carne": "Beef per resident, kilograms a year",
  "f-vino": "Wine sold in Argentina, liters per resident a year",
  "f-yerba": "Yerba mate per person, kilograms a year",
  "f-yerba-exportacion": "Yerba mate exports, million kilograms a year",
}));
})();
