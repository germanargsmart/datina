// El artículo de las exportaciones y el dólar, en inglés (docs/roadmap/INGLES.md): los textos de a-exportaciones-dolar en ART_SERIE (scripts/partes/articulos.js), con su
// misma forma. Lo controla EN.articulo (articulo.js). Los rubros, con los nombres de Sector externo ("Agro-industry" e "Industry" en los rótulos cortos)
EN.articulo("a-exportaciones-dolar", () => { const {per, fuerza, lista, Mayus} = EN, {usd, lado, relacion, tambien, respuesta, trend, puntoTrim, itcrm, spearman, pctAbs, rTxt} = EN.serie;
  const NOM = {primarios: "primary products", moa: "manufactures of agricultural origin", moi: "manufactures of industrial origin", combustibles: "fuels and energy"};
  const CORTO = {primarios: "Primary products", moa: "Agro-industry", moi: "Industry", combustibles: "Fuels and energy"}; return {
  fuentes: "INDEC (National Institute of Statistics and Censuses), indexes of the value, price and volume of goods exports and Argentine merchandise trade, through the Time Series API, and Central Bank of Argentina (BCRA), multilateral " +
    "real exchange rate index and bilateral index with Brazil",
  fichas: ["exports by province"],
  csv: ["Download CSV by quarter", "Download CSV by year"],
  oraciones: ({t, rs, P, K, resp, topP, topR, otros, esMax, antesMas, brasilIgual}) => {
    const cam = v => `${pctAbs(v - 100)} ${v < 100 ? "lower" : "higher"} than in ${t.desde_anio}`;
    return {
      respuesta: respuesta(resp),
      bajada: `When the dollar rises in real terms from a year earlier, the volume of the country's exports half a year later tends to ${rs.total > 0 ? "grow" : "fall"}: the relationship is ${fuerza(rs.total)}. In the same quarter, the ` +
        `relationship is ${fuerza(t.rs_mismo)}.`,
      contexto: "When the peso is weak, what is made in the country costs fewer dollars abroad and each dollar earned brings in more pesos. But how much is exported also depends on harvests, world prices, how much can be produced and export " +
        `taxes. This article compares, quarter by quarter since ${t.desde_anio}, the volume of the country's exports, without the effect of prices, with the real exchange rate.`,
      medimos: ["Export volumes are the volume indexes of INDEC, Argentina's national statistics institute: how much is sold abroad without the effect of prices, with " + `${t.desde_anio} set at 100.`,
        `${itcrm} When it rises, what is made in Argentina is cheaper for the rest of the world: the peso is weaker in real terms.`],
      sintesis: [`In the 12 months through ${per(t.doce_hasta)}, Argentina exported ${usd(t.doce_total)}. ${Mayus(NOM[topP])} accounted for ${pct(P[topP])}.`,
        `Export volumes in ${t.anio_ult} were ${cam(K.total)}.`,
        `Changes in the real exchange rate and in export volumes half a year later have ${relacion(rs.total)}.`],
      lim: ["These are quarters of a single economy, and consecutive quarters are not independent cases: the same crisis or the same harvest affects several at once.",
        "A correlation does not prove that one thing causes the other. Over the same years, harvests, international prices, oil and gas production, export taxes and the rules for collecting the dollars from exports also changed.",
        "The real exchange rate index uses official exchange rates. In some periods, exporters were able to collect part of their sales at exchange rates other than the official one.",
        "Each category's share of exports is measured in dollars, so it also changes with international prices."],
      notas: [`Volumes: INDEC's export volume indexes, for the total and for each major category, by quarter, with ${t.desde_anio} = 100. Full years are the average of their four quarters.`,
        "Each category's share: exports in dollars over the latest 12 months (INDEC, Argentine merchandise trade).",
        "Real exchange rate: the Central Bank's multilateral real exchange rate index and its bilateral index with Brazil, average for each quarter. The one from half a year earlier is the change two quarters before.",
        `${spearman} ${rTxt(rs.total)} for the total, ${rTxt(t.rs_mismo)} with the same quarter and ${rTxt(t.rs_moi_brasil)} for manufactures of industrial origin with Brazil. INDEC revises the latest quarters with each release.`],
      secciones: [
        {preg: "What does Argentina export?",
          tit: `${Mayus(NOM[topP])} accounted for ${pct(P[topP])} of exports over the last 12 months`,
          pie: `% of exports in dollars in the 12 months through ${per(t.doce_hasta)}.`,
          txt: [`In the 12 months through ${per(t.doce_hasta)}, Argentina exported ${usd(t.doce_total)}: ${pct(P.moa)} were manufactures of agricultural origin (“Agro-industry” in the charts), such as flour, oils and meat, ${pct(P.moi)} manufactures of industrial origin (“Industry”), ` +
            `such as cars and chemicals, ${pct(P.primarios)} primary products, such as grains and minerals, and ${pct(P.combustibles)} fuels and energy. Primary products and manufactures of agricultural origin add up to ` +
            `${pct(P.primarios + P.moa)}.`]},
        {preg: "How much did export volumes change?",
          tit: `Export volumes in ${t.anio_ult} were ${cam(K.total)}`,
          pie: `INDEC's volume indexes, ${t.desde_anio} = 100, without the effect of prices. Full years.`,
          txt: [`Measured by volume, without the effect of prices, exports in ${t.anio_ult} were ` + (esMax ? `the highest in the series: ${cam(K.total)}. ` : `${cam(K.total)} and below those of ${t.total_max_anio}, the highest year. `) +
            `By category, volumes of primary products were ${cam(K.primarios)}, those of manufactures of agricultural origin, ${cam(K.moa)}, those of manufactures of industrial origin, ${cam(K.moi)}, and those of fuels and energy, ` +
            `${cam(K.combustibles)}. Volumes of fuels and energy have multiplied by ${n1(t.comb_veces)} since ${t.comb_min_anio}, and those of primary products had their largest drop in ${t.pp_caida_anio}, when they fell ` +
            `${pctAbs(t.pp_caida)} from a year earlier.`]},
        {preg: "How did the dollar move in real terms?",
          tit: `In ${per(t.ult)}, the real exchange rate was ${lado(t.tcr_vs_prom)} its average`,
          pie: "The Central Bank's real exchange rate indexes, average for each quarter. A higher index means Argentina is cheaper relative to its trading partners.",
          txt: [`In ${per(t.ult)}, the real exchange rate was ${lado(t.tcr_vs_prom)} its average since ${t.desde_anio}, and the real exchange rate with Brazil was ${lado(t.tcr_brasil_vs_prom)} its own. The real exchange rate was highest in ` +
            `${per(t.tcr_max)} and lowest in ${per(t.tcr_min)}.`]},
        {preg: "Are exports higher half a year after the dollar rises?",
          tit: `Changes in the real exchange rate and in export volumes half a year later have ${relacion(rs.total)}`,
          pie: `${puntoTrim} ${trend}`,
          txt: [`Year-over-year changes in export volumes and in the real exchange rate half a year earlier have ${relacion(rs.total)}. Since ${t.sin_desde}, it is ${tambien(t.rs_sin, rs.total)}. ` +
            `With the exchange rate of the same quarter it is ${fuerza(t.rs_mismo)}, and with that of a year before, ${fuerza(t.rs_anio)}.` +
            (antesMas ? " The relationship is strongest with a half-year lag: changes in sales abroad take time." : "")]},
        {preg: "Which category moves the most with the exchange rate?",
          tit: `The strongest relationship is for ${NOM[topR]}`,
          pie: "Correlation between the change in the real exchange rate half a year earlier and the change in export volumes in each category, from −1 to 1.",
          txt: [`By category, with a half-year lag, the strongest relationship is for ${NOM[topR]}: ${fuerza(rs[topR])}. It is ${lista(otros.map(k => `${fuerza(rs[k])} for ${NOM[k]}`))}. Harvests depend on the weather, and fuels on how much ` +
            "has been invested in wells."]},
        {preg: "Do exports of manufactures of industrial origin move with the real exchange rate with Brazil?",
          tit: `Changes in the real exchange rate with Brazil and in exports of manufactures of industrial origin have ${relacion(t.rs_moi_brasil)}`,
          pie: "Each dot is a quarter: the change in the real exchange rate with Brazil half a year earlier and the change in export volumes of manufactures of industrial origin.",
          txt: ["Brazil is one of the country's main trading partners and one of the main destinations for its manufactures of industrial origin, such as cars. The relationship between export volumes " +
            `of those manufactures, to all countries, and the real exchange rate with Brazil half a year earlier is ${fuerza(t.rs_moi_brasil)}` + (brasilIgual ? ", the same as with the multilateral real exchange rate" : `, compared with ${relacion(rs.moi)} with the multilateral real exchange rate`) +
            `. Since ${t.sin_desde}, it is ${tambien(t.rs_moi_brasil_sin, t.rs_moi_brasil)}.`]},
      ],
    };
  },
  rot: {
    "export-partes": {rubros: CORTO, tip: d => `<b>${d.territorio}</b><br>${pct(d.v)} of exports in the 12 months through ${per(R.exportaciones_dolar.doce_hasta)}`},
    "export-cantidades": {rubros: CORTO, primariosCorto: "Primary", moaCorto: CORTO.moa, moiCorto: CORTO.moi, combustiblesCorto: "Fuels"},
    "export-tcr": {real: "Real exchange rate", realCorto: "Exchange rate", brasil: "With Brazil"},
    "export-dolar": {ejeX: "Change in the real exchange rate, half a year earlier", ejeY: "Change in export volumes"},
    "export-rubros": {rubros: {total: "Total", ...CORTO}, tip: d => `<b>${d.territorio}</b><br>Correlation of ${rTxt(d.v)}, ${relacion(d.v)}`},
    "export-brasil": {ejeX: "Change in real exchange rate with Brazil, half a year earlier", ejeY: "Change in export volumes, Industry"},
  },
}; });
