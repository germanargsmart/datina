// El artículo de la nafta en dólares y el petróleo, en inglés (docs/roadmap/INGLES.md): los textos de a-nafta-dolares en ART_SERIE (scripts/partes/articulos.js), con su
// misma forma. Lo controla EN.articulo (articulo.js). La nafta súper es "regular gasoline", como en Movilidad
EN.articulo("a-nafta-dolares", () => { const {per, fuerza} = EN, {relacion, tambien, respuesta, trend, punto, spearman, pctAbs, rTxt} = EN.serie, SER = TXP.serie, usd = v => `${v < 0 ? "−" : ""}US$${n2(Math.abs(v))}`; return {
  fuentes: "Secretariat of Energy, gas station prices (Resolution 1104 of 2004), Central Bank of Argentina (BCRA), reference exchange rate (Communication “A” 3500), and U.S. Energy Information Administration (EIA), Brent crude price",
  fichas: ["fuel prices"],
  csv: ["Download CSV by month", "Download CSV by year"],
  oraciones: ({t, resp, nivelFlojo}) => ({
    respuesta: respuesta(resp),
    bajada: `At the official exchange rate, when Brent crude rises from the same month a year earlier, the price of gasoline in dollars tends to ${t.rs_var > 0 ? "rise" : "fall"}: the relationship is ${fuerza(t.rs_var)}. Between the prices ` +
      `themselves, month by month, the relationship is ${fuerza(t.rs_nivel)}` + (nivelFlojo ? ": in some years oil was expensive and gasoline cheap in dollars, and in others the reverse." : "."),
    contexto: "Gasoline is made from oil, which is bought and sold in dollars around the world. But the price also reflects taxes, refining, transportation, distribution and the pricing decisions of oil companies and the government. This " +
      `article compares, month by month since ${per(t.desde)}, the price of regular gasoline measured in dollars at the official exchange rate with that of Brent crude, an international benchmark.`,
    medimos: ["The price of gasoline is the median of what gas stations nationwide report for regular gasoline (nafta súper): half charged more and the other half less. It is converted to dollars at the Central Bank's official reference " +
      "exchange rate, averaged over each month.",
      "Brent is the price of oil from the North Sea, an international benchmark. A barrel holds almost 159 liters, so the price of a barrel is divided by that number to compare it with the price of a liter of gasoline."],
    sintesis: [`In ${per(t.ult)}, a liter of regular gasoline cost ${usd(t.nafta_usd)} at the official exchange rate, and a liter of Brent, ${usd(t.brent_litro)}.`,
      `In ${t.veces_ult_anio}, gasoline cost ${n1(t.veces_ult)} times as much as oil. The ratio has ranged from ${n1(t.veces_min)} in ${t.veces_min_anio} to ${n1(t.veces_max)} in ${t.veces_max_anio}.`,
      `Changes in the price of oil and in the price of gasoline in dollars have ${relacion(t.rs_var)}.`,
      `In pesos, the price of gasoline and the official exchange rate have ${relacion(t.rs_pesos_tc)}.`],
    lim: [`The price in dollars uses the Central Bank's official reference exchange rate. From late 2011 through late 2015, and ${SER.limites}, there were limits on how many dollars people could buy, and at other exchange rates the price in ` +
      "dollars in those years would be lower.",
      "The oil processed by refineries in Argentina may have a different price from Brent.",
      "A correlation does not prove that one thing causes the other, and consecutive months are not independent cases: the same devaluation affects several at once.",
      "Dollar amounts are not adjusted for U.S. inflation."],
    notas: ["Regular gasoline: median of the prices reported by gas stations nationwide (Secretariat of Energy, Resolution 1104 of 2004), in pesos per liter.",
      "Exchange rate: the Central Bank's reference exchange rate (Communication “A” 3500), average for each month.",
      "Brent: Brent crude price from the U.S. Energy Information Administration (EIA), average for each month, divided by 158.987 liters per barrel.",
      `${spearman} ${rTxt(t.rs_var)} between the changes in Brent and in gasoline in dollars, ${rTxt(t.rs_nivel)} between the prices and ${rTxt(t.rs_pesos_tc)} between gasoline in pesos and the official exchange rate. Yearly averages count ` +
      "only full years."],
    secciones: [
      {preg: "How much does gasoline cost in dollars?",
        tit: `In ${per(t.ult)}, a liter of regular gasoline cost ${usd(t.nafta_usd)} at the official exchange rate`,
        pie: "Dollars per liter. Gasoline: the median of gas stations nationwide, at the official reference exchange rate. Brent: the average for each month.",
        txt: [`In ${per(t.ult)}, a liter of regular gasoline cost ${n0(t.nafta)} pesos at the median gas station nationwide: ${usd(t.nafta_usd)} at the official reference exchange rate. A liter of Brent crude cost ${usd(t.brent_litro)} ` +
          `(${usd(t.brent)} a barrel). Measured in dollars at the official exchange rate, gasoline was most expensive in ${per(t.usd_max_mes)}, at ${usd(t.usd_max)} per liter, and cheapest in ${per(t.usd_min_mes)}, at ${usd(t.usd_min)}.`]},
      {preg: "How much more expensive than oil is gasoline?",
        tit: `In ${t.veces_ult_anio}, a liter of gasoline cost ${n1(t.veces_ult)} times as much as a liter of oil`,
        pie: "Average for each full year: gasoline in dollars divided by the price of Brent per liter.",
        txt: [`A liter of gasoline costs more than a liter of oil because it adds refining, taxes, transportation and distribution. But that gap has changed a lot: in ${t.veces_min_anio}, gasoline cost on average ${n1(t.veces_min)} times as much as ` +
          `a liter of Brent, and in ${t.veces_max_anio}, ${n1(t.veces_max)} times. In ${t.veces_ult_anio}, it was ${n1(t.veces_ult)} times.`]},
      {preg: "How much is added on top of the price of oil?",
        tit: `A liter of gasoline costs ${usd(t.dif_ult)} more than a liter of Brent crude`,
        pie: "Dollars per liter: regular gasoline at the official exchange rate minus a liter of Brent, by month.",
        txt: [`In ${per(t.ult)}, a liter of gasoline cost ${usd(t.dif_ult)} more than a liter of Brent. The average since ${per(t.desde)} is ${usd(t.dif_prom)}. The largest gap was in ${per(t.dif_max[0])}, at ${usd(t.dif_max[1])}, and the ` +
          `smallest in ${per(t.dif_min[0])}, at ${usd(t.dif_min[1])}. That gap pays for taxes, refining, transportation, distribution and the gas stations' margin. This data cannot show how much each one accounts for.`]},
      {preg: "Does the price of gasoline rise when the price of oil rises?",
        tit: `Changes in the price of oil and in the price of gasoline in dollars have ${relacion(t.rs_var)}`,
        pie: `${punto} ${trend}`,
        txt: [`Compared with the same month a year earlier, the change in Brent and the change in gasoline in dollars have ${relacion(t.rs_var)}. Since ${t.sin_desde}, it is ${tambien(t.rs_var_sin, t.rs_var)}. Between the prices ` +
          `themselves, without comparing them with a year earlier, the relationship is ${fuerza(t.rs_nivel)}. The exchange rate and taxes come between the price of oil and the price at the pump.`]},
      {preg: "Does the price of gasoline in pesos follow the exchange rate?",
        tit: `Changes in the official exchange rate and in the price of gasoline in pesos have ${relacion(t.rs_pesos_tc)}`,
        pie: `${punto} Above the dotted line, gasoline rose more than the trend suggests.`,
        txt: [`In pesos, the change in the price of gasoline from the same month a year earlier and the change in the official exchange rate have ${relacion(t.rs_pesos_tc)}. In ${t.pesos_mas_tc} of the ${t.n_pesos} months, gasoline in pesos rose ` +
          `more than the dollar, meaning it became more expensive in dollars. In ${per(t.ult)}, gasoline in pesos was ${pctAbs(t.pesos_var_ult)} ${t.pesos_var_ult < 0 ? "cheaper" : "more expensive"} than in the same month a year earlier, and the dollar, at the ` +
          `official exchange rate, was ${pctAbs(t.tc_var_ult)} ${t.tc_var_ult < 0 ? "cheaper" : "more expensive"}. When the dollar jumps, the price at the pump can take time to catch up, and in those months gasoline becomes cheaper in dollars.`]},
    ],
  }),
  rot: {
    "nafta-dolares": {nafta: "Regular gasoline", naftaCorto: "Gasoline", brent: "Brent crude"},
    "nafta-veces": {veces: "Ratio"},
    "nafta-dif": {dif: "On top of the price of oil", difCorto: "Gap"},
    "nafta-cambios": {ejeX: "Change in Brent", ejeY: "Change in gasoline in dollars"},
    "nafta-tc": {ejeX: "Change in the official exchange rate", ejeY: "Change in gasoline in pesos"},
  },
}; });
