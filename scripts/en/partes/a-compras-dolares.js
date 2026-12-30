// El artículo de las compras de dólares de personas y empresas, en inglés (docs/roadmap/INGLES.md): los textos de a-compras-dolares en ART_SERIE
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-compras-dolares", () => { const {per, lista} = EN, {usd, relacion, trend, itcrm, spearman, rTxt} = EN.serie, SER = TXP.serie, rango = t => t.ini === t.fin ? String(t.ini) : `${t.ini} through ${t.fin}`; return {
  fuentes: "Central Bank of Argentina (BCRA), foreign exchange balance, through the Time Series API, and multilateral real exchange rate index",
  fichas: ["the dollar, interest rates and money"],
  csv: ["Download CSV by year", "Download CSV by quarter"],
  oraciones: ({d, y, esMax, quieto, tot, top5, pCon, pSin, cinco, tramos}) => ({
    respuesta: `${usd(d.fae_ult)} in ${d.fae_anio}.`,
    bajada: "That is what people and companies bought on net, in cash and in transfers, on the official exchange market: purchases minus sales. " +
      (esMax ? `It is the highest amount in the series, which starts in ${d.fae_ini}.` : `The highest year in the series, which starts in ${d.fae_ini}, was ${d.fae_max_anio}.`),
    contexto: "People and companies buy dollars to save, travel, import or pay debts in dollars, and sell them when they need pesos. After many years of high inflation, many people save in dollars so that their savings do not lose " +
      `value. The Central Bank records those purchases and sales on the official exchange market every month. This article adds up net purchases in each year and quarter since ${d.fae_ini}, calculates how much has accumulated, compares ` +
      "the years with limits on buying dollars with the rest and sets purchases against the real exchange rate.",
    medimos: ["Net purchases are purchases minus sales of dollars, in cash and in transfers, by the nonfinancial private sector: people, companies and institutional investors. A positive number means they bought more than they sold, and a " +
      "negative one that they sold more than they bought.",
      `${itcrm} When it rises, the dollar and other currencies are more expensive relative to prices in Argentina: in other words, the peso is weaker in real terms.`],
    sintesis: [`In ${d.fae_anio}, people and companies bought ${usd(d.fae_ult)} on net.`,
      `In full years since ${d.fae_ini}, net purchases add up to ${usd(tot)}, and the five years with the most purchases account for ${pct(top5)}.`,
      `In full years with limits on purchases, net purchases averaged ${usd(pCon)} a year, and in the rest, ${usd(pSin)}.`,
      `Quarterly purchases ${quieto ? "show no clear pattern in relation to" : `have ${relacion(d.rs_fae)} with`} the real exchange rate.`],
    lim: ["The dollar purchases are those of the nonfinancial private sector on the official exchange market, as recorded by the Central Bank, on net: purchases minus sales. They do not show what those dollars were used for, whether they were " +
      "set aside, deposited in a bank in Argentina or used to buy a home or build one.",
      `From late 2011 through late 2015, and ${SER.limites}, there were limits on how many dollars people could buy at the official exchange rate: purchases in those years depend on those rules as well as on how much people wanted to buy. Years ` +
      "when the limits applied for only part of the year count among the rest.",
      "Purchases outside the official market, such as dollars traded outside the banks, are not counted.",
      "Dollar amounts are not adjusted for U.S. inflation.",
      "A correlation does not prove that one thing causes the other, and consecutive quarters are not independent cases: the same crisis affects several at once."],
    notas: ["Net purchases: purchases minus sales of dollars, in cash and in transfers, by the nonfinancial private sector, from the Central Bank's foreign exchange balance, millions of dollars per month, added up by year and by quarter. A " +
      "quarter counts only if it has all three of its months.",
      "Real exchange rate: the Central Bank's multilateral real exchange rate index, average for each quarter.",
      `Spearman correlation between each quarter's purchases and the real exchange rate, from −1 to 1: ${rTxt(d.rs_fae)}.`,
      "Full years with limits on purchases are those that had them from January through December."],
    secciones: [
      {preg: "How many dollars do people and companies buy each year?",
        tit: esMax ? `${d.fae_anio} was the year with the most net purchases since ${d.fae_ini}` : `The year with the most net purchases since ${d.fae_ini} was ${d.fae_max_anio}`,
        pie: "Millions of dollars, not adjusted for inflation: purchases minus sales, in cash and in transfers, by the nonfinancial private sector (people, companies and institutional investors) on the official exchange market.",
        txt: [`The three years with the most net purchases were ${lista(d.fae_top.slice(0, 3).map(([an, v]) => `${an} (${usd(v)})`))}. On average, in full years since ${d.fae_ini}, people and companies bought ${usd(d.fae_prom)} a year on net.` +
          (d.fae_neg.length ? ` In ${lista(d.fae_neg.map(String))}, they sold more than they bought.` : "") +
          (y ? ` ${y.mes === 1 ? "In January" : `From January through ${EN.mes(y.mes)}`} ${y.anio}, net purchases were ${usd(y.millones)}, compared with ${usd(y.ant)} in the same ${y.mes === 1 ? "month" : "months"} of ${y.anio - 1}.` : "")]},
      {preg: `How much have net purchases added up to since ${d.fae_ini}?`,
        tit: `In full years since ${d.fae_ini}, people and companies bought ${usd(tot)} on net`,
        pie: `Cumulative net purchases since ${d.fae_ini}, millions of dollars, not adjusted for inflation.`,
        txt: [`Over all the years from ${d.fae_ini} through ${d.fae_anio}, people and companies bought ${usd(tot)} on net. The five years with the most purchases account for ${pct(top5)} of that total: ${lista(cinco)}. That is why the ` +
          "line rises in jumps."]},
      {preg: "Did purchases change with the limits on buying dollars?",
        tit: `With limits, purchases averaged ${usd(pCon)} a year, compared with ${usd(pSin)} in the other years`,
        pie: `Average net purchases per year, millions of dollars. Full years with limits on purchases: ${lista(tramos.map(rango))}.`,
        txt: [`From late 2011 through late 2015, and ${SER.limites}, there were limits on how many dollars people could buy at the official exchange rate. In the ${d.fae_con_n} full years with limits, net purchases averaged ${usd(pCon)} a ` +
          `year, and in the other ${d.fae_sin_n}, ${usd(pSin)}. The years with limits account for ${pct(d.fae_con_pct)} of all net purchases in the series. The limits change what can be bought on the official market, not what people want to buy: ` +
          "part of the demand moved to other markets."]},
      {preg: "How do net purchases move quarter by quarter?",
        tit: `The quarter with the most net purchases was ${per(d.fae_q_max[0])}`,
        pie: "Net purchases in each quarter, millions of dollars. Below the zero line, people and companies sold more than they bought.",
        txt: [`The quarter with the most net purchases was ${per(d.fae_q_max[0])}, with ${usd(d.fae_q_max[1])}, and the one with the most net sales was ${per(d.fae_q_min[0])}, with ${usd(-d.fae_q_min[1])}. In ${d.fae_q_neg} of the ` +
          `${d.fae_q_n} quarters, people and companies sold more dollars than they bought. In ${per(d.fae_q_ult[0])}, they ` +
          (d.fae_q_ult[1] < 0 ? `sold ${usd(-d.fae_q_ult[1])} more than they bought.` : `bought ${usd(d.fae_q_ult[1])} on net.`)]},
      {preg: "Do people and companies buy more dollars when the peso is strong?",
        tit: `Quarterly purchases and the real exchange rate have ${relacion(d.rs_fae)}`,
        pie: `Each dot is a quarter: the multilateral real exchange rate index and net purchases in that quarter. ${trend}`,
        txt: [(quieto ? "Quarterly purchases barely move with the level of the real exchange rate." : `Quarterly purchases tend to be ${d.rs_fae < 0 ? "higher" : "lower"} when the peso is strong in real terms.`) +
          ` In the third of quarters when the peso was strongest, median net purchases were ${usd(d.fae_tcr_barato)}, and in the third when it was weakest, ${usd(d.fae_tcr_caro)}. When the peso is strong, pesos buy more dollars, but in several of ` +
          "those quarters there were limits on buying them."]},
    ],
  }),
  rot: {
    "dolar-compras": {compras: "Net purchases", comprasCorto: "Purchases"},
    "compras-acum": {acumulado: "Cumulative"},
    "compras-tramos": {tramo: t => (t.ini === t.fin ? String(t.ini) : `${t.ini}–${t.fin}`) + (t.limites ? ", with limits" : ""), tip: d => `<b>${d.territorio}</b><br>${usd(d.prom)} a year, on average`},
    "compras-trim": {compras: "Net purchases", comprasCorto: "Purchases"},
    "compras-tcr": {ejeX: "Real exchange rate (Central Bank index)", ejeY: "Net purchases, millions of dollars", valor: usd},
  },
}; });
