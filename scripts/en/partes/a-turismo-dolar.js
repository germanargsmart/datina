// El artículo del turismo internacional y el dólar, en inglés (docs/roadmap/INGLES.md): los textos de a-turismo-dolar en ART_SERIE (scripts/partes/articulos.js), con su
// misma forma. Lo controla EN.articulo (articulo.js). Los que llegan son "tourists from abroad", nunca "foreign tourists" (regla 6 de INGLES.md)
EN.articulo("a-turismo-dolar", () => { const {per, fuerza} = EN, {lado, relacion, respuesta, trend, punto, itcrm, spearman, rTxt} = EN.serie, SER = TXP.serie, mm = v => `${n1(v / 1e6)} million`;
  const M = {millones: v => n1(v / 1e6) + "M", eje: v => v === 0 ? "0" : n0(v / 1e6) + "M"}; return {
  fuentes: "Secretariat of Tourism and Environment, Argentine Tourism Information System (SINTA), international tourism estimate (trips by nonresident and resident tourists), and Central Bank of Argentina (BCRA), multilateral and " +
    "bilateral real exchange rate indexes",
  fichas: ["tourists from abroad"],
  csv: ["Download CSV by month"],
  oraciones: ({t, O, OP, O0, resp, neg, seDebilitan}) => {
    const salen = t.rs_salen < 0 ? "fewer" : "more", llegan = t.rs_llegan > 0 ? "more" : "fewer", [bMax, vMax] = t.bz_max, [bMin, vMin] = t.bz_min;
    return {
      respuesta: resp != null ? respuesta(resp) : "In part.",
      bajada: `When the dollar rises in real terms from the same month a year earlier, ${salen} residents travel abroad and ${llegan} tourists from abroad arrive: ${SER.dosRel(t.rs_salen, t.rs_llegan)}. The months of the ` +
        "pandemic, when borders were closed or restricted, are not counted.",
      contexto: "A weak peso makes trips to Argentina cheaper for people who arrive with another currency and trips abroad more expensive for people who are paid in pesos. With a strong peso, it is the other way around. This article compares, " +
        "month by month, how many tourists arrive from abroad, how many residents travel abroad, where the tourists come from and the real exchange rate.",
      medimos: ["The figures count trips by tourists, people who spend at least one night in the country they visit. Tourists from abroad are those who live in another country and come to Argentina, and residents are those who live in " +
        "Argentina and travel abroad.",
        `${itcrm} When it rises, the peso is weaker in real terms. The real exchange rate with Brazil makes the same comparison with Brazil alone.`],
      sintesis: [`In the 12 months through ${per(t.ult)}, ${mm(t.llegan_12m)} tourists arrived from abroad and ${mm(t.salen_12m)} residents traveled abroad.`,
        `In ${neg} of the ${t.bz_n} periods of 12 months ending since ${per(t.bz_desde)}, more residents traveled abroad than tourists arrived.`,
        `When the dollar rises in real terms, ${salen} residents travel abroad (${relacion(t.rs_salen)}) and ${llegan} tourists from abroad arrive (${relacion(t.rs_llegan)}).`],
      lim: [`The months from ${per(t.pand_ini)} through ${per(t.pand_fin)} were left out of the main correlations: with borders closed or restricted, trips did not depend on the exchange rate.`,
        "A correlation does not prove that one thing causes the other, and consecutive months are not independent cases. Incomes in each country, flights, seasons and holidays also matter.",
        `From late 2011 through late 2015, and ${SER.limites}, there were limits on buying dollars and surcharges on card spending abroad: what a tourist paid could be far from the official exchange rate.`,
        `Data since ${per(t.provisorio_desde)} is provisional.`],
      notas: ["Tourists: international tourism estimate from SINTA, the Argentine Tourism Information System (Secretariat of Tourism and Environment), trips by nonresident tourists who arrive and by residents who travel abroad, by month. The 12-month figures add each month to the " +
        "previous 11.",
        "Real exchange rate: the Central Bank's multilateral and bilateral real exchange rate indexes, average for each month.",
        "Pandemic: the months since 2020 when fewer than half as many tourists arrived as in the same month of 2019, and the months compared with one of them.",
        `${spearman} ${rTxt(t.rs_salen)} for departures, ${rTxt(t.rs_llegan)} for arrivals, ${rTxt(t.rs_balanza)} for the balance and ${rTxt(t.rs_brasil)} for Brazil.`],
      secciones: [
        {preg: "How many tourists arrive and how many residents travel abroad?",
          tit: `In the 12 months through ${per(t.ult)}, ${mm(t.salen_12m)} residents traveled abroad and ${mm(t.llegan_12m)} tourists arrived`,
          pie: `Trips by tourists in the 12 months ending in each month, in millions. Data on departures by residents starts in ${per(t.desde_salen)}.`,
          txt: [`In the 12 months through ${per(t.ult)}, ${mm(t.llegan_12m)} tourists arrived from abroad and ${mm(t.salen_12m)} residents traveled abroad. Arrivals were highest in the 12 months through ${per(t.llegan_12m_max_mes)}, at ` +
            `${mm(t.llegan_12m_max)}, and departures in the 12 months through ${per(t.salen_12m_max_mes)}, at ${mm(t.salen_12m_max)}. In ${per(t.tcr_ult)}, the real exchange rate was ${lado(t.tcr_vs_prom)} its average since ` +
            `${per(t.desde)}.`]},
        {preg: "Do more tourists arrive or more residents travel abroad?",
          tit: `In ${neg} of the ${t.bz_n} periods of 12 months, more residents traveled abroad than tourists arrived`,
          pie: "Tourists who arrive from abroad minus residents who travel abroad, in the 12 months ending in each month, in millions. Below the zero line, more residents travel abroad than tourists arrive.",
          txt: [`In the 12 months through ${per(t.ult)}, ${t.balanza_12m < 0 ? `${mm(-t.balanza_12m)} more residents traveled abroad than tourists arrived` : `${mm(t.balanza_12m)} more tourists arrived than residents traveled abroad`}. ` +
            `Departures outnumbered arrivals in ${neg} of the ${t.bz_n} periods of 12 months ending since ${per(t.bz_desde)}. The largest gap on the side of departures was in the 12 months through ${per(bMin)}, at ` +
            `${mm(-vMin)}` + (vMax > 0 ? `, and the largest on the side of arrivals was in the 12 months through ${per(bMax)}, at ${n0(Math.round(vMax / 1e3) * 1e3)}. ` : ". ") +
            `The balance has ${relacion(t.rs_balanza)} with the average real exchange rate over those 12 months: when the peso is weaker, the gap tilts toward ${t.rs_balanza > 0 ? "arrivals" : "departures"}.`]},
        {preg: "Do fewer residents travel abroad when the peso is weak?",
          tit: `Changes in the real exchange rate and in trips abroad have ${relacion(t.rs_salen)}`,
          pie: `${punto} The months of the pandemic are not included. ${trend}`,
          txt: [`When the dollar rises in real terms from the same month a year earlier, ${salen} residents travel abroad: the relationship is ${fuerza(t.rs_salen)}. For arrivals of tourists from abroad, it is ` +
            `${fuerza(t.rs_llegan)}. With the months of the pandemic included, both ${seDebilitan ? "become weaker" : "hold"}. The exchange rate affects the whole trip for someone paid in pesos, and for someone from abroad it is only one ` +
            "of the things that matter."]},
        {preg: "Where do the tourists come from?",
          tit: `Brazil accounted for ${pct(OP.brasil)} of arrivals over the last 12 months`,
          pie: "Trips by tourists from each country in the 12 months ending in each month, in millions.",
          txt: [`${t.brasil_primero ? "More tourists come from Brazil than from any other country" : "Brazil is one of the countries the most tourists come from"}: it accounted for ${pct(OP.brasil)} of arrivals over the last 12 months, with ` +
            `${mm(O.brasil)} trips. Chile accounted for ${pct(OP.chile)} and Uruguay for ${pct(OP.uruguay)}. In the first 12 months of the series, in ${t.anio_ini}, ${mm(O0.brasil)} tourists arrived from Brazil, ${mm(O0.chile)} from Chile ` +
            `and ${mm(O0.uruguay)} from Uruguay, out of a total of ${mm(t.llegan_ini_12m)}.`]},
        {preg: "Do more tourists from Brazil arrive when Argentina becomes cheaper for them?",
          tit: `Changes in the real exchange rate with Brazil and in tourists from Brazil have ${relacion(t.rs_brasil)}`,
          pie: `${punto} The months of the pandemic are not included. ${trend}`,
          txt: [`The real exchange rate with Brazil rises when Argentina becomes cheaper for people traveling with Brazilian reais. In ${per(t.tcr_ult)} it was ${lado(t.tcr_brasil_vs_prom)} its average since ${per(t.desde)}. Compared with the ` +
            `same month a year earlier, the change in that exchange rate and the change in arrivals from Brazil have ${relacion(t.rs_brasil)}. With Chile it is ${fuerza(t.rs_chile)}, and with Uruguay, ${fuerza(t.rs_uruguay)}.`]},
      ],
    };
  },
  rot: {
    "turismo-flujos": {llegan: "Arrivals", salen: "Departures", ...M},
    "turismo-balanza": {balanza: "Arrivals minus departures", balanzaCorto: "Balance", ...M},
    "turismo-salidas": {ejeX: "Change in the real exchange rate", ejeY: "Change in trips abroad"},
    "turismo-origen": {brasil: "Brazil", chile: "Chile", uruguay: "Uruguay", millones: M.millones, eje: v => v === 0 ? "0" : n1(v / 1e6) + "M"},
    "turismo-brasil": {ejeX: "Change in the real exchange rate with Brazil", ejeY: "Change in tourists from Brazil"},
  },
}; });
