// La página Instituciones políticas en inglés (docs/roadmap/INGLES.md, etapa 3): lo que escribe el código en sus fichas, con la redacción de
// un medio de datos en inglés y los mismos datos que el castellano (scripts/partes/politica.js y datina.js). Ninguna cifra va escrita a mano.
// 03 lo publica en sitio/en/partes/politica.js y lo pide sitio/en/politica.html después de nucleo.js y comun.js, antes de datina.js. Las 29
// leyes y proyectos clave van en "leyes" de textos.json (EN.ley), y los nombres de personas, partidos y bloques quedan como están. Tono
// neutro, como en castellano: se describe, no se adjetiva. Decisiones del autor del 1 de diciembre de 2026: las leyes enteras en inglés, y
// de los espacios políticos, solo los nombres genéricos.
(() => {
const {per, nom, lista, mes, Mayus, de24} = EN;
// los espacios políticos: el nombre (en las leyendas y los cuadros), dentro de una oración y corto
const ESP = {"Peronismo": "Peronism", "UCR y aliados": "UCR and allies", "PRO": "PRO", "Cambiemos y Juntos por el Cambio": "Cambiemos and Juntos por el Cambio",
  "La Libertad Avanza": "La Libertad Avanza", "Izquierda": "Left", "Fuerzas provinciales": "Provincial parties", "Otras fuerzas": "Other parties"};
const ESP_TXT = {"Peronismo": "Peronism", "UCR y aliados": "the UCR and its allies", "PRO": "PRO", "Cambiemos y Juntos por el Cambio": "Cambiemos and Juntos por el Cambio",
  "La Libertad Avanza": "La Libertad Avanza", "Izquierda": "the left", "Fuerzas provinciales": "provincial parties", "Otras fuerzas": "other parties"};
const ESP_CORTO = {"Peronismo": "Peronism", "UCR y aliados": "UCR and allies", "PRO": "PRO", "Cambiemos y Juntos por el Cambio": "Cambiemos and JxC",
  "La Libertad Avanza": "LLA", "Izquierda": "Left", "Fuerzas provinciales": "Provincial", "Otras fuerzas": "Other"};
// los espacios en plural (para el verbo)
const ESP_PLURAL = new Set(["UCR y aliados", "Cambiemos y Juntos por el Cambio", "Fuerzas provinciales", "Otras fuerzas"]);
// una lista de espacios: con coma antes del último "and" cuando algún nombre ya lleva "and" ("the UCR and its allies"), así se ve
// cuántos grupos son (revisión del editor, 1 de diciembre de 2026)
const listaE = xs => xs.length > 2 && xs.some(x => x.includes(" and ")) ? xs.slice(0, -1).join(", ") + ", and " + xs[xs.length - 1]
  : xs.length === 2 && xs.some(x => x.includes(" and ")) ? xs[0] + ", and " + xs[1] : lista(xs);
const esp = k => ESP[k] || k;
// una lista de espacios o de provincias escrita en castellano en los datos ("Buenos Aires y CABA", "Cambiemos y Juntos por el Cambio y Peronismo"),
// y los tramos de años ("1983 a 1985 y desde 2023"), con las mismas reglas que "Ver tabla" (EN.sepY y EN.tramos en nucleo.js)
const listaEsp = s => listaE(EN.sepY(s).map(esp));
const listaProv = s => lista(EN.sepY(s).map(nom));
const periodos = EN.tramos;
const mesPer = p => `${mes(+p.slice(5, 7))} ${p.slice(0, 4)}`;
const fechaEn = f => per(fechaLarga(f));
const cam = c => c === "Diputados" ? "Chamber of Deputies" : "Senate";
const enCam = c => c === "Diputados" ? "In the Chamber of Deputies" : "In the Senate";
const ley = l => EN.ley(l.k);
const provEs = n => n === "Ciudad Autónoma de Buenos Aires" ? "Buenos Aires City" : nom(n);
const ORIGEN = {"Ciudad de Buenos Aires": "Buenos Aires City", "Conurbano": "Greater Buenos Aires suburbs", "Resto de Buenos Aires": "Rest of Buenos Aires Province",
  "Otras provincias": "Other provinces", "Otro país": "Another country"};
const apellido = n => ({"Cristina Fernández de Kirchner": "Fernández de Kirchner", "Adolfo Rodríguez Saá": "Rodríguez Saá", "Fernando de la Rúa": "De la Rúa",
  "Interinos de 2001": "2001 interim presidents"})[n] || n.split(" ").slice(-1)[0];
const prAnios = d => `${d.inicio.slice(0, 4)}${d.fin && d.fin.slice(0, 4) === d.inicio.slice(0, 4) ? "" : `–${d.fin ? d.fin.slice(0, 4) : "present"}`}`;
const milM = v => `${v >= 10 ? n0(v) : n1(v)} billion`;
const AC_CAM = {total: "", dip: " in the Chamber of Deputies", sen: " in the Senate"};
const det = c => [[0, "in favor"], [1, "against"], [2, c[2] === 1 ? "abstention" : "abstentions"], [3, "absent"]]
  .filter(([i]) => c[i]).map(([i, t]) => `${c[i]} ${t}`).join(", ");
// "postura" en scripts/partes/politica.js: [a favor, en contra, abstenciones, ausentes]
const postura = c => { const [si, no, ab, au] = c; return si + no + ab < au ? "aus" : si > no + ab ? "si" : no > si + ab ? "no" : "div"; };
// el texto de los años en el Congreso (textoAnios en datina.js): lo leen la ficha y TX.anioscong, que el núcleo escribe al cargar
const textoAnios = (filas, v, p) => {
  const AC = R.anios_congreso;
  const k = {total: "anios_total", dip: "anios_diputados", sen: "anios_senado"}[v], [a, ...resto] = filas;
  if (!a) return `${nom(NOMBRES[p])} has had no legislators${AC_CAM[v]} since 1983.`;
  const partes = d => v !== "total" ? "" : !(d.anios_senado > 0) ? ", all in the Chamber of Deputies" : !(d.anios_diputados > 0) ? ", all in the Senate"
    : `, ${n1(d.anios_diputados)} in the Chamber of Deputies and ${n1(d.anios_senado)} in the Senate`;
  const sig = resto.slice(0, 2).map(d => `${d.nombre} (${n1(d[k])})`);
  if (!p && v === "total") {
    const camaras = !(a.anios_senado > 0) ? "all of those years in the Chamber of Deputies" : !(a.anios_diputados > 0) ? "all of those years in the Senate"
      : `${n1(a.anios_diputados)} years in the Chamber of Deputies and ${n1(a.anios_senado)} in the Senate`;
    return `Since 1983, ${n0(AC.personas)} people have held a seat in the national Congress, ${n0(AC.dos_camaras)} of them in both chambers, ` +
      `and ${AC.veinte} have served 20 years or more (${AC.veinte_siguen === 1 ? "one is" : `${AC.veinte_siguen} are`} still in office). ` +
      `The chart shows the 15 people with the most years. ${a.nombre} served ${camaras}${a.sigue ? ", and is still in office" : ""}.` +
      (sig.length ? ` Next ${sig.length > 1 ? "come" : "comes"} ${lista(sig)}.` : "");
  }
  let t = (p ? `From ${nom(NOMBRES[p])}, the person with the most years${AC_CAM[v] || " in Congress"} since 1983 is `
    : `Since 1983, the person with the most years${AC_CAM[v] || " in the national Congress"} is `) + `${a.nombre}: ${n1(a[k])} years${partes(a)}${a.sigue ? ", and still in office" : ""}.`;
  if (sig.length) t += ` Next ${sig.length > 1 ? "come" : "comes"} ${lista(sig)}.`;
  return t;
};
EN.anotar("TX", () => {
  const MJC = R.mujeres_congreso;
  return {
    "mujeres-congreso": `Today women hold ${MJC.diputadas} of the ${MJC.dip_bancas} seats in the Chamber of Deputies (${pct(MJC.dip)}) and ` +
      `${MJC.senadoras} of the ${MJC.sen_bancas} in the Senate (${pct(MJC.sen)}). By province, counting its deputies and senators, the share of women ranges from ` +
      `${pct(MJC.min[1])} in ${nom(MJC.min[0])} to ${pct(MJC.max[1])} in ${nom(MJC.max[0])}. In small delegations, a single seat moves the share a lot.`,
    "mujeres-congreso-serie": `In ${MJC.ini}, women held ${pct(MJC.dip_ini)} of the seats in the Chamber of Deputies and ${pct(MJC.sen_ini)} in the ` +
      `Senate. The 1991 quota law required that women make up at least 30% of the candidates in winnable places on party lists, and starting ` +
      `with the 1993 election the share of women deputies grew (${pct(MJC.dip_93)} in 1993). In the Senate the jump came in 2001, with the ` +
      `first direct election. Since 2019 the gender parity law has required lists to alternate women and men. Today the share is ` +
      `${pct(MJC.dip)} in the Chamber of Deputies and ${pct(MJC.sen)} in the Senate.`,
    "anioscong": textoAnios(R.anios_congreso.top.map(d => ({nombre: d.nombre, anios_total: d.total, anios_diputados: d.dip, anios_senado: d.sen,
      sigue: d.sigue})), "total", ""),
  };
});
EN.anotar("politica", () => {
  const VT = R.votaciones, TRR = R.transferencias, CG = R.congreso, PRR = R.presidentes, GBR = R.gabinetes, AC = R.anios_congreso, PV = R.presupuesto;
  const AP = VT.apoyo;
  // el resumen de cómo votaron los espacios (resumenEspacios en scripts/partes/politica.js)
  const resumenEspacios = espacios => {
    const gr = {si: [], no: [], div: [], aus: []};
    VT.espacios.filter(e => espacios[e]).forEach(e => gr[postura(espacios[e])].push(e));
    const txt = arr => listaE(arr.map(e => ESP_TXT[e]));
    const por = "Going by the majority of each group's legislators,";
    let s = gr.si.length && gr.no.length ? `${por} ${txt(gr.si)} voted in favor, and ${txt(gr.no)} against.`
      : gr.si.length ? `${por} ${txt(gr.si)} voted in favor.` : gr.no.length ? `${por} ${txt(gr.no)} voted against.` : "";
    if (gr.div.length) s += ` ${Mayus(txt(gr.div))} ${gr.div.length > 1 || ESP_PLURAL.has(gr.div[0]) ? "were" : "was"} split.`;
    if (gr.aus.length) s += ` Most legislators from ${listaE(gr.aus.map(e => ESP_TXT[e]))} were absent from the vote.`;
    return s.trim();
  };
  // los presupuestos (textoPresupuesto en datina.js)
  const tramos = xs => lista(xs.reduce((acc, a) => { const u = acc[acc.length - 1]; if (u && a === u[1] + 1) u[1] = a; else acc.push([a, a]); return acc; }, [])
    .flatMap(([a, b]) => b - a >= 2 ? [`${a}–${b}`] : b > a ? [String(a), String(b)] : [String(a)]));
  const textoPresupuesto = c => {
    const r = PV[c === "Diputados" ? "dip" : "sen"];
    let t = `There is a record of the general vote on ${r.n} budgets in the ${cam(c)} from ${r.desde} through ${r.hasta}. In those votes, the share ` +
      `of legislators outside the governing bloc who voted in favor ranged from ${pct(r.min.v)} to ${pct(r.max.v)}. It was highest for the ` +
      `${r.max.anio} budget, under the ${r.max.pres} government, and lowest for the ${r.min.anio} budget, under the ${r.min.pres} government.`;
    r.rechazados.forEach(x => { t += ` The ${x.anio} budget was rejected on ${fechaEn(x.fecha)}, with ${x.si} votes in favor and ${x.no} against.`; });
    t += ` On the ${r.ult.anio} budget, voted on ${fechaEn(r.ult.fecha)}, ${pct(r.ult.v)} of legislators outside the governing bloc voted in favor.`;
    const con = new Set(T.presupuesto_votos.filter(d => d.camara === c).map(d => d.ejercicio));
    const faltan = d3.range(r.desde, r.hasta + 1).filter(a => !con.has(a));
    return t + (faltan.length ? ` The ${tramos(faltan)} budgets are not shown: they have no general vote in the source's records.` : "");
  };
  EN.notas({
    "confianza-gobierno-nota": R.confianza_gobierno ? `The index summarizes five questions from a monthly national public opinion survey by ` +
      `Torcuato Di Tella University about the national government: its overall evaluation, whether it governs for the general good or for ` +
      `the interests of particular groups, whether it manages public spending well, the honesty of its members and its ability to solve the ` +
      `country's problems. It ranges from 0, no confidence, to 5, a lot of confidence. It measures opinion about the government of the moment ` +
      `and, like any survey, has a margin of error: small changes from one month to the next may not be significant. The average for each ` +
      `government leaves out the month a new one took office, because depending on the survey date it may measure the outgoing or the incoming ` +
      `government. Eduardo Duhalde took office on January 2, 2002, and that month counts for him. Fernando de la Rúa, with a single month in ` +
      `the series, and the interim presidents of December 2001 have no average.` +
      (R.confianza_gobierno.elecciones ? ` In the elections view, the top panel shows the monthly index and the bottom panel the vote in each ` +
        `presidential election: first rounds since ${R.confianza_gobierno.elecciones.desde} (solid dot) and the PASO primaries since they ` +
        `began, in 2011 (hollow dot). The vote is the share of the votes cast for candidates that went to the national government's candidacy, using results from the ` +
        `National Electoral Directorate (provisional for 2023): in the PASO primaries, all the lists of its coalition, and in 2003, Néstor ` +
        `Kirchner, who was President Duhalde's candidate. The index compared is the one for the month before each election (the dot on the ` +
        `top line), the last one fully measured before the vote. There are few elections, and the PASO and first round of the same year are ` +
        `closely related, so the correlation overstates what can be said. The one in the text of that view, ` +
        `${n2(R.confianza_gobierno.elecciones.r)}, is Pearson's, which uses the values. Spearman's, which uses the order rather than the ` +
        `values, is ${n2(R.confianza_gobierno.elecciones.rs)}. That the index and the vote move together does not mean one causes the other: ` +
        `the vote also depends on who the candidates are, on the opposition and on the economic situation. Legislative elections are not ` +
        `included: the site has the results of the presidential elections.` : "") : "",
    "mujeres-congreso-nota": `Seats held today and on March 1 of each legislative period, as in the chart of seats by political group. The chambers' records ` +
      `do not state each legislator's sex: Datina infers it from first names, with a table reviewed by hand, and names that can belong to ` +
      `women or men were checked one by one. ${R.mujeres_congreso.sin_det_serie ? `In ${R.mujeres_congreso.sin_det_serie} cases across the ` +
      `series it could not be determined, and they are left out of the percentage. ` : ""}This figure does not show how many women head ` +
      `lists, chair blocs or committees, or how many women voters there are on each roll.`,
    "votaciones-nota": `The general vote on each bill in each chamber, according to the roll-call record. Each dot is a legislator: hover over ` +
      `or tap a dot to see who it is. Everyday-life laws are those that change, or would have changed, something that reaches the daily lives ` +
      `of many people or households, such as income, pensions, the taxes paid by wage earners, civil rights, health or work. It is Datina's ` +
      `own selection, open to revision, and it includes bills that were not passed. Absent includes legislators who were in the session but ` +
      `did not vote. The presiding officer votes only to break a tie and does not appear in the record. Each legislator's political group ` +
      `comes from the bloc recorded in the roll call, with the same classification as the composition of Congress, except that PRO and the ` +
      `UCR are always counted separately. The selection is Datina's own: widely debated laws and bills or those with broad effects, from every ` +
      `government since ${VT.leyes[0].anio}. The Senate does not publish the roll call for ` +
      `${lista(VT.leyes.filter(l => !l.camaras.Senado).map(l => `the ${l.anio} vote on ${ley(l).nombre.charAt(0).toLowerCase() + ley(l).nombre.slice(1)}`))}. ` +
      `The records come from the copy of the official sites kept by the open project ¿Cómo Votó? (How Did They Vote?), by Rodrigo Quiroga, ` +
      `with ${n0(VT.n_dip)} Chamber of Deputies votes since ${VT.dip_desde} and ${n0(VT.n_sen)} Senate votes since ${VT.sen_desde}, through ` +
      `${fechaEn(VT.ult)}. They were checked against the Chamber of Deputies' open data (all records from 2011 through 2019) and the Senate's site ` +
      `(all records for these laws since 2008 and a sample), with no differences. Those from 2006 and 2007 were checked against the totals ` +
      `published by the press: they match, except for one extra vote in favor and one fewer abstention in the Council of the Judiciary reform ` +
      `in the Chamber of Deputies and one fewer abstention in the forests law. No published total was found for the budget reallocations by the Cabinet Chief ` +
      `in the Chamber of Deputies: the figure is the record of the general vote in that session.`,
    "vprov": `The relationship between the vote for the president in the first round and the agreement of each province's legislators with ` +
      `the governing bloc, on the key laws and bills, changes from one government to another. ` +
      VT.representacion.filter(g => g.r != null).map(g => `Under ${g.presidente} it was ${EN.fuerza(g.r)} (correlation of ${n2(g.r).replace("-", "minus ")}, ` +
        `across ${g.leyes} ${g.leyes === 1 ? "law or bill" : "laws or bills"} ${g.anios[0] === g.anios[1] ? `from ${g.anios[0]}` : `from ${g.anios[0]} ` +
        `through ${g.anios[1]}`})`).join(". ") + ". With few laws, a single vote can move the result a lot. That the two measures move together " +
      "does not show that one explains the other.",
    "vprov-nota": `Each dot is a province. The horizontal axis is the share of the votes cast for candidates that the president received in that province in the ` +
      `first round of the election that brought the president to office. The vertical axis is the share of the votes of its deputies and senators ` +
      `present that matched the position of the governing bloc on that government's key laws and bills, also counting those of the governing ` +
      `bloc itself. The legislators were elected in different years, not only in that election, and with few laws per government the result is ` +
      `fragile. Spearman's correlation compares the order of the provinces on the two measures: it does not prove that one vote explains the ` +
      `other.`,
    "vtm-nota": `Each cell shows the share of that group's legislators present who voted in favor in the general vote: green is in favor and ` +
      `red, against. "Absent" means most of the group was absent from the vote, and the dash, that the group had no legislators in that chamber ` +
      `or had fewer than three. In the comparison between groups, a group takes a position on a law when more than half of those present ` +
      `voted the same way. Only groups with legislators in at least three of these votes are shown. The last row links the national ` +
      `election platform each coalition filed with the national electoral courts for the 2023 elections, published by the National ` +
      `Electoral Chamber, Argentina's top electoral court: what each group proposed, next to how it voted. The UCR and ` +
      `PRO filed it together, within Juntos por el Cambio. Provincial parties and other parties do not have a single national platform. ` +
      `Everyday-life laws are those that change, or would have changed, something that reaches the daily lives of many people or households, ` +
      `such as income, pensions, the taxes paid by wage earners, civil rights, health or work. It is Datina's own selection, open to revision, ` +
      `and it includes bills that were not passed.`,
    "apoyo-nota": `In each divided vote, one in which at least a quarter of those present voted differently from the governing bloc, the chart ` +
      `looks at whether each deputy and senator from another bloc voted the same way it did. The percentage adds up both chambers and all the ` +
      `divided votes of the year, not only the key laws and bills. The governing bloc is the largest bloc of the president's political group ` +
      `in each chamber. Transfers per resident for the same year, in ${TRR.ult} pesos. The correlation is Spearman's rank correlation across ` +
      `the 24 jurisdictions, from minus 1 to 1: near 0 there is no relationship. It is not calculated for National Treasury Contributions ` +
      `(ATN) when fewer than 8 provinces received them. That two things move together does not prove that one causes the other: there may be a ` +
      `third explanation, for example that provinces governed by allies of the government have legislators who support it and also more ` +
      `access to those funds.`,
    "atn-nota": `Adjusted for inflation with the GDP deflator, in ${TRR.ult} pesos. The table by province is in millions of pesos, and the ` +
      `annual total in billions. Accrued spending in the national budget, with the province of destination. It includes National ` +
      `Treasury Contributions (ATN) to provinces and municipalities. ATN come from the National Treasury Contributions Fund, which is made up ` +
      `of part of federal revenue sharing and which the national government distributes without a formula. Since 2017 the budget identifies ` +
      `them as a separate activity. From 2002 through 2016, those of the Ministry of the Interior's financial assistance program for provinces ` +
      `funded by that fund are used. Before 2000 almost all of them have no province, which is why the series starts that year. Per ` +
      `resident, with each year's population projections from INDEC (National Institute of Statistics and Censuses). The sum for the period ` +
      `is the sum of what was received per resident each year.`,
    "transferencias-nota": `Adjusted for inflation with the GDP deflator, in ${TRR.ult} pesos. The table by province is in millions of pesos, ` +
      `and the annual total in billions. Accrued spending in the national budget on current and capital transfers to provincial and ` +
      `municipal governments, with the province of destination. It does not include federal revenue sharing or other automatic transfers, ` +
      `which do not go through the budget. Transfers set by law or by court ruling are shown separately: revenue sharing for Buenos Aires City ` +
      `and Tierra del Fuego when it went through the budget, the Federal Solidarity Fund, the National Teacher Incentive Fund, the return of ` +
      `15% of revenue sharing, the Buenos Aires City police and the Supreme Court's injunction in favor of Buenos Aires City. Other non-automatic ` +
      `transfers include public works, housing, social and health programs, and the Treasury's financial assistance. By province, the chart ` +
      `shows other non-automatic transfers per resident.`,
    "presupuesto": textoPresupuesto("Diputados"),
  });
  EN.textos("politica", {
    esp, nombre: n => nom(n),
    senado: "Senate", diputados: "Chamber of Deputies", camara: c => c === "Diputados" ? "Deputies" : "Senate",
    nombreEl: e => `${e.anio}${e.vuelta === 0 ? ", PASO primaries" : e.vuelta === 2 ? ", runoff" : e.anio === 2015 || e.anio === 2023 ? ", first round" : e.anio >= 2011 ? ", general election" : ""}`,
    otras: "Others",
    listaNombres: xs => lista(xs),
    eleccionesTexto: (e, gan, internas) => {
      const intro = e.vuelta === 2 ? `In the ${e.anio} runoff` : e.anio === 2015 || e.anio === 2023 ? `In the first round of ${e.anio}` : `In the ${e.anio} election`;
      return e.vuelta === 0
        ? `In the ${e.anio} PASO primaries, the coalition with the most votes was that of ${e.ganador} (${gan.fuerza}), with ${pct(e.pct_ganador)} of ` +
          `the votes cast for candidates nationwide, and it came first ${de24(e.prov_ganador)}. Its highest share was in ${nom(e.max_prov)} (${pct(e.max_v)}) and ` +
          `its lowest in ${nom(e.min_prov)} (${pct(e.min_v)}). ` +
          (internas.length ? internas.map(c => `In ${c.fuerza}, the competing lists were ${lista(c.listas.map(l => `${l.n} (${pct(l.pct)})`))}. `).join("")
            : "None of the four coalitions with the most votes had an internal contest. ") +
          `Turnout was ${pct(e.participacion)} of registered voters.` + (e.provisorio ? " These are provisional count results." : "")
        : `${intro}, the ticket headed by ${e.ganador} (${gan.fuerza}) won ${pct(e.pct_ganador)} of the votes cast for candidates nationwide and came first ` +
          `${de24(e.prov_ganador)}. Its highest share was in ${nom(e.max_prov)} (${pct(e.max_v)}) and its lowest in ${nom(e.min_prov)} ` +
          `(${pct(e.min_v)}). Turnout was ${pct(e.participacion)} of registered voters.` + (e.provisorio ? " These are provisional count results." : "");
    },
    congresoTexto: (c, ord, v, n) => `As of ${per(fLarga(CG.fecha))}, in the ${cam(c)}, ${ESP_TXT[ord[0]]} held ${v[ord[0]]} of the ${n} seats, ` +
      `${ESP_TXT[ord[1]]} ${v[ord[1]]} and ${ESP_TXT[ord[2]]} ${v[ord[2]]}. ` + (c === "Diputados"
        ? "The chart shows the distribution on March 1 of each legislative period since 1983: the last bar may not match today because of bloc changes and replacements."
        : "Each senator is shown with the party or alliance that elected them, not with their current bloc.") +
      " Tap a group in the legend to see how it voted on the key laws and bills.",
    perOpcion: (a, ult) => `${a}–${a + 2}${a === ult ? " (current)" : ""}`,
    lgMes: t => t === "sin fecha" ? "no date" : mesPer(t),
    lgTramo: (hasta, sig, desde) => `${hasta ? `until ${hasta}, ` : ""}followed by ${sig}${desde === "sin fecha" ? ", with no swearing-in date" : desde ? ` from ${desde}` : ""}`,
    lgHasta: m => `until ${m}`, lgLuego: partes => ` (${partes.join(", then ")})`,
    lgDesde: m => `, since ${m}`,
    lgCuenta: (n, k) => `${n} from ${ESP_TXT[k]}`,
    lgTexto: (per_, nombre, actual, dip, sen, cDip, cSen, cambios) => `In the ${per_}–${per_ + 2} legislative period, ${nombre} ${actual ? "has" : "had"} ` +
      `${dip} seats in the Chamber of Deputies and ${sen} in the Senate. In the Chamber of Deputies: ${listaE(cDip)}. In the Senate: ${listaE(cSen)}. ` +
      (cambios ? `There ${actual ? (cambios === 1 ? "has been one change" : `have been ${cambios} changes`) : (cambios === 1 ? "was one change" : `were ${cambios} changes`)} ` +
        `of legislator ${actual ? "so far in" : "during"} the period, shown in parentheses.`
        : `There ${actual ? "have been" : "were"} no changes of legislators ${actual ? "so far in" : "during"} the period.`),
    errLegisladores: "The list of legislators could not be loaded.",
    hemiTit: (c, n) => `${c ? "Senate" : "Chamber of Deputies"}, ${n} seats`,
    hemiAria: (n, partes) => `${n} seats: ` + lista(partes),
    deEsp: e => `from ${ESP_TXT[e]}`,
    hemiPie: (actual, fecha, marcada) => `Each dot is a seat, with the person who ${actual ? "holds it today" : `held it on ${per(fecha)}`}. ` +
      `Groups are in the order of the legend and, within each one, by province. ` +
      (marcada ? `The seats of ${marcada} are highlighted.` : "Choose a province to highlight its seats."),
    sinFecha: "no date",
    periodo: p => `${periodos(p)} legislative period`,
    todoCongreso: v => `All of Congress ${v}`,
    mujeresTip: d => `<b>${nom(d.territorio)}</b><br>${d.mujeres_diputados} of ${d.bancas_diputados} deputies are women<br>${d.mujeres_senado} of ` +
      `${d.bancas_senado} senators are women`,
    anios: x => `${x} years`, aniosN: x => `${n1(x)} years`,
    aniosTip: d => `<br>${bandera(d.prov)}${listaProv(d.provincias)}` + (d.periodos_diputados ? `<br>Chamber of Deputies: ${periodos(d.periodos_diputados)}` : "") +
      (d.periodos_senado ? `<br>Senate: ${periodos(d.periodos_senado)}` : "") + `<br>${listaEsp(d.espacios)}` + (d.sigue ? "<br>Still in office" : ""),
    textoAnios,
    votoLab: ["", "In favor", "Against", "Abstention", "Absent"],
    espCorto: e => ESP_CORTO[e] || e,
    resumenEspacios,
    leyNombre: l => ley(l).nombre, leyQue: l => ley(l).que, leyDesenlace: l => ley(l).desenlace,
    opcionLey: l => `${l.anio}, ${ley(l).nombre.replace(` (${l.anio})`, "")}`,
    vidaDiaria: "Everyday-life laws and bills", otrasClave: "Other key laws and bills",
    sinProv: "No province",
    cuenta: cu => [[0, "in favor"], [1, "against"], [2, cu[2] === 1 ? "abstention" : "abstentions"], [3, "absent"]].filter(([i]) => cu[i]).map(([i, t]) => `${cu[i]} ${t}`).join(", "),
    votoTip: (n, bloque, provincia, voto) => `<b>${n}</b><br>${bloque}<br>${provincia}<br>${voto}`,
    votTexto: (l, c, C, resumen) => {
      const t = C ? C.total : null;
      return `${ley(l).que} ` + (C
        ? `${enCam(c)}, on ${fechaEn(C.fecha)}, ${t.si} voted in favor and ${t.no} against` + (t.abs ? `, there ${t.abs === 1 ? "was 1 abstention" : `were ${t.abs} abstentions`}` : "") +
          (t.aus ? `, and ${t.aus} ${t.aus === 1 ? "legislator was" : "legislators were"} absent.` : ", and no one was absent.") + ` ${resumen} `
        : `The Senate does not publish how each senator voted in this vote. `) + ley(l).desenlace;
    },
    votProv: (n, cu, c, provincia) => {
      const fr = [[0, "voted in favor"], [1, "voted against"], [2, "abstained"], [3, "was absent", "were absent"]].filter(([i]) => cu[i])
        .map(([i, s1, s2]) => `${cu[i]} ${cu[i] > 1 && s2 ? s2 : s1}`);
      return n === 1 ? ` The legislator from ${provincia} ${fr[0].replace(/^1 /, "")}.` : ` Of the ${n} ${c === "Diputados" ? "deputies" : "senators"} from ${provincia}, ${lista(fr)}.`;
    },
    sinActaElegi: "The Senate does not publish how each senator voted in this vote. Choose the Chamber of Deputies to see it.",
    errVotos: "The votes could not be loaded.",
    celdaTit: (e, c) => `${e}: ${c[0]} in favor, ${c[1]} against, ${c[2]} ${c[2] === 1 ? "abstention" : "abstentions"} and ${c[3]} absent`,
    aus: "absent", pctFavor: p => `${p}% in favor. `, ley: "Law", vidaDiariaCorta: ", everyday life", sinActaNominal: "The Senate does not publish the roll call",
    plataforma: "2023 election platform", plataformaSub: "what each coalition proposed (PDF, in Spanish)", platTitle: n => `${n} platform, 2023 elections`,
    vtmTexto: (c, leyes, filas, soloEd, mas, menos) => `${enCam(c)}, there is a roll-call record for ${leyes === filas ? `all ${filas}` : `${leyes} of the ${filas}`} ` +
      `${soloEd ? "everyday-life laws and bills (those that change, or would have changed, something that reaches many people)" : "key laws and bills"}. ` +
      (mas ? `Counting the position of the majority of each group, the two that agreed most were ${listaE([ESP_TXT[mas.e1], ESP_TXT[mas.e2]])}: they voted ` +
        `the same way on ${mas.igual === mas.n ? `all ${mas.n}` : `${mas.igual} of the ${mas.n}`} laws and bills on which both took a position. The two ` +
        `that agreed least were ${listaE([ESP_TXT[menos.e1], ESP_TXT[menos.e2]])}: they voted differently on ${menos.n - menos.igual} of ${menos.n}. ` : "") +
      `Tap a law to see each legislator's vote, or the name of a group to see its record law by law.`,
    posturaCorta: {si: "In favor", no: "Against", div: "Split", aus: "Absent"},
    espResumen: (c, total, n, ns) => {
      if (!n) return `${enCam(c)}, it had no legislators on any of the ${total} key laws and bills with a roll-call record.`;
      const partes = [ns.si && `voted in favor on ${ns.si}`, ns.no && `against on ${ns.no}`, ns.div && `was split on ${ns.div}`, ns.aus && `was absent on ${ns.aus}`].filter(Boolean);
      return `${enCam(c)}, it had legislators on ${n === total ? `all ${total}` : `${n} of the ${total}`} key laws and bills with a roll-call record, ` +
        `and the majority of the group ${lista(partes)}.`;
    },
    espPlat: pl => pl ? `<a href="https://www.electoral.gob.ar/nuevo/paginas/pdf/plataformas/2023/GENERALES/${encodeURIComponent(pl[1])}" target="_blank" ` +
      `rel="noopener">Election platform of ${pl[0]}</a> <small>(PDF in Spanish, published by the National Electoral Chamber)</small>`
      : `This group brings together different parties and does not have a single national platform.`,
    sinActaPublicada: "No roll-call record published", sinLegisladores: "No legislators from this group",
    det,
    espacioPolitico: "Political group", cerrar: "Close", quePropuso: "What it proposed in 2023", leyPorLey: "Law by law",
    verVoto: "See each legislator's vote",
    apoyoTexto: (y, A, k, r, serie, pos, neg) => {
      const nomT = k === "atn_hab" ? "National Treasury Contributions (ATN)" : "other non-automatic transfers";
      return `In ${y}, with ${A.presidente} as president, there were ${A.votaciones} divided votes in Congress. The deputies and senators from ` +
        `other blocs who voted most often with the governing bloc were those from ${nom(A.max)}, in ${pct(A.max_v)} of cases, and those who did ` +
        `so least often were from ${nom(A.min)}, in ${pct(A.min_v)}. ` +
        (r == null ? `That year only ${A.n_atn} provinces received ATN, too few to measure a relationship. `
          : `The relationship between that agreement and ${nomT} per resident was ${EN.fuerza(r)} (correlation of ${n2(r)})` +
            (k === "atn_hab" && A.n_atn < 24 ? `, with ${A.n_atn} provinces receiving ATN` : "") + `. `) +
        `From ${AP.desde} through ${AP.hasta}, the relationship ` +
        (pos.length ? `was positive and at least moderate in ${pos.length === 1 ? "one year" : `${pos.length} years`} (${lista(pos)})` : "was never positive and at least moderate") +
        (neg.length ? `, and negative and at least moderate in ${lista(neg)}.` : `, and was never negative and at least moderate.`) +
        ` Positive means that the provinces with more agreement tended to receive more per resident, and negative, less. That the two move ` +
        `together does not show that the funds depend on the votes or that the votes depend on the funds.`;
    },
    apoyoX: k => `${k === "atn_hab" ? "ATN" : "Other non-automatic transfers"} per resident, ${TRR.ult} pesos`, apoyoY: "Votes with the governing bloc",
    pesos: v => n0(v) + " pesos",
    presupTip: d => `<br>Voted on ${fechaEn(d.fecha)}<br>Result: ${d.a_favor} in favor and ${d.en_contra} against${d.aprobado ? "" : ", rejected"}` +
      `<br>Governing bloc: ${d.bloque_oficialista}<br>Legislators outside that bloc: ${d.fuera}`,
    presupFila: d => `${d.ejercicio}, ${d.presidente}`,
    textoPresupuesto,
    rvNombre: g => `${g.presidente}, ${g.anios[0] === g.anios[1] ? g.anios[0] : g.anios[0] + "–" + g.anios[1]} (${g.eleccion} election)`,
    vprovX: g => `${g.presidente}'s votes in the first round of ${g.eleccion}`, vprovY: "Votes of its legislators that matched the governing bloc",
    elecTx: d => `${d.tipo === "PASO" ? "PASO primaries" : "First round"} of ${d.anio}`,
    icgAria: filas => "Top: the government confidence index, month by month. Bottom: the vote for the government's candidacy in each election: " +
      filas.map(d => `${EN.Mayus(d.tipo === "PASO" ? "PASO primaries" : "first round")} of ${d.anio}, ${pct(d.voto_gobierno_pct)}, with the index ` +
        `at ${n2(d.indice)} the month before`).join(". "),
    icgArriba: angosto => angosto ? "Confidence in the government, 0 to 5" : "Confidence in the government, index from 0 to 5, month by month",
    icgAbajo: angosto => angosto ? "Vote for the government's candidacy" : "Vote for the government's candidacy in each presidential election, % of votes cast for candidates",
    icgConfianza: "Confidence", icgVoto: angosto => angosto ? "Vote" : "Government vote",
    leerEl: (d, AM, AZ) => `<b>${d.tipo === "PASO" ? "PASO primaries" : "First round"} of ${d.anio}</b><span><i style="background:${AM}"></i>` +
      `${d.candidatura_gobierno} ${pct(d.voto_gobierno_pct)}${d.salio_primero ? ", first place" : ""}</span>` +
      `<span><i style="background:${AZ}"></i>Confidence in ${mesPer(d.mes_indice)} ${n2(d.indice)}</span>`,
    leerMes: (r, AZ) => `<b>${mesPer(r.mes)}</b><span><i style="background:${AZ}"></i>Confidence ${n2(r.icg)}${r.presidente ? ", " + r.presidente + " government" : ""}</span>`,
    confElecciones: E => {
      const elec = x => x.tipo === "PASO" ? `the ${x.anio} PASO primaries` : `the first round of ${x.anio}`, grado = EN.fuerza(E.r);
      const rel = E.r >= .4 ? `The two lines rise and fall together: in the ${E.n} presidential elections from ${E.desde} through ${E.hasta}, the ` +
          `government's candidacy tended to win more votes when confidence in the government the month before was higher. The relationship is ` +
          `${grado} (correlation of ${n2(E.r)})`
        : E.r <= -.4 ? `The two lines move in opposite directions: in the ${E.n} presidential elections from ${E.desde} through ${E.hasta}, the ` +
          `government's candidacy tended to win fewer votes when confidence in the government the month before was higher. The relationship is ` +
          `${grado} (correlation of ${n2(E.r)})`
        : `In the ${E.n} presidential elections from ${E.desde} through ${E.hasta}, there was no clear relationship between confidence in the ` +
          `government the month before and the vote for the government's candidacy (correlation of ${n2(E.r)})`;
      return `${rel}. Before ${elec(E.max)} the index stood at ${n2(E.max.indice)}, the highest before an election, and ${E.max.cand} won ` +
        `${pct(E.max.voto)} of the votes cast for candidates. Before ${elec(E.min)} it stood at ${n2(E.min.indice)}, the lowest, and ${E.min.cand} won ` +
        `${pct(E.min.voto)}. The government's candidacy came first in ${E.primero} of the ${E.n} elections. That the index and the vote move ` +
        `together does not show that one causes the other.`;
    },
    confGobiernos: (filas, u, C) => `Monthly average of the index under each government, on the 0-to-5 scale: ` +
      lista(filas.map(f => `${f.presidente} (${n2(f.promedio)})`)) + `. The current government has ${u.meses} months in the series, so its ` +
      `average does not yet cover a full term. The average for the whole series is ${n2(C.promedio)}.`,
    promedio: v => `Average ${v}`,
    confTip: d => `<b>${d.territorio}</b><br>Average ${n2(d.v)}, ${d.f.meses} months (${mesPer(d.f.desde)} through ${mesPer(d.f.hasta)})<br>First ` +
      `12 months ${n2(d.f.primeros_12)}<br>Low ${n2(d.f.minimo)} and high ${n2(d.f.maximo)}`,
    confSerie: C => {
      const comp = C.hace_un_anio == null ? "" : C.hace_un_anio === C.v ? ", the same as a year earlier" : `, compared with ${n2(C.hace_un_anio)} a year earlier`;
      return `In ${mesPer(C.mes)}, the Government Confidence Index was ${n2(C.v)} on a scale of 0 to 5${comp}. It is a survey: a change of a few ` +
        `hundredths may not be significant. From ${mesPer(C.desde)} through ${mesPer(C.mes)}, the highest value was ${n2(C.max.v)}, in ` +
        `${mesPer(C.max.mes)}, under ${C.max.presidente}, and the lowest, ${n2(C.min.v)}, in ${mesPer(C.min.mes)}, under ${C.min.presidente}. ` +
        `The average for the whole series is ${n2(C.promedio)}.`;
    },
    confXl: r => `${mesPer(r.mes)}${r.presidente ? ", " + r.presidente : ", change of government"}`,
    confLab: "Confidence in the government", confCorto: "Index",
    trLab: {atn: "ATN", otras: "Other non-automatic", ley: "By law or court ruling"},
    trOpcion: {serie: "National total by year", acum: () => `By province, sum per resident from ${TRR.desde} through ${TRR.ult}`, anio: a => `By province, ${a}`},
    ejeTr: v => v >= 1e6 ? `${n1(v / 1e6)}M` : v >= 1e3 ? `${n0(v / 1e3)}K` : n0(v),
    unidadTr: () => `billions of ${TRR.ult} pesos`,
    milM,
    atnSerie: () => `The year with the most National Treasury Contributions (ATN) was ${TRR.atn_pico_anio}, with ${milM(TRR.atn_pico_v)} ` +
      `${TRR.ult} pesos. In ${TRR.ult}, ${milM(TRR.atn_ult)} pesos were distributed among ${TRR.n_atn_ult} provinces. Law 23,548 earmarks ` +
      `them for emergencies and financial imbalances in the provinces and does not set a formula for distributing them.`,
    atnAcum: ba => `Adding up what was received per resident from ${TRR.desde} through ${TRR.ult}, ${nom(TRR.atn_acum_max)} received the most ` +
      `ATN (${n0(TRR.atn_acum_max_v)} ${TRR.ult} pesos per resident) and ${nom(TRR.atn_acum_min)} the least (${n0(TRR.atn_acum_min_v)}). ` +
      `Buenos Aires Province received ${pct(ba.atn_pct)} of the period's ATN and has ${pct(ba.pob_pct)} of the country's population.`,
    atnAnio: (v, tot, con, sin) => con.length
      ? `In ${v}, the national government distributed ${milM(tot)} ${TRR.ult} pesos in ATN among ${con.length} provinces. Per resident, ` +
        `${nom(con[0].territorio)} received the most (${n0(con[0].atn_hab)} pesos) and ${nom(con[con.length - 1].territorio)} the least ` +
        `(${n0(con[con.length - 1].atn_hab)}).` + (sin.length ? ` No ATN went to ${lista(sin.map(nom))}.` : "")
      : `In ${v}, no ATN were assigned to provinces.`,
    trSerie: () => `Non-automatic transfers, not counting ATN, peaked in ${TRR.otras_pico_anio}, at ${milM(TRR.otras_pico_v)} ${TRR.ult} pesos. ` +
      `In ${TRR.ult} they totaled ${milM(TRR.otras_ult)}.`,
    trAcum: data => `Adding up what was received per resident from ${TRR.desde} through ${TRR.ult}, ${nom(data[0].territorio)} received the ` +
      `most non-automatic transfers not counting ATN (${n0(data[0].otras_hab)} ${TRR.ult} pesos per resident) and ` +
      `${nom(data[data.length - 1].territorio)} the least (${n0(data[data.length - 1].otras_hab)}).`,
    trAnio: (v, pais, data) => `In ${v}, non-automatic transfers not counting ATN came to ${n0(pais)} ${TRR.ult} pesos per resident on average ` +
      `nationwide. ${Mayus(nom(data[0].territorio))} received the most, ${n0(data[0].otras_hab)} per resident, and ` +
      `${nom(data[data.length - 1].territorio)} the least, ${n0(data[data.length - 1].otras_hab)}.`,
    origen: k => ORIGEN[k] || k,
    apellido,
    prAnios,
    presTexto: () => `Of the ${PRR.n} presidents since 1983, counting the interim presidents of 2001, ${PRR.amba} were born in the Buenos Aires ` +
      `Metropolitan Area (AMBA), home to ${pct(PRR.amba_pob)} of the population: ${lista(PRR.amba_nombres.map(apellido))}. Together they ` +
      `governed for ${n1(PRR.anios_amba)} of the ${n1(PRR.anios)} years, ${pct(PRR.pct_tiempo_amba)} of the time. The ${PRR.n} were born in ` +
      `${PRR.prov_distintas} different jurisdictions.`,
    presTip: (d, ini) => `<b>${d.nombre} (${ini})</b><br>${d.partido}<br>${prAnios(d)}<br>Born in ` +
      `${d.provincia.startsWith("Ciudad") ? "Buenos Aires City" : `${d.lugar_nacimiento}, ${provEs(d.provincia)}`}`,
    presLi: (d, ini) => `${d.nombre} (${ini})${d.interino ? ", interim" : ""}, ${prAnios(d)}`,
    presLugar: d => d.lugar_nacimiento === d.provincia || d.provincia.startsWith("Ciudad") ? provEs(d.provincia) : `${d.lugar_nacimiento}, ${provEs(d.provincia)}`,
    minTexto: () => `Of the ${GBR.personas} people who served as ministers or cabinet chiefs since 1983, the birthplace of ${GBR.con_dato} is known. ` +
      `Of them, ${pct(GBR.pct_amba)} were born in the Buenos Aires Metropolitan Area (AMBA), home to ${pct(PRR.amba_pob)} of the population. ` +
      `Buenos Aires City was the birthplace of ${GBR.caba} of them. ` +
      (GBR.max_gob.length > 1 ? `The cabinets with the most people born in the AMBA were those of ${lista(GBR.max_gob.map(apellido))} ` +
        `(${pct(GBR.max_gob_v)} each)` : `The cabinet with the most people born in the AMBA was that of ${apellido(GBR.max_gob[0])} ` +
        `(${pct(GBR.max_gob_v)})`) + `, and the one with the fewest, not counting the 2001 interim presidents, was that of ` +
      `${apellido(GBR.min_gob)} (${pct(GBR.min_gob_v)}). ` +
      (GBR.sin_ministro.length ? `No minister or cabinet chief was born in ${lista(GBR.sin_ministro.map(nom)).replace(/ and ([^,]+)$/, " or $1")}.` : ""),
    minInterino: p => `${bandera(COD_PROV[p.provincia])} ${apellido(p.nombre)}, born in ${provEs(p.provincia)}`,
    minNacido: p => `<br>${bandera(COD_PROV[p.provincia])} Born in ${provEs(p.provincia)}`,
    repTexto: () => `Each jurisdiction elects at least five deputies and three senators, regardless of its population, and the distribution of ` +
      `deputies still follows the 1980 census. That is why ${nom(CG.rep_min)} has one deputy seat for every ${n0(CG.rep_min_v)} residents and ` +
      `${nom(CG.rep_max)} one for every ${n0(CG.rep_max_v)}. Adding up both chambers, ${nom(CG.peso_max)} has ${n1(CG.peso_max_v)} times the ` +
      `seats its population would warrant, and ${nom(CG.peso_min)} ${n2(CG.peso_min_v)} times.`,
    pais: v => `Argentina ${v}`, ejeMil: v => n0(v / 1000) + "K",
    espNota: `The position of the majority of the group's legislators in the general vote, according to each chamber's record. Each ` +
      `legislator's group comes from the bloc recorded in the roll call, with this section's own classification. The selection of laws and ` +
      `bills is also Datina's own.`,
  });
});
})();
