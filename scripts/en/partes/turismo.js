// La página Turismo en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/turismo.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/turismo.js y lo pide sitio/en/turismo.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus rótulos
// de TXP.turismo.
(() => {
const {per, nom, Mayus} = EN;
// las regiones de la Encuesta de Ocupación Hotelera: CABA y Buenos Aires son sus jurisdicciones (nom), las demás llevan artículo
const REG = {Norte: "the North", Litoral: "the Litoral region", Cuyo: "Cuyo", Patagonia: "Patagonia", "Córdoba": "Córdoba"};
const region = r => REG[r] || nom(r);
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const tu = R.turismo;
  return {
    receptivo: `In the 12 months through ${per(tu.doce_hasta)}, ${n0(tu.doce)} tourists who live outside Argentina arrived, ` +
      `${pct(Math.abs(tu.doce_var))} ${tu.doce_var < 0 ? "fewer" : "more"} than in the previous 12 months. From ${tu.anio_ini} through ` +
      `${tu.anio}, the highest annual number was ${n0(tu.max)}, in ${tu.max_anio}.`,
    // la cifra destacada ya dice los viajeros del último año: el texto empieza por la parte que no residía en el país
    hoteles: `In ${tu.eoh_anio}, ${pct(tu.eoh_nr_pct)} of the travelers who stayed in hotels and other lodging establishments in the ` +
      `surveyed towns did not live in Argentina. ${Mayus(region(tu.eoh_reg))} had the most travelers of any region, with ` +
      `${pct(tu.eoh_reg_pct)} of the total. From ${tu.eoh_ini} through ${tu.eoh_anio}, the highest number of travelers was ` +
      `${n1(tu.eoh_max)} million, in ${tu.eoh_max_anio}.`,
    // la cifra destacada ya dice la más alta cada 1.000 habitantes: el texto empieza por la cantidad
    eti: `By total count, ${nom(tu.eti_top)} was the jurisdiction most visited in ${tu.eti_anio} by tourists from abroad who left the ` +
      `country through Ezeiza or Aeroparque, the two airports of the Buenos Aires metropolitan area, with ${n0(tu.eti_top_v)}. ` +
      `${nom(tu.eti_2)} was second, with ${n0(tu.eti_2_v)}.`,
  };
});
// lo de la parte de esta página (scripts/partes/turismo.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("turismo", () => {
  const tu = R.turismo;
  EN.notas({
    "receptivo-nota": `Trips by nonresident tourists, people who live in another country and spend at least one night in Argentina, through ` +
      `all air, land and river crossings. They are counted by the country where they live, not by nationality: an Argentine who lives abroad ` +
      `is a nonresident. A person who enters twice in a year counts as two trips. Only full years are shown.` +
      (tu.provisorio ? " The latest months are provisional." : ""),
    "hoteles-nota": `Hotel Occupancy Survey (EOH), which covers hotels and other lodging establishments in the main tourist towns, grouped ` +
      `into seven regions. It does not publish data by province. The latest month published is ${per(tu.eoh_ultimo)}, so the latest full ` +
      `year is ${tu.eoh_anio}. INDEC (National Institute of Statistics and Censuses) reported that, because the funding agreement with the ` +
      `Secretariat of Tourism and Environment was not renewed, the survey will be redesigned and its release rescheduled. The Buenos Aires ` +
      `City statistics institute still conducts the survey, but only within the city.`,
    "eti-nota": `International Tourism Survey (ETI). It covers only tourists who leave the country through Ezeiza and Aeroparque airports, so ` +
      `it underestimates provinces that receive tourists through other crossings, such as border provinces. A tourist who visited several ` +
      `provinces counts in each one. The per-resident figure uses the population projection of INDEC (National Institute of Statistics and ` +
      `Censuses) for ${R.anio_pob_ficha.turistas_extranjeros_provincias}, the same year. Since 2026, INDEC has been redesigning this survey ` +
      `and has rescheduled its release because the funding agreement with the Secretariat of Tourism and Environment was not renewed.`,
  });
  EN.textos("turismo", {
    turistas: "Tourists", residentes: "Residents", noResidentes: "Nonresidents",
    millones2: v => n2(v / 1e6) + "M", millones1: v => n1(v / 1e6) + "M", ejeMil: v => n0(v),
  });
});
})();
