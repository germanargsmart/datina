// El artículo del dólar y la inversión en construcción, en inglés (docs/roadmap/INGLES.md): los textos de a-dolar-inversion en ART_SERIE (scripts/partes/articulos.js),
// con su misma forma. Lo controla EN.articulo (articulo.js). "El dólar caro" es "the peso is weak in real terms", como en el título, y el índice, "real exchange rate"
EN.articulo("a-dolar-inversion", () => { const {per, fuerza} = EN, {lado, relacion, respuesta, trend, puntoTrim, itcrm, spearman, pctAbs, rTxt} = EN.serie, SER = TXP.serie; return {
  fuentes: "Central Bank of Argentina (BCRA), multilateral real exchange rate index, and INDEC (National Institute of Statistics and Censuses) and Central Bank through the Time Series API: gross domestic fixed investment " +
    "(aggregate supply and demand) and reference exchange rate (Communication “A” 3500)",
  fichas: ["construction activity", "construction costs", "mortgage loans"],
  csv: ["Download CSV by quarter"],
  oraciones: ({d, sin, ip, igualSin, extReal, extCosto, enEspejo, impQuieto, sigQuieto, variacion}) => {
    const resp = respuesta(d.rs_sig_sin), extremo = q => q === "max" ? " That was the highest value in the series." : q === "min" ? " That was the lowest value in the series." : "";
    const dirSig = d.rs_sig < 0 ? "more" : "less", cae = d.rs_var_total < 0 ? "fall" : "rise", movio = EN.cambio;
    return {
      respuesta: igualSin ? resp : `Since ${sin}, ${resp.replace(/^There is /, "there has been ").replace(/^[IOY]/, x => x.toLowerCase())} Before that, the relationship was stronger.`,
      bajada: `From ${per(d.desde)} on, imported machinery and equipment accounted for ${d.rs_imp < 0 ? "less" : "more"} of investment when the peso was weak in real terms, and construction investment tended to grow ${dirSig} ` +
        `over the following year when building was cheaper in dollars. Since ${sin}, ${SER.dosRel(d.rs_imp_sin, d.rs_sig_sin)}.`,
      contexto: "The exchange rate shifts relative prices. When the peso is weak, what is brought in from abroad costs more pesos, and what is made in the country, such as a building, costs fewer dollars. " +
        `This article compares, quarter by quarter since ${d.desde_anio}, the cost of building in dollars, construction investment, the real exchange rate and investment in machinery and equipment.`,
      medimos: ["Investment is INDEC's gross domestic fixed investment: what is spent on construction, machinery, equipment and vehicles that are used in production for several years. INDEC is Argentina's national statistics " +
        "institute. Investment is measured in 2004 pesos, so its changes are changes in quantity, not in prices.",
        `${itcrm} When it rises, the dollar is more expensive relative to prices in Argentina: in other words, the peso is weaker in real terms.`],
      sintesis: [`Construction went from ${pct(ip.construccion[0])} to ${pct(ip.construccion[1])} of investment between ${d.inv_ini} and ${d.inv_ult}, and imported equipment from ${pct(ip.equipo_importado[0])} to ` +
        `${pct(ip.equipo_importado[1])}.`,
        `When the peso was strong in real terms, imported equipment averaged ${pct(d.imp_dolar_barato)} of investment, and when it was weak, ${pct(d.imp_dolar_caro)}.`,
        `Since ${sin}, the cost of building in dollars and construction over the following year have ${relacion(d.rs_sig_sin)}.`],
      lim: [`These are ${d.n} quarters of a single economy, and consecutive quarters are not independent cases: the same crisis affects several at once.`,
        "A correlation does not prove that one thing causes the other. Over the same quarters, economic activity, credit, interest rates and taxes also changed.",
        "The COVID-19 pandemic led construction to fall in 2020 and rebound in 2021: those quarters are the dots furthest from the rest in the construction chart.",
        "The real exchange rate index compares against a basket of currencies, not only the U.S. dollar, and uses official exchange rates.",
        "INDEC revises the latest quarters with each release."],
      notas: ["Investment: INDEC's gross domestic fixed investment (aggregate supply and demand), in 2004 pesos, by quarter. Full years add up their four quarters.",
        "Real exchange rate: the Central Bank's multilateral real exchange rate index, average for each quarter.",
        "Cost of building in dollars: the implicit price index of construction investment (construction investment at each year's prices, divided by the same investment at 2004 prices), converted to dollars at the Central Bank's " +
        "reference exchange rate (Communication “A” 3500).",
        `${spearman} ${rTxt(d.rs_espejo)} between the two indexes, ${rTxt(d.rs_imp)} with the imported share, ${rTxt(d.rs_var_total)} with investment and ${rTxt(d.rs_sig)} with construction over the following year ` +
        `(${rTxt(d.rs_sig_sin)} since ${sin}).`],
      secciones: [
        {preg: "What happens to the cost of building when the dollar rises?",
          tit: enEspejo ? "The cost of building in dollars is almost a mirror image of the real exchange rate" : "The cost of building in dollars tends to move in the opposite direction from the real exchange rate",
          pie: `Indexes, average since ${d.desde_anio} = 100. A higher real exchange rate means a dollar that is more expensive relative to prices in Argentina.`,
          txt: [`In ${per(d.ult)}, the real exchange rate index was ${lado(d.itcrm_vs_prom)} its average since ${d.desde_anio}.${extremo(extReal)} The cost of building measured in dollars ` +
            `${enEspejo ? "is almost a mirror image of it" : "tends to move in the opposite direction"}, as expected: both indexes compare prices in Argentina with the dollar, in opposite directions. That quarter, building cost ` +
            `${pctAbs(d.costo_vs_prom)} ${d.costo_vs_prom < 0 ? "less" : "more"} in dollars than its average since ${d.desde_anio}.${extremo(extCosto)}` +
            (d.costo_max !== d.ult ? ` The most expensive quarter was ${per(d.costo_max)}.` : "")]},
        {preg: "What does investment go to?",
          tit: `Construction went from ${pct(ip.construccion[0])} to ${pct(ip.construccion[1])} of investment between ${d.inv_ini} and ${d.inv_ult}`,
          pie: "Investment in each full year, in billions of 2004 pesos.",
          txt: [`Between ${d.inv_ini} and ${d.inv_ult}, investment ${movio(d.inv_var)}, adjusted for prices. ` +
            (d.inv_max_anio === d.inv_ult ? `${d.inv_ult} was the highest year in the series. ` : `The highest year was ${d.inv_max_anio}, and in ${d.inv_ult} investment was ${pctAbs(d.inv_ult_vs_max)} below that level. `) +
            `What investment goes to also changed over that period: construction went from ${pct(ip.construccion[0])} to ${pct(ip.construccion[1])} of all investment, imported machinery and equipment from ` +
            `${pct(ip.equipo_importado[0])} to ${pct(ip.equipo_importado[1])}, and domestic machinery and equipment from ${pct(ip.equipo_nacional[0])} to ${pct(ip.equipo_nacional[1])}. The rest is other types of investment.`]},
        {preg: "Does imported machinery account for more when the peso is strong?",
          tit: `When the peso was strong in real terms, imported equipment was ${pct(d.imp_dolar_barato)} of investment, and when it was weak, ${pct(d.imp_dolar_caro)}`,
          pie: `Each dot is a quarter. ${trend} Investment is measured in 2004 pesos.`,
          txt: [(impQuieto ? "The share of investment that goes to imported machinery, equipment and vehicles barely moves with the real exchange rate."
            : `The share of investment that goes to imported machinery, equipment and vehicles tends to be higher when the peso is ${d.rs_imp < 0 ? "strong" : "weak"} in real terms.`) +
            ` In the third of quarters with the lowest real exchange rate, it averaged ${pct(d.imp_dolar_barato)} of all investment, and in the third with the highest, ${pct(d.imp_dolar_caro)}. Since ${sin}, the relationship is ` +
            `${fuerza(d.rs_imp_sin)}. In ${per(d.ult)}, the imported share was ${pct(d.imp_ult)}.`]},
        {preg: "Does the amount invested change when the exchange rate changes?",
          tit: `Changes in the real exchange rate and in investment that year have ${relacion(d.rs_var_total)}`,
          pie: `${puntoTrim} ${trend}`,
          txt: [`Compared with the same quarter a year earlier, the change in the real exchange rate and the change in total investment have ${relacion(d.rs_var_total)}. For imported equipment it is ${fuerza(d.rs_var_imp)}, for ` +
            `domestic equipment, ${fuerza(d.rs_var_nac)}, and for construction, ${fuerza(d.rs_var_cons)}. ` +
            (variacion === "nada" ? "The change in the exchange rate says almost nothing about how much investment changes that year."
              : `When the dollar rises in real terms, investment that year tends to ${cae}${variacion === "poco" ? ", with many exceptions" : ""}.`)]},
        {preg: "Is there more construction after building was cheap in dollars?",
          tit: `The cost of building in dollars and construction over the following year have ${relacion(d.rs_sig)}`,
          pie: `Each dot is a quarter: how much it cost to build in dollars (average since ${d.desde_anio} = 100) and how much construction investment changed over the following four quarters.`,
          txt: [(sigQuieto ? "How much it cost to build in dollars says almost nothing about what happened to construction over the following year. "
            : `When building was cheaper in dollars, construction investment tended to grow ${dirSig} over the following year. `) +
            `In the third of quarters when building was cheapest in dollars, construction investment ${movio(d.sig_barato)} over the following four quarters (the median). In the middle third it ${movio(d.sig_medio)}, and in the most ` +
            `expensive third it ${movio(d.sig_caro)}. But ${d.barato_primeros} of those ${d.barato_n} cheapest quarters are from ${d.desde_anio} through ${d.primeros_hasta}, the first years of the series, after the devaluation of the peso in ` +
            `2002. Since ${sin}, the relationship is ${fuerza(d.rs_sig_sin)}.`]},
      ],
    };
  },
  rot: {
    "dolar-espejo": {real: "Real exchange rate", realCorto: "Exchange rate", construir: "Building in dollars", construirCorto: "Building cost"},
    "inv-partes": {construccion: "Construction", importado: "Imported equipment", importadoCorto: "Imported", nacional: "Domestic equipment", nacionalCorto: "Domestic"},
    "dolar-equipos": {ejeX: "Real exchange rate (Central Bank index)", ejeY: "Imported equipment, % of investment"},
    "inv-var": {ejeX: "Change in the real exchange rate", ejeY: "Change in investment"},
    "dolar-construccion": {ejeX: "Cost of building in dollars (index)", ejeY: "Change in construction over the following year"},
  },
}; });
