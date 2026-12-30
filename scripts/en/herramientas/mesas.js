// Elecciones por mesa en inglés: los textos de scripts/mesas.js, con las mismas claves. Los partidos, las alianzas, las listas, las personas y los lugares
// quedan en castellano. Se traduce lo que no es un nombre propio ("Otros partidos", "Circunscripción 5", "Capital y 3 más"): va en LISTAS, FUERZAS y
// seccion(). Los nombres que quedan están en scripts/en/mesas_nombres.txt: uno que no está ahí ni acá frena el armado (scripts/ingles.py).
// Vocabulario: "votes cast for candidates" (votos positivos), "registered voters" (electores del padrón), "final count" y "provisional count"
// (escrutinio definitivo y provisorio), "electoral circuit" (circuito), "polling station" (mesa) y "constituency" (circunscripción)
(() => {
  const lista = a => a.length < 3 ? a.join(" and ") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const uno = {presidente: "a president", diputados: "national deputies", senadores: "national senators", gobernador: "a governor"};
  const para = {presidente: "president", diputados: "national deputy", senadores: "national senator", gobernador: "governor"};
  const rec = {definitivo: "final", provisorio: "provisional"};
  const base = {hasta2001: "Ernesto Calvo's database", desde2003: "PolAr, based on Andy Tow's Atlas Electoral"};
  const division = {circuitos: ["electoral circuit", "electoral circuits"], secciones: ["electoral section", "electoral sections"], departamentos: ["department", "departments"],
    jurisdicciones: ["jurisdiction", "jurisdictions"], circunscripciones: ["constituency", "constituencies"]};
  const lugar = {pais: " in the country", mesa: " at this polling station", circuito: " in this circuit", seccion: " in this section", departamento: " in this department",
    comuna: " in this comuna", circunscripcion: " in this constituency", jurisdiccion: " in this jurisdiction", "": ""};
  const falta = "some polling stations were not entered on election night, and the provisional count leaves out votes cast abroad and in prisons";
  // lo que no es el nombre de una lista
  const LISTAS = {
    "''Otros'' (est.)": "Others (est.)", "Otros": "Others", "Otros partidos": "Other parties", "Varios": "Various", "Votos varios": "Various votes",
    "Partidos varios (PDP-PL)": "Various parties (PDP-PL)", "Otras listas sin detalle en la fuente": "Other lists, not broken down in the source",
    "Otros, en blanco o no atribuido": "Others, blank or unassigned", "Sin desagregar / otros": "Not broken down / others", "Electores independientes": "Independent electors",
    "Listas «Ferrocarril» (San Juan)": "“Ferrocarril” lists (San Juan)", "Independientes": "Independents", "Independientes (Peña)": "Independents (Peña)",
    "Frente Justicialista Renovador (y sus variantes provinciales)": "Frente Justicialista Renovador (and its provincial variants)",
    "UCR de Tucumán (rotulada «Unión Cívica Radical» por Cantón)": "UCR de Tucumán (labeled “Unión Cívica Radical” by Cantón)",
    "Convergencia Socialista (+ Columna Repetida 0146 en la Fuente)": "Convergencia Socialista (plus column 0146, repeated in the source)",
    "Radicales opositores (Tucumán) = UCR de Alvear": "Opposition Radicals (Tucumán), Alvear's UCR", "Radical situacionista (Comité Nacional)": "Pro-government Radicals (Comité Nacional)",
    "Partido Laborista y Unión Cívica Radical Junta Renovadora": "Partido Laborista and Unión Cívica Radical Junta Renovadora",
    "Unión Cívica Radical Antipersonalista y Partido Socialista Independiente": "Unión Cívica Radical Antipersonalista and Partido Socialista Independiente",
    "Partido Demócrata · Antonio Santamarina (h)": "Partido Demócrata · Antonio Santamarina (son)", "Partido Demócrata · Raúl Gailhac (h)": "Partido Demócrata · Raúl Gailhac (son)",
    "Partido Demócrata · Emilio Olmos (hijo)": "Partido Demócrata · Emilio Olmos (son)", "Partido Demócrata · Nicolás Avellaneda (n)": "Partido Demócrata · Nicolás Avellaneda (grandson)"
  };
  const FUERZAS = {
    "Otras fuerzas": "Other parties", "Partidos varios": "Various parties", "Independientes": "Independents",
    "Independientes (Comité Independiente y otras listas)": "Independents (Comité Independiente and other lists)", "Mov. populares provinciales": "Provincial popular movements",
    "Peronismo": "Peronism", "Socialismo y frentes progresistas": "Socialism and progressive fronts",
    "Conservadores (PDN, Concordancia y demócratas provinciales)": "Conservatives (PDN, Concordancia and provincial Democrats)",
    "Partidos Conservadores": "Conservative parties", "Partidos conservadores (PD y afines)": "Conservative parties (PD and similar parties)",
    "Partido Demócrata Nacional (Conservadores)": "Partido Demócrata Nacional (Conservatives)", "PRO, Cambiemos y Juntos por el Cambio": "PRO, Cambiemos and Juntos por el Cambio",
    "Radicalismo disidente": "Dissident Radicals", "Radicalismo Antipersonalista": "Antipersonalist Radicals", "Miguel Laurencena (Radicales disidentes)": "Miguel Laurencena (dissident Radicals)",
    "Demócrata Progresista (Sin fórmula presidencial)": "Demócrata Progresista (no presidential ticket)", "Carlos Menem (Frejupo y aliados)": "Carlos Menem (Frejupo and allies)",
    "Carlos Menem (PJ y aliados)": "Carlos Menem (PJ and allies)", "Juan Domingo Perón (FREJULI y FIP)": "Juan Domingo Perón (FREJULI and FIP)",
    "Juan Domingo Perón (Laborismo y UCR-JR)": "Juan Domingo Perón (Laborismo and UCR-JR)", "Frente Renovador y UNA": "Frente Renovador and UNA",
    "Unión por Córdoba y Hacemos": "Unión por Córdoba and Hacemos"
  };
  // en el medio de una frase, en minúscula lo que no es un nombre propio ("and other parties in 2")
  const enFrase = n => ["Other parties", "Various parties", "Independents", "Others", "Various", "Provincial popular movements", "Conservative parties"].includes(n) ? n.charAt(0).toLowerCase() + n.slice(1) : n;
  // varios partidos con los mismos candidatos: "A, con B, C y D". El "y" que se traduce es el que une dos partidos, no el de adentro de un nombre
  const juntos = s => {
    const i = s.indexOf(", con ");
    if (i < 0) return s;
    const l = s.slice(i + 6), j = l.replace(/ y (Desarrollo|Principios|del Pueblo|la Independencia)/g, " _ $1").lastIndexOf(" y ");
    return `${s.slice(0, i)}, with ${j < 0 ? l : `${l.slice(0, j)} and ${l.slice(j + 3)}`}`;
  };
  const seccion = s => s === "CABA" ? "Buenos Aires City" : s === "Sin dato por departamento" ? "No data by department"
    : s.replace(/^Circunscripción (\d+)(\.ª)?/, "Constituency $1").replace(/^Circ\. 0?(\d+)/, "Constituency $1").replace(/^Sección (\d+)$/, "Section $1").replace(/^(.*) y (\d+) más$/, "$1 and $2 more")
      .replace(/^(Comuna .*) y ([^,]*)$/, "$1 and $2").replace(/^CHASCOMUS y LEZAMA$/, "CHASCOMUS and LEZAMA");
  const sinCodigo = c => c === "NA" || c === "S/D" || c === "" ? "with no code" : c;
  // las representaciones que en el padrón llevan el nombre del país
  const CIUDAD = {Mexico: "Mexico City", Guatemala: "Guatemala City", Panama: "Panama City", Kuwait: "Kuwait City", Tunisia: "Tunis", Ethiopia: "Addis Ababa", Senegal: "Dakar"};
  const LOS = /^(United |Netherlands|Philippines|Dominican Republic|Czech Republic)/;
  const el = pais => LOS.test(pais) ? "the " + pais : pais;
  DATINA_HERR.en("mesas", {
    idioma: "en-US",
    orden: "en",
    lista,
    nombreLista: s => LISTAS[s] ?? juntos(s),
    nombreFuerza: s => FUERZAS[s] ?? s,
    nombreSeccion: seccion,
    cargos: {presidente: "President", diputados: "National deputies", senadores: "National senators", gobernador: "Governor"},
    jefe: "Head of government",
    sinFuente: "An election was held here, but no source with its result was found",
    noEligio: cargo => `It did not elect ${uno[cargo]} in this election`,
    soloProvincia: etiqueta => `${etiqueta}, by province only`,
    todoPais: "Whole country",
    elegi: {provincia: "Choose a province", seccion: "Choose a section", circuito: "Choose a circuit"},
    ejemplo: "For example, 1234",
    sinMesas: "No polling stations",
    sinDatos: "No data",
    sinDatosEleccion: "No data",
    toda: {provincia: "Whole province", seccion: "Whole section", circuito: "Whole circuit"},
    circuito: c => `Circuit ${sinCodigo(c)}`,
    mesa: m => m === "Extranjeros y personas privadas de libertad" ? "Foreign residents and people in prison" : `Polling station ${m || "with no number"}`,
    cifras: {mesas: "Polling stations", electores: "Registered voters", votaron: "People who voted", participacion: "Turnout"},
    votos: {region: "Votes by list", titulo: "Votes for each list and their share of the votes cast for candidates", lista: "List", votos: "Votes", dePositivos: "of votes cast for candidates"},
    otros: {
      blancos: (n, p) => `${n} blank (${p})`,
      nulos: (n, solo, p) => `${n} null (${p})`,
      recurridos: (n, solo, p) => `${n} under appeal, challenged or cast by election security forces (${p})`,
      frase: l => `Other votes, as a share of everyone who voted: ${l.join(", ")}.`
    },
    tabla: {sinDato: "no data", sinResultado: "no result", primera: "First place", segunda: "Second place"},
    partes: {
      jurisdiccion: ["How did each jurisdiction vote?", "Jurisdiction"],
      seccion: ["How did each electoral section vote?", "Section"],
      departamento: ["How did each department vote?", "Department"],
      comuna: ["How did each comuna vote?", "Comuna"],
      circunscripcion: ["How did each constituency vote?", "Constituency"],
      circuito: ["How did each electoral circuit vote?", "Circuit"],
      mesa: ["How did each polling station vote?", "Polling station"]
    },
    historia: {
      titulo: {circuito: "How did this circuit vote in each election?", seccion: "How did this section vote in each election?"},
      sub: cargo => `${cargo}. The two lists with the most votes in each election, with their share of the votes cast for candidates. Lists change names and alliances from one election to the next.`,
      eleccion: "Election",
      noFigura: "Not listed under this code in that election",
      falla: {circuito: "This circuit's history could not be downloaded. The results of this election are complete. Choosing another place will try again.",
        seccion: "This section's history could not be downloaded. The results of this election are complete. Choosing another place will try again."}
    },
    cobertura: (prov, p) => `${prov ? `In ${prov}` : "Nationwide"}, the polling stations in the provisional count add up to ${p} of the votes cast for candidates in the final count: ${falta}.`,
    sub: (cargo, etiqueta, fecha, recuento) => `${cargo}, ${etiqueta}.${fecha ? ` The vote was held on ${fecha}.` : ""}${recuento ? ` ${recuento === "definitivo" ? "Final" : "Provisional"} count.` : ""}`,
    frases: {
      masVotada: (donde, a, pa, b, pb) => `The list with the most votes${lugar[donde]} was ${enFrase(a)}, with ${pa} of the votes cast for candidates. ${b} came second, with ${pb}.`,
      sinTotal: cargo => `Each jurisdiction votes for its own lists for ${para[cargo]}, so there is no nationwide total by list. Choose a province to see its lists.`
    },
    notas: {
      sinDefinitivo: "The final count could not be downloaded: this is the sum of the polling stations in the provisional count.",
      defAparte: "Final count of each jurisdiction. In this election it does not include votes cast abroad or in prisons, which are shown separately below.",
      defCon: "Final count of each jurisdiction, including the votes its registered voters cast abroad and in prisons.",
      totalAparte: "The national total adds up the final counts of the jurisdictions. It does not include votes cast abroad and in prisons: the National Electoral Chamber published them separately, and they are shown below.",
      totalCon: "The total for each jurisdiction includes the votes its registered voters cast abroad and in prisons.",
      fuente: f => `These votes come from ${f}. No official count has been published as data.`,
      deptos: (solo, b) => `${solo ? "This result is" : "The department results are"} not the final count: ${solo ? "it comes" : "they come"} from ${base[b]}, and ${solo ? "the departments " : ""}may not add up exactly to the jurisdiction's total.`,
      mesaPorMesa: r => `${r === "definitivo" ? "Final" : "Provisional"} count, by polling station.`,
      provisorio: (p, prov) => `Provisional count, the only one published by polling station.${p ? ` The polling stations add up to ${p} of the votes cast for candidates in the final count of ${prov}: ${falta}.` : ""}`,
      masVotos: "This polling station recorded more votes than registered voters. It may be a data-entry error in the tally report sent on election night, which the final count corrects.",
      mesaSin: r => `This polling station has no result in the ${rec[r]} count.`,
      mesasSin: (n, total, r) => `${n} of ${total} polling stations ${n === "1" ? "has" : "have"} no result in the ${rec[r]} count and ${n === "1" ? "is" : "are"} left out of the turnout.`,
      nivel: "For this election, there is no data below the jurisdiction level that can be published.",
      fuenteDe: (f, noOficial) => `${noOficial ? "No official count has been published online. " : ""}Source: ${f}.`,
      noOficial: l => `For ${lista(l)}, no official count has been published online: ${l.length === 1 ? "its result comes" : "their results come"} from another source, named when you choose ${l.length === 1 ? "it" : "each one"}.`,
      sinFuente: (l, anio) => `${lista(l)} also voted in ${anio}, but no source with ${l.length === 1 ? "its result" : "their results"} was found.`
    },
    bajar: {
      definitivo: "Download the final count by jurisdiction (CSV)",
      jurisdicciones: "Download the table by jurisdiction (CSV)",
      mesas: prov => `Download the results by polling station for ${prov} (CSV)`,
      departamentos: prov => `Download the results by department for ${prov} (CSV)`
    },
    resultados: l => `Results: ${l}.`,
    exterior: {
      titulo: "How did people vote abroad and in prisons?",
      aparte: "The National Electoral Chamber published the votes of Argentines living abroad and of people in prison separately, in two spreadsheets titled “consulta provisoria de totales” (provisional totals). They are not added to the national total above: the official records of the jurisdictions say they do not include them.",
      afuera: "Argentines living abroad",
      carceles: "People in prison",
      sumado: "For this election, the National Electoral Chamber does not publish the votes cast abroad or by people in prison separately: they are included in the final count of each jurisdiction, which is the total above. The polling stations in the provisional count leave them out.",
      sinDefinitivo: "The provisional count leaves out votes cast abroad and by people in prison, and the final count of this election has not been published as data.",
      cuantos: "How many Argentines can vote in each country?",
      padron: anio => `The National Electoral Chamber's ${anio} voter roll: each polling station abroad, with its country, its consulate and the jurisdiction where each registered voter's vote counts. The votes from each country are not published: the Chamber reports all the votes from abroad for a jurisdiction as a single polling station.`,
      pais: "Country",
      cargando: "Loading the voter roll",
      soloPara: anio => `The country-by-country voter roll for Argentines abroad has been published only for ${anio || "one election"}.`,
      otras: n => `${n} other jurisdictions`,
      frase: (pais, n, p, total, mesas, reps, cons) => `In ${el(pais)}, ${n} ${n === "1" ? "Argentine" : "Argentines"} can vote (${p} of the ${total} who can vote abroad), at ${mesas} ${mesas === "1" ? "polling station" : "polling stations"} in ${cons.length === 1 ? "one consulate or embassy" : `${reps} consulates or embassies`}: ${lista(cons.map(c => c === pais ? CIUDAD[c] ?? c : c))}. Their votes count in the jurisdiction of their last address in Argentina.`,
      region: pais => `Registered voters in ${el(pais)} by jurisdiction`,
      caption: pais => `Registered voters in ${el(pais)} by the jurisdiction where their votes count`,
      cols: ["Jurisdiction", "Registered voters"],
      falla: "The voter roll for Argentines abroad could not be downloaded. The results of this election are complete."
    },
    tip: {
      sinDepartamento: "No data for this department in this election",
      territorio: "National territory (not yet a province): it did not elect a president or deputies",
      sinDato: "No data for this place in this election",
      zona: "Area with no circuit on the circuit map",
      zonaPropia: "Area with no circuit of its own",
      sinMesas: "No polling stations in this election",
      sinVotosSeccion: "No votes anywhere in the section in this election",
      sinCargarSeccion: "No votes entered in the provisional count anywhere in the section. The jurisdiction's final count does include them",
      sinPropias: "No polling stations of its own: people who live here vote in another circuit. The stripes show the result of the whole section:",
      sinDepartamentoDe: prov => `${prov}, no data by department`,
      circuitos: (l, mas) => `Circuits ${l.map(sinCodigo).join(", ")}${mas ? " and others" : ""}`,
      sinVotos: "No votes in this election",
      sinCargar: "No votes entered in the provisional count: the stripes show the result of the whole section",
      valor: (nombre, p) => `${nombre}: ${p}`,
      participacion: p => `Turnout: ${p}`
    },
    leyenda: {
      gana: noche => `Number of places where each party or list got the most votes. A ${noche ? "lighter" : "darker"} shade means a higher share of the votes cast for candidates.`,
      desde: c => `less than ${c}%`,
      hasta: c => `${c}% or more`,
      resto: (n, lugares) => `${n} other ${n === "1" ? "party leads" : "parties lead"} in ${lugares} ${lugares === "1" ? "place" : "places"}.`,
      menos: c => `Less than ${c}%`,
      entre: (a, b) => `${a}% to ${b}%`,
      partCircuito: "Turnout: people who voted per 100 registered voters, at polling stations with a result",
      part: "Turnout: people who voted per 100 registered voters",
      fuerza: f => `${f}: share of the votes cast for candidates`,
      rayas: "No polling stations of its own: result of its whole section",
      gris: {territorio: "No data, or a national territory (not yet a province), which did not vote", sinDato: "No data for this election", senadores: "Did not elect senators in this election",
        sinMesas: "No polling stations in this election", sinCargar: "No polling stations, or no votes entered in the provisional count"}
    },
    mapa: {
      titulo: {gana: clase => `Who won in each ${division[clase][0]}?`, part: clase => `What was the turnout in each ${division[clase][0]}?`, fuerza: () => "Where did each party get the most votes?"},
      sub: (cargo, etiqueta, recuento, l) => `${cargo}, ${etiqueta}${recuento ? `, ${rec[recuento]} count by polling station` : ""}. ${l}. Tap or click a place to see its results.`,
      nombre: (donde, frase) => `Map of ${donde}. ${frase} The same results are in the tables below.`,
      estaSeccion: "this section",
      conDatos: n => `the ${n} jurisdictions with data`,
      todoPais: "the whole country",
      ganaUna: (donde, l, p) => `In ${donde}, the list with the most votes was ${enFrase(l)}, with ${p} of the votes cast for candidates.`,
      gana: (donde, a, na, total, clase, b, nb) => `In ${donde}, ${enFrase(a)} got the most votes in ${na} of ${total} ${division[clase][1]}${b ? `, and ${enFrase(b)} in ${nb}.` : "."}`,
      part: (donde, clase, mediana, min, max) => `In ${donde}, turnout was ${mediana} or more in half of the ${division[clase][1]}. The lowest was ${min} and the highest was ${max}.`,
      partUna: (donde, p) => `In ${donde}, turnout was ${p}.`,
      sinPart: "The data for this election does not include the number of registered voters in each place, so the turnout map has no color.",
      fuerza: (donde, f, p) => `In ${donde}, ${enFrase(f)} got ${p} of the votes cast for candidates.`,
      hastaSeccion: l => `In ${lista(l)}, the map for this election goes down only to the section: the codes used then do not match the circuit map.`,
      hastaDepto: l => `In ${lista(l)}, the map goes down only to the department, with boundaries from the National Geographic Institute: the National Electoral Chamber does not allow its circuit map to be downloaded. The tables do go down to each circuit and polling station.`,
      sinCircuito: (prov, p) => `In ${prov}, the circuits of ${p} of the people who voted are not on the map.`,
      fuente: f => `The votes come from ${f}. No official count has been published as data.`,
      deptos: b => `The department results come from ${base[b]}, not from the final count.`,
      reune: (n, p) => `There is data for ${n} ${n === 1 ? "jurisdiction, with" : "jurisdictions, which add up to"} ${p} of the votes in the published national result of that election.`,
      pasa: p => `These figures add up to ${p} of the votes in the published national result of that election: the two sources do not match exactly.`,
      suma: (prov, p) => `In ${prov}, this database adds up to ${p} of the votes cast for candidates in the final count.`,
      lejos: (n, prov) => `In ${n === 1 ? prov : `${n} jurisdictions`}, this database does not add up to the final count: the difference is more than 3%.`,
      enteras: l => `In ${lista(l)}, there are no results by department for this election, so the whole jurisdiction has a single color.`,
      caba: "Buenos Aires City has a single color: its data is by constituency, and those boundaries have not been published.",
      verToda: prov => `See all of ${prov}`,
      verPais: "See the whole country"
    },
    avisos: {
      sinFuente: (prov, cargo, anio) => `${prov} elected ${uno[cargo]} in ${anio}, but no source with the result was found. Showing the whole country.`,
      motivo: (prov, motivo) => `${prov}: ${motivo.charAt(0).toLowerCase()}${motivo.slice(1)}. Showing the whole country.`,
      noVoto: (prov, cargo, anio) => `${prov} did not elect ${uno[cargo]} in ${anio}. Showing the whole country.`,
      mesa: m => `There is no polling station ${m} in that circuit in this election. Showing the circuit. Polling station numbers change in each election.`,
      circuito: c => `Circuit ${sinCodigo(c)} is not listed under that code in this election. Showing the section.`,
      seccion: "That section is not listed in this election. Showing the province."
    },
    buscar: {
      nada: (m, prov) => `There is no polling station ${m} in ${prov} in this election.`,
      falla: "The table for this province could not be downloaded. Please try again."
    },
    cargando: "Loading the results.",
    fallas: {
      resultados: "The results could not be loaded.",
      tabla: "The table for this election could not be downloaded. It may be a connection problem.",
      herramienta: "The tool could not be loaded.",
      indice: "The list of elections could not be loaded. It may be a connection problem.",
      volver: "Try again"
    }
  });
})();
