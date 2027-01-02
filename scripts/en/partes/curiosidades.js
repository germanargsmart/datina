// Curiosidades en inglés (docs/roadmap/INGLES.md): lo que escribe el código en sus fichas (scripts/partes/curiosidades.js), en el juego y en las
// búsquedas de Google (JUEGO_TX y TEND_TX en datina.js). Ninguna cifra va escrita a mano. Los títulos de las búsquedas y de las noticias llegan de
// Google en castellano y quedan así: la página lo dice y los marca con su idioma ("lengua").
(() => {
const {per, nom, mes, val, cambio, lista} = EN;
EN.anotar("LEAD", () => { const P2 = R.precio_consumo; return {
  "precio-consumo": v => {
    const P = P2[v], [precio, cons] = {carne: ["beef", "consumption per resident"], yerba: ["yerba mate", "the amount shipped by mills"],
      vino: ["table wine", "the amount sold in Argentina"]}[v];
    return `From ${P.ini} to ${P.fin}, the price of ${precio}, adjusted for inflation, ${cambio(P.var_precio)}, and ${cons} ${cambio(P.var_consumo)}. ` +
      `In ${P.n_opuestos} of the ${P.n_anios} changes from one year to the next, price and consumption moved in opposite directions. ` +
      `That is only a few years, and consumption also depends on incomes, tastes and what other products cost, so this is not enough to say that price explains the change in consumption.`;
  },
}; });
EN.anotar("TX", () => {
  const cu = R.curiosidades, CY = R.cafe_yerba;
  const vaDelAnio = (o, ultimo, que) => o && o.anio > ultimo ? ` From January through ${mes(o.mes)} ${o.anio}, ${que} ${cambio(o.var).replace(/^was unchanged$/, "were unchanged")} from the same months of ${o.anio - 1}.` : "";
  return {
    nombres: `In ${cu.nom_anio}, ${n0(cu.nena_n)} babies were registered with the name ${cu.nena} and ${n0(cu.varon_n)} with the name ${cu.varon}. ${cu.varon_prov} was the ` +
      `most popular boys' name in ${cu.varon_prov_n} of the 24 jurisdictions${cu.varon_prov_empates ? `, not counting ${cu.varon_prov_empates} with a tie for first place` : ""}. In ${cu.nom_ini}, the first year of the series, the top names were ${cu.nena0} for girls and ` +
      `${cu.varon0} for boys.` + (cu.lionel_anio ? ` In ${cu.lionel_anio}, ${n0(cu.lionel_max)} babies were registered with the name Lionel, ` +
      `${(t => t === "2" ? "twice" : `${t} times`)(veces(cu.lionel_max, cu.lionel_prev))} as many as the year before.` : ""),
    carne: EN.breves.carne(),
    vino: `In ${cu.vino_anio}, ${n0(cu.vino_v)} million liters were sold nationwide, ${pct(Math.abs(cu.vino_caida))} ${cu.vino_caida < 0 ? "less" : "more"} than in ${cu.vino_ini}. Wineries in Mendoza supplied ${pct(cu.vino_mza)} of the wine sold in Argentina in ${cu.vino_anio}.` + vaDelAnio(R.ytd.vino, cu.vino_anio, "sales"),
    yerba: `In ${CY.anio}, Argentines consumed ${n1(CY.razon)} kilograms of yerba mate for every kilogram of coffee: ${n1(CY.yerba_hab)} kilograms of yerba mate per person, compared with ${n1(CY.cafe_hab)} of coffee. ` +
      `Coffee per person ${CY.cafe_p1 > CY.cafe_p0 ? "rose" : "did not rise"} over 20 years: it averaged ${n2(CY.cafe_p0)} kilograms a year from ${CY.p0_ini} through ${CY.p0_fin} and ${n2(CY.cafe_p1)} from ${CY.p1_ini} through ${CY.anio}.`,
    "origen-cafe-yerba": `Of every 100 kilograms of yerba mate leaf harvested in ${CY.hoja_anio}, ${CY.misiones} came from Misiones Province and ${CY.corrientes} from Corrientes Province. Coffee comes from abroad: of every 100 kilograms imported in ${CY.anio}, ` +
      `${CY.cafe_pais[0][1]} came from ${EN.celda("pais", CY.cafe_pais[0][0])} and ${CY.cafe_pais[1][1]} from ${EN.celda("pais", CY.cafe_pais[1][0])}.`,
    "yerba-exportacion": `Argentina exported ${n1(CY.exp)} million kilograms of yerba mate in ${CY.anio}, ${CY.exp_max_anio === CY.anio ? `the most since at least ${CY.ini}` : `less than the ${n1(CY.exp_max)} million of ${CY.exp_max_anio}`} ` +
      `and ${pct(Math.abs(CY.exp_var))} ${CY.exp_var < 0 ? "less" : "more"} than in ${CY.anio - 1}. Of every 100 kilograms, ${CY.exp_top_pct} went to ${EN.celda("pais", CY.exp_top)}.`,
    "yerba-paises": `Uruguay consumes more per person: ${n1(CY.uy_hab)} kilograms a year, compared with ${n1(CY.ar_hab)} in Argentina. Argentina consumes more in total: ${n0(CY.ar_tot)} million kilograms, compared with ` +
      `${n0(CY.uy_tot)} million in Uruguay, because it has about ${CY.pob_veces} times as many people.`,
  };
});
EN.anotar("TXP:curiosidades", () => EN.textos("curiosidades", {
  contextoNombres: (prov, anio) => `${prov ? nom(prov) : "Nationwide"}, ${anio}. The ten most common names.`,
  carne: "Beef", carneCorta: "Beef", pollo: "Chicken", cerdo: "Pork", vino: "Wine", yerba: "Yerba mate", precio: "Price", consumo: "Consumption",
  litros: v => n0(v) + "M liters", litrosHab: v => n1(v) + " L", ejeLitros: v => v + " L", kilos: v => n1(v) + "M kg", eje: v => n0(v) + "M",
  cafe: "Coffee", exportada: "Exports", otros: "Other countries", kg: v => n1(v) + " kg", ejeKg: v => v + " kg",
  pais: p => EN.celda("pais", p) + (p === "Siria" ? " (partial)" : ""), destino: p => EN.celda("pais", p),
  faltan: f => `Data are missing for ${lista(f.map(([p, a]) => `${EN.celda("pais", p)} in ${lista(a)}`))}.`,
  consumoDe: d => `Consumption: ${n1(d.consumo_valor)} ${val(d.consumo_unidad)}`,
}));
EN.anotar("curiosidades", () => { const PCO = R.precio_consumo, CY = R.cafe_yerba, cu = R.curiosidades; EN.notas({
  "precio-consumo-nota": `Price: the average price in Greater Buenos Aires from the spreadsheet that INDEC (National Institute of Statistics and Censuses) publishes with the ` +
    `consumer price index (CPI), divided by that region's CPI, averaged over each full year. Beef: simple average of asado (beef ribs), regular ground beef, shoulder, ` +
    `top sirloin and top round. Yerba mate (the dried leaves brewed to make a drink called mate): 500-gram package. Wine: table wine, per liter. INDEC notes that these prices are meant for tracking changes over time. ` +
    `Consumption: for beef, kilograms per resident nationwide. For yerba mate and wine, the national total, not divided by population: what mills ship and what is sold in ` +
    `Argentina. Each series is set to 100 in ${PCO.carne.ini}, the first full year in which the spreadsheet and the CPI can be compared. With so few years, no correlation is calculated. ` +
    `The fact that two things move in opposite directions does not prove that one causes the other.`,
  "nombres-nota": `Number of times each name was registered as a first name with the National Registry of Persons (RENAPER). RENAPER publishes the names without accent marks: ` +
    `Datina adds them from a table of equivalents, and the downloadable table has both forms. When a province is selected, the chart shows its ten most common names.`,
  "carne-nota": `Apparent consumption: production plus imports minus exports, divided by the population estimated by INDEC (National Institute of Statistics and Censuses). It does not come from asking households what they eat. ` +
    `Beef: each month is expressed as an annual rate, and each year's figure is the average of its months. Only full years are shown. ` +
    `Chicken and pork: the source lists chicken as poultry. The figures start in ${cu.ca_ini} for chicken and ${cu.ca_t_ini} for pork. We read the figures before 2015 off the source's charts, because it does not publish the table, and they can be off by a tenth of a kilogram. ` +
    `The total adds up the three meats and can differ slightly from the one published by the Secretariat of Agriculture, which since 2022 has used the population from the latest census.`,
  "vino-nota": `Wine shipped to the domestic market, as reported by the National Institute of Viticulture (INV): what leaves wineries and bottling plants for stores, not what is drunk at home. ` +
    `The per-person figure counts the whole population, children included. Through ${cu.vh_inv_fin}, it is the one INV publishes. From ${cu.vino_ini} on, Datina divides shipments by the population that INDEC (National Institute of Statistics and Censuses) estimates for each year. ` +
    `INV publishes figures for those years too, using a different population for several of them: the largest gap is in ${cu.vh_peor_anio}, when our calculation is ${pct(Math.abs(cu.vh_peor))} ${cu.vh_peor < 0 ? "lower" : "higher"}. ` +
    `The province is where the wine comes from, not where it is consumed.`,
  "yerba-nota": `Yerba mate: what mills ship to the domestic market. Coffee: imports minus exports, by weight as it clears customs: green, roasted, instant and coffee-based preparations, which can contain sugar or milk. ` +
    `Without the preparations, coffee in ${CY.anio} falls to ${n2(CY.cafe_sin_prep)} kilograms per person. This is not exactly what people drink: some of it may be stored from one year to the next. ` +
    `A kilogram of coffee and a kilogram of yerba mate do not make the same number of cups. Converted to green coffee with the International Coffee Organization's factors, and counting the preparations as instant coffee, coffee per person ` +
    `${CY.cafe_verde_var < 0 ? "fell" : "rose"} ${pct(Math.abs(CY.cafe_verde_var))} over those 20 years. Without the preparations, it ${CY.cafe_verde_sin_var < 0 ? "fell" : "rose"} ${pct(Math.abs(CY.cafe_verde_sin_var))}. With the preparations but without converting to green coffee, it ${CY.cafe_var < 0 ? "fell" : "rose"} ${pct(Math.abs(CY.cafe_var))}. ` +
    `The National Yerba Mate Institute does not say whether its figure includes yerba mate that is imported already processed, which in ${CY.anio} was equal to ${pct(CY.yerba_imp_pct)} of mill shipments. ` +
    `The population for years before 2022 is what INDEC (National Institute of Statistics and Censuses) estimated before the latest census.`,
  "origen-cafe-yerba-nota": `Green leaf is counted where it is harvested. The National Yerba Mate Institute publishes a different split, with a larger share for Corrientes, because it counts the leaf where it is dried. ` +
    `Argentina also imports yerba mate: ${n1(CY.yerba_imp)} million kilograms in ${CY.anio}, mostly from ${lista(CY.yerba_imp_paises.map(p => EN.celda("pais", p)))}. For coffee, the country is the country of origin reported by customs, and the figures include green, roasted and instant coffee and coffee-based preparations.`,
  "yerba-exportacion-nota": `Dried leaf (canchada) and processed yerba mate. The country is the destination declared to customs. ` +
    (CY.exp_reservado ? `INDEC (National Institute of Statistics and Censuses) withholds the destination of ${pct(CY.exp_reservado)} of the kilograms exported in ${CY.anio} because of statistical confidentiality: that share is in the table but not in the chart. ` : "") +
    `The National Yerba Mate Institute publishes a slightly different total, based on what mills report.`,
  "yerba-paises-nota": `This is not a world ranking: we found no official total for Brazil or Paraguay, two countries where a lot of yerba mate is consumed. For Argentina, the figure is what mills ship to the domestic market. ` +
    `For Uruguay, Chile and Lebanon, it is imports minus exports. Syria does not report its imports: the figure is only what Argentina sold to it. ` + (f => f.length ? TXP.curiosidades.faltan(f) + " " : "")(cyFaltan()) +
    `To make the comparison consistent, the figures are three-year averages and every country's population comes from the World Bank, so the Argentine figure is not the same as the one in the chart comparing coffee and yerba mate.`,
}); });
EN.anotar("TXP:juego", () => {
  const cu = R.curiosidades, nv = R.nuevos, DSO = R.desocupacion;
  EN.textos("juego", {
    puntos: x => `${n1(x)} percentage ${Math.abs(x) === 1 ? "point" : "points"}`,
    anios: x => `${n1(x)} years`,
    kilos: x => `${n1(x)} kg`,
    glaciares: x => `${n0(x)} glaciers`,
    preguntas: {"f-censo": "What share of households have a sewer connection?", "f-esperanza": "How many years is a person born in Argentina expected to live, on average?",
      "f-carne": "How many kilograms of beef are eaten per resident in a year?", "f-desocupacion": "What share of people working or looking for work are unemployed?",
      "f-glaciares": "How many glaciers does Argentina's inventory list?"},
    datos: {"f-censo": v => `${pct(v)} of households, in the 2022 census`, "f-esperanza": v => `${n1(v)} years, according to the ${nv.ev_anio} life tables`,
      "f-carne": v => `${n1(v)} kg per resident in ${cu.carne_anio}`, "f-desocupacion": v => `${pct(v)}, on average, over ${per(DSO.trimestres)}, in the 31 urban areas surveyed`,
      "f-glaciares": v => `${n0(v)} glaciers, in ${cu.gl_n} provinces`},
    ver: "Show the figure",
    respuesta: (dato, tuya, dif) => `The figure: <b>${dato}</b>. Your answer: ${tuya}, ${dif}`,
    justo: "right on target.",
    dif: (d, mas) => `${d} too ${mas ? "high" : "low"}.`,
    ficha: "See the chart",
  });
});
// la hora es la de la Argentina, y la página lo dice: quien lee en inglés puede estar en otro huso
EN.anotar("TXP:tendencias", () => EN.textos("tendencias", {
  hora: () => new Intl.DateTimeFormat("en-US", {timeZone: "America/Argentina/Buenos_Aires", hour: "numeric", minute: "2-digit", hour12: true}),
  // (el mes, abreviado: "December 28" no entra en la columna de la hora en el celular)
  dia: () => new Intl.DateTimeFormat("en-US", {timeZone: "America/Argentina/Buenos_Aires", day: "numeric", month: "short"}),
  lengua: "es",
  trafico: n => `More than ${n0(n)} searches`,
  ninguna: "Google has no trending searches to show right now. Try again in a few minutes.",
  estado: (n, titulo, trafico) => `${n} trending ${n === 1 ? "search" : "searches"}. The one with the most traffic: ${titulo}${trafico ? `, ${trafico.toLowerCase()}` : ""}. `,
  respaldo: hora => `Google did not respond just now: these are the searches read at ${hora}, Argentina time.`,
  actualizado: hora => `Updated at ${hora}, Argentina time.`,
  error: "The Google searches could not be loaded. Try again in a few minutes.",
  local: "Live searches appear on the published site, datina.com.ar: on this computer there is no connection to Google Trends.",
}));
})();
