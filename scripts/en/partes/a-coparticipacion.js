// El artículo de la coparticipación, en inglés (docs/roadmap/INGLES.md): los textos de a-coparticipacion en ART_SERIE (scripts/partes/articulos.js), con su misma forma.
// Lo controla EN.articulo (articulo.js), en cada estado de los datos. La primera vez se explica la palabra, y después es "federal revenue sharing", como en Finanzas
// públicas (gobierno.js). Los fondos sin regla fija son "non-automatic transfers"
EN.articulo("a-coparticipacion", () => { const {nom, lista, per} = EN, {respuestaMas, relacion, trend} = EN.serie, atrasada = (t, a) => `${nom(t)} (${a})`, pais = v => `Argentina ${v}`;
  const mill = v => v < 1e6 ? `${n0(v / 1e3)} thousand pesos` : `${n2(v / 1e6)} million pesos`, jur = n => n === 1 ? "jurisdiction" : "jurisdictions";
  return {
  fuentes: "Ministry of Economy, savings-investment-financing accounts of each province (national taxes, own-source revenue and total revenue). Secretariat of the Treasury, Presupuesto Abierto, the open budget portal (non-automatic transfers). INDEC " +
    "(National Institute of Statistics and Censuses), population projections. Secretariat of Labor, SIPA (Integrated Argentine Pension System)",
  fichas: ["federal revenue sharing", "provincial accounts", "transfers from the national government", "private-sector employment"],
  csv: ["Download CSV of federal revenue sharing", "Download CSV of provincial accounts", "Download CSV of non-automatic transfers"],
  oraciones: ({C, F, TR, at, h, medChicas, medGrandes, subio, bajo, mx, mn, mismo, cada100, c}) => { const vez = veces(C.top_hab[1], C.bajo_hab[1]);
    return {
    respuesta: `From ${mill(C.bajo_hab[1])} per resident in ${nom(C.bajo_hab[0])} to ${mill(C.top_hab[1])} in ${nom(C.top_hab[0])}, in ${C.anio}.`,
    bajada: "That is what each jurisdiction received through coparticipación, Argentina's federal revenue sharing, and through the other national taxes shared by law. In total, the provinces and Buenos Aires City received " +
      `${n1(C.millones / 1e6)} trillion pesos${at.length ? `, not counting ${lista(at.map(([p]) => nom(p)))}` : ""}: ${mill(C.pais_hab)} per resident. Federal revenue sharing accounted for ${pct(C.federal)}.`,
    contexto: "The national government collects the taxes that bring in the most, such as the value-added tax (VAT) and income tax, and shares part of them with the provinces. The rules are in the federal revenue sharing law, Law 23,548 of 1988. The " +
      "provinces' part is split using a fixed percentage for each one, which does not change with its population or with what it collects. Buenos Aires City and Tierra del Fuego are not included in those percentages: their share was set later. The " +
      "1994 Constitution called for a new law, agreed between the national government and the provinces, which was never passed.",
    lim: ["The amounts are the national taxes each province records in its accounts: federal revenue sharing and what is shared under other laws. They do not include ATN or other transfers that the national government decides each year, which are shown separately.",
      `They are in each year's pesos. That is why the comparison with ${C.ini} uses shares of revenue and not amounts.`,
      ...at.map(([p, a]) => `${nom(p)} has not yet published its ${C.anio} accounts: it appears with ${a} figures in the share of revenue, and it is not in the pesos per resident, because ${a} pesos cannot be compared with ${C.anio} pesos.`),
      "Part of the relationship between own-source revenue and private-sector employment is a matter of accounting: the provincial tax that brings in the most, the gross receipts tax, is charged on the activity of companies, which are also the ones " +
      "that provide private-sector jobs.",
      "Own-source revenue includes royalties: a province with oil, gas or mining can raise a lot without having much private-sector employment.",
      "SIPA, the social security registry, assigns each job to the province where the employer is registered. That is why Buenos Aires City ranks very high in private-sector employment, even though some of those jobs are done in other provinces.",
      ...(Math.abs(c.rs) < .4 ? [`With ${c.n} jurisdictions and ${relacion(c.rs)}, the difference between the two halves may be due to chance.`] : [])],
    sintesis: [`Per resident, ${nom(C.top_hab[0])} received ${vez} times as much as ${nom(C.bajo_hab[0])}.`,
      `In ${C.mas_mitad} of the 24 jurisdictions, federal revenue sharing and the other national taxes were more than half of revenue.`,
      `Half of the provinces raised less than ${pct(F.mediana)} of their revenue on their own.`,
      ...(mismo ? [`Non-automatic transfers other than ATN came to about ${n1(cada100)} pesos for every 100 of federal revenue sharing and other national taxes.`] : [])],
    medimos: ["Own-source revenue is what the province raises on its own, through its taxes, its royalties and other income. Non-automatic transfers are funds the national government sends without a fixed rule: National Treasury Contributions (ATN, by " +
      "their Spanish initials) and others."],
    notas: ["National taxes: savings-investment-financing accounts of each province (Ministry of Economy), in each year's pesos. Per resident, based on INDEC's population projections for the same year.",
      "Own-source revenue: current revenue minus national taxes and transfers, plus own-source capital revenue, as a share of total revenue.",
      `Non-automatic transfers: accrued spending by destination province (Presupuesto Abierto), in ${TR.ult} pesos adjusted with the GDP deflator.`,
      "Registered private-sector employment: private-sector employees in SIPA per 100 residents. The relationship is measured with the Spearman correlation, based on each jurisdiction's rank."],
    secciones: [
      {preg: "How much does each jurisdiction receive per resident?",
        tit: `Per resident, ${nom(C.top_hab[0])} receives ${vez} times as much as ${nom(C.bajo_hab[0])}`,
        pie: `Federal revenue sharing and other national taxes, millions of pesos per resident, ${C.anio}. The line marks the provinces and Buenos Aires City as a group.`,
        txt: [`Per resident, ${nom(C.top_hab[0])} received ${vez} times as much as ${nom(C.bajo_hab[0])}. Because the funds are not allocated by population, the ${h} jurisdictions with the smallest populations received a median of ` +
          `${mill(medChicas)} per resident, and the ${h} with the largest, ${mill(medGrandes)}.`]},
      {preg: "What share of their revenue do those funds make up?",
        tit: `In ${C.mas_mitad} of the 24 jurisdictions, more than half of revenue comes this way`,
        pie: `% of each jurisdiction's total revenue, ${per(C.anio_txt)}.`,
        txt: [`In ${C.mas_mitad} of the 24 jurisdictions, these funds were more than half of all their revenue. The highest share was in ${nom(C.top_pct[0])}, ${pct(C.top_pct[1])}, and the lowest, in ${nom(C.bajo_pct[0])}, ${pct(C.bajo_pct[1])}. For the ` +
          `provinces and Buenos Aires City as a group, it was ${pct(C.pct_pais)}.`]},
      {preg: `Has that dependence changed since ${C.ini}?`,
        tit: `The share of revenue from these funds rose in ${subio} ${jur(subio)} and fell in ${bajo}`,
        pie: `% of each jurisdiction's total revenue. Light circle: ${C.ini}. Solid circle: ${per(C.anio_txt)}.`,
        txt: [`From ${C.ini} to ${C.anio}, the share of revenue from these funds rose in ${subio} ${jur(subio)} and fell in ${bajo}. For all of them as a group, it went from ${pct(C.pct_pais_ini)} to ${pct(C.pct_pais)}. The largest increase was in ` +
          `${nom(mx.territorio)}, ${n1(mx.d)} percentage points, and the largest decrease, in ${nom(mn.territorio)}, ${n1(Math.abs(mn.d))} percentage points.`]},
      {preg: "How much does each province raise on its own?",
        tit: `${nom(F.top)} raises ${n0(F.top_v)} of every 100 pesos of its revenue on its own. ${nom(F.low)} raises ${n0(F.low_v)}`,
        pie: `Own-source revenue, % of each jurisdiction's total revenue, ${per(F.anio_txt)}.`,
        txt: [`${nom(F.low)} raised ${n0(F.low_v)} of every 100 pesos of its revenue on its own. ${nom(F.top)} raised ${n0(F.top_v)}. Half of the provinces raised less than ${pct(F.mediana)} of their revenue on their own. In ${F.ini}, that median was ` +
          `${pct(F.mediana_ini)}.`]},
      {preg: "What about the funds the national government distributes without a fixed rule?",
        tit: mismo ? `Non-automatic transfers other than ATN came to about ${n1(cada100)} pesos for every 100 of federal revenue sharing and other national taxes` :
          `Non-automatic transfers range from ${n0(TR.otras_ult_min_v)} to ${n0(TR.otras_ult_max_v)} pesos per resident`,
        pie: `Non-automatic transfers (ATN and others), pesos per resident, ${TR.ult}. The line marks the provinces as a group.`,
        txt: [`In ${TR.ult}, non-automatic transfers other than ATN came to ${n0(TR.otras_ult_pais)} pesos per resident for the provinces as a group${mismo ? `, about ${n1(cada100)} pesos for every 100 of federal revenue sharing and other national taxes` : ""}. ` +
          `Per resident, they ranged from ${n0(TR.otras_ult_min_v)} pesos in ${nom(TR.otras_ult_min)} to ${n0(TR.otras_ult_max_v)} in ${nom(TR.otras_ult_max)}. ` +
          (TR.n_atn_ult ? `ATN went to ${TR.n_atn_ult} ${jur(TR.n_atn_ult)}, from ${n0(TR.atn_ult_min_v)} pesos per resident in ${nom(TR.atn_ult_min)} to ${n0(TR.atn_ult_max_v)} in ${nom(TR.atn_ult_max)}.` : "There were no ATN that year.") +
          " The national government decides each year who receives them and how much."]},
      {preg: "Do provinces that raise more on their own have more private-sector employment?",
        tit: `Own-source revenue and registered private-sector employment: ${relacion(c.rs)}`,
        pie: `Each dot is a jurisdiction. Own-source revenue: % of its total revenue. Private-sector employment: registered employees per 100 residents. ${trend}`,
        txt: [`${respuestaMas(c.rs)} In the ${c.h} jurisdictions with the largest shares of own-source revenue, the median is ${n1(c.medMas)} registered private-sector employees per 100 residents. In the ${c.h} with the smallest, it is ${n1(c.medMenos)}. The fact that ` +
          "they go together does not mean that one causes the other."]},
    ]};
  },
  rot: {
    "copa-hab": {valor: v => n2(v / 1e6) + "M", eje: v => v === 0 ? "0" : n1(v / 1e6) + "M", pais, tip: d => `<b>${d.territorio}</b><br>${n0(d.por_habitante)} pesos per resident in ${CPA.anio}`},
    "copa-pct": {atrasada, pais, tip: d => `<b>${d.territorio}</b><br>${pct(d.pct_ingresos)} of its revenue in ${d.anio}`},
    "copa-cambio": {pais: (a, v) => `Argentina ${a}: ${v}`},
    "copa-propios": {atrasada, pais, tip: d => `<b>${d.territorio}</b><br>Own-source revenue: ${pct(d.autonomia)} of its total in ${d.anio}`},
    "copa-no-aut": {conjunto: v => `All provinces ${v}`, tip: d => `<b>${d.territorio}</b><br>${n0(d.no_aut)} pesos per resident in ${R.transferencias.ult}<br>ATN: ${n0(d.atn_hab)}. Other: ${n0(d.otras_hab)}`},
    "copa-empleo": {ejeX: "Own-source revenue", ejeY: "Registered private-sector employment", vx: v => `${pct(v)} of its revenue`, vy: v => `${n1(v)} employees per 100 residents`},
  },
}; });
