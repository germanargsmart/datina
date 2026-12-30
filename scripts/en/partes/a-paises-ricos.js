// El artículo de la Argentina frente a los países ricos (Maddison), en inglés (docs/roadmap/INGLES.md): los textos de a-paises-ricos en ART_SERIE
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. PBI por habitante es "GDP per capita"
EN.articulo("a-paises-ricos", () => { const {val, art, lista, ordinalP} = EN, {pctAbs} = EN.serie;
  const p0 = v => n0(v) + "%", raya = s => String(s).replace("-", "–"), lugar = s => s === "Europa occidental" ? "Western Europe" : art(val(s)), signo = v => v < 0 ? "fell" : "grew";
  const ritmo = v => `${signo(v)} ${pctAbs(v)} a year`;
  const frente = (a, b) => Math.abs(a - b) < .1 ? (n1(a) === n1(b) ? "at the same pace as" : "at nearly the same pace as") : a > b ? "faster than" : "slower than";
  const ambos = (x, y) => n1(x) === n1(y) ? `${pct(x)} a year each` : `${pct(x)} and ${pct(y)} a year`;
  return {
  fuentes: "Maddison Project Database 2023, by Jutta Bolt and Jan Luiten van Zanden (University of Groningen), and the original studies it compiles for each country",
  fichas: [],
  csv: ["Download CSV of Argentina compared with other countries", "Download CSV by country", "Download CSV of the declines", "Download CSV of the sources for each country"],
  oraciones: ({M, P, F, U, E, C, AL, K, grandesC, ch, uy}) => {
    const A = P["1911-1913"], Z = P[F], f = raya(F), G = M.guerra, ult = E[`2010-${U}`], e1 = E["1870-1913"], e2 = E["1913-1950"], e3 = E["1950-1973"], e4 = E["1973-1990"], e5 = E["1990-2010"], ab = M.pasaron.abajo;
    const eu = frente(e1.argentina, e1.europa_occidental), us = frente(e1.argentina, e1.estados_unidos);
    return {
    respuesta: `From ${p0(A.eu)} of Western Europe's GDP per capita in 1911–1913 to ${p0(Z.eu)} in ${f}.`,
    bajada: `Compared with that of the United States, it went from ${p0(A.usa)} to ${p0(Z.usa)}. In ${U}, Argentina's GDP per capita was $${n0(M.pbi_ultimo)} in 2011 international dollars, ${pctAbs(M.cambio_max)} ` +
      `${M.cambio_max < 0 ? "less" : "more"} than in ${M.anio_max}, the highest year in the series.`,
    contexto: "No official statistic compares Argentina's GDP per capita with that of other countries over two centuries. One of the most widely used sources is the Maddison Project Database, an academic database at the " +
      "University of Groningen that compiles historical estimates for each country: for recent years it uses national accounts, and for earlier ones, reconstructions by economic historians. Datina uses it only for this " +
      "comparison. The yearly figures on Argentina's economy are those of INDEC, the national statistics institute, in the charts on each topic.",
    medimos: ["GDP per capita is everything a country produces in a year divided by its population. Here it is in 2011 international dollars: countries are compared by how much that output can buy in each one, not at the exchange rate.",
      "When the text says that Argentina had 50% of another country's figure, it means that its GDP per capita was half of that country's."],
    sintesis: [`In 1911–1913, Argentina's GDP per capita was ${p0(A.eu)} of Western Europe's. In ${f}, it was ${p0(Z.eu)}.`,
      `From 1973 to 1990, its GDP per capita ${ritmo(e4.argentina)}, while Western Europe's ${ritmo(e4.europa_occidental)}.`,
      `Its GDP per capita fell in ${C.arg} of the years from 1951 through ${U}. Half of the ${C.paises} countries with data had ${n0(C.mediana)} years of decline or fewer.`,
      `In ${U}, it ranked ${ordinalP(AL.puesto)} in Latin America and the Caribbean.`],
    lim: ["The Maddison Project Database is academic, not an official statistic. For Argentina it does not replace INDEC's national accounts: it is useful for comparing the country with others over the long run.",
      "The figures before 1913 are historical estimates with a wide margin of error. Argentina's series swings from one year to the next, and its source changes in 1900.",
      "The database's source sheets do not say where the Argentine figures for 1950 to 2008 come from. Since 2008 it has used The Conference Board's Total Economy Database or the United Nations national accounts, without saying which one for Argentina.",
      "Comparing countries at purchasing power parity over two centuries gives an approximate measure of living standards, not of well-being.",
      "Rankings depend on how many countries have data for each year. That is why the text ranks the same countries in every period.",
      "Rafael Guthmann, in CEPAL Review No. 145 (2025), argues that the series in Maddison (2010) and in the 2020 version of this database appear to exaggerate growth after 1950 relative to growth before it.",
      "This article shows when the gap with other countries changed, not why it changed."],
    notas: ["GDP per capita and population: Maddison Project Database 2023 (Bolt and van Zanden, 2024, Journal of Economic Surveys), in 2011 international dollars, under a CC BY 4.0 license. The database asks users to cite the original studies for each " +
      "country shown in a chart: they are in the CSV of the sources.",
      "Western Europe: Austria, Belgium, Denmark, Finland, France, Germany, Italy, the Netherlands, Norway, Sweden, Switzerland and the United Kingdom, weighted by population, in the years with data for all 12. Seven countries in the region: Brazil, " +
      "Chile, Colombia, Mexico, Peru, Uruguay and Venezuela, since 1900.",
      "Rankings and comparisons by period: averages for each period. They leave out the Soviet Union, Yugoslavia and Czechoslovakia, which the database keeps alongside the countries that emerged from them. The years when countries in the region moved " +
      "ahead of Argentina use three-year averages, so that one bad year does not count as a change of places.",
      "Argentina's share of the GDP of Latin America and the Caribbean: based on the database's regional averages, which before 1950 cover fewer countries."],
    secciones: [
      {preg: "How close was it to the rich countries?",
        tit: `From ${p0(A.eu)} of Western Europe's GDP per capita in 1911–1913 to ${p0(Z.eu)} in ${f}`,
        pie: "Argentina's GDP per capita as a % of that of each country or group, in 2011 dollars. A value of 100 means the same level. The chart shows every year. The title and the text use averages for each period.",
        txt: [`From 1911 through 1913, before World War I, Argentina's GDP per capita was ${p0(A.eu)} of the average for 12 Western European countries and ${p0(A.usa)} of that of the United States. It ranked ${ordinalP(A.puesto)} among the ` +
          `${M.paises_panel} countries that have data for every period in this comparison. In ${f}, it was ${p0(Z.eu)} and ${p0(Z.usa)}, and it ranked ${ordinalP(Z.puesto)}.`,
        `The ${G.pico_anio} peak, when Argentina's figure reached ${p0(G.pico)}, came from two changes: from 1939 to ${G.eu_anio}, Western Europe's GDP per capita ${signo(G.eu_caida)} ${pctAbs(G.eu_caida)}, amid World War II, and from 1939 to ${G.arg_anio}, Argentina's ` +
          `${signo(G.arg_suba)} ${pctAbs(G.arg_suba)}. In 1948–1952 it was still ${p0(P["1948-1952"].eu)} of Western Europe's. In 1973–1977 it was ${p0(P["1973-1977"].eu)}, and in 1998–2002, ${p0(P["1998-2002"].eu)}.`]},
      {preg: "In which periods did it fall behind?",
        tit: `From 1973 to 1990, its GDP per capita ${ritmo(e4.argentina)}`,
        pie: "GDP per capita in 2011 dollars, on a logarithmic scale: equal slopes mean equal growth rates.",
        txt: [`From 1870 to 1913, Argentina's GDP per capita ${ritmo(e1.argentina)}, ${eu} that of Western Europe (${pct(e1.europa_occidental)}) and ${eu === us ? "" : us + " "}that of the United States (${pct(e1.estados_unidos)}). From 1913 to 1950 it ` +
          `${ritmo(e2.argentina)}, ${frente(e2.argentina, e2.europa_occidental)} Western Europe's (${pct(e2.europa_occidental)}). From 1950 to 1973 it ${ritmo(e3.argentina)}, and Western Europe's, ${pct(e3.europa_occidental)}. From 1973 to 1990 it ` +
          `${ritmo(e4.argentina)}, while those of Western Europe and the United States grew ${ambos(e4.europa_occidental, e4.estados_unidos)}.`,
        `From 1990 to 2010 it ${ritmo(e5.argentina)}, ${frente(e5.argentina, e5.europa_occidental)} Western Europe's, and from 2010 to ${U} it ${ritmo(ult.argentina)}. The GDP per capita Argentina had in ${U} had been reached by ` +
          `${lista(M.llegaron.map(([n, a]) => `${lugar(n)} in ${a}`))}.`]},
      {preg: "How often did GDP per capita fall?",
        tit: `It fell in ${C.arg} of the years from 1951 through ${U}, ranking ${ordinalP(C.puesto)} of ${C.paises} countries by number of declines`,
        pie: `Years in which GDP per capita fell from the year before, 1951 through ${U}. Selected countries from the region and beyond.`,
        txt: [`Argentina's GDP per capita fell from the year before in ${C.arg} of the years from 1951 through ${U}. Among the ${C.paises} countries with data for all those years, half had ${n0(C.mediana)} years of decline or fewer, and Argentina ranked ` +
          `${ordinalP(C.puesto)}${C.empatados > 1 ? `, tied with ${C.empatados - 1} ${C.empatados > 2 ? "others" : "other"}` : ""}. Argentina's GDP per capita was below its previous peak in ${C.debajo} of the years in that period, compared with a median of ${n0(C.mediana_debajo)} among those countries.`,
        `Since ${grandesC[0][0]}, GDP per capita has fallen 15% or more ${grandesC.length === 1 ? "once" : `${grandesC.length} times`}, measured from the highest year to the lowest. ` +
          grandesC.map(c => `From ${c[0]} to ${c[1]} it fell ${pct(-c[2])}${c[3] ? ` and returned to its earlier level in ${c[3]}` : `, and in ${U} it was still below its earlier level`}.`).join(" ")]},
      {preg: "Which countries have overtaken it since 1950?",
        tit: `${M.pasaron.n} countries had a lower GDP per capita than Argentina in 1950–1952 and a higher one in ${f}`,
        pie: `Each country's GDP per capita as a % of Argentina's: the hollow dot is 1950–1952 and the solid one, ${f}. The line is Argentina (100).`,
        txt: [`Of the ${M.pasaron.paises} countries with data for 1950–1952 and ${f}, ${M.pasaron.n} had a lower GDP per capita than Argentina at the start and a higher one at the end. South Korea's was ${p0(K["Corea del Sur"][0])} of Argentina's and reached ` +
          `${p0(K["Corea del Sur"][1])}. Spain's went from ${p0(K["España"][0])} to ${p0(K["España"][1])}, and Italy's, from ${p0(K["Italia"][0])} to ${p0(K["Italia"][1])}.` +
          (ab.length ? ` In the opposite direction, ${lista(ab.map(lugar))} had a higher GDP per capita than Argentina in 1950–1952 and a lower one in ${f}.` : "")]},
      {preg: "How does it compare with its neighbors?",
        tit: `From ${p0(AL.frente_al7_inicio)} of the GDP per capita of seven large countries in the region in 1911–1913 to ${p0(AL.frente_al7_final)} in ${f}`,
        pie: "Argentina's GDP per capita as a % of that of each country or group, in 2011 dollars. Seven countries: Brazil, Chile, Colombia, Mexico, Peru, Uruguay and Venezuela, weighted by population.",
        txt: [`In 1911–1913, Argentina's GDP per capita was ${p0(AL.frente_al7_inicio)} of that of seven large countries in the region taken together: Brazil, Chile, Colombia, Mexico, Peru, Uruguay and Venezuela. In ${f}, it was ` +
          `${p0(AL.frente_al7_final)}.` + (ch ? ` Chile has had a higher GDP per capita than Argentina since ${ch[1]}${uy ? `, and Uruguay, since ${uy[1]}` : ""}.` : ""),
        `In 1940, Argentina produced ${pct(AL.peso_1940)} of the GDP of Latin America and the Caribbean. In ${U}, it produced ${pct(AL.peso_ultimo)}.`]},
      {preg: "Where does it rank in Latin America?",
        tit: `In ${U}, it ranked ${ordinalP(AL.puesto)} of ${AL.paises} countries in Latin America and the Caribbean`,
        pie: `GDP per capita in 2011 dollars, ${U}. Latin America and the Caribbean, as grouped by the database.`,
        txt: [`In ${U}, Argentina ranked ${ordinalP(AL.puesto)} of ${AL.paises} countries in Latin America and the Caribbean. The ones with a higher GDP per capita, with the year each one moved ahead in parentheses, are ` +
          `${lista(AL.pasaron.map(p => lugar(p[0]) + (p[1] ? ` (${p[1]})` : "")))}.`]},
    ]};
  },
  rot: {
    "mpd-ricos": {europa: "Western Europe", eeuu: "United States"},
    "mpd-niveles": {europa: "Western Europe", eeuu: "United States"},
    "mpd-caidas": {pais: val, tip: d => `<b>${d.territorio}</b><br>GDP per capita fell in ${d.v} of the years from 1951 through ${R.maddison.ultimo}`},
    "mpd-pasaron": {pais: val, antes: "1950–1952", despues: () => raya(R.maddison.periodo_final)},
    "mpd-vecinos": {siete: "Seven countries"},
    "mpd-region": {pais: val, tip: d => `<b>${d.territorio}</b><br>$${n0(d.v)} per capita in ${R.maddison.ultimo}, in 2011 international dollars`},
  },
}; });
