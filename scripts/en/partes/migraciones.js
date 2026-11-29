// La página Migraciones en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/migraciones.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/migraciones.js y lo pide sitio/en/migraciones.html después de nucleo.js, antes de datina.js. Los textos fijos
// de las fichas van en scripts/en/textos.json, los nombres de los países en "valores" y los de las nacionalidades en "nacionalidades". Solo
// textos: los gráficos son los del castellano, que leen sus rótulos y sus cuadros de TXP.migraciones.
(() => {
const {per, nom, lista, val, nac, art, frente, Mayus} = EN;
// un país en una oración ("the United States"), y al comienzo de una oración
const pais = p => art(val(p));
const Pais = p => Mayus(pais(p));
// los departamentos más altos (depsTop en datina.js): "Comuna 1 (24.6%), Comuna 3 (20.3%) and Comuna 8 (20.2%), all three in Buenos Aires City"
const depsTop = top => top.every(d => d[1] === top[0][1])
  ? `${lista(top.map(d => `${d[0]} (${pct(d[2])})`))}, ${top.length === 3 ? "all three" : "all"} in ${nom(top[0][1])}`
  : lista(top.map(d => `${d[0]} (${nom(d[1])}, ${pct(d[2])})`));
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const MG = R.migraciones, MGC = MG.censo, MGD = MG.dnm, MGO = MG.onu, MGH = MG.historia, MGP = MG.departamentos, MGR = MG.refugio;
  return {
    refugio: v => {
      if (v === "nacionalidad") return `In ${MGR.anio}, the most applications for refugee status came from people of ${nac(MGR.top[0][0])} ` +
        `(${n0(MGR.top[0][1])}), ${nac(MGR.top[1][0])} (${n0(MGR.top[1][1])}) and ${nac(MGR.top[2][0])} (${n0(MGR.top[2][1])}) nationality, according ` +
        `to CONARE, Argentina's National Commission for Refugees.`;
      if (v === "acnur") {
        const A = MGR.acnur, F = MGR.afuera;
        return `According to UNHCR, the UN refugee agency, which compiles the figures each government reports, ${n0(A.refugiados)} refugees and ` +
          `${n0(A.solicitantes)} asylum seekers were living in Argentina in ${A.anio}, the latest year with data. UNHCR separately counts ${n0(A.otras)} ` +
          `${A.otras_todas && A.otras_origen === "Venezuela" ? "Venezuelans" : "people"} who are not listed as refugees or asylum seekers but are likely in ` +
          `need of international protection. Meanwhile, ${n0(F.refugiados)} people from Argentina were refugees and ${n0(F.solicitantes)} were seeking ` +
          `asylum in other countries. The most common destinations were ${lista(F.destinos.map(pais))}.`;
      }
      const c = (MGR.solicitudes / MGR.sol_ant - 1) * 100;
      return `In ${MGR.anio}, applications for refugee status filed with CONARE, Argentina's National Commission for Refugees, ` +
        `${Math.round(Math.abs(c) * 10) === 0 ? "were unchanged" : EN.cambio(c)} from ${n0(MGR.sol_ant)} in ${MGR.anio - 1}. The year with the most applications since ` +
        `${MGR.ini} was ${MGR.max_anio}, with ${n0(MGR.max)}. In ${MGR.anio}, CONARE recognized ${n0(MGR.reconocidas)} people as refugees, compared with ` +
        `${n0(MGR.rec_ant)} in ${MGR.anio - 1}.`;
    },
    "nacidos-otro-pais": v => {
      if (v === "mapa") return `By department (the units each province is divided into), among those with ${n0(MGP.min_pob)} or more residents, the share of the population born in another ` +
        `country is highest in ${depsTop(MGP.top)}. In ${MGP.menos_1} of the country's ${MGP.n} departments, less than 1% of the population was born in another country.`;
      if (v === "pais") return `The most common countries of birth among people born abroad who were living in Argentina in 2022 were ` +
        `${lista(MGC.paises.slice(0, 3).map(p => `${pais(p[0])} (${pct(p[2])})`))}, according to the census. People born in neighboring countries ` +
        `made up ${pct(MGC.limitrofes_pct)} of those who reported their country of birth, and people born in Europe, ${pct(MGC.europa_pct)}. The country ` +
        `of birth was not reported for ${pct(MGC.no_declarado_pct)}.`;
      return `In the 2022 census, ${n0(MGC.personas)} people living in Argentina had been born in another country. The share of the population ` +
        `born in another country was highest in ${nom(MGC.top[0])}, at ${pct(MGC.top[1])}${frente(MGC.top[1], MGC.pct)}, and lowest in ${lista(MGC.bajos[0].map(nom))}, ` +
        `at ${pct(MGC.bajos[1])}. ${Pais(MGC.paises[0][0])}, the most common country of birth overall, was also the top one in ${MGC.primer_pais_n} of ` +
        `the 24 jurisdictions` + (MGC.primer_pais_mas[0][1] > MGC.primer_pais_n
          ? `, and ${pais(MGC.primer_pais_mas[0][0])} was the top one in ${MGC.primer_pais_mas[0][1]}, more than any other country.` : ".");
    },
    "migracion-interna": v => v === "mapa" ? `By department (the units each province is divided into), among those with ${n0(MGP.min_pob)} or more residents, the share of the population born ` +
      `in another province is highest in ${depsTop(MGP.otra_top)}.` +
      (MGP.otra_mitad ? ` In ${MGP.otra_mitad} of the country's ${MGP.n} departments, more than half the population was born in another province.` : "")
      : `In the 2022 census, ${n0(MGC.otra_personas)} people living in Argentina had been born in another province. The share of each province's ` +
      `population born in another province was highest in ${nom(MGC.otra_top[0])}` + (MGC.otra_top[1] > 50
        ? `, where more than half the residents had been born in another province (${pct(MGC.otra_top[1])})` : `, at ${pct(MGC.otra_top[1])}`) +
      `, and lowest in ${lista(MGC.otra_bajos[0].map(nom))}, at ${pct(MGC.otra_bajos[1])}. Nationwide, ${pct(MGC.pct)} had been born in another country.`,
    "migracion-historia": () => {
      const lim = T.migracion_censos.map(r => r.limitrofes_pct).filter(v => v != null);
      return `In Argentina's first national census, in ${MGH.ini}, ${pct(MGH.ini_pct)} of the population had been born in another country. After the ` +
        `${MGH.max_anio} census, that share declined: in the 2022 census it was ${pct(MGC.pct)}. People born in neighboring countries accounted for ` +
        `between ${pct(d3.min(lim))} and ${pct(d3.max(lim))} of the population in every census with that figure. Through the 1980 census, most people born abroad came from ` +
        `Europe, and since the 1991 census, from neighboring countries: in 2022, ${pct(MGC.limitrofes_pct)} of those who reported their country of birth.`;
    },
    radicaciones: v => {
      if (v === "nacionalidad") return `In ${MGD.anio}, the largest shares of residence permits went to people of ` +
        `${lista(MGD.top.map(t => `${nac(t[0])} (${pct(t[2])})`))} nationality. The National Migration Directorate does not publish residence permits by province.`;
      return `In ${MGD.anio}, the National Migration Directorate granted ${n0(MGD.permanentes)} permanent and ${n0(MGD.temporarias)} temporary residence ` +
        `permits, ${pct(Math.abs(MGD.var))} ${MGD.var < 0 ? "fewer" : "more"} than the year before. Since ${MGD.desde}, the year with the most was ` +
        `${MGD.max_anio}, with ${n0(MGD.max)}, and the year with the fewest was ${MGD.min_anio}` +
        `${MGD.min_anio === 2020 ? ", the year of the pandemic," : ""} with ${n0(MGD.min)}.`;
    },
    "argentinos-exterior": v => {
      if (v === "pais") return `In mid-${MGO.anio}, the most common destinations of people born in Argentina who were living in another country were ` +
        `${lista(MGO.top.slice(0, 3).map(t => `${pais(t[0])} (${pct(t[2])})`))}, according to UN estimates.`;
      return `According to UN estimates, ${n0(MGO.personas_ini)} people born in Argentina were living in another country in ${MGO.desde}, and ` +
        `${n0(MGO.personas_ant)} in ${MGO.anio_ant}. By mid-${MGO.anio}, the number was ${n1(MGO.personas / MGO.personas_ini)} times that of ${MGO.desde}.`;
    },
  };
});
// la interpretación del RENAPER, que está en TX del núcleo
EN.anotar("TX", () => {
  const MG = R.migraciones, nv = R.nuevos;
  return {
    extranjeros: `RENAPER, the National Registry of Persons, lists ${n0(MG.renaper.personas)} people born in another country who hold an Argentine ` +
      `national ID card (DNI), ${pct(MG.renaper.mas)} more than the 2022 census counted. The two count differently: RENAPER uses the address on each ` +
      `ID card, which may be out of date, and the census counts the people who live in each home. ${nom(nv.xt_top)} has the highest share, ` +
      `${n1(nv.xt_top_v)} per 100 residents. The most common countries of birth are ${lista(nv.xt_origen.map(pais))}.`,
  };
});
// lo de la parte de esta página (scripts/partes/migraciones.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("migraciones", () => {
  const MG = R.migraciones, MGC = MG.censo, MGD = MG.dnm, MGO = MG.onu, MGP = MG.departamentos, MGR = MG.refugio;
  EN.notas({
    "refugio-nota": `Applications for recognition of refugee status filed each year with CONARE, which decides who is recognized as a refugee, and the ` +
      `people it recognized, according to its ${MGR.anio} statistics. CONARE publishes them only as PDFs: the site copies its tables. The figures from UNHCR, ` +
      `the UN refugee agency, are the refugees and asylum seekers living in the country on one date each year, as reported by each government: they are not added to the ` +
      `applications, which are filed each year. UNHCR separately counts other people in need of international protection, who are not listed as ` +
      `refugees or asylum seekers.`,
    "nacidos-otro-pais-nota": `People living in private households who were born in another country, according to INDEC's 2022 census, as a share of ` +
      `the entire population in private households in each province. It was Argentina's first de jure census: it counts each person at their usual place of ` +
      `residence. The country of birth is the one each person reported, and ${pct(MGC.no_declarado_pct)} did not report it (in some provinces, a much ` +
      `larger share: the text says so when it exceeds one fifth). With a province selected, the by-country view shows that province's countries. The map uses ` +
      `each province's tables, with one figure per department (called partidos in Buenos Aires Province and comunas in Buenos Aires City): hovering ` +
      `over one also shows the most common origin among those who reported their country, where at least 100 people reported it. RENAPER, the National ` +
      `Registry of Persons, identifies more people born in another country because it counts ID cards by their registered address: see the RENAPER ` +
      `chart below.`,
    "migracion-interna-nota": `People living in private households by where they were born: in the same province, in another province or in another ` +
      `country, according to INDEC's 2022 census. It counts where each person was born and where they live, not when they moved or how many times. ` +
      `The map uses each province's tables, with one figure per department, and splits departments into five groups with the same number of departments each.`,
    "migracion-historia-nota": `People born in another country as a share of the total population in each national census. Through 2001, according to ` +
      `INDEC (Aquí se cuenta, No. 12, 2004), and for 2010 and 2022, according to the 2022 census report on migration. The figures for people born in ` +
      `neighboring countries (Bolivia, Brazil, Chile, Paraguay and Uruguay) through 2001 come from that INDEC publication, and the 2022 figure is ` +
      `calculated by the site from the 2022 census table of countries of birth, for the population in private households. There is no published 2010 ` +
      `figure with the same definition. Through 2001, censuses counted each person where they spent census night, and the 2022 census counted them ` +
      `where they usually live.`,
    "radicaciones-nota": `Residence applications approved by the National Migration Directorate, by year and nationality. It counts applications, not ` +
      `people: someone may receive temporary residence one year and permanent residence another. Permanent residence is for people who want to settle ` +
      `in the country, and temporary residence is for those who come for a time, for example to work or study. People from countries in Mercosur, the South American ` +
      `trade bloc, and its associated states have their own nationality-based process. There is no data by province.`,
    "argentinos-exterior-nota": `Estimate by the United Nations Population Division (International Migrant Stock), as of mid-year, based on the ` +
      `censuses and registries of each destination country: it is not a count. In most countries it counts people born in Argentina, and in some, ` +
      `people of Argentine nationality. It is not comparable with Argentina's census figures. The list of destinations does not include the Malvinas Islands.`,
    "extranjeros-nota": `People born in another country identified by RENAPER, by the province of the address they registered on their national ID ` +
      `card (DNI): it is a registry of declared addresses, not a count of who lives in each province, and some addresses may be out of date. It does ` +
      `not include people living in the country without an Argentine ID card. The population is INDEC's projection for ` +
      `${R.anio_pob_ficha.extranjeros_provincias}, the year of the data extract.`,
  });
  const milEje = v => v >= 1e3 ? n0(v / 1e3) + "K" : n0(v);
  EN.textos("migraciones", {
    rango: (lo, hi, k, k10) => `In ${nom(NOMBRES[prov])}, the share of the population born in another ` +
      `${{pct_otro_pais: "country", pct_otra_provincia: "province"}[k]} ranges from ${pct(lo[k])} in ${lo.departamento} to ${pct(hi[k])} in ` +
      `${hi.departamento}` + (k10 ? `, among departments with ${n0(MGP.min_pob)} or more residents.` : "."),
    pais: val,
    nac,
    nacCorto: n => n.replace(/ \(\d+ nationalities\)/, ""),
    milEje,
    refTip: d => `<b>${d.territorio}</b><br>${n0(d.solicitudes)} applications in ${MGR.anio}<br>${pct(d.pct)} of the total`,
    refugiadas: "Refugees", refugiadasCorto: "Refugees", solicitantes: "Asylum seekers", solicitantesCorto: "Asylum seekers",
    solicitudes: "Applications", uSolicitudes: "applications",
    noDeclaro: fp => ` The country of birth was not reported for ${pct(fp.pct_pais_no_declarado)}.`,
    mapaOtroPais: "Born in another country",
    mapaExtra: r => (r && r.primer_pais ? `<br>Most common origin: ${val(r.primer_pais)}<br>${pct(r.pct_primer_pais)} of those who reported their country` : "") +
      (r && r.pct_no_declarado > 20 ? `<br>Country not reported: ${pct(r.pct_no_declarado)}` : ""),
    // con una provincia elegida, el gráfico muestra sus países: el texto lo dice primero, y después el país
    paisesProv: (fp, filas, nd) => `In ${nom(fp.territorio)}, the most common countries of birth among people born abroad were ` +
      `${lista(filas.slice(0, 3).map(r => `${art(r.pais)} (${pct(r.pct)})`))}, according to the 2022 census.${nd} Nationwide, the most common were ` +
      `${lista(MGC.paises.slice(0, 3).map(p => `${pais(p[0])} (${pct(p[2])})`))}, and ${pct(MGC.no_declarado_pct)} did not report their country of birth. ` +
      `Across the country, people born in neighboring countries made up ${pct(MGC.limitrofes_pct)} of those who reported it, and people born in Europe, ` +
      `${pct(MGC.europa_pct)}.`,
    paisesTip: (d, fp) => `<b>${d.territorio}</b><br>${n0(d.personas)} people<br>${pct(d.pct)} of those born abroad${fp ? " living in " + nom(fp.territorio) : ""}`,
    otroPaisProv: (fp, nd) => ` In ${nom(fp.territorio)}, ${pct(fp.pct_otro_pais)} of the population had been born in another country` +
      `${frente(fp.pct_otro_pais, MGC.pct)}: ${n0(fp.en_otro_pais)} people. The most common country of birth was ${pais(fp.primer_pais)}.${nd}`,
    paisRef: v => `Argentina ${n1(v)}`,
    provTip: d => `<b>${d.territorio}</b><br>${pct(d.pct_otro_pais)} of the population<br>${n0(d.en_otro_pais)} people<br>Most common country: ${val(d.primer_pais)}`,
    mapaOtraProv: "Born in another province",
    enLaProvincia: "Same province", enOtraProvincia: "Another province", enOtroPais: "Another country",
    internaProv: fp => ` In ${nom(fp.territorio)}, ${pct(fp.pct_otra_provincia)} had been born in another province and ${pct(fp.pct_otro_pais)} in another country.`,
    todoElPais: "Argentina",
    otroPais: "Born in another country", otroPaisCorto: "Other country", limitrofes: "Born in neighboring countries", limitrofesCorto: "Neighboring",
    permanentes: "Permanent", temporarias: "Temporary",
    radTip: d => `<b>${d.territorio}</b><br>${n0(d.total)} residence permits in ${MGD.anio}<br>${n0(d.permanentes)} permanent and ` +
      `${n0(d.temporarias)} temporary<br>${pct(d.pct)} of the total`,
    radEje: v => v === 0 ? "0" : n0(v / 1e3) + "K",
    uResidencias: "residence permits granted",
    argTip: d => `<b>${d.territorio}</b><br>${n0(d.personas)} people in ${MGO.anio}<br>${pct(d.pct)} of the total<br>In ${MGO.desde}: ${n0(d.inicio)}`,
    argEje: v => v === 0 ? "0" : n1(v / 1e6) + "M",
    nacidosArg: "Born in Argentina", nacidosArgCorto: "People",
  });
});
})();
