// El artículo de los nombres de los bebés, en inglés (docs/roadmap/INGLES.md): los textos de a-nombres-provincias en ART_SERIE (scripts/partes/articulos.js), con su
// misma forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. Los nombres de las personas no se traducen. Las cuentas (quién gana en cada lugar,
// ganaF, ganaM, otrosF, otrosM y empates) vienen hechas del castellano
EN.articulo("a-nombres-provincias", () => { const {nom, lista} = EN;
  const quien = (n, s) => `${n} (${s === "F" ? "girl" : "boy"})`, lugares = (F, k) => lista(F.map(f => `${nom(f.territorio)} (${f[k]})`)), con = r => `${r.mostrar} (${n0(r.cantidad)})`;
  const jur = n => n === 1 ? "jurisdiction" : "jurisdictions", rango = t => `${t.n} ${t.ini === t.fin ? `in ${t.ini}` : `from ${t.ini} through ${t.fin}`}`;
  const sexo = s => s === "F" ? "girls" : "boys";
  // los empates en el primer puesto, que no se suman a ningún nombre (PR #236)
  const txEmpates = E => E.length ? ` ${E.map(e => `In ${nom(e.territorio)}, ${lista(e.nombres)} tied for first among ${sexo(e.s)}, with ${n0(e.cantidad)} registrations each.`).join(" ")} Ties are not counted toward any name's total.` : "";
  const nenas = d => `<b>${d.territorio}</b><br>${n0(d.cantidad)} registrations`;
  return {
  fuentes: "RENAPER (National Registry of Persons), most frequent names by province. The Ministry of Health's statistics office (DEIS), births",
  fichas: ["baby names"],
  csv: ["Download CSV of the names", "Download CSV of the nationwide names by year"],
  oraciones: ({cu, filas, empates, nF, nM, distintos, dF, dM, sumF, sumM, rep, unaSola, todas, nCods, tF, tM, nA, ganaF, ganaM, otrosF, otrosM, siguen}) => ({
    respuesta: `${cu.varon} for boys and ${cu.nena} for girls, nationwide in ${cu.nom_anio}.`,
    bajada: `But it varies from one province to another: ${cu.varon} is the most popular boys' name in ${nM} of the ${filas.length} jurisdictions, and ${cu.nena} is the most popular girls' name in ${nF}. In all, ` +
      `${distintos} different names come first across the ${filas.length}.${txEmpates(empates)}`,
    contexto: "Naming a child is a very personal decision, but names follow fashions: they become popular because of a well-known family, a character, an athlete or the sound of an era, and then they fade. Looking at the names chosen in each " +
      "province shows what the whole country shares and what changes from place to place. And following the same names year by year shows which fashions last and which pass quickly. Since 2015, the Civil and Commercial Code has allowed up to " +
      "three given names and accepted Indigenous and Latin American names, but not outlandish ones, surnames used as given names or the same first name as a living sibling.",
    medimos: ["The National Registry of Persons (RENAPER) publishes the names most often registered for babies in each province every year. Datina uses the 10 most frequent for each sex in each province in the latest year published, and the top 10 " +
      `nationwide in each year since ${cu.nom_ini}. The registry publishes the names without accent marks: they are shown here with the accent they almost always carry. Each name is counted in the province the registry reports. ` +
      "If two names tie for first in a jurisdiction, that first place is not counted toward either name's total."],
    sintesis: [`${cu.varon} and ${cu.nena} were the names most often registered nationwide in ${cu.nom_anio}.`,
      `${cu.varon} came first in ${nM} ${jur(nM)} and ${cu.nena} in ${nF}.`,
      `Across the ${filas.length} jurisdictions, ${distintos} different names come first.`,
      `${unaSola.length} names are in the top 10 of just one jurisdiction.`,
      tM.length === 1 ? `${tM[0].n} was the top boys' name in all ${nA} years since ${cu.nom_ini}, while ${tF.length} different girls' names came first.` :
        `Since ${cu.nom_ini}, the top name has changed ${tM.length - 1} ${tM.length === 2 ? "time" : "times"} for boys and ${tF.length - 1} for girls.`],
    lim: ["These are the given names registered with RENAPER each year: they count how many times each name was chosen, not how many people alive today have it.",
      "In small provinces, a few registrations are enough to change which name comes first: two names can be tied or nearly tied.",
      "Names spelled in two ways are counted separately, as two different names.",
      "Names outside the top 10 in a given year have no data for that year: in the year-by-year chart, the line breaks.",
      "RENAPER registrations and the births in the vital statistics are different records and do not have to match.",
      `The nationwide series starts in ${cu.nom_ini}: earlier fashions do not show up here.`],
    notas: [`Names: RENAPER, the ten names most often registered for each sex in each province and nationwide, ${cu.nom_anio}.`,
      "Births: vital statistics from DEIS, the Ministry of Health's statistics office."],
    secciones: [
      {preg: "What is the most popular name in each province?", tit: `${cu.varon} is the most popular boys' name in ${nM} of the ${filas.length} jurisdictions`,
        pie: `Latest year published: ${cu.nom_anio}. In alphabetical order.`,
        txt: [`In ${cu.nom_anio}, ${cu.varon} was the name most often registered for boys in ${nM} ${jur(nM)} and ${cu.nena} for girls in ${nF}.${txEmpates(empates)} ` +
          (ganaF === ganaM ? `The number of names that come first in at least one jurisdiction is the same for girls and boys: ${ganaF} each.` :
            `For ${ganaF > ganaM ? "girls" : "boys"}, ${Math.max(ganaF, ganaM)} different names come first in at least one jurisdiction, compared with ${Math.min(ganaF, ganaM)} for ${ganaF > ganaM ? "boys" : "girls"}.`) +
          (otrosF.length ? ` Another girls' name comes first in ${lugares(otrosF, "nena")}.` : "") +
          (otrosM.length ? ` Among boys, another name comes first in ${lugares(otrosM, "varon")}.` : "")]},
      {preg: "In how many jurisdictions does each name come first?",
        tit: `Across the ${filas.length} jurisdictions, ${distintos} different names come first`,
        pie: `Number of jurisdictions where each name was the one most often registered in ${cu.nom_anio}.${empates.length ? ` Ties for first place are not counted: ${lista(empates.map(e => `${nom(e.territorio)}, among ${sexo(e.s)}`))}.` : ""}`,
        txt: [`In ${cu.nom_ini}, the first year in the series, the names most often registered nationwide were ${cu.nena0} for girls and ${cu.varon0} for boys.` + (cu.lionel_anio ? ` In ${cu.lionel_anio}, after Argentina, led by Lionel Messi, won the 2022 World Cup, ${n0(cu.lionel_max)} babies ` +
          `were registered with the name Lionel, ${(t => t === "2" ? "twice" : `${t} times`)(veces(cu.lionel_max, cu.lionel_prev))} as many as the year before.` : "")]},
      {preg: "What are the 10 most popular names for girls?",
        tit: `${n0(cu.nena_n)} girls were named ${cu.nena}`,
        pie: `Registrations of each name nationwide, ${cu.nom_anio}.`,
        txt: [`${n0(cu.nena_n)} girls were registered with the name ${cu.nena}. The top 10 names add up to ${n0(sumF)} registrations, and the gap between the first and the tenth, ${dF.at(-1).mostrar}, is ` +
          `${n0(dF[0].cantidad - dF.at(-1).cantidad)}. Next after ${cu.nena} came ${lista(dF.slice(1, 4).map(con))}. ${cu.nena} alone accounts for ${pct(cu.nena_n / sumF * 100)} of the registrations in the top 10.`]},
      {preg: "What about boys?",
        tit: `${n0(cu.varon_n)} boys were named ${cu.varon}`,
        pie: `Registrations of each name nationwide, ${cu.nom_anio}.`,
        txt: [`${n0(cu.varon_n)} boys were registered with the name ${cu.varon}. Next came ${lista(dM.slice(1, 4).map(con))}. The top 10 add up to ${n0(sumM)} registrations, ${sumM > sumF ? "more" : "fewer"} than the top 10 girls' names: ` +
          `${sumM > sumF ? "boys'" : "girls'"} names are more concentrated in a few choices.` + (nac.anio_ult === cu.nom_anio ? ` For a sense of scale, the vital statistics recorded ${n0(nac.n_ult)} births nationwide that year.` : "")]},
      {preg: `How have the most popular names changed since ${cu.nom_ini}?`,
        tit: tM.length === 1 ? `${tM[0].n} was the top boys' name every year, while ${tF.length} different girls' names came first` :
          `The top name changed ${tM.length - 1} ${tM.length === 2 ? "time" : "times"} for boys and ${tF.length - 1} for girls`,
        pie: `Registrations each year nationwide. The three most popular girls' names of ${cu.nom_anio} and the top one of ${cu.nom_ini}. The line breaks in the years when the name was not in the top 10.`,
        txt: [(tM.length === 1 ? `${tM[0].n} was the name most often registered for boys in all ${nA} years of the series, from ${cu.nom_ini} through ${cu.nom_anio}. ` : `For boys, the top name was ${lista(tM.map(rango))}. `) +
          `For girls it changed more: it was ${lista(tF.map(rango))}. A name that reaches the top tends to stay there for several years: fashions in names change slowly.`]},
      {preg: "Which names are popular in the most provinces?",
        tit: `${rep[0].nombre} is in the top 10 in ${rep[0].n} jurisdictions`,
        pie: `Number of jurisdictions where each name is among the 10 most often registered for its sex, ${cu.nom_anio}. The 12 names found in the most jurisdictions.`,
        txt: [(todas.length ? `${lista(todas.map(r => r.nombre))} ${todas.length === 1 ? "is" : "are"} in the top 10 in all ${nCods} jurisdictions. ` : `The name that appears in the most places is ${rep[0].nombre}, in the top 10 in ${rep[0].n} jurisdictions. `) +
          `Next come ${lista(siguen.map(r => `${r.nombre} (${r.n})`))}. At the other extreme, ${unaSola.length} names are in the top 10 of just one jurisdiction, such as ${lista(unaSola.slice(0, 3).map(r => r.nombre))}. In small provinces, a few ` +
          "registrations are enough to make the list, and that is where the most local names appear."]},
    ],
  }),
  rot: {
    "nombres-tabla": {lugar: nom, encabezado: "the most popular name in each province", celda: p => lista(p) + (p.length > 1 ? " (tie)" : "")},
    "nombres-ganan": {nombre: quien, tip: d => `<b>${d.territorio}</b><br>Most popular in ${d.n} ${jur(d.n)}`},
    "nombres-nenas": {tip: nenas},
    "nombres-varones": {tip: nenas},
    "nombres-repetidos": {nombre: quien, tip: d => `<b>${d.territorio}</b><br>In the top 10 in ${d.n} ${jur(d.n)}`},
  },
}; });
