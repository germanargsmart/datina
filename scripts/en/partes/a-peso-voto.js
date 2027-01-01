// El artículo del peso de cada provincia en el Congreso, en inglés (docs/roadmap/INGLES.md): los textos de a-peso-voto en ART_SERIE (scripts/partes/articulos.js), con su
// misma forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. Tono neutro y las palabras de Instituciones políticas (politica.js)
EN.articulo("a-peso-voto", () => { const {nom} = EN, {respuestaMas, relacion, rTxt, trend} = EN.serie, dip = n => `${n} deputies`;
  return {
  fuentes: "Law 22,847. National Constitution. INDEC (National Institute of Statistics and Censuses), population projections. Presupuesto Abierto (open budget portal), Secretariat of the Treasury (ATN)",
  fichas: ["representation in Congress", "ATN", "composition of Congress"],
  csv: ["Download CSV of representation"],
  oraciones: ({K, TR, n, dipTot, habDip, ganan, pierden, masPierde, dMax, dMin, nMas, pctMas, nDipMas, nMin, sMin, sMax, c, porTamano}) => ({
    respuesta: `In ${nom(K.peso_max)}, ${n1(K.peso_max_v)} times the weight its population would give it, and in ${nom(K.peso_min)}, ${n2(K.peso_min_v)} times.`,
    bajada: "The weight compares each province's share of the seats in both chambers with its share of the country's population. At 1, representation would be proportional. Above 1, its residents have more legislators than their numbers would give " +
      "them, and below 1, fewer.",
    contexto: `Congress has ${K.n_dip} deputies and ${K.n_sen} senators. The Senate represents the provinces, not their residents: each province has three seats, and so does Buenos Aires City, whatever their population. In the Chamber of Deputies, seats are ` +
      "allocated by population, but Law 22,847, issued in 1983, sets a minimum of five per province and still uses the 1980 census as its base. Both rules give more representation per resident to provinces with smaller populations. Many federal " +
      "countries do something similar in their senates, so that small regions are not always in the minority.",
    medimos: ["A province's weight is its share of the seats divided by its share of the population. If it has 2% of the seats and 1% of the residents, its weight is 2: each resident has double the representation they would have if seats were allocated " +
      "proportionally.",
      `The population is INDEC's projection for ${R.anio_pob}. Seats in the Chamber of Deputies are those set by current law.`],
    sintesis: [`The weight of each resident in Congress ranges from ${n2(K.peso_min_v)} in ${nom(K.peso_min)} to ${n1(K.peso_max_v)} in ${nom(K.peso_max)}.`,
      `In the Chamber of Deputies alone, it ranges from ${n2(dMin.pesoDip)} to ${n1(dMax.pesoDip)}: most of the difference comes from the Senate.`,
      `With seats allocated only by population, ${nom(masPierde.territorio)} would have ${n0(masPierde.prop)} deputies instead of ${masPierde.diputados}.`,
      `Weight in Congress and National Treasury Contributions (ATN) per resident have ${relacion(c.rs)}, and both vary with the size of the province.`],
    lim: ["The weight uses the population INDEC projects for today, not the 1980 census figures used to allocate the seats in the Chamber of Deputies.",
      "It counts each province's seats, not how its legislators vote: two deputies from the same province can vote differently.",
      "ATN figures are an average of many years, and the Ministry of the Interior allocates these funds. This article does not say that they are given in exchange for votes: the article on ATN and the budget looks at that separately.",
      "Law 22,847 was issued in July 1983, before the government elected that year took office, and has not been changed since.",
      "The seats by population are a calculation with the simplest rule, without the minimums or rounding set by law: they show the distance and are not a proposal.",
      ...(Math.abs(c.rs) < .4 ? [`With ${c.n} jurisdictions and ${relacion(c.rs)}, the difference between the two halves may be due to chance.`] : [])],
    notas: ["Seats: National Constitution (three senators for each province and for Buenos Aires City) and Law 22,847 (deputies per province).",
      `Population: INDEC projections based on the 2022 census, ${R.anio_pob}.`,
      `ATN: Presupuesto Abierto, Secretariat of the Treasury, in ${TR.ult} pesos adjusted with the GDP deflator, yearly average for ${TR.desde} through ${TR.ult}.`,
      `The relationship is measured with the Spearman correlation: ${rTxt(c.rs)}, on a scale from −1 to 1.`],
    secciones: [
      {preg: "How much does each province's vote weigh in Congress?",
        tit: `Residents of ${nom(K.peso_max)} have ${n1(K.peso_max_v)} times the representation that population alone would give them`,
        pie: "Each jurisdiction's share of the seats of deputies and senators divided by its share of the population. The line marks 1, proportional representation.",
        txt: [`In ${nMas} of the ${n} jurisdictions, the weight is above 1. Together they have ${pct(pctMas)} of the country's population. At the other extreme, ${nom(K.peso_min)} has ${n2(K.peso_min_v)}: its residents have ` +
          `${pct(K.peso_min_v * 100)} of the representation their numbers would give them.`]},
      {preg: "What about the Chamber of Deputies alone?",
        tit: `In the Chamber of Deputies alone, the weight ranges from ${n2(dMin.pesoDip)} to ${n1(dMax.pesoDip)}`,
        pie: "Each jurisdiction's share of the seats of deputies divided by its share of the population. The line marks 1.",
        txt: [`Without the Senate, the weight varies much less. In the Chamber of Deputies alone it ranges from ${n2(dMin.pesoDip)} in ${nom(dMin.territorio)} to ${n1(dMax.pesoDip)} in ${nom(dMax.territorio)}. The difference comes mostly from the ` +
          "minimum of five deputies per province and from an allocation that still follows the 1980 census, when the provinces of Patagonia had considerably smaller populations. By this calculation, " +
          `${nDipMas} jurisdictions have a weight above 1 in the Chamber of Deputies.`]},
      {preg: "How many residents does each deputy represent?",
        tit: `A deputy from ${nom(K.rep_max)} represents ${veces(K.rep_max_v, K.rep_min_v)} times as many residents as one from ${nom(K.rep_min)}`,
        pie: `Population projected by INDEC for ${R.anio_pob} divided by each jurisdiction's seats in the Chamber of Deputies.`,
        txt: [`In ${nom(K.rep_min)} there is a deputy for every ${n0(K.rep_min_v)} residents. In ${nom(K.rep_max)}, there is one for every ${n0(K.rep_max_v)}: ${veces(K.rep_max_v, K.rep_min_v)} times as many. The national average is one for every ` +
          `${n0(habDip)}. ${nMin} jurisdictions have the minimum of five deputies.`]},
      {preg: "What about each senator?",
        tit: `A senator from ${nom(sMax.territorio)} represents ${veces(sMax.hab_por_senador, sMin.hab_por_senador)} times as many residents as one from ${nom(sMin.territorio)}`,
        pie: `Population projected by INDEC for ${R.anio_pob} divided by each jurisdiction's three Senate seats.`,
        txt: [`In the Senate the difference is larger: one senator for every ${n0(sMin.hab_por_senador)} residents in ${nom(sMin.territorio)} and one for every ${n0(sMax.hab_por_senador)} in ${nom(sMax.territorio)}, ` +
          `${veces(sMax.hab_por_senador, sMin.hab_por_senador)} times as many. That is what the Senate is designed to do: give every province the same weight, whatever its population.`]},
      {preg: "How many seats would each province have if they were allocated only by population?",
        tit: `${nom(masPierde.territorio)} would have ${n0(masPierde.prop)} deputies instead of ${masPierde.diputados}`,
        pie: `Seats gained or lost if the ${dipTot} seats in the Chamber of Deputies were allocated only by the ${R.anio_pob} population.`,
        txt: [`If the ${dipTot} seats in the Chamber of Deputies were allocated only by today's population, ${ganan} jurisdictions would have fewer deputies than they do now and ${pierden} would have more. The one that would gain the most is ` +
          `${nom(masPierde.territorio)}: ${n0(masPierde.prop)} seats instead of ${masPierde.diputados}. Changing the allocation takes an act of Congress, and legislators from the provinces that would lose seats would also vote on it.`]},
      {preg: "Did provinces with more weight in Congress receive more in National Treasury Contributions (ATN)?",
        tit: `Weight in Congress and ATN per resident: ${relacion(c.rs)}`,
        pie: `Each dot is a jurisdiction. ATN: ${TR.ult} pesos per resident per year, average for ${TR.desde} through ${TR.ult}. ${trend}`,
        txt: [`${respuestaMas(c.rs)} In the ${c.h} jurisdictions with the most weight, the median amount of ATN was ${n0(c.medMas)} pesos per resident per year, in ${TR.ult} pesos, averaged over ${TR.desde} through ${TR.ult}. In the ${c.h} with the least weight, it was ` +
          `${n0(c.medMenos)} pesos.` + (porTamano ? " Both vary with the size of the province: weight in Congress depends almost entirely on population, and provinces with fewer residents also generally received more ATN per resident. That is " +
          "why this comparison cannot show whether one influences the other." : "") +
          ` The one furthest from the trend is ${nom(c.lejos.territorio)}, with a weight of ${n2(c.lejos.peso_voto)} and ${n0(c.lejos.atn_hab)} pesos of ATN per resident.`]},
    ],
  }),
  rot: {
    "peso-voto": {proporcional: "Proportional: 1", tip: d => `<b>${d.territorio}</b><br>Weight: ${n2(d.peso_voto)}<br>${dip(d.diputados)} and 3 senators`},
    "peso-dip": {proporcional: "Proportional: 1", tip: d => `<b>${d.territorio}</b><br>Weight in the Chamber of Deputies: ${n2(d.p)}<br>${dip(d.diputados)}`},
    "peso-diputado": {tip: d => `<b>${d.territorio}</b><br>${n0(d.hab_por_diputado)} residents per deputy<br>${n0(d.hab_por_senador)} residents per senator`},
    "peso-senador": {tip: d => `<b>${d.territorio}</b><br>${n0(d.hab_por_senador)} residents per senator`},
    "peso-bancas": {tip: d => `<b>${d.territorio}</b><br>Today: ${dip(d.diputados)}<br>By population alone: ${n0(d.prop)}`},
    "peso-atn": {ejeX: "Weight in Congress", ejeY: "ATN per resident", vy: v => `${n0(v)} pesos per resident per year, in ${R.transferencias.ult} pesos`},
  },
}; });
