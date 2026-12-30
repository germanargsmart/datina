// El artículo de la fórmula más votada en cada provincia, en inglés (docs/roadmap/INGLES.md): los textos de a-ganador-provincias en ART_SERIE (scripts/partes/articulos.js),
// con su misma forma. Lo controla EN.articulo (articulo.js), en cada estado de los datos. Tono neutro y las palabras de Instituciones políticas (politica.js): fórmula es
// "ticket", segunda vuelta, "runoff", y los partidos y las alianzas quedan con su nombre
EN.articulo("a-ganador-provincias", () => { const {nom, val, lista} = EN, provs = xs => lista(xs.map(nom));
  // un espacio político dentro de una oración, y una fórmula de ese espacio
  const ESP = {"Peronismo": "Peronism", "UCR y aliados": "the UCR (Unión Cívica Radical) and its allies", "Izquierda": "the left", "Fuerzas provinciales": "provincial parties", "Otras fuerzas": "other parties"};
  const esp = k => ESP[k] || val(k), ticket = k => k === "Peronismo" ? "a Peronist ticket" : `a ticket from ${esp(k)}`;
  const ronda = e => `${e.anio}${e.vuelta === 2 ? " runoff" : ""}`, en = e => `${e.vuelta === 2 ? "the " : ""}${ronda(e)}`;
  const etiqueta = e => `${e.anio}${e.vuelta === 2 ? " (runoff)" : ""}, ${e.ganador}`, jur = n => n === 1 ? "jurisdiction" : "jurisdictions", veces_ = n => `${n} ${n === 1 ? "time" : "times"}`;
  return {
  fuentes: "National Electoral Directorate, results of the presidential elections by province",
  fichas: ["presidential elections", "composition of Congress"],
  csv: ["Download CSV of the results"],
  oraciones: ({n, ini, primeras, segundas, menos, maxC, siempre, lasMenos, fieles, cambiantes, sinCambios, casos, primero, mediaC, casi, pMax, pMin, mayoria, mejor, dist, gMax, gMin, pocas, p0, u, pa, pb, bajas, provisorios}) => {
    const respuesta = siempre.length ? `${provs(siempre)} voted for the ticket with the most votes nationwide in all ${n} rounds since ${ini}.`
      : `No province voted for the ticket with the most votes nationwide in every round since ${ini}.`;
    return {
    respuesta,
    bajada: fieles.map(([k, cs]) => `In ${provs(cs)}, ${ticket(k)} always received the most votes.`).join(" ") +
      ` ${provs(lasMenos)} matched the national result the least often: in ${menos} of the ${n} rounds.`,
    contexto: `The ${ini} election was the first after the dictatorship that began in 1976. Including it, there have been ${primeras} presidential elections. In ${lista(segundas.map(e => String(e.anio)))} there was also a runoff between the two tickets ` +
      "with the most votes. In 2003 there was no runoff: the ticket with the most votes in the first round withdrew before it, and the runner-up took office. This article shows, for each province and each round, which ticket received the " +
      "most votes, whether it was also the one with the most votes nationwide, what share of the vote the ticket with the most votes received and how many people voted.",
    medimos: ["The ticket with the most votes is the one that received the most votes cast for candidates in that province or in the country, even if it did not win the election. Votes cast for candidates do not include blank or null votes.",
      "Each ticket is assigned to a political group, using the same classification as the composition of Congress. Turnout is the share of registered voters who voted. The open primaries, held since 2011, are not counted."],
    sintesis: [respuesta, `The ticket with the most votes nationwide received between ${pct(pMin.pct_ganador)} and ${pct(pMax.pct_ganador)} of the votes cast for candidates.`,
      `It came first in as few as ${gMin.prov_ganador} jurisdictions and as many as ${gMax.prov_ganador}.`,
      `Turnout in the most recent first round was ${pct(u.participacion)}.`,
      `${provs(lasMenos)} matched the national result in ${menos} of the ${n} rounds.`],
    lim: ["It shows the ticket with the most votes, not its margin: a province may be shown under a ticket that received just one vote more than the runner-up.",
      "The political groups bring together related parties and alliances, using Datina's own classification. The same political force may have run under a different name in each election.",
      "Every province counts equally in the chart but not in the election: Buenos Aires Province has nearly four of every ten voters in the country.",
      "Through 1989, the president was chosen by an electoral college, with electors voted for in each province. Since 1995, the president has been elected by direct vote, with a runoff if no ticket reaches the share the Constitution requires.",
      ...(provisorios.length ? [`For ${lista(provisorios)}, the results are those of the provisional count, because the final count is not published as open data.`] : [])],
    notas: ["Results: National Electoral Directorate, votes for each ticket by province in each presidential first round and runoff.",
      "Political groups: Datina's own classification, the same as in the composition of Congress.",
      "Turnout: people who voted as a share of registered voters.",
      "The open, simultaneous and mandatory primaries (PASO) do not elect a president: they determine which tickets run, and they are not counted here."],
    secciones: [
      {preg: "Which ticket received the most votes in each province?",
        tit: `In first rounds, the leading political group changed ${veces_(maxC)} in ${provs(cambiantes)}`,
        pie: `Each square is the ticket with the most votes in that province, in the color of its political group. “·2” marks a runoff. On the right, in how many of the ${n} rounds it was also the one with the most votes nationwide.`,
        txt: [`In first rounds, the leading political group changed most often from one election to the next in ${provs(cambiantes)}: ${veces_(maxC)} in ${primeras} elections. In ${sinCambios} ${jur(sinCambios)}, the ticket with the most votes in first rounds always came ` +
          `from the same political group. Across all provinces and all first rounds, the group that came first most often is ${esp(primero[0])}: ${primero[1]} of ${casos} cases. The colors show each ticket's political group, not its candidates: the same ` +
          "group ran different tickets in each election."]},
      {preg: "Which provinces matched the national result most often?",
        tit: siempre.length ? `${provs(siempre)} matched the national result in all ${n} rounds` : `No province matched the national result in all ${n} rounds`,
        pie: `Number of rounds, out of ${n}, in which the ticket with the most votes in each jurisdiction was also the one with the most votes nationwide.`,
        txt: [`Half of the jurisdictions matched the national result in ${n0(mediaC)} rounds or more, out of ${n}. ` + (siempre.length ? `${provs(siempre)} matched the national result in all of them. ` : "") +
          (casi.length ? `${provs(casi)} matched it in all but a single round: ${n - 1} of ${n}. ` : "") + `At the other extreme, ${provs(lasMenos)} matched it in ${menos}. Matching the national result is neither a merit nor a flaw: the provinces with more ` +
          "voters carry more weight in the total, and their result tends to look more like the country's."]},
      {preg: "What share of the vote did the ticket with the most votes receive?",
        tit: `The ticket with the most votes received between ${pct(pMin.pct_ganador)} and ${pct(pMax.pct_ganador)} of the votes cast for candidates`,
        pie: "% of the votes cast for candidates received by the ticket with the most votes nationwide in each round. The line marks one-half.",
        txt: [`The ticket with the most votes nationwide received between ${pct(pMin.pct_ganador)} of the votes cast for candidates, in ${en(pMin)}, and ${pct(pMax.pct_ganador)}, in ${en(pMax)}. In first rounds, it won more than half of the votes in ` +
          `${mayoria} of ${primeras} elections. ${nom(mejor[0])} was the province where the ticket with the most votes nationwide received its highest share in ${mejor[1]} of the ${n} rounds. Since 1995, winning in the first round has required more ` +
          "than 45% of the votes cast for candidates, or 40% with a lead of more than ten percentage points over the runner-up." +
          (dist.length ? ` In ${lista(dist)}, the ticket that won the runoff had not received the most votes in the first round.` : "")]},
      {preg: "In how many provinces did the ticket with the most votes nationwide come first?",
        tit: `The ticket with the most votes nationwide came first in as few as ${gMin.prov_ganador} jurisdictions and as many as ${gMax.prov_ganador}`,
        pie: "Number of jurisdictions, out of 24, where the ticket with the most votes nationwide also came first.",
        txt: [`The ticket with the most votes nationwide also came first in ${gMax.prov_ganador} ${jur(gMax.prov_ganador)} in ${en(gMax)}, and in ${gMin.prov_ganador} in ${en(gMin)}. ` +
          (pocas.length === 1 && pocas[0] === gMin ? "That was the only round in which it came first in fewer than half of the jurisdictions. " : pocas.length ? `In ${lista(pocas.map(en))}, it came first in fewer than half of the jurisdictions. ` : "") +
          "It is possible to come first in few provinces and still have the most votes nationwide because votes are added up across the whole country: one large province carries more weight than several small ones."]},
      {preg: "How many people voted?",
        tit: `Turnout went from ${pct(p0.participacion)} in ${p0.anio} to ${pct(u.participacion)} in ${u.anio}`,
        pie: "% of registered voters who voted in the first round of each presidential election.",
        txt: [`In first rounds, turnout was ${pct(p0.participacion)} in ${p0.anio} and ${pct(u.participacion)} in ${u.anio}. The highest was in ${pa.anio}, ${pct(pa.participacion)}, and the lowest, in ${pb.anio}, ${pct(pb.participacion)}. ` +
          (segundas.length ? `In runoffs, it was ${lista(segundas.map(e => `${pct(e.participacion)} in ${e.anio}`))}. ` : "") + `Turnout fell from the previous election in ${bajas} of the ${primeras - 1} first rounds with an earlier one to compare. ` +
          "Voting is mandatory from ages 18 to 70, and optional for those 16 to 18 and from age 70 on."]},
    ]};
  },
  rot: {
    "ganadores": {lugar: nom, esp: val, ver: "See the table", encabezado: "the ticket with the most votes in each province",
      tip: (lugar, e, gano, g) => `<b>${lugar}, ${ronda(e)}</b><br>${gano} (${g})<br>${gano === e.ganador ? "Same as nationwide" : `Nationwide: ${e.ganador}`}`},
    "gan-coinc": {tip: (d, n) => `<b>${d.territorio}</b><br>Matched the national result in ${d.k} of ${n} rounds`},
    "gan-pct": {vuelta: etiqueta, mitad: "One-half", tip: d => `<b>${d.territorio}</b><br>${pct(d.pct_ganador)} of the votes cast for candidates`},
    "gan-provs": {vuelta: etiqueta, tip: d => `<b>${d.territorio}</b><br>Came first in ${d.prov_ganador} ${jur(d.prov_ganador)}`},
    "gan-part": {participacion: "Turnout"},
  },
}; });
