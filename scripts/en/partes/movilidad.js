// La página Movilidad en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/movilidad.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/movilidad.js y lo pide sitio/en/movilidad.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus rótulos
// de TXP.movilidad.
(() => {
const {per, nom, mes, lista} = EN;
// "enero y noviembre de 2026" (lo que va del año de los patentamientos): "January and November 2026"
const MESES_ES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const entre = s => { const m = String(s).match(/^(\S+) y (\S+) de (\d{4})$/);
  if (!m || !MESES_ES.includes(m[1]) || !MESES_ES.includes(m[2])) throw new Error(`datina, inglés: "${s}" no es "mes y mes de año" (movilidad)`);
  return `${mes(MESES_ES.indexOf(m[1]) + 1)} through ${mes(MESES_ES.indexOf(m[2]) + 1)} ${m[3]}`; };
// "03/12/2026", el último día de la SUBE: "December 3, 2026"
const dia = s => { const [d, m, a] = String(s).split("/"); return `${mes(+m)} ${+d}, ${a}`; };
const masMenos = v => v < 0 ? "fewer" : "more";
// la provincia de un dato que se deja afuera, con su motivo ("distorsiones" de textos.json, como notaDist)
// (con la tabla de las provincias: TX se evalúa antes de que datina.js defina NOMBRES)
const codigo = t => T.empleo_provincias.find(d => d.territorio === t)?.codigo_indec;
const sinContar = (clave, terrs) => terrs.length ? `, not counting ${lista(terrs.map(nom))}: ${terrs.map(t => EN.f.notaDist(clave, codigo(t))).join(". ")}` : "";
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const su = R.sube, au = R.autos;
  return {
    // la cifra destacada ya dice las tarjetas del último mes: el texto empieza por cómo cambió en un año
    sube: (su.var_anual == null ? "" : `On a typical weekday in ${per(su.mes)}, ${pct(Math.abs(su.var_anual))} ${masMenos(su.var_anual)} ` +
      `distinct SUBE cards were used than in ${per(su.mes_prev)}. `) +
      `In the first weekdays of March 2020, before the COVID-19 lockdown, ${n2(su.pre_millones)} million cards were used each weekday` +
      (su.vs_pre == null ? ". " : `. In ${per(su.mes)}, ${pct(Math.abs(su.vs_pre))} ${masMenos(su.vs_pre)} were used. `) +
      `SUBE, the Single Electronic Ticket System, works in the Buenos Aires metropolitan area and in dozens of cities across the country, ` +
      `but not in those that have their own payment system.`,
    // la cifra destacada ya dice las motos y los autos del último año: el texto empieza por lo que va del año
    patentes: `From ${entre(au.ytd)}, registries across the country recorded ${pct(Math.abs(au.ytd_var))} ${masMenos(au.ytd_var)} new ` +
      `cars than in the same months a year earlier. The series high for cars was in ${au.max_anio}, with ${n0(au.max)}, and the low in ` +
      `${au.min_anio}, with ${n0(au.min)}. The car series counts all motor vehicles, including pickups and trucks.` +
      (au.moto_excluidos.length ? ` The ${au.anio} motorcycle total leaves out the figure for ${lista(au.moto_excluidos.map(nom))}, which the ` +
        `next chart flags as a probable error in the source.` : ""),
    // la cifra destacada ya dice los autos cada 1.000 habitantes del país: el texto empieza por los extremos
    "patentes-prov": `In ${au.anio}, ${nom(au.top)} had the most new cars registered per 1,000 residents (${n1(au.top_v)}) and ` +
      `${nom(au.low)} the fewest (${n1(au.low_v)}). Each registration counts in the province of the registry office, which is not always ` +
      `where the vehicle is used. For motorcycles, the highest figure was in ${nom(au.moto_top)} ` +
      `(${n1(au.moto_top_v)})${sinContar("patentamientos_provincias.motos_1000", au.moto_excluidos)}. The national average for motorcycles ` +
      `was ${n1(au.motos_pais_1000)} per 1,000 residents${au.moto_excluidos.length ? `, also without ${au.moto_excluidos.length > 1 ? "those figures" : "that figure"}` : ""}.`,
  };
});
// la interpretación de los combustibles, que está en LEAD del núcleo: por provincia, mes a mes o año por año
EN.anotar("LEAD", () => {
  const CB = R.combustibles;
  return {
    combustibles: (p, v) => {
      const nombre = p === "gasoil" ? "diesel" : "regular gasoline", alto = CB[p + "_alto"], bajo = CB[p + "_bajo"];
      if (v === "anio") {
        // el último año contra el más caro y el más barato, sin nombrar dos veces el mismo año
        const a = CB.anual_ult, ini = CB.anual_ini, maxA = CB[p + "_anual_max_anio"], minA = CB[p + "_anual_min_anio"], ps = x => `${n0(x)} pesos`;
        const ext = [maxA !== a ? `the most expensive year was ${maxA}, at ${ps(CB[p + "_anual_max"])} a liter` : "",
          minA !== a ? `the cheapest was ${minA}, at ${ps(CB[p + "_anual_min"])}` : ""].filter(Boolean);
        return `In ${a}, a liter of ${nombre} cost an average of ${ps(CB[p + "_anual"])} at the pump (the average of each month's median)` +
          (a === maxA ? `, the highest price since ${ini}, adjusted for inflation` : a === minA ? `, the lowest price since ${ini}, adjusted for inflation` : "") + "." +
          (ext.length ? ` In ${a} pesos, ${ext.join(", and ")}.` : "") +
          (ini !== maxA && ini !== minA ? ` In ${ini}, the first full year of the series, it cost ${ps(CB[p + "_anual_real_ini"])}.` : "");
      }
      // el máximo en pesos del último mes se nombra una sola vez: puede ser el primer mes, el último u otro
      const mx = CB[p + "_max_real_mes"];
      // la cifra destacada ya dice el precio de la nafta en el último mes: la vista mes a mes empieza por cuánto cambió desde el primer mes
      if (v === "mes") return `In ${per(CB.mes)} pesos, the median pump price of ${nombre} ${EN.cambio((CB[p] / CB[p + "_ini_real"] - 1) * 100)} ` +
        `from ${per(CB.ini)}, when it cost ${n0(CB[p + "_ini_real"])} pesos a liter${mx === CB.ini ? ", the highest price in the series" : ""}.` +
        (mx === CB.mes ? ` The ${per(CB.mes)} price is the highest in the series.` : mx !== CB.ini ? ` The highest was in ${per(mx)}, at ${n0(CB[p + "_max_real"])} pesos.` : "");
      // y la vista por provincia, por la variación en un año (la mediana del país se dice solo para el gasoil, que no tiene cifra destacada)
      return `In ${per(CB.mes)}, the median pump price of ${nombre} was ${pct(Math.abs(CB[p + "_var"]))} ${CB[p + "_var"] >= 0 ? "higher" : "lower"} ` +
        `than in ${per(CB.mes_antes)}. Adjusted for inflation, it ${CB[p + "_var_real"] >= 0 ? "rose" : "fell"} ${pct(Math.abs(CB[p + "_var_real"]))}. ` +
        (p === "gasoil" ? `Half of the country's gas stations sold ${nombre} for more than ${n0(CB[p])} pesos a liter and half for less. ` : "") +
        `The highest median was in ${nom(alto[0])} (${n0(alto[1])} pesos a liter) and the lowest in ${nom(bajo[0])} (${n0(bajo[1])}). ` +
        `Stations report late: ${per(CB.mes)} is the latest month in which nearly all of them reported.`;
    },
  };
});
// lo de la parte de esta página (scripts/partes/movilidad.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("movilidad", () => {
  const su = R.sube, au = R.autos, CB = R.combustibles;
  // rutas y trenes (docs/roadmap/TRANSPORTE.md). "Highway" es la ruta nacional, "road" la provincial y "track", la vía
  const VIAL = R.vial, TREN = R.trenes, VH = VIAL.historia.filas, VRT = VIAL.rutas.top, TVK = TREN.vias.km, TMP = TREN.mapa;
  const M = v => sin0(n1(v / 1e6)), km = v => `${n0(v)} km`, h = a => VH.find(f => f[0] === a);
  const fecha = (([d, , m, , a]) => `${mes(MESES_ES.indexOf(m) + 1)} ${d}, ${a}`)(VIAL.fecha.split(" "));
  const enLoQueVa = (o, que, menos = "fewer") => o ? ` From January through ${mes(o.mes)} ${o.anio}, ${que(M(o.valor))}, ${pct(Math.abs(o.var))} ${o.var < 0 ? menos : "more"} than in the same months of ${o.anio - 1}.` : "";
  const rt = {
    pavimento: "Paved", ripio: "Gravel", tierra: "Dirt", km, kmUnidad: "km",
    red: {nacional: "National highways", provincial: "Provincial roads", "las dos": "Both networks"},
    ruta: r => `Highway ${r}`, rutaTip: (r, v, ps) => `<b>National Highway ${r}</b><br>${km(v)}<br>${ps.length === 1 ? "1 province" : `${ps.length} ${ps.some(p => COD_PROV[p] === "02") ? "jurisdictions" : "provinces"}`}`,
    mapaRutas: r => `Map of the national highways, with Highway ${r} highlighted`, mapaVias: p => `Map of active, abandoned and dismantled railroad track, with ${p} highlighted`,
    kpisRutas: () => { const p = VIAL.prov.km[0];
      return [[`National network, ${VIAL.anio}`, {anillo: VIAL.nacional.pct}, km(VIAL.nacional.total), `${pct(VIAL.nacional.pct)} paved`],
        [`Provincial networks, ${VIAL.anio}`, {anillo: VIAL.provincial.pct}, km(VIAL.provincial.total), `${pct(VIAL.provincial.pct)} paved`],
        ["Longest national highway", {ruta: VRT[0][0]}, km(VRT[0][1]), `Crosses ${VRT[0][2].length} provinces`],
        ["Most kilometers of paved roads", {prov: p[0]}, p[0], `${km(p[1])} in ${VIAL.anio}`]]; },
    kpisTrenes: () => { const a = TREN.amba, k = TREN.cargas, p = TMP.mas[0], m = v => `${n1(v / 1e6)} million`;
      return [["Active railroad track", {anillo: TMP.pct_activas}, km(TMP.activas), `${pct(TMP.pct_activas)} of all track on the map`],
        [`Buenos Aires area train passengers, ${a.ult[0]}`, null, m(a.ult[1]), a.ult[0] === a.max[0] ? "The highest in the series" : `${pct((1 - a.ult[1] / a.max[1]) * 100)} fewer than in ${a.max[0]}`],
        [`Metric tons of freight, ${k.ult[0]}`, null, m(k.ult[1]), k.ult[0] === k.max[0] ? "The highest in the series" : `Peak: ${m(k.max[1])} in ${k.max[0]}`],
        ["Most kilometers of active track", {prov: p[0]}, p[0], km(p[1])]]; },
    deA: ps => ps.length > 1 ? `${nom(ps[0])} to ${nom(ps.at(-1))}` : nom(ps[0]),
    rutasTit: "Longest highways", rutasSub: () => `The ${VIAL.rutas.n} highways add up to ${km(VIAL.rutas.km)}`, rutasTodas: n => `See all ${n} highways`,
    rutaFila: (r, v, ps) => `Highway ${r}, ${rt.deA(ps)}, ${km(v)}`,
    rutaPuesto: (i, n) => i === 1 ? "The longest in the country" : `No. ${i} of ${n} by length`,
    rutaPaso: ps => ps.length === 1 ? `Lies entirely within ${nom(ps[0])}.` : `Crosses ${ps.length} ${ps.some(p => COD_PROV[p] === "02") ? "jurisdictions" : "provinces"}, from ${rt.deA(ps)}.`,
    viasTit: "Track by province", viasSub: "The figure counts active track only. The bar adds up all three categories", viasTodas: n => `See all ${n} jurisdictions`,
    viasFila: d => `${nom(d.territorio)}, ${km(d.activas_km)} of active track, ${n0(d.abandonadas_km)} abandoned and ${n0(d.desmanteladas_km)} dismantled`,
    viasPuesto: (i, n) => i === 1 ? "The most kilometers of active track" : `No. ${i} of ${n} by active track`,
    viasResto: d => d.total_km === d.activas_km ? "of active track. The map records no abandoned or dismantled track." : `of active track, ${n0(d.abandonadas_km)} abandoned and ${n0(d.desmanteladas_km)} dismantled.`,
    viasTip: d => `<b>${nom(d.territorio)}</b><br>${km(d.activas_km)} active<br>${km(d.abandonadas_km)} abandoned<br>${km(d.desmanteladas_km)} dismantled`,
    viasEstados: "Track shown on the map", elegido: "Current selection", nomTerr: v => nom(v), nomCorto: v => EN.corto(nom(v)),
    sinMapa: "The map could not be loaded. The data is in the table.",
    rutaTexto: (r, v, ps) => `National Highway ${r} is ${km(v)} long on the National Highway Administration map and ${ps.length === 1 ? `lies entirely within ${nom(ps[0])}` : `crosses ${ps.length} ${ps.some(p => COD_PROV[p] === "02") ? "jurisdictions" : "provinces"}: ${lista(ps.map(nom))}`}.` +
      (r === VRT[0][0] ? ` It is the longest in the country, followed by ${lista(VRT.slice(1, 4).map(x => `Highway ${x[0]} (${km(x[1])})`))}.` : ""),
    vialProv: k => { const x = f => ([t, v]) => `${nom(t)} (${f(v)})`, p = VIAL.prov;
      return k === "km" ? `In ${VIAL.anio}, ${lista(p.km.map(x(km)))} had the most kilometers of paved roads, counting national and provincial roads together. ${lista(p.km_menos.map(x(km)))} had the fewest.`
        : k === "densidad" ? `Relative to their size, ${lista(p.densidad.map(x(n1)))} had the most kilometers of paved roads per 1,000 square kilometers of land in ${VIAL.anio}. ${lista(p.densidad_menos.map(x(n1)))} had the fewest. ` +
          `Across the 23 provinces, the figure was ${n1(p.pais_densidad)}.`
        : `In ${VIAL.anio}, the provinces with the largest share of their roads paved were ${lista(p.pct.map(x(pct)))}. The smallest shares were in ${lista(p.pct_menos.map(x(pct)))}. Across the 23 provinces, ${pct(VIAL.dos.pct)} of the network was paved.`; },
    vialPais: v => `23 provinces ${v}`,
    vialTip: d => `<b>${d.territorio}</b><br>${n0(d.pavimento_nacional_km)} km of paved national highways<br>${n0(d.pavimento_provincial_km)} km of paved provincial roads<br>${pct(d.pct_pavimento)} of its whole network is paved`,
    vias: "Railroad track", rutasPav: "Paved national highways", rutasPavCorto: "Highways",
    viasTexto: k => k === "vias"
      ? `The railroad network grew mainly between 1880 and 1914, from ${n0(TVK[1880])} to ${km(TVK[1914])}. It peaked at ${km(TREN.vias.max[1])} in ${TREN.vias.max[0]}, and by ${TREN.vias.fin}, ${km(TVK[TREN.vias.fin])} remained, ` +
        `${pct((1 - TVK[TREN.vias.fin] / TREN.vias.max[1]) * 100)} less. Passenger service shrank more than the track did: passenger trains reached ${n0(TREN.localidades[0][1])} towns and cities in ${TREN.localidades[0][0]} and ${n0(TREN.localidades[1][1])} in ${TREN.localidades[1][0]}.`
      : `In ${TREN.vias.pav_ini[0]}, there were ${km(TREN.vias.pav_ini[1])} of paved national highways. By ${TREN.vias.pav_fin[0]}, there were ${n0(TREN.vias.pav_fin[1])}, almost the same as the railroad track that remained in ${TREN.vias.fin}: ${n0(TVK[TREN.vias.fin])}. ` +
        `That one network grew while the other shrank is not enough to say that one caused the other.`,
    activas: "Active", abandonadas: "Abandoned", desmanteladas: "Dismantled",
    viasMapa: () => `The National Geographic Institute records ${km(TMP.total)} of railroad track: ${n0(TMP.activas)} active (${pct(TMP.pct_activas)}), ${n0(TMP.abandonadas)} abandoned and ${n0(TMP.desmanteladas)} dismantled. ` +
      `The provinces with the most kilometers of active track are ${lista(TMP.mas.map(([t, v]) => `${nom(t)} (${km(v)})`))}. ` + (TMP.sin.length ? `${lista(TMP.sin.map(nom))} ${TMP.sin.length > 1 ? "have" : "has"} no active track.` : ""),
    larga: "Long-distance", regionales: "Regional",
    pasajeros: k => { const a = TREN.amba, l = TREN.larga, r = TREN.regionales;
      return k === "amba" ? `The series peaked in ${a.max[0]}, at ${M(a.max[1])} million paying passengers. In ${a.ult[0]}, there were ${pct(Math.abs(a.ult[1] / a.max[1] - 1) * 100)} fewer.` + enLoQueVa(a.va, v => `there were ${v} million`)
        : `In ${l.ult[0]}, ${n0(l.ult[1])} passengers rode long-distance trains and ${n0(r.ult[1])} rode regional trains. Long-distance ridership peaked in ${l.max[0]}, at ${n0(l.max[1])}.` +
          enLoQueVa(l.va, () => `long-distance trains carried ${n0(l.va.valor)} passengers`); },
    cargas: k => { const c = TREN.cargas, r = TREN.red_cargas;
      return k === "anio" ? `In ${c.ult[0]}, freight trains carried ${M(c.ult[1])} million metric tons. The series peaked in ${c.max[0]}, at ${M(c.max[1])} million, up from ${M(c.ini[1])} million in ${c.ini[0]}.` + enLoQueVa(c.va, v => `they carried ${v} million`, "less")
        : `Of the ${km(r.uso + r.sin)} of track in the freight network, ${n0(r.uso)} were in use in ${r.anio} and ${n0(r.sin)}, or ${pct(r.pct_sin)}, were out of operation.`; },
    toneladas: "Metric tons", enUso: "In use", sinOperacion: "Out of operation", empresa: t => EN.val(t), enLoQueVa,
    empresaCorta: {"Trenes Argentinos Cargas, línea Belgrano": "TAC, Belgrano", "Trenes Argentinos Cargas, línea San Martín": "TAC, San Martín", "Trenes Argentinos Cargas, línea Urquiza": "TAC, Urquiza",
      "Ferroexpreso Pampeano": "Ferroexpreso", "Nuevo Central Argentino": "Nuevo Central"},
  };
  EN.notas({
    "red-vial": `As of ${fecha}, the national network had ${km(VIAL.nacional.total)} of highways, ${n0(VIAL.nacional.pavimento)} of them paved. The provincial networks totaled ${km(VIAL.provincial.total)}, ${veces(VIAL.provincial.total, VIAL.nacional.total)} times the length of the national network, ` +
      `with ${n0(VIAL.provincial.pavimento)} paved. Taken together, ${pct(VIAL.dos.pct)} of the kilometers were paved.`,
    "red-vial-nota": `The national network is run by the national government, and the provincial networks by the 23 provinces, according to the Federal Road Council (Consejo Vial Federal), which brings together the national and provincial highway agencies. Buenos Aires City does not appear in its tables. ` +
      `City streets are not included, nor are the rural roads run by municipalities and smaller local governments (comunas): a study by the Argentine Chamber of Construction estimates there are ${km(381440)} of rural roads. The tables have the same date for both networks and are the latest the council has published.`,
    "red-vial-historia": `In ${VH[0][0]}, ${km(VH[0][1])} were paved, and in ${VH.at(-1)[0]}, ${n0(VH.at(-1)[1])}. The largest increase came between 1960 and 1970, from ${n0(h(1960)[1])} to ${n0(h(1970)[1])}. ` +
      `The national network as a whole shrank from ${km(h(1960)[2])} in 1960 to ${n0(h(1980)[2])} in 1980, mainly because the national government transferred roads to the provinces.`,
    "red-vial-historia-nota": `One figure every 10 years through 1990, then ${VIAL.historia.previo} and ${VIAL.anio}: the last two columns are ${VIAL.anio - VIAL.historia.previo} years apart. Figures through ${VIAL.historia.previo} were compiled in a study by ECLAC (Economic Commission for Latin America and the Caribbean) with data from FIEL, an economic research foundation, and the National Highway Administration, and the ${VIAL.anio} figure comes from the Federal Road Council. ` +
      `That makes the comparison between ${VIAL.anio} and earlier years approximate. We found no official series covering every year. Only the national network is counted, not provincial roads.`,
    "rutas-nacionales": rt.rutaTexto(...VRT[0]),
    "rutas-nacionales-nota": `Length is measured along the route drawn on the National Highway Administration's ${VIAL.rutas.anio_mapa} map, counted once on divided highways, and may differ from the official figure: for Highway 40, the national government reports ${km(VIAL.rutas.oficial_40)}. ` +
      `Stretches that run through cities are included. For Highway 3, the crossing of the Strait of Magellan and the stretch through Chile are not counted. Provincial roads, access roads and alternate routes are left out. Choose a highway on the map, in the list or in the menu.`,
    "red-vial-provincias": rt.vialProv("km"),
    "red-vial-provincias-nota": `The figures add up the national highways and provincial roads in each province, according to the Federal Road Council as of ${fecha}. Buenos Aires City does not appear in its tables. Rural roads run by municipalities are not included. ` +
      `Each province decides which roads belong to its network, so the paved share is not strictly comparable: a province that includes many dirt roads ends up with a lower share. For Tierra del Fuego, land area is that of the island, without Antarctica or the South Atlantic islands.`,
    "vias-historia": rt.viasTexto("vias"),
    "vias-historia-nota": `The chart connects the figures for 10 separate years compiled in a study by the geographer Alejandro Benedetti, with data from Juan Roccatagliata and the Secretariat of Transportation. Other studies give similar but not identical figures: they are in the table, each in its own column. ` +
      `We found no complete official series. The line cannot be extended to today, because the current figures count something else: the map in this chapter measures the lines as drawn, and the National Transportation Regulatory Commission counts only freight track. ` +
      `Highways are the paved national ones, without provincial roads. The drop in the number of towns and cities measures those that lost train service, not those that disappeared.`,
    "vias-mapa": rt.viasMapa(),
    "vias-mapa-nota": `Length is measured along the lines drawn on the National Geographic Institute map, which gives no date. "Active" is the status the institute gives the track and does not mean a train runs on it today: according to the National Transportation Regulatory Commission, ${pct(TREN.red_cargas.pct_sin)} of freight track ` +
      `was out of operation in ${TREN.red_cargas.anio}. "Dismantled" means the track was removed. The map does not include the subway.`,
    "trenes-pasajeros": rt.pasajeros("amba"),
    "trenes-pasajeros-nota": `The figures count passengers who paid a fare, not distinct people: someone who rides twice counts twice. People who ride without paying do not appear. This is not the same as the count of SUBE fare cards in the first chapter of this page, which counts each card once a day. The metropolitan area figure adds up the Mitre, Sarmiento, Roca, San Martín, Belgrano Norte, Belgrano Sur, Urquiza and Tren de la Costa lines. ` +
      `The regional series starts in ${TREN.regionales.ini[0]}: before that, the source lists at most one service a year, in Salta or Entre Ríos. Tourist trains are in the table. The chart shows only full years. The drop in 2020 coincides with pandemic restrictions.`,
    "trenes-cargas": rt.cargas("anio"),
    "trenes-cargas-nota": `Tonnage adds up what every freight company reports, and the chart shows only full years. Each company's track is its freight network, in use or out of operation, according to the National Transportation Regulatory Commission. ` +
      `Track used only by passenger trains in the metropolitan area is not included. TAC is Trenes Argentinos Cargas, the state-owned company that runs the Belgrano, San Martín and Urquiza lines.`,
    "sube-nota": `The number of distinct cards that recorded at least one trip during the day. The chart uses the median of each month's ` +
      `weekdays, so holidays and strikes do not pull the monthly figure down. In ${per(su.mes)}, ${n1(su.colectivo_millones)} million cards ` +
      `were used each day on buses, ${n0(su.tren_miles)},000 on trains and ${n0(su.subte_miles)},000 on the subway (a card used on more than ` +
      `one mode counts in each). SUBE works in the Buenos Aires metropolitan area and in dozens of cities across the country. It does not ` +
      `cover cities with their own payment systems. It counts cards, not passengers: people who pay with a bank card, a phone or a QR code, ` +
      `where that is possible, do not appear. ` +
      (su.faltan.length ? `The source publishes no days for ${lista(su.faltan.map(m => per(m)))}: the chart leaves a gap. ` : "") +
      (su.lancha_salto ? `Starting in ${per(su.lancha_salto)}, the number of cards used on boats multiplies from one month to the next, and ` +
        `the source does not explain why. ` : "") +
      `Latest day available in the source: ${dia(su.ultimo_dia)}.`,
    // la cifra destacada ya dice las tarjetas en trenes: el texto empieza por los subtes
    "sube-modos": `On a typical weekday in ${per(su.mes)}, ${n0(su.subte_miles)},000 SUBE cards were used on the subway. In the first ` +
      `weekdays of March 2020, before the COVID-19 lockdown, there were ${n0(su.tren_pre_miles)},000 on trains and ${n0(su.subte_pre_miles)},000 ` +
      `on the subway. Compared with then, trains have ${pct(Math.abs(su.tren_vs_pre))} ${masMenos(su.tren_vs_pre)} cards and buses ` +
      `${pct(Math.abs(su.colectivo_vs_pre))} ${masMenos(su.colectivo_vs_pre)}. The subway has ${pct(Math.abs(su.subte_vs_pre))} ` +
      `${masMenos(su.subte_vs_pre)}, but that gap does not measure riders: since December 2024, some subway trips have been paid without ` +
      `SUBE and are not in this data.`,
    "sube-modos-nota": `The median number of distinct cards that rode each mode on each weekday. The subway runs only in Buenos Aires City, ` +
      `and trains that take SUBE run mostly in the metropolitan area. Since December 2024, the subway has accepted contactless bank cards and ` +
      `phones, and since May 2025, QR code payments. Those trips do not use SUBE and are not in this data, so the drop in subway cards is not ` +
      `the same as a drop in riders.`,
    "patentes-nota": `First registrations of new (zero-kilometer) vehicles. Motor vehicles include cars, pickups and trucks. Motorcycle data ` +
      `starts in ${au.motos_ini}.`,
    "combustibles-nota": `The median of the pump prices that each gas station reports for the month to the Secretariat of Energy ` +
      `(Resolution 1104 of 2004): half of the stations charge more and half less. Only retail sales at pumps that sold fuel during the ` +
      `month are included. Prices below half or above twice the national median are excluded: most of them were entered divided by 1,000. ` +
      `Regular gasoline (nafta súper) is 92 to 95 octane, and diesel is grade 2. Stations report late: the latest month is the most recent one ` +
      `in which nearly all of them reported (${n0(CB.estaciones)} sold regular gasoline to the public in ${per(CB.mes)}). The month-by-month ` +
      `series converts prices to ${per(CB.mes)} pesos with the consumer price index of INDEC (National Institute of Statistics and Censuses). The year-by-year series is the average of the ` +
      `median for the 12 months of each year, starting in ${CB.anual_ini}, the first full year after the resolution took effect, and ` +
      `converts prices to ${CB.anual_ult} pesos with the GDP deflator published by the World Bank, because INDEC's national consumer price ` +
      `index begins in December 2016.`,
    "patentes-prov-nota": `The province is the one where the vehicle was registered, which is not always where it is used. That is why some ` +
      `jurisdictions show very high figures. Population is the INDEC (National Institute of Statistics and Censuses) projection for ` +
      `${R.anio_pob_ficha.patentamientos_provincias}, the same year.`,
  });
  EN.textos("movilidad", {
    ...rt,
    marzo: "March 2020, before the lockdown", marzoCorto: "March 2020", trenesMarzo: "Trains, March 2020", trenesMarzoCorto: "Trains, March 2020",
    tarjetas: "Cards", trenes: "Trains", subtes: "Subway", autos: "Cars", motos: "Motorcycles", todoElPais: "Argentina",
    millones2: v => n2(v / 1e6) + "M", millones1: v => n1(v / 1e6) + "M", miles: v => n0(v / 1e3) + "K",
    mes: d => { const [y, m] = d.periodo.split("-"); return `${mes(+m)} ${y}`; }, mesPer: p => per(mesPer(p)),
    pais: v => `Argentina ${v}`, nomProv: nom,
    enProv: (t, v, cuando) => ` In ${nom(t)}, ${n0(v)} pesos in ${per(String(cuando))}.`,
    combTip: (d, p) => `<b>${d.territorio}</b><br>${n0(d[p])} pesos a liter<br>${n0(d[p + "_estaciones"])} stations<br>In ${per(CB.mes_antes)}: ${n0(d[p + "_antes"])}`,
  });
});
})();
