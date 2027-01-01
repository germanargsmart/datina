// El perfil de provincia en inglés (docs/roadmap/INGLES.md, etapa 5, 10 de diciembre de 2026): lo que escribe el código en provincia.html
// y en las 24 páginas fijas de las provincias, con los mismos datos que el castellano (TP en scripts/partes/provincia.js, con las mismas
// claves). 03 lo publica en sitio/en/partes/provincia.js y lo piden esas 25 páginas en inglés antes de datina.js. Los nombres de los
// indicadores que llegan en castellano en las tablas (Cómo cambió su puesto, los censos y el nivel de los hospitales) salen de "valores" de
// textos.json (val). Los indicadores de las tarjetas (INDP) están en scripts/en/comun.js. Ninguna cifra va escrita a mano.
(() => {
const {nom, mes, lista, val, Mayus} = EN;
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const pl = (n, uno, varios) => `${n0(n)} ${n === 1 ? uno : varios}`;
const GRUPO = {trabajo: "Jobs", social: "Social security", economia: "Economy", salud: "Health", educacion: "Education", seguridad: "Public safety",
  poblacion: "Population and migration", gobierno: "Government", vivienda: "Housing and services", energia: "Energy",
  turismo: "Tourism and nature", capital: "The capital"};
// la capital (CAP_P en scripts/partes/provincia.js), por su medida
const CAP = {viviendas_1000: ["Homes per resident", "private homes per 1,000 residents, 2022 census"],
  alquila: ["Households renting in the capital", "% of households, 2022 census"],
  hacinamiento: ["Severe overcrowding", "% of households with more than three people per room, 2022 census"]};
const CAT = {est: "public", priv: "private", soc: "community-run or cooperative", prov: "provincial", mun: "municipal", nac: "national",
  univ: "university", mixta: "jointly run"};
EN.anotar("TXP:provincia", () => EN.textos("provincia", {
  grupo: g => GRUPO[g] ?? (() => { throw new Error(`datina, inglés: el tema ${g} del perfil no tiene inglés`); })(),
  cap: c => CAP[c.k] ?? (() => { throw new Error(`datina, inglés: la medida ${c.k} de la capital no tiene inglés`); })(),
  dato: val,
  nom: c => nom(NOMBRES[c]),
  orden: (a, b) => nom(NOMBRES[a]).localeCompare(nom(NOMBRES[b]), "en"),
  tabla: t => `Table: ${t}`,
  pais: v => ` Argentina: ${v}.`,
  // las tarjetas del perfil
  invita: "Choose a province",
  posicion: (puesto, pais, vz, ocde) => `${puesto}.${pais == null ? "" : ` Argentina: ${pais}.`}${vz ? ` That is ${vz}.` : ""}${ocde == null ? "" : ` OECD average: ${ocde}.`}`,
  capitales: (orden, n) => EN.f.puestoTxt(orden, n).replace(/ jurisdictions( with data)?$/, " capitals$1"),
  // como vecesPais en castellano: "debajo" deja solo las fracciones
  veces: (v, pais, debajo) => debajo && v / pais >= 1.5 ? "" : EN.frente(v, pais).replace(/^ \(|\)$/g, ""),
  sinTotal: "No comparable national total",
  sinDatoProv: n => `No data for ${n}: the figure is the national total.`,
  totalPais: "National total",
  capital: (cap, esCaba) => !cap ? "The capital" : esCaba ? "Buenos Aires City, among the capitals" : `Its capital, ${cap}`,
  titulo: n => n ? `${n} in numbers` : "How does your province compare with the country?",
  pestana: n => `${n} in numbers | Datina`,
  // Dónde se destaca
  destaca: "Where it stands out",
  destacaSub: n => `The profile indicators in which ${n} has one of the three highest or three lowest figures among the 24 jurisdictions. ` +
    "A high or low figure does not say whether it is good or bad.",
  destacaNada: n => `Among the profile indicators, ${n} has none of the three highest or three lowest figures among the 24 jurisdictions.`,
  // Comparar con otra provincia
  compara: "Compare with another province",
  comparaCon: n => `Compare ${n} with`,
  elegiJur: "Choose a jurisdiction",
  sinDato: "No data",
  dos: (a, b) => `${a} and ${b}`,
  conPais: t => `${t}, with the national total`,
  indicador: "Indicator",
  paisCol: "Argentina",
  comparaNota: "The same indicators as the profile, with their periods. A higher figure does not say whether it is better or worse.",
  // Cómo cambió su puesto
  puestos: "How its rank changed",
  puestosSub: n => `Where ${n} ranked among the 24 jurisdictions, every two years. The best rank is at the top (for mortality or robberies, the ` +
    `lowest figure): green if it improved and red if it worsened. The rank compares ${n} with the other jurisdictions: its figure can improve even ` +
    "when its rank falls.",
  puestoAnio: (anio, p) => `${anio}: ${ordinal(p)}`,
  ordinal,
  cambio: (dif, neutro) => !dif ? "Same rank" : `${neutro ? "Moved" : dif > 0 ? "Improved by" : "Worsened by"} ${Math.abs(dif)} ${Math.abs(dif) === 1 ? "place" : "places"}`,
  porAnio: s => `Rank by year: ${s.map(r => `${r.anio}, ${ordinal(r.puesto)}`).join(". ")}.`,
  deA: (ini, fin, num) => `In ${ini.anio} it ranked ${ordinal(ini.puesto)} (${num(ini.valor)}). In ${fin.anio}, ${ordinal(fin.puesto)} (${num(fin.valor)}).`,
  puestosNota: "More own-source revenue counts as an improvement: it means less dependence on national funds. Payroll is shown in gray because " +
    "a larger payroll is not in itself better or worse, and its 1st place goes to the highest figure.",
  // los censos 2010 y 2022
  censos: "How it changed between the 2010 and 2022 censuses",
  censosSub: (n, pv, pvPais) => `Between the 2010 and 2022 censuses, the population of ${n} ${pv >= 0 ? "grew" : "fell"} ${pct(Math.abs(pv))}, ` +
    `and the country's ${pvPais >= 0 ? "grew" : "fell"} ${pct(Math.abs(pvPais))}. These are the three census indicators that changed the most, in ` +
    "percentage points. A rise or a fall does not by itself say whether things got better or worse.",
  puntos: v => `${v > 0 ? "+" : v < 0 ? "−" : ""}${n1(Math.abs(v))} ${Math.abs(v) === 1 ? "point" : "points"}`,
  censoDeA: (r, p) => `From ${pct(r.valor_2010)} in 2010 to ${pct(r.valor_2022)} in 2022.${p ? ` Argentina: from ${pct(p.valor_2010)} to ${pct(p.valor_2022)}.` : ""}`,
  censosTabla: n => `${n} in the 2010 and 2022 censuses`,
  cambioCol: "Change",
  censosNota: "Tables from INDEC (National Institute of Statistics and Censuses) for the 2010 and 2022 censuses. The 2010 census was a de facto " +
    "census: it counted people where they were that night. The 2022 census was a de jure census: it counted them where they live. In 2022 the computer question included laptops and tablets, so part of the increase may come from the question.",
  // Grandes empresas
  empresas: "Large companies",
  empresasSub: n => `Up to three companies with a production site in ${n}, from the list of large companies kept by ARCA, the federal tax and customs agency. They are in alphabetical order. This is not a ranking by size. List reviewed in ${EN.per(R.grandes_empresas.revisado)}.`,
  empresaQue: r => `${esc(val(r.actividad))}, ${esc(EN.celda("lugar", r.lugar, "f-grandes-empresas"))}`,
  empresaFuente: r => `Source from ${r.senal_fecha.slice(0, 4)}`,
  empresasNota: n => n ? `The list has ${n} more in the province and says which ones halted production, cut back or closed a plant.` : "These are all the companies on the list in the province.",
  empresasVer: "See the map of all of them",
  lideres: "Who leads in each sector",
  lideresSub: n => `The three companies, banks or brands with the largest shares of each sector in ${n}.`,
  lideresRubro: {"petróleo": "Oil production", "gas": "Gas production", "nafta y gasoil": "Gasoline and diesel sales", "bancos": "Bank branches", "autos nuevos": "New car registrations"},
  lideresPer: r => { const p = x => EN.per(mesPer(x)); return r.desde === r.hasta ? p(r.hasta) : `${p(r.desde)} through ${p(r.hasta)}`; },
  lideresFuente: "Sources: Secretariat of Energy, Central Bank and DNRPA, the motor vehicle registry.",
  lideresVer: "See the map for each sector",
  // Escuelas y hospitales
  cat: Object.fromEntries(Object.entries(CAT).map(([k, v]) => [k, [v, v]])),
  mes: (m, a) => `${mes(m)} ${a}`,
  pl,
  lista,
  estSub: (n, fp, fr) => `Primary and secondary schools and public hospitals with inpatient care in ${n}, on the map of the National ` +
    `Geographic Institute (IGN). Schools from the official school register${fp ? ` as of ${fp}` : ""} and hospitals from the federal registry of health facilities${fr ? ` as of ${fr}` : ""}.`,
  hospital: (cat, niv, det) => Mayus(`${cat ? cat + " " : ""}${niv === "ESCIG" ? "general" : niv === "ESCIESM" ? "mental health" : "specialized"} hospital with inpatient care` +
    `${det ? `: ${det.charAt(0).toLowerCase() + det.slice(1)}` : ""}`),
  escuela: (cat, p, s, tec, rural) => Mayus(`${[cat, rural ? "rural" : "", lista([p ? "primary" : "", tec ? "technical secondary" : s ? "secondary" : ""].filter(Boolean))]
    .filter(Boolean).join(" ")} school`),
  notaPunto: (r, dep, fuera) => {
    if (r.u === "c") return "Location not confirmed: the source places it far from its department and no official source confirms where it is. It is not shown on the map.";
    if (r.u === "n") return "The source does not give its location. It is not shown on the map.";
    const partes = [];
    if (r.cor === "p") partes.push(`Location corrected by Datina: the source placed it somewhere else, so ${r.u === "m" ? "its street address" : "the center of its town"} was used, from Georef (IGN).`);
    else if (r.cor === "a") partes.push(`Location added by Datina: the source did not give one, so ${r.u === "m" ? "its street address" : "the center of its town"} was used, from Georef (IGN).`);
    else if (r.u === "m") partes.push("Location taken from its street address with Georef (IGN): the source gave only the center of its town.");
    else if (r.u === "a") partes.push("Approximate location: the source gives the center of its town, not the building.");
    if (r.cor === "d") partes.push(`Department corrected by Datina: the source lists it in another one, but the place is in ${dep}, according to Georef (IGN).`);
    if (r.fk) partes.push(`The source's point falls ${pl(r.fk, "km", "km")} from the department where it is listed.`);
    if (fuera) partes.push("It falls outside the site's department map.");
    return partes.join(" ");
  },
  sinMapa: "The map could not be loaded. The search and the table by department have the same data.",
  noCargo: n => `The schools and hospitals of ${n} could not be loaded.`,
  reintentar: "Try again",
  sinPunto: n => `${n0(n)} not on the map: ${n === 1 ? "it is" : "they are"} in the search`,
  nivel: n => n === "p" ? " with primary grades" : n === "s" ? " with secondary grades" : " (primary and secondary)",
  ningunoEst: (n, esE, nivel) => `${n} has no ${esE ? "schools" + nivel : "public hospitals with inpatient care"} in these sources.`,
  leadE: (n, total, nivel, cats, rurales, top) => `${n} has ${pl(total, "mainstream school", "mainstream schools")}${total === 1 ? nivel.replace("primary and secondary", "primary or secondary") : nivel}: ` +
    lista(cats.map(([k, v]) => `${n0(v)} ${CAT[k]}`)) + `. Of them, ${pct(rurales / total * 100)} ${rurales === 1 && total === 1 ? "is" : "are"} rural.` +
    (top ? ` The department with the most is ${top[0]}, with ${n0(top[1])}.` : ""),
  leadH: (n, total, cats, ti, deps, sinH) => `${n} has ${pl(total, "public hospital", "public hospitals")} with inpatient care: ` +
    lista(cats.map(([k, v]) => `${n0(v)} ${CAT[k]}`)) + ". " +
    `${!ti ? "None has" : ti === total ? (ti === 1 ? "It has" : "All have") : `Of them, ${n0(ti)} ${ti === 1 ? "has" : "have"}`} intensive care. ` +
    (deps > 1 ? (sinH ? `There are none in ${n0(sinH)} of its ${n0(deps)} departments.` : "Every one of its departments has at least one.") : ""),
  colsE: ["Schools", "With primary", "With secondary", "Private", "Rural"],
  colsH: ["Hospitals", "Provincial", "Municipal", "Other public", "With intensive care"],
  departamento: "Department",
  estTabla: (n, esE, nivel) => `${esE ? "Schools" + nivel : "Public hospitals with inpatient care"} in ${n}, by department`,
  estNota: (n, padron, refes, aprox, corr, sinConf) => "Schools: the mainstream education locations with primary or secondary grades in the Official " +
    `Register of Educational Establishments (Ministry of Human Capital${padron ? `, ${padron}` : ""}), located with the National Education Map. ` +
    "Two locations can share a building, and one location can offer both levels. Hospitals: the public facilities with inpatient care in the Federal Registry " +
    `of Health Facilities (Ministry of Health${refes ? `, ${refes}` : ""}), excluding residences for older people. In ${n}, ` +
    `${pl(aprox, "school has", "schools have")} an approximate location (the center of the town)` +
    (corr.length ? `, Datina corrected or added ${lista(corr.map(([k, v]) => k === "p" ? pl(v, "location", "locations") : pl(v, "department", "departments")))} by hand with Georef (IGN)` : "") +
    (sinConf ? ` and ${sinConf === 1 ? "one is not shown" : `${n0(sinConf)} are not shown`} because no official source confirms where ${sinConf === 1 ? "it is" : "they are"}` : "") +
    ". Base map: National Geographic Institute (IGN). Satellite imagery: Esri, Maxar and Earthstar Geographics. ",
  descargar: n => `Download the table for ${n} (CSV)`,
  mapaNombre: (n, cuantos, esE) => `Map of ${n} with ${n0(cuantos)} ${esE ? "schools" : "public hospitals"}. With the keyboard, the arrow keys move it and ` +
    "the plus and minus keys zoom in and out. The same information is in the search and in the table by department.",
  coinciden: n => n ? `${pl(n, "match", "matches")}${n > 15 ? ": the first 15" : ""}` : "No school or hospital matches.",
  departamentoDe: d => `${d} department.`,
  cerrar: "Close",
  // los créditos del mapa (Leaflet)
  ign: "National Geographic Institute (IGN)",
  imagen: "Imagery: Esri, Maxar, Earthstar Geographics",
  // el pie: el CSV del perfil y la cita
  csvCols: ["topic", "indicator", "detail", "value", "national", "rank", "out_of", "chart"],
  descargado: "Profile downloaded",
  cita: (n, url, hoy) => `Datina (${hoy.getFullYear()}). ${n} in numbers. ${url}. Accessed ${mes(hoy.getMonth() + 1)} ${hoy.getDate()}, ${hoy.getFullYear()}.`,
  citaOk: "Citation copied",
  citaMal: "Could not copy",
  citar: "Copy citation",
}));
})();
