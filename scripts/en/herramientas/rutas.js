// Rutas comerciales en inglés: los textos de scripts/rutas.js, con las mismas claves. Los puertos, los pasos y los departamentos argentinos quedan con su
// nombre, y los puertos de otros países van con el suyo en inglés ("datos" de textos.json). Los departamentos de la provincia de Buenos Aires son
// "partidos", como en Migración interna. Un año de cosecha es "season". Toneladas: siempre "metric tons"
(() => {
  const lista = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  // los países que en una oración llevan "the"
  const LOS = /^(United (States|Kingdom|Arab)|Netherlands|Philippines|Dominican Republic|Czech Republic|Bahamas|Maldives|Gambia|Comoros|Seychelles|Republic of|Democratic Republic|Central African|Marshall|Solomon|Cayman|Malvinas|British |French (?!Guiana)|Spanish |US |Northern Mariana|Isle of|Holy See)/;
  const el = pais => LOS.test(pais) ? "the " + pais : pais;
  const flujo = (t, mas) => ({
    todo: t.todo, grupo: t.grupo, mapa: t.mapa, socios: t.socios, prods: t.prods, Socio: t.Socio, Prod: t.Prod, pais: t.pais, que: t.que, buscar: t.buscar, prod: t.prod,
    hecho: (anio, vias) => `${t.hecho} in ${anio}${vias}`,
    parte: (p, nombre) => `${p} of ${nombre ? `${t.lo} of ${nombre}` : "the total"}`,
    compro: anio => `${t.compro} in ${anio}`,
    elegido: n => `${t.prod}: ${n}`,
    nada: anio => `No ${t.lo} match these filters in ${anio}.`,
    total: (anio, monto, nombre, vias) => `In ${anio}, Argentina ${t.verbo} ${monto}${nombre ? " in " + nombre : ""}${vias}. `,
    primero: (pais, p) => `The ${t.primero} was ${el(pais)}, with ${p} of the total. `,
    tabla: (nombre, anio) => `${t.tabla}${nombre ? " of " + nombre : ""} ${t.porPais}, ${anio}`,
    ...mas
  });
  DATINA_HERR.en("rutas", {
    idioma: "en-US",
    lista,
    mayuscula: s => s.charAt(0).toUpperCase() + s.slice(1),
    minuscula: s => s.toLowerCase(),
    plata: {miles: n => `US$${n} billion`, millones: n => `US$${n} million`},
    corto: {miles: n => `US$${n} billion`, millones: n => `US$${n} million`},
    toneladas: {millones: n => `${n} million metric tons`, miles: n => `${n},000 metric tons`, una: n => `${n} metric tons`, corto: n => `${n}${n === "0" ? "" : ",000"} metric tons`},
    km: n => `${n} km`,
    via: {mar: "By sea", tierra: "By land", "avión": "By air"},
    viaMedio: {mar: "by sea", tierra: "by land", "avión": "by air"},
    ruta: {mar: "Sea route", tierra: "Land route", "avión": "Air route", "": "Route"},
    soloVias: (l, suyas) => suyas.length ? ` (${suyas.join(" and ")} only)` : "",
    // "Gas" y no "Gas pipeline": la tabla de salidas documenta gasoductos a Chile y Uruguay, y esa salida lleva también lo que va a Brasil y a Paraguay
    salida: {"Ducto a Chile y Uruguay": "Gas", "Línea a Brasil y Uruguay": "Power line", "Por sus propios medios": "Under their own power"},
    flujos: {
      exp: flujo({todo: "All exports", verbo: "exported", hecho: "Exported", lo: "exports", primero: "top destination", Socio: "Top destination", Prod: "Top product", prods: "Top products",
        socios: "Top destinations", pais: "Destination country", compro: "Bought", que: "What it buys", buscar: "Search for a product", prod: "Product", tabla: "Exports",
        porPais: "by destination country", grupo: "Category", mapa: "Map of the routes"}, {
        via: (nombre, p, si) => `${nombre}: ${p} of exports. ${si ? "On" : "Off"}`,
        porDonde: "Where it leaves from", nodo: "Exit port", salio: anio => `Shipped in ${anio}`, adonde: "Where it goes", queAca: "What leaves from here", toca: "Select to see what leaves from here", llega: "Arrives at",
        sinPais: (p, sp) => `The map shows ${p} of the total. Another ${sp} has no destination country reported (INDEC, the national statistics institute, publishes it as confidential). The rest either went to countries outside the table of destinations or has no route that can be drawn.`}),
      imp: flujo({todo: "All imports", verbo: "imported", hecho: "Imported", lo: "imports", primero: "top country of origin", Socio: "Top country of origin", Prod: "Top category", prods: "Top categories",
        socios: "Top countries of origin", pais: "Country of origin", compro: "Sold to Argentina", que: "What it sells", buscar: "Search for a category", prod: "Category", tabla: "Imports",
        porPais: "by country of origin", grupo: "Group", mapa: "Map of the routes"}, {
        via: (nombre, p, si) => `${nombre}: ${p} of imports. ${si ? "On" : "Off"}`,
        porDonde: "Where it enters", nodo: "Entry port", salio: anio => `Arrived in ${anio}`, adonde: "Where it comes from", queAca: "What enters here", toca: "Select to see what enters here", llega: "Leaves from",
        total: (anio, monto, nombre, vias) => `In ${anio}, Argentina imported ${monto}${nombre ? " in " + nombre : ""}${vias}, including freight and insurance. `,
        sinPais: (p, sp) => `The map shows ${p} of the total. Another ${sp} has no country of origin reported. The rest either came from countries outside the table of destinations (such as Japan or Taiwan) or has no category.`}),
      ser: flujo({todo: "All services", verbo: "sold", hecho: "Services sold", lo: "service exports", primero: "top buyer", Socio: "Top buyer", Prod: "Top service", prods: "Top services",
        socios: "Top buyers", pais: "Buyer country", compro: "Bought", que: "What it buys", buscar: "Search for a service", prod: "Service", tabla: "Service exports",
        porPais: "by country", grupo: "Type of service", mapa: "Map of the buyer countries"}, {
        parte: (p, nombre) => `${p} of ${nombre ? `service exports under “${nombre}”` : "the total"}`,
        total: (anio, monto, nombre) => `In ${anio}, Argentina sold ${monto} in services${nombre ? ` under “${nombre}.”` : "."} `,
        tabla: (nombre, anio) => `Service exports by country${nombre ? `: ${nombre}` : ""}, ${anio}`,
        sinPais: (p, sp) => `Another ${sp} has no country reported (confidential or undetermined countries, regions and international organizations).`})
    },
    dibuja: p => `The map shows ${p} of the total.`,
    todoRubro: "All",
    cortoRubro: {pp: "Primary", moa: "Agro-industry", moi: "Industry", ce: "Energy"},
    cortoGrupo: {ins: "Supplies", con: "Consumer"},
    sinCategoria: "No category reported",
    sinRubro: "No product reported",
    sinPaisInformado: "No country reported",
    sub: (que, anio, hay) => `${que}, ${anio}. ${hay ? "The routes are simulated" : "No routes: services are not shipped"}`,
    sinDatos: "No data",
    primerAnio: "First year of the series",
    frente: (v, anio) => `${v} compared with ${anio}`,
    porVia: "By mode of transport",
    sinCaminoEn: p => `${p} with no route on the map`,
    compraron: "Countries that bought services",
    compraronSub: "Countries with their own figure: the others are confidential",
    nadaFiltros: "Nothing matches these filters.",
    cols: ["Country", "Millions of dollars", "% of total", "Main route"],
    sinCamino: "No route drawn",
    enAvion: s => `By air from ${s}`,
    porTierra: d => `By land, through ${d}`,
    porMar: (a, b) => `By sea, from ${a} to ${b}`,
    deA: (a, b) => `${a} to ${b}`,
    parteTotal: "Share of total",
    puesto: "Rank",
    puestoDe: (i, n) => `${i} of ${n}`,
    paso: "Border crossing",
    aeropuerto: "Departure airport",
    pasoEn: anio => `Carried in ${anio}`,
    cruza: "Crosses at",
    saleDe: "Leaves from",
    llegaA: "Arrives at",
    distancia: "Simulated distance",
    lleva: "What it carries",
    cosecha: {
      nombre: {106: "cereals", 107: "oilseeds"},
      sub: (que, camp, anio) => `${que.charAt(0).toUpperCase() + que.slice(1)}, ${camp} season, the one that ends in ${anio}. This is what was harvested, not what was exported`,
      cargando: "Loading the harvest by department.",
      falla: "The harvest by department could not be loaded. The table can be downloaded below.",
      sinCampania: anio => `There is no harvested season for ${anio}.`,
      frase: (camp, ton, que, n, provs, mitad, deProvs) => `In the ${camp} season, ${ton} of ${que} were harvested in ${n} departments. `
        + (provs.length < 2 ? "" : `By province, ${lista(provs.map(([p, v], i) => i ? `${p} for ${v}` : `${p} accounted for ${v} of the country's harvest`))}. `)
        + `Half was harvested in ${mitad} departments, in ${lista(deProvs)}.`,
      caption: (que, camp) => `Harvest of ${que} by department, ${camp} season`,
      cols: ["Department", "Province", "Metric tons", "% of the country"],
      sinDep: "Department not reported",
      sinDepDe: prov => `${prov}, department not reported`,
      dep: (d, prov) => `${d} (${prov})`,
      leyenda: "Share of the country's harvest:",
      tramos: ["Less than 0.25%", "0.25% to 0.5%", "0.5% to 1%", "1% to 2%", "2% or more"],
      deProv: prov => `${prov === "Buenos Aires Province" ? "Partido (department)" : "Department"} in ${prov}`,
      en: camp => `Harvested in ${camp}`,
      parte: "Share of the country",
      nota: (que, puerto) => `This is what was harvested, not what was exported.${puerto ? ` By sea, ${que} mostly leave from ${puerto}.` : ""} No one publishes which port each department's harvest leaves from.`,
      tip: (ton, que) => `${ton} of ${que}`,
      tipParte: (p, camp) => `${p} of the country's harvest, ${camp}`
    },
    verTabla: "View table",
    ocultarTabla: "Hide table",
    reproducir: "Play",
    pausa: "Pause",
    mover: "Start the animation",
    quieto: "Pause the animation",
    oceanos: ["Atlantic Ocean", "Pacific Ocean", "Indian Ocean"],
    gestos: {windows: "To zoom in, use Ctrl and the mouse wheel", mac: "To zoom in, use ⌘ and the mouse wheel", celular: "Use two fingers to move the map"},
    cargando: "Loading the data.",
    falla: "The data could not be loaded."
  });
})();
