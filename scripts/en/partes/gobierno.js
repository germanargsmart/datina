// La página Cuentas públicas (gobierno.html) en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la
// redacción de un medio de datos en inglés y los mismos datos que el castellano (scripts/partes/gobierno.js y datina.js). Ninguna cifra va
// escrita a mano. 03 lo publica en sitio/en/partes/gobierno.js y lo pide sitio/en/gobierno.html después de nucleo.js y comun.js, antes de
// datina.js. Los textos fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano,
// que leen sus rótulos y sus cuadros de TXP.gobierno.
(() => {
const {per, nom, frente, lista, mes, val, cambio} = EN;
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
// "superávit" o "déficit" (sobra en datina.js)
const saldo = v => v < 0 ? "deficit" : "surplus";
// los montos en millones de pesos: un billón castellano (10^12) es un "trillion"
const billones = millones => `${n1(millones / 1e6)} trillion pesos`;
const corrientes = millones => `${n1(millones / 1e6)} trillion current pesos`;
// la deuda por habitante: "2,48 millones" o "780 mil" en castellano, "2.48 million" o "780,000" en inglés (las mismas cifras)
const milDeuda = v => v >= 1e6 ? `${n2(v / 1e6)} million` : v >= 1000 ? n0(Math.round(v / 1000) * 1000) : n0(v);
const pesosDeuda = v => `${milDeuda(v)} pesos`;
const millonesM = v => n2(v / 1e6) + "M", ejeM = v => v === 0 ? "0" : n1(v / 1e6) + "M";
// la jurisdicción que todavía no publicó el año de la ficha
const atrasada = (p, anio, a) => ` ${nom(p)} has not yet published its ${anio} data and is shown with its ${a} figures.`;
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const GBN = R.gobierno.nacion, GRT = R.gobierno.recaudacion, GBD = R.gobierno.deuda, GBC = R.gobierno.empleo, GBP = R.gobierno.provincial,
    CPA = R.coparticipacion, DPR = R.deuda_provincias;
  return {
    "cuentas-nacion": v => {
      const t = GBN.gasto_tipos;
      if (v === "gasto") return `In ${GBN.anio}, ${pct(t[0][1])} of the national government's primary spending, which excludes interest on the debt, went ` +
        `to ${low(val(t[0][0]))}, ${pct(t[1][1])} to ${low(val(t[1][0]))} and ${pct(t[2][1])} to ${low(val(t[2][0]))}, according to the Secretariat ` +
        `of the Treasury. The national government's non-automatic transfers to each province are on the Political institutions page, and energy ` +
        `subsidies are on the Energy page, both in Spanish.`;
      // la cifra destacada ya dice el resultado primario: el texto empieza por los ingresos y el gasto que lo forman
      return `In ${GBN.anio}, national public sector revenue equaled ${pct(GBN.ingresos)} of GDP, and spending excluding interest on the debt, ` +
        `${pct(GBN.gasto)}. After interest payments (${pct(GBN.intereses)} of GDP), the overall balance was a ${saldo(GBN.financiero)} of ` +
        `${pct(Math.abs(GBN.financiero))} of GDP, according to the Secretariat of the Treasury. From ${GBN.desde} through ${GBN.anio}, the largest ` +
        `${saldo(GBN.fin_min)} in the overall balance was in ${GBN.fin_min_anio}, ${pct(Math.abs(GBN.fin_min))} of GDP.` +
        (GBN.en_el_anio ? ` Through ${per(GBN.mes)}, the primary balance for the year was a ${saldo(GBN.ytd_primario)} of ` +
          `${corrientes(Math.abs(GBN.ytd_primario))}, and the overall balance a ${saldo(GBN.ytd_financiero)} of ${corrientes(Math.abs(GBN.ytd_financiero))}.` : "");
    },
    recaudacion: v => {
      if (v === "anio") return `In ${GRT.anio}, national tax revenue equaled ${pct(GRT.pbi)} of GDP. From ${GRT.desde} through ${GRT.anio}, the highest share was in ` +
        `${GRT.pbi_max_anio}, ${pct(GRT.pbi_max)}, and the lowest in ${GRT.pbi_min_anio}, ${pct(GRT.pbi_min)}. Part of the revenue is shared ` +
        `automatically with the provinces through federal revenue sharing.`;
      // la cifra destacada ya dice la parte del IVA: el texto sigue con el total y los otros impuestos
      return `In the 12 months through ${per(GRT.doce_hasta)}, national tax revenue totaled ${corrientes(GRT.doce_millones)}. Social security ` +
        `contributions accounted for ${pct(GRT.seguridad_social)} and income tax for ${pct(GRT.ganancias)}. Export duties contributed ` +
        `${pct(GRT.exportacion)}. From January through ${mes(GRT.ytd.mes)} ${GRT.ytd.anio}, adjusted for inflation, revenue ${cambio(GRT.ytd.var)} ` +
        `from the same months a year earlier.`;
    },
    // la cifra destacada ya dice la deuda como parte del PBI: el texto empieza por su monto en dólares
    deuda: () => `The central government's gross debt, including debt held by other government agencies, totaled ` +
      `US$${n0(GBD.usd_millones)} million as of ${per(GBD.fecha)}, according to the Secretariat of Finance. At the end of ${GBD.anio}, it equaled ` +
      `${pct(GBD.pct_anio)} of GDP. From ${GBD.desde} through ${GBD.anio}, the highest share was in ${GBD.max_anio}, ${pct(GBD.max)}, and the lowest in ${GBD.min_anio}, ${pct(GBD.min)}. Because ` +
      `much of the debt is in foreign currency, the share rises when the peso is devalued, even if the debt in dollars does not change.`,
    "empleo-publico": v => {
      if (v === "nacion") return `In ${per(GBC.dot_mes)}, ${n0(GBC.dot_total)} people worked in the national public administration and in ` +
        `state-owned companies, according to INDEC (National Institute of Statistics and Censuses): ${n0(GBC.dot_adm)} in the administration and ${n0(GBC.dot_emp)} in ` +
        `the companies. The number ${cambio(GBC.dot_var)} from ${n0(GBC.dot_total_ini)} in ${per(GBC.dot_desde)}, the first month of the series.`;
      // la cifra destacada ya dice los cargos cada 1.000 habitantes del país: el texto empieza por el total
      return `In total, the administrations of the provinces and Buenos Aires City had ${n0(GBC.cargos)} filled positions in ${GBC.anio}, ` +
        `according to the National Directorate of Provincial Affairs. Per 1,000 residents, they ranged from ${n1(GBC.bajo[1])} in ` +
        `${nom(GBC.bajo[0])} to ${n1(GBC.top[1])} in ${nom(GBC.top[0])}${frente(GBC.top[1], GBC.cada_1000)}. The figures count positions, not ` +
        `people, and do not include municipalities or provincial companies.`;
    },
    // la cifra destacada ya dice lo recaudado por habitante: el texto empieza por el total
    "impuestos-provinciales": () => {
      const f = GBP.faltan, varias = f.length > 1;
      return `In total, the provinces and Buenos Aires City collected ${billones(GBP.millones)} in their own taxes in ${GBP.anio}` +
        (f.length ? `, not counting ${lista(f.map(nom))}` : "") + `, according to the National Directorate of Provincial Affairs. The gross ` +
        `receipts tax accounted for ${pct(GBP.iibb)}. Revenue per resident ranged from ${n0(GBP.bajo[1])} pesos in ${nom(GBP.bajo[0])} to ` +
        `${n0(GBP.top[1])} in ${nom(GBP.top[0])}${frente(GBP.top[1], GBP.pais)}.` +
        (f.length ? ` ${lista(f.map(nom))} ${varias ? "do" : "does"} not have complete data for the year and ${varias ? "are" : "is"} not included ` +
          `in the total or in the chart.` : "");
    },
    // por habitante, solo con las jurisdicciones que tienen el año de la ficha, o en % de los ingresos de cada una
    coparticipacion: v => {
      const mill = v => `${n2(v / 1e6)} million`, at = Object.entries(CPA.atrasadas),
        sin = at.length ? `, not counting ${lista(at.map(([p]) => nom(p)))}` : "";
      if (v === "pct") return `In ${CPA.anio}, federal revenue sharing and the other national taxes shared by law made up ${pct(CPA.pct_pais)} ` +
        `of the combined revenue of the provinces and Buenos Aires City${sin}, compared with ${pct(CPA.pct_pais_ini)} in ${CPA.ini}. ` +
        `${EN.Mayus(EN.de24(CPA.mas_mitad))}, they were more than half of their revenue. The highest share was in ${nom(CPA.top_pct[0])}, ` +
        `${pct(CPA.top_pct[1])}, and the lowest in ${nom(CPA.bajo_pct[0])}, ${pct(CPA.bajo_pct[1])}.` + at.map(([p, a]) => atrasada(p, CPA.anio, a)).join("");
      return `In ${CPA.anio}, the provinces and Buenos Aires City received ${billones(CPA.millones)} through federal revenue sharing and other ` +
        `national taxes shared by law${sin}: ${mill(CPA.pais_hab)} pesos per resident. Federal revenue sharing accounted for ${pct(CPA.federal)}. ` +
        `Per resident, the total ranged from ${mill(CPA.bajo_hab[1])} pesos in ${nom(CPA.bajo_hab[0])} to ${mill(CPA.top_hab[1])} in ` +
        `${nom(CPA.top_hab[0])}${frente(CPA.top_hab[1], CPA.pais_hab)}.` +
        at.map(([p, a]) => ` ${nom(p)} has not yet published its ${CPA.anio} data: it appears in the “% of revenue” view with its ${a} ` +
          `figures, but not in this one, because ${a} pesos cannot be compared with ${CPA.anio} pesos.`).join("");
    },
    // por habitante, o por acreedor en % de la deuda. La que no informó su deuda queda afuera de las dos vistas y el texto lo dice
    "deuda-provincias": v => {
      const f = DPR.faltan, n = 24 - f.length, nm = DPR.nacion_mitad;
      const sin = f.length ? `, not counting ${lista(f.map(nom))}, which did not report ${f.length > 1 ? "their" : "its"} debt` : "";
      if (v === "acreedor") return `As of ${per(DPR.fecha_txt)}, bonds made up ${pct(DPR.pct_bonos)} of the debt of the provinces and ` +
        `Buenos Aires City${sin}. International lending agencies held ${pct(DPR.pct_organismos)}, the national government and its trust funds ` +
        `${pct(DPR.pct_nacion)}, and banks and other creditors ${pct(DPR.pct_bancos_otros)}. In ${DPR.bonos_mitad} of the ${n} jurisdictions ` +
        `with data, bonds made up more than half of their debt.` +
        (nm.length ? ` ${lista(nm.map(nom))} owed more than half of ${nm.length > 1 ? "their" : "its"} debt to the national government.` : "");
      return `As of ${per(DPR.fecha_txt)}, the provinces and Buenos Aires City owed ${billones(DPR.millones)}, or ` +
        `${pesosDeuda(DPR.pais_hab)} per resident${sin}. Debt per resident ranged from ${pesosDeuda(DPR.bajo[1])} in ${nom(DPR.bajo[0])} to ` +
        `${pesosDeuda(DPR.top[1])} in ${nom(DPR.top[0])}${frente(DPR.top[1], DPR.pais_hab)}. ${nom(DPR.top2[0])} was second. ` +
        `${nom(DPR.mayor[0])} accounted for ` +
        `${pct(DPR.mayor[1])} of the total. High debt per resident does not by itself show whether it is a heavy burden for the province: that ` +
        `depends on its revenue and on how long it has to repay.`;
    },
  };
});
// lo de la parte de esta página (scripts/partes/gobierno.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("gobierno", () => {
  const GBN = R.gobierno.nacion, GBC = R.gobierno.empleo, GBP = R.gobierno.provincial, CPA = R.coparticipacion, DPR = R.deuda_provincias,
    FZ = R.fiscal;
  const pre = GBC.presupuestados;
  EN.notas({
    "cuentas-nacion-nota": `Monthly report on revenue and spending of the non-financial national public sector, from the Secretariat of the ` +
      `Treasury, on a cash basis: what actually comes in and goes out each month. As a share of each full year's GDP at current prices, from INDEC ` +
      `(National Institute of Statistics and Censuses). GDP for the latest years is provisional. Revenue is what the national government keeps: ` +
      `the share distributed automatically to the provinces through federal revenue sharing is not included. Profits transferred by the Central ` +
      `Bank do not count as revenue, and interest is net of what the government pays to itself. Current transfers to the provinces include ` +
      `only the non-automatic ones. Revenue in January 2026 includes the sale of the government's shares in hydroelectric plants.`,
    "recaudacion-nota": `National tax revenue, from the National Directorate of Fiscal Research and Analysis: what the federal tax and customs ` +
      `agency (ARCA) and other national agencies collect, before it is divided between the national government and the provinces. As a share ` +
      `of each full year's GDP at current prices, from INDEC (National Institute of Statistics and Censuses). The year-to-date change is adjusted for inflation ` +
      `with INDEC's consumer price index. The revenue-sharing law shares almost all national taxes with the provinces, but not export and ` +
      `import duties.`,
    "deuda-nota": `Gross debt of the central government, according to the Secretariat of Finance: debt being serviced normally, arrears and debt ` +
      `still pending restructuring, including debt held by other government agencies. As a share of GDP, as the Secretariat ` +
      `publishes it for the end of each year and for each quarter of the current year. It does not include the debt of the provinces or of the ` +
      `Central Bank.`,
    "empleo-publico-nota": `Filled positions in provincial public administrations (central administration, decentralized agencies and special ` +
      `accounts), for permanent and temporary staff, according to the National Directorate of Provincial Affairs, with the population ` +
      `projection of INDEC (National Institute of Statistics and Censuses) for the same year. It counts positions, not people: one person may hold two ` +
      `positions. Each province reports its own figures` +
      (pre.length ? `, and ${lista(pre.map(nom))} ${pre.length > 1 ? "report" : "reports"} budgeted positions instead of filled ones` : "") +
      `. The “National” view shows the staff of the national public administration and of state-owned companies, published by INDEC: it does ` +
      `not include universities, the science and technology system, the foreign service, or military and security personnel, and some months ` +
      `are INDEC estimates.`,
    "impuestos-provinciales-nota": `Taxes collected by the provinces themselves: the gross receipts tax, property tax, stamp tax, vehicle tax and ` +
      `others, according to the National Directorate of Provincial Affairs, which reproduces what each province's tax agency publishes. Per ` +
      `resident, with the population projection of INDEC (National Institute of Statistics and Censuses) for the same year. Not all provinces levy the same taxes: in some, the vehicle tax is ` +
      `collected by municipalities. Each province's finances, including what it receives from the national government, are in the next chart.`,
    "coparticipacion-nota": `Taxes of national origin in each province's accounts in the savings-investment-financing format, the ` +
      `standard presentation of Argentina's public accounts, according to the Ministry of Economy: federal revenue sharing (Law 23,548, including the share Law 26,075 allocates to education) and other national taxes shared by ` +
      `law. It does not include what goes through the national budget, such as National Treasury Contributions (ATN) and other non-automatic ` +
      `transfers, which are on the Political institutions page, in Spanish. The division among provinces does not follow population: Law 23,548, ` +
      `from 1988, sets a percentage for each one. Buenos Aires City and Tierra del Fuego, which were not provinces in 1988, receive their share ` +
      `from the national government's portion, with percentages set by other rules: Buenos Aires City's changed in 2016 and in 2020. In ` +
      `current pesos of each year. Per resident, with the population of INDEC (National Institute of Statistics and Censuses) for that year.`,
    "deuda-provincias-nota": `Stock of public debt of each province and of Buenos Aires City as of ${per(DPR.fecha_txt)}, in pesos, according to ` +
      `the Ministry of Economy's Undersecretariat of Provincial Fiscal Coordination. The data are preliminary and may be revised. It does not ` +
      `include floating or contingent debt, and bonds are counted at their residual value, as the source notes. The “National government ` +
      `and trust funds” category includes the Federal Regional Infrastructure Trust Fund and the Provincial Development Trust Fund. “Banks and ` +
      `others” includes what the source calls consolidated debt. Per resident, with the population of INDEC (National Institute of Statistics and Censuses) for ` +
      `${DPR.anio}.` +
      (DPR.faltan.length ? ` ${lista(DPR.faltan.map(nom))} did not report ${DPR.faltan.length > 1 ? "their" : "its"} debt for that date and ` +
        `${DPR.faltan.length > 1 ? "have" : "has"} no data.` : ""),
    "presion-tributaria-nota": `Taxes collected by the provinces themselves (the gross receipts tax, property tax, stamp tax, vehicle tax and ` +
      `others), according to the National Directorate of Provincial Affairs, as a share of each province's gross geographic product (the provincial equivalent of GDP, called output in ` +
      `the charts) at current prices. Gross geographic product comes from the provincial breakdown of gross value added by ECLAC (Economic Commission for Latin America and the ` +
      `Caribbean), at 2004 prices, converted to current prices sector by sector with the implicit price deflators of INDEC (National Institute ` +
      `of Statistics and Censuses) national accounts, and brought to market prices with the national ratio of GDP to gross value added. Taxes on ` +
      `products are not published by province, so they are allocated in proportion to value added. ECLAC labels its ${PRT.anio} data ` +
      `preliminary and its ${PRT.anio - 1} data provisional. The last 12 months run from ${per(PRT.doce_desde)} through ${per(PRT.doce_hasta)}, ` +
      `measured against INDEC's GDP from ${per(PRT.doce_pbg_desde)} through ${per(PRT.doce_pbg_hasta)}, allocated among provinces as in ` +
      `${PRT.anio}. Municipal taxes and fees are not included: where a tax such as the vehicle tax is collected by municipalities, the province ` +
      `collects less without residents paying less.` +
      (PRT.faltan.length ? ` ${lista(PRT.faltan.map(nom))} ${PRT.faltan.length > 1 ? "do" : "does"} not have complete ${PRT.anio} data from ` +
        `the National Directorate of Provincial Affairs and ${PRT.faltan.length > 1 ? "are" : "is"} left out of that year's total.` : ""),
    "fiscal-nota": `Non-financial public administration of each province, full-year execution, according to the Ministry of Economy. Own-source ` +
      `revenue: current revenue minus taxes of national origin, such as federal revenue sharing, and minus transfers, plus own capital revenue, as ` +
      `a share of total revenue. It includes provincial taxes and royalties. Overall balance: total revenue minus total spending, as a share of ` +
      `total revenue. Payroll: salaries and payroll taxes as a share of total spending. The series since ${FZ.ini} is on the Correlations ` +
      `page, in Spanish.` + Object.entries(FZ.atrasadas).map(([p, a]) => atrasada(p, FZ.anio, a)).join(""),
  });
  const gasto = {"Jubilaciones, pensiones y otras prestaciones sociales": "Social benefits", "Transferencias corrientes a las provincias": "To provinces",
    "Otros gastos de funcionamiento": "Other operating"};
  const imp = {"Aportes y contribuciones a la seguridad social": "Social security", "Derechos de importación y tasa de estadística": "Import duties",
    "Débitos y créditos bancarios": "Bank transactions"};
  EN.textos("gobierno", {
    pais: v => `Argentina ${v}`,
    todoElPais: "Argentina",
    millonesM, ejeM, billones, milDeuda, pesosDeuda,
    mesPer: p => `${mes(+p.slice(5, 7))} ${p.slice(0, 4)}`,
    conAnio: (t, a) => `${nom(t)} (${a})`,
    rubro: n => val(n),
    fiscalTexto: (k, fz, ord) => {
      const u = ord[ord.length - 1];
      return (k === "autonomia"
        ? `In ${fz.anio}, own-source revenue, mostly provincial taxes and royalties, made up ${pct(fz.top_v)} of the revenue of ${nom(fz.top)} and ` +
          `${pct(fz.low_v)} of that of ${nom(fz.low)}. The median for ${fz.mediana_n === 24 ? "the 24 jurisdictions" : `the ${fz.mediana_n} ` +
          `jurisdictions with ${fz.anio} data`} was ${pct(fz.mediana)}, compared with ${pct(fz.mediana_ini)} in ${fz.ini}. The rest of their ` +
          `revenue comes from the national government, through federal revenue sharing and other transfers.`
        : k === "resultado"
        ? `In ${fz.anio}, ${fz.superavit} ${fz.superavit === 1 ? "jurisdiction" : "jurisdictions"} ended the year with an overall surplus and ${fz.deficit} with a deficit. Relative to revenue, the ` +
          `largest surplus was in ${nom(ord[0].territorio)} (${sg(ord[0].resultado)}) and the largest deficit in ${nom(u.territorio)} (${sg(u.resultado)}).`
        : `In ${fz.anio}, salaries and payroll taxes made up ${pct(ord[0].personal)} of spending in ${nom(ord[0].territorio)} and ` +
          `${pct(u.personal)} in ${nom(u.territorio)}.`) + Object.entries(fz.atrasadas).map(([p, a]) => atrasada(p, fz.anio, a)).join("");
    },
    copaProvHab: fp => ` ${nom(fp.territorio)} received ${n2(fp.por_habitante / 1e6)} million pesos per resident${frente(fp.por_habitante, CPA.pais_hab)}.`,
    copaTipHab: d => `<b>${d.territorio}</b><br>${n0(d.por_habitante)} pesos per resident in ${CPA.anio}<br>${billones(d.millones)}<br>` +
      `${pct(d.pct_ingresos)} of its revenue`,
    copaProvPct: fp => ` In ${nom(fp.territorio)}, the share was ${pct(fp.pct_ingresos)}${fp.anio !== CPA.anio ? ` in ${fp.anio}` : ""}, compared with ` +
      `${pct(fp.pct_ingresos_ini)} in ${CPA.ini}.`,
    copaTipPct: d => `<b>${d.territorio}</b><br>${pct(d.pct_ingresos)} of its revenue in ${d.anio}<br>In ${CPA.ini}, ${pct(d.pct_ingresos_ini)}`,
    acreedores: [["pct_bonos", "Bonds"], ["pct_organismos", "International lending agencies"], ["pct_nacion", "National government and trust funds"],
      ["pct_bancos_otros", "Banks and others"]],
    dprProvAcr: fp => ` In ${nom(fp.territorio)}, ${pct(fp.pct_bonos)} of the debt was in bonds and ${pct(fp.pct_nacion)} was owed to the ` +
      `national government and its trust funds.`,
    dprProvHab: fp => ` ${nom(fp.territorio)} owed ${pesosDeuda(fp.por_habitante)} per resident${frente(fp.por_habitante, DPR.pais_hab)}.`,
    dprTip: d => `<b>${d.territorio}</b><br>${pesosDeuda(d.por_habitante)} per resident as of ${per(DPR.fecha_txt)}<br>${billones(d.millones)} ` +
      `in total<br>${pct(d.pct_bonos)} in bonds`,
    gastoCorto: t => gasto[t] || val(t),
    gastoTip: d => `<b>${d.territorio}</b><br>${pct(d.pct)} of primary spending in ${GBN.anio}<br>${pct2(d.pbi)} of GDP<br>${billones(d.millones)}`,
    primario: "Primary balance", primarioCorto: "Primary", financiero: "Overall balance", financieroCorto: "Overall",
    recaudacion: "National tax revenue", recaudacionCorto: "Revenue",
    impCorto: t => imp[t] || val(t),
    impTip: d => `<b>${d.territorio}</b><br>${pct(d.pct)} of national tax revenue<br>${billones(d.millones)} over 12 months`,
    deudaXl: r => r.periodo.includes("T") ? `Q${r.periodo[0]} ${r.periodo.slice(2)}` : `end of ${r.periodo}`,
    deuda: "Gross debt", deudaCorto: "Debt",
    dotEje: v => v === 0 ? "0" : n0(v / 1e3) + "K",
    dotTotal: "Total", dotAdm: "National public administration", dotAdmCorto: "Administration", dotEmp: "State-owned companies",
    dotEmpCorto: "Companies",
    empProv: fp => ` ${nom(fp.territorio)} had ${n0(fp.cargos)} positions, ${n1(fp.cada_1000)} per 1,000 residents${frente(fp.cada_1000, GBC.cada_1000)}.`,
    empTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_1000)} positions per 1,000 residents<br>${n0(d.cargos)} positions in ${GBC.anio}<br>` +
      `In ${GBC.inicio}, ${n0(d.cargos_inicio)}`,
    impProv: fp => ` ${nom(fp.territorio)} collected ${n0(fp.por_habitante)} pesos per resident${frente(fp.por_habitante, GBP.pais)}, ` +
      `${pct(fp.pct_ingresos_brutos)} of it from the gross receipts tax.`,
    impProvTip: d => `<b>${d.territorio}</b><br>${n0(d.por_habitante)} pesos per resident in ${GBP.anio}<br>${billones(d.millones)}<br>` +
      `${pct(d.pct_ingresos_brutos)} from the gross receipts tax`,
    presTexto: (v, P) => {
      const sin = P.faltan.length ? `, not counting ${lista(P.faltan.map(nom))}` : "";
      return v === "iibb"
        ? `The gross receipts tax, the provinces' largest tax, equaled ${pct(P.pais_iibb)} of their output in ${P.anio}${sin}. ` +
          `The share ranged from ${pct(P.bajo_iibb[1])} in ${nom(P.bajo_iibb[0])} to ${pct(P.top_iibb[1])} in ${nom(P.top_iibb[0])}.`
        : v === "serie"
        ? `The provinces and Buenos Aires City collected ${pct(P.pais_ini)} of their output in their own taxes in ${P.ini} and ${pct(P.pais)} in ` +
          `${P.anio}. The highest share in the series was ${pct(P.max)}, in ${P.max_anio}.`
        : v === "doce"
        ? `In the 12 months from ${per(P.doce_desde)} through ${per(P.doce_hasta)}, the provinces and Buenos Aires City collected ${pct(P.pais_12m)} ` +
          `of their output in their own taxes. The share ranged from ${pct(P.bajo_12m[1])} in ${nom(P.bajo_12m[0])} to ${pct(P.top_12m[1])} in ` +
          `${nom(P.top_12m[0])}.`
        : `In ${P.anio}, the provinces and Buenos Aires City collected ${pct(P.pais)} of their output in their own taxes${sin}. The share ranged ` +
          `from ${pct(P.bajo[1])} in ${nom(P.bajo[0])} to ${pct(P.top[1])} in ${nom(P.top[0])}. In ${P.ini}, it was ${pct(P.pais_ini)}.`;
    },
    presProv: (v, fp, P) => v === "serie" ? ` In ${nom(fp.territorio)}, it was ${pct(fp.ini)} in ${P.ini} and ${pct(fp.ult)} in ${fp.ult_anio}.`
      : ` In ${nom(fp.territorio)}, the share was ${pct(fp[{iibb: "pct_iibb", doce: "pct_12m"}[v] || "pct_total"])}${v === "doce" ? "" : ` in ${P.anio}`}.`,
    presSinDato: (fp, P) => ` ${nom(fp.territorio)} does not have complete ${P.anio} data.`,
    presTip: (v, P) => d => `<b>${d.territorio}</b><br>${pct(d.v)} of its output ${v === "doce" ? `from ${per(P.doce_desde)} through ${per(P.doce_hasta)}` : `in ${P.anio}`}<br>` +
      `${billones(v === "doce" ? d.recaudacion_12m : v === "iibb" ? d.iibb_millones : d.recaudacion_millones)} collected`,
    presPais: "Provinces and Buenos Aires City", presPaisCorto: "Argentina", nomProv: nom,
  });
});
})();
