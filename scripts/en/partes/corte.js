// La Corte Suprema en inglés (docs/roadmap/INGLES.md): los textos de scripts/partes/corte.js, uno solo para las dos páginas que lo usan, el
// Dato por dato (la pieza lab-corte) y La Corte Suprema (la nota con sus tres gráficos). Ninguna cifra va escrita a mano. Los nombres de jueces,
// presidentes y partidos quedan como son, con una explicación corta la primera vez (los partidos, las fuentes y los gobiernos de facto).
(() => {
const {lista} = EN;
const GRUPO = {liberales: "Liberals (Mitre)", pan: "PAN", ucr: "UCR", facto: "De facto governments", concordancia: "Concordancia", peronismo: "Peronism",
  pro: "PRO", lla: "La Libertad Avanza"};
const NUM = {5: "five", 7: "seven", 9: "nine"};
const jueces = n => `${n} ${n === 1 ? "justice" : "justices"}`;
EN.anotar("TXP:corte", () => {
  const de = {liberales: "the Liberals of President Bartolomé Mitre", pan: "the National Autonomist Party (PAN)", ucr: "the Radical Civic Union (UCR)", facto: "de facto governments",
    concordancia: "the Concordancia coalition", peronismo: "Peronism", pro: "PRO (Mauricio Macri's party)", lla: "La Libertad Avanza (Javier Milei's party)"};
  EN.textos("corte", {
    grupo: g => GRUPO[g.k],
    corto: {liberales: "Liberals", facto: "De facto"},
    de,
    tiempo: j => j.en_funciones ? `since ${j.anio_desde}` : j.anio_hasta === j.anio_desde ? `in ${j.anio_desde}` : `from ${j.anio_desde} to ${j.anio_hasta}`,
    anios: v => `${n1(v)} years`,
    designacion: p => `Appointed by ${p}`,
    confirmado: t => EN.val(t),
    segunda: "Second appointment",
    motivo: {"renuncia": "Resigned", "fallecimiento": "Died in office", "jubilación": "Retired", "juicio político": "Impeached and removed",
      "cesanteado por un gobierno de facto": "Dismissed by a de facto government", "límite de edad": "Reached the age limit", "otro": "",
      "en funciones": "Still in office"},
    resaltar: lab => `Highlight ${lab}`,
    vacantes: "Vacant seats", fijaLey: "Seats set by law", aniosFacto: "Years of de facto government",
    graficoTiempo: n => `Timeline of the ${n} appointments of Supreme Court justices since ${R.corte.desde}, one per row, with each justice's name and the ` +
      `color of the government that appointed them`,
    graficoComposicion: () => `Sitting Supreme Court justices at the end of each year since ${R.corte.desde}, by the group of the government that appointed each one, ` +
      `with the vacant seats up to the number set by law`,
    graficoPresidentes: () => `Supreme Court justices appointed by each president since ${R.corte.desde}, one square per justice`,
    hoy: "Today",
    lectura: d => `${jueces(d.jueces)}${d.ley != null ? `, ${d.ley} seats set by law` : ""}`,
    nVacantes: n => `${n} vacant ${n === 1 ? "seat" : "seats"}`,
    presidente: p => `<b>${p.presidente}</b>, took office in ${p.inicio.slice(0, 4)}<br>${jueces(p.designados)}: ${lista(p.jueces.map(j => j.nombre))}`,
    // la nota de la página
    meta: "Point by point. Updated with every change on the Court",
    titulo: "Which government appointed each Supreme Court justice?",
    hoyTiene: (n, ley) => `Argentina's Supreme Court now has ${n} justices, of the ${ley} set by law.`,
    llegaron: (js, desde, p) => `${lista(js)} joined in ${desde}, appointed by ${p}.`,
    intro: CO => `Since its first justices were sworn in, in ${CO.desde}, Argentina's Supreme Court of Justice of the Nation has had ${CO.personas} justices in ${CO.designaciones} appointments, ` +
      `because ${CO.dos_veces.length === 4 ? "four" : CO.dos_veces.length} of them joined twice: ${lista(CO.dos_veces)}. The justices were appointed by ${CO.presidentes} presidents, both ` +
      `constitutional and de facto (unelected, in power after a military coup). By the group of the government that signed each appointment, ` +
      `${lista(Object.entries(CO.por_grupo).sort((p, q) => q[1] - p[1]).map(([k, n], i) => `${n}${i ? "" : " were made"} by ${de[k]}`))}.`,
    leyes: cambios => `The Constitution of 1853 set the number of justices at nine, but those President Justo José de Urquiza appointed in 1854 never formed ` +
      `the Court. Since the constitutional reform of 1860, the number has been set by law: ${lista(cambios.map(c => `${NUM[c.jueces] || c.jueces} from ${c.anio}`))}. ` +
      (/26\.183/.test(cambios.at(-1).norma) ? `The most recent reduction, under Law 26,183, took effect gradually, as seats became vacant.` : ""),
    tiempoTit: "How long did each justice serve on the Court?",
    tiempoPie: CO => `One row for each of the ${CO.designaciones} appointments since ${CO.desde}, in the order in which the justices joined. Each bar runs from the ` +
      `swearing-in (or from the decree, if the swearing-in date is missing) to the day the justice left office, in the color of the government that made the appointment. ` +
      `The gray bands are de facto governments, and the names of sitting justices are in bold. Choose a group in the legend to highlight its justices.`,
    tiempoTexto: CO => { const ma = CO.mas_anios, tiempo = j => j.hasta ? `from ${j.desde} to ${j.hasta}` : `since ${j.desde}`;
      return `${ma[0].nombre} ${ma[0].hasta ? "served" : "has served"} on the Court longer than anyone else: ${n1(ma[0].anios)} years, ${tiempo(ma[0])}. ` +
        `${ma[1].nombre} (${n1(ma[1].anios)}) and ${ma[2].nombre} (${n1(ma[2].anios)}) come next. Half of the justices served ${n1(CO.mediana_anios)} years or less. ` +
        `De facto governments dismissed ${CO.cesanteados} justices, and ${CO.juicio_politico} were impeached and removed from office.`; },
    composicionTit: "Which governments had appointed the justices sitting each year?",
    composicionPie: CO => `Sitting justices on December 31 of each year since ${CO.desde} (today, for the current year), in the color of the government that appointed ` +
      `each one. The striped areas are vacant seats: the line at the top marks how many seats are set by law.`,
    composicionTexto: CO => `In ${CO.anios_un_grupo} of the ${CO.anios_composicion} years since ${CO.desde}, all the sitting justices had been appointed by governments of the ` +
      `same group. The last time was in ${CO.un_grupo_ult}. De facto governments made ${CO.por_grupo.facto} of the appointments, all without the Senate's consent. ` +
      `In total, ${CO.sin_acuerdo} appointments did not have that consent.`,
    presidentesTit: "How many justices did each president appoint?",
    presidentesPie: CO => `One square for each justice sworn in since ${CO.desde}, next to the president who made the appointment. Presidents are in the order ` +
      `in which they governed, and those who appointed no justices are not listed.`,
    presidentesTexto: CO => { const top = CO.top_presidentes, varios = i => top[i].nombres.length > 1;
      return `${lista(top[0].nombres)} appointed ${top[0].n} justices${varios(0) ? " each" : ""}, more than any other president. ` +
        `${lista(top[1].nombres)}, with ${top[1].n}${varios(1) ? " each" : ""}, and ${lista(top[2].nombres)}, with ${top[2].n}${varios(2) ? " each" : ""}, come next. ` +
        `The most recent appointee to be sworn in was ${CO.ultimo.nombre}, appointed by ${CO.ultimo.designado_por} in ${CO.ultimo.anio}.`; },
    limitesTit: "Limits of this data",
    limites: CO => [`Who appointed a justice says nothing about how that justice voted in each case: this page does not analyze rulings.`,
      `The group assigned to each government is Datina's own classification and is open to revision. Domingo Faustino Sarmiento is grouped with the PAN, formed in 1874 with ` +
      `the Autonomists who had supported him. The parties of the Radical tradition are grouped together: Arturo Frondizi's Intransigent Radical Civic Union (UCRI) and ` +
      `Arturo Illia's People's Radical Civic Union (UCRP) go with the UCR. José María Guido took office in 1962 under the law of presidential succession, but he signed a ` +
      `document in front of the armed forces, governed under it and closed Congress: he is grouped with the de facto governments.`,
      `${lista(CO.confirmados)}, appointed by de facto governments, stayed on with a new decree and the consent of the Senate under a constitutional government. As in the ` +
      `Court's own list, they count under the government that appointed them first.`,
      `Appointees who were never sworn in are not counted: the ${CO.urquiza} justices Urquiza appointed in 1854, for a Court that was never formed, and ` +
      `${lista(CO.no_asumieron_lista.map(x => `${x.nombre} (${x.anio})`))}. Rosatti and Rosenkrantz later joined through another appointment, with the Senate's consent.`,
      `For many appointments in the 19th century and from 1976 through 1983, only the month or the year is known: the charts place them in the middle of that period, ` +
      `and the tooltips show years.`],
    fuentes: `Sources: Supreme Court of Justice of the Nation, list of former justices and biographies (Internet Archive copy from September 2024: the Court no longer shows ` +
      `it on its website), decrees in the Boletín Oficial (the official gazette), laws from InfoLEG (the government's database of laws) and Casa Rosada (the office of the ` +
      `president). Some dates come only from Wikipedia: the table with the sources says so, row by row.`,
    csvJueces: "Justices, with sources and notes (CSV)", csvComposicion: "Makeup of the Court by year (CSV)", csvPresidentes: "Appointments by president (CSV)",
  });
});
// la pieza de Dato por dato: su castellano se escribe en la parte, después de los demás textos
EN.anotar("corte", () => { const CO = R.corte; EN.notas({
  "lab-corte": `Since ${CO.desde}, ${CO.personas} people have been Supreme Court justices, appointed by ${CO.presidentes} presidents. The bands show how many justices there were at ` +
    `the end of each year, in the color of the government that appointed each one. The striped areas are vacant seats, up to the number set by law.`,
}); });
})();
