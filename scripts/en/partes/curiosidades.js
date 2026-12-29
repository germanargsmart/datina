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
  const cu = R.curiosidades;
  const vaDelAnio = (o, ultimo, que) => o && o.anio > ultimo ? ` From January through ${mes(o.mes)} ${o.anio}, ${que} ${cambio(o.var).replace(/^was unchanged$/, "were unchanged")} from the same months of ${o.anio - 1}.` : "";
  return {
    nombres: `In ${cu.nom_anio}, ${n0(cu.nena_n)} babies were registered with the name ${cu.nena} and ${n0(cu.varon_n)} with the name ${cu.varon}. ${cu.varon_prov} was the ` +
      `most popular boys' name in ${cu.varon_prov_n} of the 24 jurisdictions. In ${cu.nom_ini}, the first year of the series, the top names were ${cu.nena0} for girls and ` +
      `${cu.varon0} for boys.` + (cu.lionel_anio ? ` In ${cu.lionel_anio}, ${n0(cu.lionel_max)} babies were registered with the name Lionel, ` +
      `${(t => t === "2" ? "twice" : `${t} times`)(veces(cu.lionel_max, cu.lionel_prev))} as many as the year before.` : ""),
    carne: `From January through ${per(cu.carne_ytd_hasta)}, beef consumption ran at an annual rate of ${n1(cu.carne_ytd)} kilograms per resident` +
      `${cu.carne_min_serie ? ", below the average for any full year in the series" : ""}. In ${per(cu.asado_hasta)}, a kilogram of asado (beef ribs) cost as much as ` +
      `${n1(cu.asado)} kilograms of chicken in Greater Buenos Aires. In ${cu.asado_ini_anio}, it cost as much as ${n1(cu.asado_ini)} kilograms.`,
    vino: `Wineries in Mendoza supplied ${pct(cu.vino_mza)} of the wine sold in Argentina in ${cu.vino_anio}.` + vaDelAnio(R.ytd.vino, cu.vino_anio, "sales"),
    yerba: (cu.yerba_max_anio === cu.yerba_anio ? `Mills shipped more yerba mate in ${cu.yerba_anio} than in any other year since ${cu.yerba_ini}.`
      : `Mills shipped more yerba mate in ${cu.yerba_max_anio} than in any other year since ${cu.yerba_ini}: ${n1(cu.yerba_max)} million kilograms.`) +
      vaDelAnio(R.ytd.yerba, cu.yerba_anio, "shipments"),
  };
});
EN.anotar("TXP:curiosidades", () => EN.textos("curiosidades", {
  contextoNombres: (prov, anio) => `${prov ? nom(prov) : "Nationwide"}, ${anio}. The ten most common names.`,
  carne: "Beef", vino: "Wine", yerba: "Yerba mate", precio: "Price", consumo: "Consumption",
  litros: v => n0(v) + "M liters", kilos: v => n1(v) + "M kg", eje: v => n0(v) + "M",
  consumoDe: d => `Consumption: ${n1(d.consumo_valor)} ${val(d.consumo_unidad)}`,
}));
EN.anotar("curiosidades", () => { const PCO = R.precio_consumo; EN.notas({
  "precio-consumo-nota": `Price: the average price in Greater Buenos Aires from the spreadsheet that INDEC (National Institute of Statistics and Censuses) publishes with the ` +
    `consumer price index (CPI), divided by that region's CPI, averaged over each full year. Beef: simple average of asado (beef ribs), regular ground beef, shoulder, ` +
    `top sirloin and top round. Yerba mate (the dried leaves brewed to make a drink called mate): 500-gram package. Wine: table wine, per liter. INDEC notes that these prices are meant for tracking changes over time. ` +
    `Consumption: for beef, kilograms per resident nationwide. For yerba mate and wine, the national total, not divided by population: what mills ship and what is sold in ` +
    `Argentina. Each series is set to 100 in ${PCO.carne.ini}, the first full year in which the spreadsheet and the CPI can be compared. With so few years, no correlation is calculated. ` +
    `The fact that two things move in opposite directions does not prove that one causes the other.`,
  "nombres-nota": `Number of times each name was registered as a first name with the National Registry of Persons (RENAPER). RENAPER publishes the names without accent marks: ` +
    `Datina adds them from a table of equivalents, and the downloadable table has both forms. When a province is selected, the chart shows its ten most common names.`,
  "carne-nota": `Apparent consumption per resident, estimated from production and foreign trade. Each month is expressed as an annual rate, and each year's figure is the average of its ` +
    `months. Only full years are shown.`,
  "vino-nota": `Wine shipped to the domestic market, as reported by the National Institute of Viticulture. The province is where the wine comes from, not where it is consumed.`,
  "yerba-nota": `Mill shipments as reported by the National Yerba Mate Institute: processed yerba mate shipped by the mills. Only full years are shown.`,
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
